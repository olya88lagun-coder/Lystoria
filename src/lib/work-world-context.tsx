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
import { useStore } from "@/lib/store"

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
  bookmark: Bookmark,
  restore: boolean
): Promise<WorldClientPayload> {
  if (!restore) {
    const synced = await syncBookmarkToServer(workId, bookmark)
    if (!synced.ok) throw new Error(synced.error)
  }
  const response = await fetch("/api/world", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    // Bookmark is required for anonymous free-world guests; signed-in
    // viewers still load the server-stored boundary and ignore this field.
    body: JSON.stringify({ workId, bookmark, ...(restore && { restore: true }) }),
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
  sync = "enabled",
  children,
}: {
  work: Work
  bookmark: Bookmark
  /** Re-fetch when access flips so locked → owned unlocks curated layers. */
  depthOpen?: boolean
  sync?: "pending" | "guest-locked" | "enabled"
  children: ReactNode
}) {
  const { ready: storeReady, state } = useStore()
  // An empty browser has no position to push. Explicit resets have a local record.
  const restore = (work.id === "hero-of-our-time" || work.id === "war-and-peace") && bookmark.kind === "chapter" &&
    bookmark.index === 0 && !state.progress[work.id]
  const [payload, setPayload] = useState<WorldClientPayload | null>(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const key = bookmarkKey(bookmark)

  const refresh = useMemo(
    () => async () => {
      if (!storeReady || sync !== "enabled") return
      try {
        setError(null)
        const next = await fetchWorldPayload(work.id, bookmark, restore)
        setPayload(next)
        setReady(true)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Ошибка загрузки мира")
        setReady(true)
      }
    },
    [storeReady, work.id, bookmark, sync, restore]
  )

  useEffect(() => {
    // The store starts at chapter 0 and only then reads the saved bookmark.
    // Syncing that first zero would overwrite the reader's real place.
    if (!storeReady || sync === "pending") return
    // Guests can keep their own diary. A closed world cannot accept their progress.
    if (sync === "guest-locked") {
      setPayload(null)
      setError(null)
      setReady(true)
      return
    }
    let cancelled = false
    setReady(false)
    void fetchWorldPayload(work.id, bookmark, restore)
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
  }, [storeReady, work.id, key, depthOpen, bookmark, sync, restore])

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
