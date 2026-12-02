"use client"

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import type { Bookmark, Work } from "@/lib/types"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { syncBookmarkToServer } from "@/lib/sync-progress"

type WorkWorldValue = {
  ready: boolean
  error: string | null
  payload: WorldClientPayload | null
  refresh: () => Promise<void>
}

const WorkWorldContext = createContext<WorkWorldValue | null>(null)

function bookmarkKey(bookmark: Bookmark): string {
  if (bookmark.kind === "chapter") return `chapter:${bookmark.index}`
  if (bookmark.kind === "episode") {
    return `episode:${bookmark.season}:${bookmark.episode}`
  }
  if (bookmark.kind === "timecode") return `timecode:${bookmark.seconds}`
  return `moment:${bookmark.label}`
}

async function fetchWorldPayload(
  workId: string,
  bookmark: Bookmark
): Promise<WorldClientPayload> {
  const synced = await syncBookmarkToServer(workId, bookmark)
  if (!synced.ok) {
    throw new Error(synced.error)
  }
  const response = await fetch("/api/world", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    // Bookmark is required for anonymous free-world guests; signed-in
    // viewers still load the server-stored boundary and ignore this field.
    body: JSON.stringify({ workId, bookmark }),
  })
  const data = (await response.json()) as WorldClientPayload & {
    error?: string
  }
  if (!response.ok) {
    throw new Error(data.error ?? "Не удалось загрузить мир")
  }
  return data
}

export function WorkWorldProvider({
  work,
  bookmark,
  depthOpen,
  children,
}: {
  work: Work
  bookmark: Bookmark
  /** Re-fetch when access flips so locked → owned unlocks curated layers. */
  depthOpen?: boolean
  children: ReactNode
}) {
  const [payload, setPayload] = useState<WorldClientPayload | null>(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const key = bookmarkKey(bookmark)

  const refresh = useMemo(
    () => async () => {
      try {
        setError(null)
        const next = await fetchWorldPayload(work.id, bookmark)
        setPayload(next)
        setReady(true)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Ошибка загрузки мира")
        setReady(true)
      }
    },
    [work.id, bookmark]
  )

  useEffect(() => {
    let cancelled = false
    setReady(false)
    void fetchWorldPayload(work.id, bookmark)
      .then((next) => {
        if (cancelled) return
        setPayload(next)
        setError(null)
        setReady(true)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : "Ошибка загрузки мира")
        setPayload(null)
        setReady(true)
      })
    return () => {
      cancelled = true
    }
  }, [work.id, key, depthOpen, bookmark])

  const value = useMemo(
    () => ({ ready, error, payload, refresh }),
    [ready, error, payload, refresh]
  )

  return (
    <WorkWorldContext.Provider value={value}>
      {children}
    </WorkWorldContext.Provider>
  )
}

export function useWorkWorld() {
  const value = useContext(WorkWorldContext)
  if (!value) {
    throw new Error("useWorkWorld must be used within WorkWorldProvider")
  }
  return value
}
