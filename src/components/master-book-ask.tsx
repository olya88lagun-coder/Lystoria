"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import { DiscussionDrawer, discussionReturnLabel, useDiscussionDrawer } from "./discussion-drawer"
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

function FoxDrawer({ work, bookmark, request, close }: {
  work: Work; bookmark: Bookmark; request: Request; close: () => void
}) {
  const [general, setGeneral] = useState(false)
  return <DiscussionDrawer className="moon-drawer"
    label={request.target ? discussionReturnLabel(request.target.kind) : "К книге"} close={close}>
    <div>
      <WorkCompanion work={work} bookmark={bookmark} discussionTarget={general ? undefined : request.target}
        recap={!general && request.recap} onClearSubject={() => setGeneral(true)} />
    </div>
  </DiscussionDrawer>
}

// Keep the calling screen (including unsaved reflections and the map) mounted.
type Discuss = (target?: DiscussionTarget | null) => void
export function MoonDesk({ work, bookmark, children }: {
  work: Work; bookmark: Bookmark; children: ReactNode | ((discuss: Discuss) => ReactNode)
}) {
  const pilot = work.id === "master-and-margarita" || work.id === "eugene-onegin"
  const { request, open, close } = useDiscussionDrawer<Request>(pilot ? work.id : undefined)
  return <AskContext.Provider value={open}>
    {typeof children === "function" ? children(target => {
      trackStory("fox_open")
      open({ target: target ?? undefined })
    }) : children}
    {request && <FoxDrawer work={work} bookmark={bookmark} request={request}
      close={close} />}
  </AskContext.Provider>
}
