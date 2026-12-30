"use client"

import { useState, type ReactNode } from "react"
import { ChevronDown } from "lucide-react"
import { SignInButton } from "./auth-controls"
import { useAccess } from "@/lib/access-context"
import { BRAND_MASCOT_SMALL_SRC } from "@/lib/brand"
import type { DiscussionSubject } from "@/lib/discussion-target"
import { crimeChapterLabel, crimeSceneId } from "@/lib/crime-chapters"
import { moonChapterLabel } from "@/lib/master-book-chapters"
import { mediaUrl } from "@/lib/media-url"
import { latestBookScene, moonTopics } from "@/lib/moon-conversation"
import type { WorldClientPayload } from "@/lib/world-payload-types"

export function MoonConversation({ data, subject, recap, clear, children }: {
  data: WorldClientPayload; subject: DiscussionSubject | null; recap?: boolean
  clear?: () => void; children: ReactNode
}) {
  const { guest, status } = useAccess()
  const [selected, setSelected] = useState(recap ? "recap" : "")
  const page = latestBookScene(data)
  if (!page) return null
  const topics = moonTopics(data, subject)
  const scene = subject?.kind === "scene" ? data.unlocked.confusionNodes.find(t => t.id === subject.id) : null
  const sceneChapter = scene?.unlockedAt.kind === "chapter" ? scene.unlockedAt.index : undefined
  const stanza = subject?.kind === "scene" ? data.oneginScenes?.find(s => s.id === subject.id) : undefined
  const crime = subject?.kind === "scene" && data.crimeFocus?.find(s => crimeSceneId(s.chapter) === subject.id)
  const position = data.workId === "crime-and-punishment" ? crimeChapterLabel(page.chapter)
    : data.workId === "eugene-onegin" ? `Глава ${page.chapter}` : undefined
  const heading = crime ? `${crimeChapterLabel(crime.chapter)} · ${crime.title}`
    : stanza ? `Глава ${stanza.chapter} · ${stanza.title}`
    : sceneChapter && data.masterFocus?.find(p => p.chapter === sceneChapter)?.title
  return <div className="moon-conversation">
    <header>
      <img src={mediaUrl(BRAND_MASCOT_SMALL_SRC)} width={72} height={72} alt="" />
      <div><p>{position ? `Закладка · ${position}` : moonChapterLabel(page.chapter)}</p><h2>Беседа с лисом</h2></div>
    </header>
    <div className="moon-dialogue">
      {subject ? <div className="moon-subject">
        <strong>{heading ?? subject.label}</strong>
        {clear && <button type="button" onClick={clear}>К разговору о книге</button>}
      </div> : <p>Вы остановились на сцене «{page.title}».</p>}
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
        {guest ? <>Готовые разборы выше доступны без входа.{" "}
          <SignInButton className="moon-link">Войти и задать свой вопрос</SignInButton></> :
          "Личная беседа пока недоступна. Можно открыть готовые разборы выше."}
      </p> : children}
    </div>
  </div>
}
