"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { ArrowLeft, X } from "lucide-react"
import type { DiscussionTarget } from "@/lib/discussion-target"
import "./discussion-drawer.css"

export function discussionReturnLabel(kind?: DiscussionTarget["kind"]) {
  if (kind === "character") return "К герою"
  if (kind === "place") return "К месту"
  if (kind === "scene") return "К сцене"
  return "Назад"
}

// Keep the subject in memory. The browser only needs an opaque marker, never
// a spoiler, chat text or a bookmark. Open on a click, not on a StrictMode mount.
export function useDiscussionDrawer<T>(scope?: string) {
  const [request, setRequest] = useState<T | null>(null)
  const entry = useRef<{ key: string; href: string; request: T } | null>(null)
  const closing = useRef(false)

  useEffect(() => {
    if (!scope) return
    function restore() {
      const saved = entry.current
      if (!saved) return
      closing.current = false
      if (saved.href !== window.location.href) entry.current = null
      setRequest(entry.current && window.history.state?.storyDiscussion === saved.key ? saved.request : null)
    }
    window.addEventListener("popstate", restore)
    return () => {
      window.removeEventListener("popstate", restore)
      entry.current = null
    }
  }, [scope])

  function open(next: T) {
    closing.current = false
    if (scope) {
      const key = crypto.randomUUID?.() ?? String(performance.now())
      const href = window.location.href
      window.history.pushState({ storyDiscussion: key }, "", href)
      entry.current = { key, href, request: next }
    }
    setRequest(next)
  }

  const close = useCallback(() => {
    if (closing.current) return
    if (entry.current && window.history.state?.storyDiscussion === entry.current.key) {
      closing.current = true
      window.history.back()
    } else {
      setRequest(null)
    }
  }, [])

  return { request, open, close }
}

export function DiscussionDrawer({ className, label, close, children }: {
  className: string
  label: string
  close: () => void
  children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const el = dialog.current!
    const trigger = document.activeElement
    el.showModal()
    return () => {
      el.close()
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true })
    }
  }, [])
  return <dialog ref={dialog} className={`story-discussion ${className}`} aria-label="Беседа с лисом"
    onCancel={event => { event.preventDefault(); close() }}
    onClick={event => { if (event.target === event.currentTarget) close() }}>
    <header className="discussion-return">
      <button type="button" onClick={close}><ArrowLeft size={18} aria-hidden />{label}</button>
      <button type="button" onClick={close} aria-label="Закрыть беседу"><X size={22} aria-hidden /></button>
    </header>
    {children}
  </dialog>
}
