"use client"

import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { X } from "lucide-react"
import { trackStory } from "@/lib/story-events"
import type { Bookmark, Work } from "@/lib/types"
import type { DiscussionTarget } from "@/lib/discussion-target"
import { WorkCompanion } from "./work-companion"

type Request = { target?: DiscussionTarget; recap?: boolean }
const AskContext = createContext<((request: Request) => void) | null>(null)

export function MoonAsk({ target, recap, children, className }: Request & { children: ReactNode; className?: string }) {
  const ask = useContext(AskContext)
  return <button type="button" className={className} aria-haspopup="dialog" onClick={() => {
    trackStory("fox_open")
    ask?.({ target, recap })
  }}>{children}</button>
}

function FoxDrawer({ work, bookmark, request, close, clear }: {
  work: Work; bookmark: Bookmark; request: Request; close: () => void; clear: () => void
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
  function dismiss() {
    dialog.current?.close()
    close()
  }
  return <dialog ref={dialog} aria-label="Беседа с лисом" className="moon-drawer"
    onCancel={dismiss} onClick={event => { if (event.target === event.currentTarget) dismiss() }}>
    <div>
      <div className="moon-drawer-bar">
        <span>{work.title}</span>
        <button type="button" onClick={dismiss} aria-label="Закрыть беседу"><X size={22} /></button>
      </div>
      <WorkCompanion work={work} bookmark={bookmark} discussionTarget={request.target}
        recap={request.recap} onClearSubject={clear} />
    </div>
  </dialog>
}

// Keep the calling screen (including unsaved reflections and the map) mounted.
type Discuss = (target?: DiscussionTarget | null) => void
export function MoonDesk({ work, bookmark, children }: {
  work: Work; bookmark: Bookmark; children: ReactNode | ((discuss: Discuss) => ReactNode)
}) {
  const [request, setRequest] = useState<Request | null>(null)
  return <AskContext.Provider value={setRequest}>
    {typeof children === "function" ? children(target => {
      trackStory("fox_open")
      setRequest({ target: target ?? undefined })
    }) : children}
    {request && <FoxDrawer work={work} bookmark={bookmark} request={request}
      clear={() => setRequest({})} close={() => setRequest(null)} />}
  </AskContext.Provider>
}
