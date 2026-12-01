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
import { books } from "@/lib/books"
import { defaultState, loadState, saveState, todayKey } from "@/lib/storage"
import type {
  AppState,
  BookProgress,
  BookStatus,
  ChatMessage,
  Note,
  Quote,
} from "@/lib/types"

type StoreValue = {
  ready: boolean
  state: AppState
  getProgress: (bookId: string) => BookProgress
  setStatus: (bookId: string, status: BookStatus) => void
  setChapter: (bookId: string, chapterNumber: number) => void
  setRating: (bookId: string, rating: number | null) => void
  toggleLike: (bookId: string) => void
  addNote: (bookId: string, chapterNumber: number, text: string) => void
  addQuote: (bookId: string, chapterNumber: number, text: string) => void
  addChat: (
    bookId: string,
    role: "user" | "assistant",
    content: string,
    chapterNumber: number
  ) => ChatMessage
  answerWord: (wordId: string, known: boolean) => void
  markActive: () => void
  exportMarkdown: (bookId: string) => string
  resetAll: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

function ensureProgress(
  progress: Record<string, BookProgress>,
  bookId: string
): BookProgress {
  return (
    progress[bookId] ?? {
      bookId,
      status: "want",
      chapterNumber: 0,
      rating: null,
      liked: false,
      lastReadAt: null,
    }
  )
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
    (bookId: string, patch: Partial<BookProgress>) => {
      setState((prev) => {
        const current = ensureProgress(prev.progress, bookId)
        return {
          ...prev,
          progress: {
            ...prev.progress,
            [bookId]: { ...current, ...patch, bookId },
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
      getProgress: (bookId) => ensureProgress(state.progress, bookId),
      setStatus: (bookId, status) => {
        updateProgress(bookId, {
          status,
          lastReadAt: new Date().toISOString(),
          chapterNumber:
            status === "reading"
              ? Math.max(ensureProgress(state.progress, bookId).chapterNumber, 1)
              : ensureProgress(state.progress, bookId).chapterNumber,
        })
        markActive()
      },
      setChapter: (bookId, chapterNumber) => {
        const book = books.find((item) => item.id === bookId)
        const finished = book ? chapterNumber >= book.chapters.length : false
        updateProgress(bookId, {
          chapterNumber,
          status: finished ? "finished" : "reading",
          lastReadAt: new Date().toISOString(),
        })
        markActive()
        if (finished) {
          setState((prev) => ({ ...prev, sparks: prev.sparks + 5 }))
        }
      },
      setRating: (bookId, rating) => updateProgress(bookId, { rating }),
      toggleLike: (bookId) => {
        const current = ensureProgress(state.progress, bookId)
        updateProgress(bookId, { liked: !current.liked })
      },
      addNote: (bookId, chapterNumber, text) => {
        const note: Note = {
          id: crypto.randomUUID(),
          bookId,
          chapterNumber,
          text: text.trim(),
          createdAt: new Date().toISOString(),
        }
        if (!note.text) return
        setState((prev) => ({ ...prev, notes: [note, ...prev.notes] }))
        markActive()
      },
      addQuote: (bookId, chapterNumber, text) => {
        const quote: Quote = {
          id: crypto.randomUUID(),
          bookId,
          chapterNumber,
          text: text.trim(),
          createdAt: new Date().toISOString(),
        }
        if (!quote.text) return
        setState((prev) => ({
          ...prev,
          quotes: [quote, ...prev.quotes],
          sparks: prev.sparks + 1,
        }))
        markActive()
      },
      addChat: (bookId, role, content, chapterNumber) => {
        const message: ChatMessage = {
          id: crypto.randomUUID(),
          bookId,
          role,
          content,
          chapterNumber,
          createdAt: new Date().toISOString(),
        }
        setState((prev) => ({ ...prev, chats: [...prev.chats, message] }))
        if (role === "user") markActive()
        return message
      },
      answerWord: (wordId, known) => {
        setState((prev) => {
          const without = prev.words.filter((item) => item.wordId !== wordId)
          return {
            ...prev,
            words: [
              ...without,
              { wordId, known, answeredAt: new Date().toISOString() },
            ],
            sparks: prev.sparks + (known ? 2 : 0),
          }
        })
        markActive()
      },
      markActive,
      exportMarkdown: (bookId) => {
        const book = books.find((item) => item.id === bookId)
        if (!book) return ""
        const progress = ensureProgress(state.progress, bookId)
        const notes = state.notes.filter((item) => item.bookId === bookId)
        const quotes = state.quotes.filter((item) => item.bookId === bookId)
        const chats = state.chats.filter((item) => item.bookId === bookId)
        return [
          `# ${book.title}`,
          `Автор: ${book.author}`,
          `Прогресс: глава ${progress.chapterNumber} / ${book.chapters.length}`,
          progress.rating ? `Оценка: ${progress.rating}/10` : "",
          "",
          "## Заметки",
          ...notes.map(
            (note) => `- [гл. ${note.chapterNumber}] ${note.text}`
          ),
          "",
          "## Цитаты",
          ...quotes.map(
            (quote) => `> ${quote.text}\n>\n> — гл. ${quote.chapterNumber}`
          ),
          "",
          "## Диалоги с Эхо",
          ...chats.map(
            (message) =>
              `**${message.role === "user" ? "Я" : "Эхо"}** (гл. ${message.chapterNumber}): ${message.content}`
          ),
        ]
          .filter(Boolean)
          .join("\n")
      },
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
