"use client"

import { useState, type ReactNode } from "react"
import { ChevronDown } from "lucide-react"
import { useAccess } from "@/lib/access-context"
import { BRAND_MASCOT_SMALL_SRC } from "@/lib/brand"
import type { DiscussionSubject } from "@/lib/discussion-target"
import { moonChapterLabel } from "@/lib/master-book-chapters"
import { mediaUrl } from "@/lib/media-url"
import { moonTopics } from "@/lib/moon-conversation"
import type { WorldClientPayload } from "@/lib/world-payload-types"

export function MoonConversation({ data, subject, recap, clear, children }: {
  data: WorldClientPayload; subject: DiscussionSubject | null; recap?: boolean
  clear?: () => void; children: ReactNode
}) {
  const { guest, status } = useAccess()
  const [selected, setSelected] = useState(recap ? "recap" : "")
  const page = data.masterFocus?.at(-1)
  if (!page) return null
  const topics = moonTopics(data, subject)
  return <div className="moon-conversation">
    <header>
      <img src={mediaUrl(BRAND_MASCOT_SMALL_SRC)} width={72} height={72} alt="" />
      <div><p>{moonChapterLabel(page.chapter)}</p><h2>Беседа с лисом</h2></div>
    </header>
    <div className="moon-dialogue">
      {subject ? <div className="moon-subject">
        <strong>{subject.label}</strong>
        {clear && <button type="button" onClick={clear}>К разговору о книге</button>}
      </div> : <p>Помните «{page.title}»? Давайте разберём, что случилось к вашей закладке.</p>}
      <div className="moon-questions">
        {topics.map(({ id, title, text, question }) => <div key={id}>
          <button type="button" aria-expanded={selected === id}
            onClick={() => setSelected(selected === id ? "" : id)}>
            {title}<ChevronDown size={17} aria-hidden="true" />
          </button>
          {selected === id && <div className="moon-reply">
            <p>{text}</p>{question && <p><em>{question}</em></p>}
          </div>}
        </div>)}
      </div>
      {guest || status !== "ok" ? <p className="moon-signin">
        {guest ? "Для своего вопроса войдите через меню в шапке. Готовые разборы выше доступны без входа." :
          "Личная беседа пока недоступна. Можно открыть готовые разборы выше."}
      </p> : children}
    </div>
  </div>
}
