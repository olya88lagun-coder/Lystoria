"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { readPreferences, type ReaderPreferences } from "./reader-preferences"
import { defaultState, defaultWorkProgress, loadState, saveState, todayKey } from "@/lib/storage"
import { changeLetter, placeSouvenir, type LetterAction } from "./room-keepsakes"
import { getWork } from "./works"
import { removePlannedBook } from "./book-shelf"
import { syncBookmarkToServer } from "@/lib/sync-progress"
import type { AppState, Bookmark, ChatMessage, Note, WorkProgress } from "@/lib/types"
import { editNote, trashNote, restoreNote } from "./notes"

type StoreValue = {
  ready: boolean
  state: AppState
  getProgress: (workId: string) => WorkProgress
  restoreBookmark: (workId: string, bookmark: Bookmark, finished: boolean) => void
  setBookmark: (workId: string, bookmark: Bookmark) => void
  patchProgress: (workId: string, patch: Partial<WorkProgress>) => void
  addNote: (workId: string, bookmark: Bookmark, text: string, origin?: Note["origin"], souvenir?: Note["souvenir"]) => boolean
  setSouvenir: (id: string, souvenir: Note["souvenir"]) => boolean
  saveLetter: (workId: string, action: LetterAction) => boolean
  editNote: (id: string, text: string) => void
  trashNote: (id: string) => void
  restoreNote: (id: string) => void
  addChat: (
    workId: string,
    role: "user" | "assistant",
    content: string,
    bookmark: Bookmark,
    feature?: "companion" | "explain",
    discussionKey?: string
  ) => ChatMessage
  markActive: () => void
  removePlan: (workId: string) => void
  saveReader: (reader: ReaderPreferences) => boolean
  resetAll: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

function ensureProgress(
  progress: Record<string, WorkProgress>,
  workId: string
): WorkProgress {
  return progress[workId] ?? defaultWorkProgress(workId)
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(defaultState)
  const [storageError, setStorageError] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setState(loadState())
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    try {
      saveState(state)
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }, [ready, state])

  const markActive = useCallback(() => {
    setState((prev) => {
      const today = todayKey()
      if (prev.streak.lastActiveDate === today) return prev
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      const yesterdayKey = yesterday.toISOString().slice(0, 10)
      const nextCount =
        prev.streak.lastActiveDate === yesterdayKey ? prev.streak.count + 1 : 1
      return {
        ...prev,
        streak: { count: nextCount, lastActiveDate: today },
        sparks: prev.sparks + 1,
      }
    })
  }, [])

  const updateProgress = useCallback(
    (workId: string, patch: Partial<WorkProgress>) => {
      setState((prev) => {
        const current = ensureProgress(prev.progress, workId)
        return {
          ...prev,
          progress: {
            ...prev.progress,
            [workId]: { ...current, ...patch, workId },
          },
        }
      })
    },
    []
  )

  // Hydration must not earn activity rewards or undo a newer local choice.
  const restoreBookmark = useCallback((workId: string, bookmark: Bookmark, finished: boolean) => {
    setState(prev => {
      if (prev.progress[workId]) return prev
      const entry: WorkProgress = {
        ...defaultWorkProgress(workId), bookmark, status: finished ? "finished" : "in_progress",
      }
      return { ...prev, progress: { ...prev.progress, [workId]: entry } }
    })
  }, [])

  const commitRoom = useCallback((next: AppState | undefined) => {
    if (!next || !ready) return false
    try { saveState(next) } catch { return false }
    setState(next)
    return true
  }, [ready])

  const value = useMemo<StoreValue>(
    () => ({
      ready,
      state,
      restoreBookmark,
      getProgress: (workId) => ensureProgress(state.progress, workId),
      setBookmark: (workId, bookmark) => {
        updateProgress(workId, {
          bookmark,
          status:
            ensureProgress(state.progress, workId).status === "want"
              ? "in_progress"
              : ensureProgress(state.progress, workId).status,
          lastActiveAt: new Date().toISOString(),
        })
        markActive()
        void syncBookmarkToServer(workId, bookmark)
      },
      patchProgress: (workId, patch) => {
        updateProgress(workId, {
          ...patch,
          lastActiveAt: new Date().toISOString(),
        })
        markActive()
      },
      setSouvenir: (id, souvenir) => commitRoom(placeSouvenir(state, id, souvenir)),
      saveLetter: (workId, action) => {
        const work = getWork(workId)
        return !!work && commitRoom(changeLetter(state, work, action))
      },
      addNote: (workId, bookmark, text, origin, souvenir) => {
        const note: Note = {
          ...(origin ? { origin } : {}),
          ...(souvenir ? { souvenir } : {}),
          id: crypto.randomUUID(),
          workId,
          bookmark,
          text: text.trim(),
          createdAt: new Date().toISOString(),
        }
        if (!note.text) return false
        // These editors discard the draft only once the note is on disk.
        if (origin) {
          try { saveState({ ...state, notes: [note, ...state.notes] }) }
          catch { return false }
        }
        setState((prev) => ({ ...prev, notes: [note, ...prev.notes] }))
        markActive()
        return true
      },
      editNote: (id, text) => setState(prev => ({ ...prev, notes: editNote(prev.notes, id, text, new Date().toISOString()) })),
      trashNote: id => setState(prev => ({ ...prev, notes: trashNote(prev.notes, id, new Date().toISOString()) })),
      restoreNote: id => setState(prev => ({ ...prev, notes: restoreNote(prev.notes, id) })),
      addChat: (workId, role, content, bookmark, feature = "companion", discussionKey) => {
        const message: ChatMessage = {
          id: crypto.randomUUID(),
          workId,
          feature,
          discussionKey,
          role,
          content,
          bookmark,
          createdAt: new Date().toISOString(),
        }
        setState((prev) => ({ ...prev, chats: [...prev.chats, message] }))
        if (role === "user") markActive()
        return message
      },
      markActive,
      removePlan: workId => setState(prev => removePlannedBook(prev, workId)),
      saveReader: reader => commitRoom({ ...state, reader: readPreferences(reader) }),
      resetAll: () => {
        try {
          for (let chapter = 0; chapter <= 8; chapter++) {
            localStorage.removeItem("lystoria.onegin.opening.v1." + chapter)
          }
        } catch { setStorageError(true) }
        setState(defaultState)
      },
    }),
    [commitRoom, markActive, ready, restoreBookmark, state, updateProgress]
  )

  return <StoreContext.Provider value={value}>
    {storageError && <p role="alert" className="master-error">Браузер не сохранил последние изменения. Скопируйте важные записи перед закрытием страницы.</p>}
    {children}
  </StoreContext.Provider>
}

export function useStore() {
  const value = useContext(StoreContext)
  if (!value) {
    throw new Error("useStore must be used within StoreProvider")
  }
  return value
}
