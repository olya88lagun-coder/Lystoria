"use client"

import Link from "next/link"
import { DiscussionDrawer, discussionReturnLabel } from "./discussion-drawer"
import { ArrowRight, MessageCircle } from "lucide-react"
import { useAccess } from "@/lib/access-context"
import { BRAND_MASCOT_SMALL_SRC } from "@/lib/brand"
import { mediaUrl } from "@/lib/media-url"
import { resolveDiscussionTarget, type DiscussionTarget } from "@/lib/discussion-target"
import type { Bookmark, Work, World } from "@/lib/types"
import { WorkAiChat } from "./work-ai-chat"
import { ZoomableImage } from "./zoomable-image"

type Conversation = {
  work: Work
  bookmark: Bookmark
  world: World
  target?: DiscussionTarget
  close?: () => void
}

export function PrestigeConversation({ work, bookmark, world, target, close }: Conversation) {
  const { guest, status } = useAccess()
  const subject = target && resolveDiscussionTarget(world, bookmark, target)
  const scene = subject?.kind === "scene"
  const topics = world.confusionNodes.filter(node => !target || (scene
    ? node.id === subject?.id : subject?.prompts.includes(node.title))).slice(0, 2)
  const content = <div className="pf-fox">
    <div className="pf-fox-heading">
      <img src={mediaUrl(BRAND_MASCOT_SMALL_SRC)} alt="" width={64} height={64} />
      <div><p>«Престиж» · весь фильм</p><h2>Беседа с лисом</h2></div>
    </div>
    <div className="pf-dialogue">
      <h3>{subject?.label ?? "Какая деталь не даёт вам покоя?"}</h3>
      {topics.map(node => <details key={node.id}>
        <summary>{scene ? "Прочитать разбор сцены" : node.title}</summary>
        <p>{node.summary}</p><p><em>{node.discussionQuestion}</em></p>
      </details>)}
      {guest || status !== "ok"
        ? <p className="work-ai-status">{guest ? "Чтобы задать свой вопрос, войдите через профиль." : "Личная беседа пока недоступна."}</p>
        : <WorkAiChat embedded work={work} bookmark={bookmark} feature={scene ? "explain" : "companion"}
            title={subject?.label ?? "Беседа с лисом"} subtitle="" prompts={[]} promptsLabel=""
            emptyHint="Задайте свой вопрос о фильме." placeholder="Ваш вопрос" noBookmarkHint="Подтвердите просмотр."
            showNoWorldBanner={false} discussionTarget={subject ? target : undefined} discussionKey={subject?.key} />}
    </div>
  </div>
  if (!close) return content
  return <DiscussionDrawer className="pf-drawer" close={close}
    label={target ? discussionReturnLabel(target.kind) : "К фильму"}>
    {content}
  </DiscussionDrawer>
}

const shortTitles: Record<string, string> = {
  "three-parts": "Три части фокуса",
  "transported-man": "Перемещение",
  diaries: "Дневники",
  "tesla-machine": "Машина Теслы",
  "water-tank": "Резервуар",
  "cost-of-prestige": "Цена успеха",
  ending: "Развязка",
}

const endingPath = ["transported-man", "tesla-machine", "water-tank", "cost-of-prestige"]

export function PrestigeAnalysis({ world, topicId, explain, ask }: {
  world: World
  topicId: string
  explain: (id: string) => void
  ask: (target: DiscussionTarget) => void
}) {
  const topics = world.confusionNodes
  const topic = topics.find(node => node.id === topicId) ?? topics[0]
  if (!topic) return null
  const nextId = endingPath[endingPath.indexOf(topic.id) + 1]
  const next = (topic.id === "ending" || endingPath.includes(topic.id)) && topics.find(n => n.id === nextId)
  const image = mediaUrl(topic.imageSrc)
  return <div className="pf-analysis">
    <div className="pf-menu">
      <h2>Разбор сцен</h2>
      {topics.map(node => <button key={node.id} aria-pressed={topic.id === node.id} onClick={() => explain(node.id)}>{node.title}</button>)}
      <select aria-label="Выберите разбор" value={topic.id} onChange={e => explain(e.target.value)}>
        {topics.map(node => <option key={node.id} value={node.id}>{shortTitles[node.id] ?? node.title}</option>)}
      </select>
    </div>
    <section className="pf-reading" aria-live="polite">
      <p className="film-eyebrow">Подготовленный разбор · весь фильм</p>
      <h3>{topic.title}</h3>
      {topic.id === "ending" ? <div className="pf-reveal">
        <p>Вспомните, что Сара слышит в признаниях Бордена. Почему одним и тем же словам она верит только в некоторые дни?</p>
        <details>
          <summary>Ещё одна подсказка</summary>
          <p>В начале фильма мальчик видит, как после фокуса появляется птичка. Почему он спрашивает, где её брат?</p>
        </details>
        <details>
          <summary>Раскрыть секрет двух фокусников</summary>
          <p>{topic.summary}</p>
        </details>
      </div> : <p>{topic.summary}</p>}
      {image && <ZoomableImage src={image} width={1200} height={900} alt="Резервуар под сценой"
        className="film-card-zoom" imgClassName="film-level-art" />}
      {topic.discussionQuestion && <blockquote>{topic.discussionQuestion}</blockquote>}
      <button className="pf-ask" onClick={() => ask({ kind: "scene", id: topic.id })}><MessageCircle size={18} />Обсудить с лисом</button>
      {topic.id === "ending" && <aside className="pf-after-credits">
        <h4>А что заметил тот, кто сидел рядом?</h4>
        <p>Ответьте по очереди на одном телефоне. Когда оба сделают выбор, Лис покажет ваши ответы.</p>
        <Link className="pf-link" href="/together">Сыграть пробный раунд бесплатно <ArrowRight size={18} aria-hidden /></Link>
      </aside>}
      {next && <button className="pf-next" onClick={() => explain(next.id)}>Дальше · {next.title}<ArrowRight size={18} /></button>}
    </section>
  </div>
}
