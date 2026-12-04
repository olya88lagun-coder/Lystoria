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
import { defaultState, defaultWorkProgress, loadState, saveState, todayKey } from "@/lib/storage"
import { syncBookmarkToServer } from "@/lib/sync-progress"
import type { AppState, Bookmark, ChatMessage, Note, WorkProgress } from "@/lib/types"
import { editNote, trashNote, restoreNote } from "./notes"

type StoreValue = {
  ready: boolean
  state: AppState
  getProgress: (workId: string) => WorkProgress
  setBookmark: (workId: string, bookmark: Bookmark) => void
  patchProgress: (workId: string, patch: Partial<WorkProgress>) => void
  addNote: (workId: string, bookmark: Bookmark, text: string) => void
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
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setState(loadState())
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    saveState(state)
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

  const value = useMemo<StoreValue>(
    () => ({
      ready,
      state,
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
      addNote: (workId, bookmark, text) => {
        const note: Note = {
          id: crypto.randomUUID(),
          workId,
          bookmark,
          text: text.trim(),
          createdAt: new Date().toISOString(),
        }
        if (!note.text) return
        setState((prev) => ({ ...prev, notes: [note, ...prev.notes] }))
        markActive()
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
      resetAll: () => setState(defaultState),
    }),
    [markActive, ready, state, updateProgress]
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const value = useContext(StoreContext)
  if (!value) {
    throw new Error("useStore must be used within StoreProvider")
  }
  return value
}
