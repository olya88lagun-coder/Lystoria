"use client"

import type { ReactNode } from "react"
import { ArrowUpRight } from "lucide-react"
import { useStore } from "@/lib/store"
import { mediaUrl } from "@/lib/media-url"
import type { Work, Bookmark } from "@/lib/types"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { getAuthorForWork } from "@/lib/authors"
import { openReadingView as openView, ReadingScreens, readingRoute } from "./reading-screens"
import { OneginOpening } from "./onegin-opening"
import { OneginInvestigation } from "./onegin-investigation"
import { SchoolBookHero, SchoolVisualGallery } from "./school-book-chrome"
import { SchoolStudy } from "./school-study"
import { SchoolComposition } from "./school-composition"
import { PersonalBookQuotes } from "./personal-book-quotes"
import { WorkDiary } from "./work-diary"
import { ZoomableImage } from "./zoomable-image"
import "./onegin-edition.css"

const tools = {form:"Строфа и ритм", words:"Словарь", voices:"Разные прочтения", context:"Эпоха и быт", parallels:"Письма и параллели", scenes:"Ключевые сцены"}
type Props = {
  work: Work; bookmark: Bookmark; item?: string | null; route: ReturnType<typeof readingRoute>
  data?: WorldClientPayload; progress: ReactNode; notices: ReactNode; rating: ReactNode
  world: ReactNode; conversation: ReactNode; ready: boolean; saving: boolean
  onChoose: (index: number) => void
}

export function OneginEdition({ work, bookmark, item, route, data, progress, notices, rating, world, conversation, ready, saving, onChoose }: Props) {
  const { state, addNote, ready: storeReady } = useStore()
  const chapter = bookmark.kind === "chapter" ? bookmark.index : 0
  const edition = data?.education
  const prompts = edition?.compositionStudio.prompts.filter(p => p.reading) ?? []
  const selected = prompts.find(p => String(p.reading?.chapter) === item) ?? prompts.at(-1)
  const reading = selected?.reading
  const index = reading?.chapter ?? 0
  const art = data?.world?.chapterIllustrations?.find(a => a.index === index)
  const place = data?.unlocked.places.find(p => p.id === reading?.placeId)
  const tool = route.detail
  const study = tool && Object.hasOwn(tools, tool) ? tool as keyof typeof tools : undefined
  const available = !chapter || (!!edition && !!reading && chapter === prompts.length)
  const investigation = available && chapter >= 6 ? prompts.find(p => p.reading?.investigation)?.reading : undefined
  const pending = <p role="status">{!ready ? "Открываем материалы…" : "Материалы пока недоступны. Проверьте подключение и повторите загрузку."}</p>
  const records = () => openView("diary")
  const previous = state.notes.filter(note => note.workId === work.id && note.origin === "onegin-opening" &&
    !note.deletedAt && note.bookmark.kind === "chapter" && note.bookmark.index <= chapter)
  const earliest = previous.at(-1)
  const latest = previous[0]
  const path = <>
    {progress}
    <div id="about-intro" className="onegin-path">
      {chapter > 0 && available && <div className="onegin-chapters" role="group" aria-label="Вопросы прочитанных глав">
        <span>Вернуться к вопросу</span>
        {prompts.map(p => <button key={p.id} aria-label={p.title} aria-pressed={selected === p}
          onClick={() => openView("path", String(p.reading?.chapter))}>{p.reading?.chapter}</button>)}
      </div>}
      {!storeReady || !available ? pending : <div className="onegin-spread">
        <figure>
          {route.screen === "path" && !tool && <ZoomableImage
            src={mediaUrl(place?.imageSrc ?? (art ? "/places/eugene-onegin/" + art.src : "/places/eugene-onegin/header-768.webp"))!}
            alt={place?.name ?? art?.alt ?? "Усадьба в сумерках"} loading="eager" />}
          <figcaption>{place?.name ?? art?.alt ?? "Александр Пушкин · роман в стихах"}</figcaption>
        </figure>
        <OneginOpening key={index} chapter={index} prompt={selected} lesson={edition?.stanzaLesson} notes={state.notes}
          onSave={text => addNote(work.id, { kind:"chapter", index, label:index ? "Глава " + index : "Начало" }, text, "onegin-opening")}
          onRecords={records} />
      </div>}
      <div className="onegin-actions">
        {index === 6 && investigation?.investigation && <button onClick={() => openView("investigation")}>{investigation.investigation.title}</button>}
        {reading && <button onClick={() => openView(reading.tool)}>{tools[reading.tool]} <ArrowUpRight size={16}/></button>}
        {chapter > 0 && <button onClick={() => openView("companion")}>Обсудить с лисом</button>}
        <button onClick={() => openView("world")}>Исследовать мир книги</button>
        {!chapter && <button className="onegin-mobile-finish" disabled={!ready || saving} onClick={() => onChoose(8)}>Уже прочитано · все 8 глав</button>}
        {chapter < 8 && <button disabled={!ready || saving} onClick={() => onChoose(chapter + 1)}>
          {chapter ? "Отметить главу " + (chapter + 1) : "Сейчас читаю · выбрать главу"}</button>}
      </div>
    </div>
  </>
  const explore = <div className="onegin-page">
    <p className="school-eyebrow">Мир книги</p><h2>Исследовать роман</h2>
    {investigation?.investigation && <div className="onegin-tools"><button onClick={() => openView("investigation")}>{investigation.investigation.title} <ArrowUpRight size={16}/></button></div>}
    <div className="onegin-tools">
      <a href="https://rvb.ru/pushkin/01text/04onegin/01onegin/0836.htm" rel="noreferrer" target="_blank">Текст Пушкина · РВБ ↗</a>
      {chapter && available ? <>
        <button onClick={() => openView("cast")}>Герои и связи</button>
        <button onClick={() => openView("atlas")}>Места и события</button>
        <button onClick={() => openView("gallery")}>Иллюстрации по главам</button>
        {Object.entries(tools).map(([id,label]) => id === "scenes" && !edition?.study?.scenes.length ? null :
          <button key={id} onClick={() => openView(id)}>{label}</button>)}
        <button onClick={() => openView("companion")}>Поговорить с лисом</button>
        <button onClick={() => openView("confusion")}>Разобрать сцену</button>
        <button onClick={() => openView("practice")}>{chapter === 8 ? "Проверить себя" : "Задания по прочитанному"}</button>
      </> : chapter ? pending : <button onClick={() => openView("path")}>Начать без спойлеров</button>}
    </div>
    {!chapter && <p>Герои, иллюстрации и разборы появятся после первой прочитанной главы.</p>}
  </div>
  const diary = <div className="onegin-page">
    <p className="school-eyebrow">Сохраняется в этом браузере</p><h2>Мой дневник</h2>
    {earliest && latest && latest !== earliest && <details className="school-tools-disclosure">
      <summary>Как менялось моё мнение</summary>
      {[earliest,latest].map(n => <blockquote key={n.id}>{n.text}</blockquote>)}
    </details>}
    <WorkDiary work={work} bookmark={bookmark} title="Мои мысли о книге" showNotes={route.screen === "diary" && !tool} />
    {chapter > 0 && available && edition && <details className="school-tools-disclosure">
      <summary>Мастерская сочинения</summary>
      <SchoolComposition workId={work.id} education={edition} observations={previous}
        onSave={(text,position)=>addNote(work.id,position ?? bookmark,text)} />
    </details>}
    <PersonalBookQuotes workId={work.id} bookmark={bookmark} />
    {rating}
  </div>
  return <ReadingScreens route={route} title={work.title} notices={notices} item={item} pages={{
    cover: <SchoolBookHero work={work} author={getAuthorForWork(work.id)!} chapter={chapter} ready={storeReady} onBegin={() => openView("path")} onExplore={() => openView("world")} />,
    path, world: explore, diary,
  }} detail={tool === "investigation" ? investigation?.investigation ?
    <OneginInvestigation investigation={investigation.investigation} source={investigation.source} enabled={storeReady}
      onSave={text => addNote(work.id, { kind: "chapter", index: 6, label: "Глава 6" }, text, "onegin-opening")}
      onDiary={records} /> : <p>Этот материал откроется после главы VI.</p> :
    !chapter ? <button onClick={() => openView("path")}>Сначала отметьте прочитанную главу</button> :
    !available || !edition ? pending : tool === "gallery" ? <SchoolVisualGallery workId={work.id} chapter={chapter} /> :
    tool === "cast" || tool === "atlas" ? world :
    study || tool === "history" ? <SchoolStudy key={String(tool)+chapter} workId={work.id} education={edition}
      initialTool={study ?? "context"} timeline={data?.unlocked.timeline ?? []} onSave={text => addNote(work.id,bookmark,text)} /> :
    <section id="master-panel-discuss">{conversation}</section>} />
}
