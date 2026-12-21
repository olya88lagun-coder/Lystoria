"use client"

import { useState } from "react"
import { ArrowRight, ArrowUpRight, Feather } from "lucide-react"
import type { Bookmark } from "@/lib/types"
import type { DiscussionTarget } from "@/lib/discussion-target"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import type { OpenLeaf } from "@/lib/worlds/master-leaf"
import { getWork } from "@/lib/works"
import { useStore } from "@/lib/store"
import { mediaUrl } from "@/lib/media-url"
import { openReadingView as openView } from "./reading-screens"
import { ReadingReflection } from "./reading-reflection"
import { SchoolStudy } from "./school-study"
import { WorkActivitiesQuiz } from "./work-activities-quiz"
import { WorkAiChat } from "./work-ai-chat"
import { ZoomableImage } from "./zoomable-image"
import { SaveKeepsake } from "./master-journal"
import { MasterPictures } from "./master-pictures"
import { chapterName } from "./master-trail"

const work = getWork("master-and-margarita")!
const labels: Record<string, string> = {
  scenes: "Ключевые сцены", voices: "Скрытые смыслы", confusion: "Разобрать сцену",
  practice: "Проверить себя", context: "Эпоха и быт",
}

function position(index: number): Bookmark {
  return { kind: "chapter", index, label: chapterName(index) }
}

function Exercise({ leaf }: { leaf: OpenLeaf }) {
  const { state, ready, addNote } = useStore()
  const [draft, setDraft] = useState("")
  const entry = `${leaf.task}\n\n${draft.trim()}`
  const last = state.notes.find(note => !note.deletedAt && note.workId === work.id &&
    note.bookmark.kind === "chapter" && note.bookmark.index === leaf.chapter && note.text.startsWith(`${leaf.task}\n\n`))
  return <>
    <details className="folio-hint"><summary>Подсказка</summary><p>{leaf.hint}</p></details>
    {last && <details className="folio-hint"><summary>Мой прошлый ответ</summary><p>{last.text.slice(leaf.task.length).trim()}</p></details>}
    <textarea aria-label="Мой ответ" placeholder="Мой ответ…" rows={3} value={draft} onChange={e => setDraft(e.target.value)} />
    {last?.text === entry ?
      <button className="reading-link" onClick={() => openView("diary")}>В дневнике <ArrowUpRight size={16} /></button> :
      <button className="edition-action" disabled={!ready || !draft.trim()} onClick={() => addNote(work.id, position(leaf.chapter), entry)}>
        <Feather size={16} />Сохранить ответ
      </button>}
  </>
}

export function MasterReader({ tool, item, bookmark, data, onDiscuss }: {
  tool: string; item?: string; bookmark: Bookmark; data: WorldClientPayload
  onDiscuss: (target: DiscussionTarget) => void
}) {
  const { addNote } = useStore()
  const { leaves = [], unlocked, education } = data
  const leaf = leaves.find(l => String(l.chapter) === item) ?? leaves.at(-1)
  if (!leaf || !data.depth || bookmark.kind !== "chapter" || leaves.at(-1)?.chapter !== bookmark.index) return null
  if (tool === "cast" || tool === "atlas" || tool === "gallery") {
    return <MasterPictures tool={tool} item={item} bookmark={bookmark} data={data} onDiscuss={onDiscuss} />
  }
  const study = education && (tool === "scenes" || tool === "voices" || tool === "context" ||
    tool === "words" || tool === "form" || tool === "parallels") &&
    <SchoolStudy initialTool={tool} workId={data.workId} education={education} timeline={unlocked.timeline}
      characters={unlocked.characters} places={unlocked.places} onSave={text => addNote(work.id, bookmark, text)} />
  if (tool === "words" || tool === "form" || tool === "parallels") return study

  const page = tool === "quiz" ? "practice" : tool
  const { chapter } = leaf
  const place = unlocked.places.find(p => p.id === leaf.placeId)
  const person = unlocked.characters.find(c => c.id === leaf.person)
  const src = mediaUrl(place?.imageSrc)
  const topics = unlocked.confusionNodes.filter(t => t.unlockedAt.kind === "chapter" && t.unlockedAt.index === chapter).reverse()
  const title = page === "confusion" ? topics[0]?.title : page === "practice" ? leaf.task :
    page === "context" ? leaf.eraTitle : leaf.title
  const next = page === "scenes" ? "voices" : page === "voices" ? "practice" : "scenes"
  return <article className="folio" data-leaf={chapter} data-reading={page}>
    <header className="folio-bar">
      <p className="edition-kicker">{labels[page]}</p>
      <select aria-label="Открыть другую прочитанную главу" value={chapter} onChange={e => openView(page, e.target.value)}>
        {leaves.map(l => <option key={l.chapter} value={l.chapter}>{chapterName(l.chapter)}</option>)}
      </select>
    </header>
    {page === "voices" ? <ReadingReflection work={work} bookmark={position(chapter)}
      label={leaf.title} onRecords={() => openView("diary")}
      illustration={person?.portrait?.imageSrc ? { src: person.portrait.imageSrc, alt: person.name } : undefined}
      scene={{ chapter, context: leaf.observation, question: leaf.question, choices: [
        { label: leaf.readings[0].label, response: leaf.readings[0].argument },
        { label: leaf.readings[1].label, response: leaf.readings[1].argument },
      ] }} /> :
      <div className="folio-spread">
        {src && place && <figure>
          <ZoomableImage className="folio-art" src={src} alt={place.name} loading="eager" />
          <figcaption><button className="reading-link" onClick={() => openView("atlas", place.id)}>
            {place.name} <ArrowUpRight size={15} />
          </button></figcaption>
        </figure>}
        <div className="folio-copy">
          <h2>{title}</h2>
          {page === "scenes" && <>
            <p>{leaf.observation}</p>
            <p>{leaf.interpretation}</p>
            <SaveKeepsake kind="scene" id={String(chapter)} title={leaf.title} src={place?.imageSrc} chapter={chapter} />
          </>}
          {page === "context" && <p>{leaf.era}</p>}
          {page === "practice" && <Exercise leaf={leaf} />}
          {page === "confusion" && <>
            <p>{topics[0]?.summary}</p>
            {topics.slice(1).map(topic => <details key={topic.id} className="folio-hint">
              <summary>{topic.title}</summary><p>{topic.summary}</p>
            </details>)}
          </>}
        </div>
      </div>}
    <div className="edition-next-step">
      {page === "scenes" ?
        <details className="folio-hint">
          <summary>{leaf.thread ? `Перекличка · ${chapterName(leaf.thread)}` : "Перекличка с эпиграфом"}</summary>
          <p>{leaf.echo}</p>
          {leaf.thread > 0 && <button className="reading-link" onClick={() => openView("scenes", String(leaf.thread))}>
            Вернуться к сцене <ArrowUpRight size={16} />
          </button>}
        </details>
        : <button className="reading-link" onClick={() => openView("diary")}>Дневник <ArrowUpRight size={16} /></button>}
      <button className="edition-action" onClick={() => openView(next, String(chapter))}>{labels[next]} <ArrowRight size={17} /></button>
    </div>
    {page === "confusion" && <details className="folio-more" id="master-panel-discuss">
      <summary>Задать вопрос лису</summary>
      <WorkAiChat work={work} bookmark={bookmark} feature="explain" title="Уточнить деталь"
        prompts={topics.map(t => t.title)} promptsLabel={chapterName(chapter)} placeholder="Что осталось непонятным?"
        subtitle="" emptyHint="" noBookmarkHint="" showNoWorldBanner={false} />
    </details>}
    {study && (page !== "voices" || !!education?.study?.debates.length) &&
      <details className="folio-more">
        <summary>{page === "scenes" ? "Сцены в деталях" : page === "voices" ? "Другие трактовки романа" : "Историческая справка"}</summary>
        {study}
      </details>}
    {page === "practice" && education && (!!education.activities.length || education.quiz) &&
      <details className="folio-more" open={!!education.quiz}>
        <summary>{education.quiz ? "Итоговая викторина и задания" : "Ещё задания по роману"}</summary>
        <WorkActivitiesQuiz education={education} showQuiz={!!education.quiz} />
      </details>}
  </article>
}
