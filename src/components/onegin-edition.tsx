"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { WorkShelfButton } from "./work-shelf-button"
import { ArrowRight, ArrowUpRight, Bookmark as Ribbon } from "lucide-react"
import { useStore } from "@/lib/store"
import { SchoolCoverLinks } from "./school-cover-links"
import { mediaUrl } from "@/lib/media-url"
import type { Work, Bookmark } from "@/lib/types"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { getAuthorForWork } from "@/lib/authors"
import { openReadingView as openView, ReadingScreens, readingRoute } from "./reading-screens"
import { OneginOpening } from "./onegin-opening"
import { OneginInvestigation } from "./onegin-investigation"
import { BookWorld } from "./book-world"
import { MoonAsk } from "./master-book-ask"
import { OneginSceneCard } from "./onegin-scene"
import { OneginHeroes } from "./onegin-heroes"
import { SchoolVisualGallery } from "./school-book-chrome"
import { SchoolStudy } from "./school-study"
import { SchoolComposition } from "./school-composition"
import { PersonalBookQuotes } from "./personal-book-quotes"
import { WorkDiary } from "./work-diary"

import "./onegin-edition.css"

const tools = {form:"Строфа и ритм", words:"Словарь", voices:"Разные прочтения", context:"Эпоха и быт", parallels:"Письма и параллели", scenes:"Ключевые сцены"}

function OneginCover({ work, chapter, ready }: { work: Work; chapter: number; ready: boolean }) {
  const author = getAuthorForWork(work.id)!
  return <header className="onegin-cover">
    <WorkShelfButton work={work} />
    <img src={mediaUrl(work.coverSrc)} fetchPriority="high" alt="Зимняя скамья с письмом у освещённой усадьбы" />
    <div>
      <Link className="onegin-kicker" href={`/catalog/books/authors/${author.id}`}>{author.name}</Link>
      <h1>Евгений <em>Онегин</em></h1>
      <p>Что говорит о человеке больше — первая мысль или то, как он поступил?</p>
      <button className="onegin-cover-action" onClick={() => openView("path")} disabled={!ready}>
        {chapter ? "Продолжить" : "Начать знакомство"} <ArrowRight size={18} />
      </button>
      <SchoolCoverLinks workId={work.id} chapter={chapter} ready={ready}>
        <span>{chapter ? <><Ribbon size={14} /> Глава {chapter}</> : "1833  ·  роман в стихах  ·  8 глав"}</span>
      </SchoolCoverLinks>
    </div>
  </header>
}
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
  const scenes = data?.oneginScenes ?? []
  const itemScene = scenes.find(scene => scene.id === item)
  const itemChapter = itemScene?.chapter ?? (item && /^[1-8]$/.test(item) ? Number(item) : 0)
  const viewChapter = itemChapter && itemChapter <= chapter ? itemChapter : chapter
  const chapterScenes = scenes.filter(scene => scene.chapter === viewChapter)
  const selectedScene = itemScene && itemScene.chapter <= chapter ? itemScene : chapterScenes.at(-1)
  const selected = prompts.find(p => p.reading?.chapter === viewChapter) ?? prompts.at(-1)
  const reading = selected?.reading
  const index = reading?.chapter ?? 0
  const tool = route.detail
  const study = tool && Object.hasOwn(tools, tool) ? tool as keyof typeof tools : undefined
  const available = !chapter || (!!edition && !!reading && chapter === prompts.length && scenes.length === chapter * 4)
  const investigation = available && chapter >= 6 ? prompts.find(p => p.reading?.investigation)?.reading : undefined
  const pending = <p role="status">{!ready ? "Открываем материалы…" : "Материалы пока недоступны. Проверьте подключение и повторите загрузку."}</p>
  const records = () => openView("diary")
  const previous = state.notes.filter(note => note.workId === work.id && note.origin === "onegin-opening" &&
    !note.deletedAt && note.bookmark.kind === "chapter" && note.bookmark.index <= chapter)
  const earliest = previous.at(-1)
  const latest = previous[0]
  const latestScene = scenes.at(-1)
  const original = "https://rvb.ru/pushkin/01text/04onegin/01onegin/0836.htm"
  const people = data?.unlocked.characters ?? []
  const lead = people.find(person => latestScene?.people[0] === person.id) ?? people[0]
  const path = <>
    {progress}
    <div id="about-intro" className="onegin-path">
      {chapter > 0 && available && <div className="onegin-chapters" role="group" aria-label="Прочитанные главы">
        <span>Глава</span>
        {prompts.map(p => <button key={p.id} aria-label={p.title} aria-pressed={viewChapter === p.reading?.chapter}
          onClick={() => openView("path", String(p.reading?.chapter))}>{p.reading?.chapter}</button>)}
      </div>}
      {!chapter ? (!ready ? pending : <div className="onegin-spread">
        <figure>
          {route.screen === "path" && !tool && <img src={mediaUrl("/places/eugene-onegin/header-768.webp")} alt="Усадьба за деревьями" />}
          <figcaption>До первой главы</figcaption>
        </figure>
        <OneginOpening key={0} chapter={0} lesson={edition?.stanzaLesson} notes={state.notes}
          onSave={text => addNote(work.id, { kind:"chapter", index: 0, label: "Начало" }, text, "onegin-opening")}
          onRecords={records} />
      </div>) : !available || !selectedScene ? pending : <>
        <div className="onegin-tools onegin-quick-tools" role="group" aria-label="Материалы к главе">
          {index === 6 && investigation?.investigation && <button type="button" onClick={() => openView("investigation")}>{investigation.investigation.title} <ArrowUpRight size={16} aria-hidden="true" /></button>}
          {reading && <button type="button" onClick={() => openView(reading.tool)}>{tools[reading.tool]} <ArrowUpRight size={16} aria-hidden="true" /></button>}
          <button type="button" onClick={() => openView("world")}>Все материалы <ArrowUpRight size={16} aria-hidden="true" /></button>
        </div>
        {index === 1 && !itemScene && <div className="onegin-scene onegin-first-impression">
          <figure>
            {route.screen === "path" && !tool && <img src={mediaUrl("/places/eugene-onegin/first-impression.webp")} alt="Портрет молодого Евгения Онегина" />}
            <figcaption><small>Александр Пушкин</small>Евгений Онегин</figcaption>
          </figure>
          <div>
            <OneginOpening key={index} chapter={index} prompt={selected} lesson={edition?.stanzaLesson} notes={state.notes}
              onSave={text => addNote(work.id, { kind:"chapter", index, label:"Глава 1" }, text, "onegin-opening")}
              onRecords={records} />
          </div>
        </div>}
        <div className="onegin-scene-nav" role="group" aria-label="Сцены главы">
          <span>Сцена</span>
          {chapterScenes.map((scene, sceneIndex) => <button key={scene.id} type="button"
            aria-label={scene.title} aria-pressed={scene.id === selectedScene.id}
            onClick={() => openView("path", scene.id)}>{sceneIndex + 1}</button>)}
        </div>
        <OneginSceneCard key={selectedScene.id} scene={selectedScene} data={data!} scenes={scenes} />
        {(index !== 1 || itemScene) && <details className="onegin-fold">
          <summary>Вопрос главы</summary>
          <OneginOpening key={index} chapter={index} prompt={selected} lesson={edition?.stanzaLesson} notes={state.notes}
            onSave={text => addNote(work.id, { kind:"chapter", index, label: "Глава " + index }, text, "onegin-opening")}
            onRecords={records} />
        </details>}
      </>}
      <div className="onegin-actions">
        {available && selectedScene && <MoonAsk target={{ kind: "scene", id: selectedScene.id }}>Обсудить с лисом</MoonAsk>}
        {!chapter && <button onClick={() => openView("world")}>Исследовать мир книги</button>}
        {!chapter && <button className="onegin-mobile-finish" disabled={!ready || saving} onClick={() => onChoose(8)}>Уже прочитано · все 8 глав</button>}
        {chapter < 8 && <button disabled={!ready || saving} onClick={() => onChoose(chapter + 1)}>
          {chapter ? "Отметить главу " + (chapter + 1) : "Сейчас читаю · выбрать главу"}</button>}
      </div>
    </div>
  </>
  const explore = !chapter ? <div className="onegin-page onegin-world-start">
    <img src={mediaUrl("/places/eugene-onegin/header-768.webp")} alt="Усадьба за деревьями" />
    <h2>Мир книги</h2>
    <p>Отметьте прочитанную главу, чтобы открыть её сцены, героев и места.</p>
    <div className="onegin-tools">
      <button onClick={() => openView("path")}>Начать без спойлеров</button>
      <a href={original} rel="noreferrer" target="_blank">Текст Пушкина · РВБ ↗</a>
    </div>
  </div> : !available || !latestScene || !data ? pending : <BookWorld
    title={work.title} chapter={`Глава ${chapter} из 8`} sceneTitle={latestScene.title}
    target={{ kind: "scene", id: latestScene.id }}
    portrait={lead?.portrait?.imageSrc} map={data.unlocked.places.at(-1)?.imageSrc}
    mapLabel="Места романа" scene={latestScene.image.src} fallback="/places/eugene-onegin/header-768.webp"
    reading={[
      { id: "confusion", label: "Разобрать сцену" },
      { id: "voices", label: tools.voices },
      { id: "parallels", label: tools.parallels },
      ...(investigation?.investigation ? [{ id: "investigation", label: investigation.investigation.title }] : []),
      { id: "practice", label: chapter === 8 ? "Проверить себя" : "Задания по прочитанному" },
    ]}
    reference={[
      { id: "form", label: tools.form },
      { id: "words", label: tools.words },
      { id: "context", label: tools.context },
      { id: "gallery", label: "Галерея" },
      { id: "source", label: "Текст Пушкина · РВБ", href: original },
    ]}
  />
  const diary = <div className="onegin-page">
    <p className="school-eyebrow">Сохраняется в этом браузере</p><h2>Мой дневник</h2>
    <OneginHeroes data={data} bookmark={bookmark} notes={state.notes} />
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
  const sceneDetail = tool === "scenes" ? <div className="onegin-page">
    <h2>Сцены</h2>
    {[...prompts].reverse().map(prompt => {
      const n = prompt.reading!.chapter
      return <details key={n} open={n === chapter} className="onegin-scene-group">
        <summary>{prompt.title}</summary>
        <div className="onegin-shelves">
          {scenes.filter(scene => scene.chapter === n).map(scene =>
            <button key={scene.id} type="button" onClick={() => openView("path", scene.id)}>
              <img src={mediaUrl(scene.image.src)} alt="" loading="lazy" />
              <span>{scene.title} <ArrowUpRight size={16} /></span>
            </button>)}
        </div>
      </details>
    })}
  </div> : null
  return <ReadingScreens route={route} title={work.title} notices={notices} item={item} pages={{
    cover: <OneginCover work={work} chapter={chapter} ready={storeReady} />,
    path, world: explore, diary,
  }} detail={tool === "investigation" ? investigation?.investigation ?
    <OneginInvestigation investigation={investigation.investigation} source={investigation.source} enabled={storeReady}
      onSave={text => addNote(work.id, { kind: "chapter", index: 6, label: "Глава 6" }, text, "onegin-opening")}
      onDiary={records} /> : <p>Этот материал откроется после главы VI.</p> :
    !chapter ? <button onClick={() => openView("path")}>Сначала отметьте прочитанную главу</button> :
    !available || !edition ? pending : tool === "scenes" ? sceneDetail : tool === "gallery" ? <SchoolVisualGallery workId={work.id} chapter={chapter} /> :
    tool === "cast" || tool === "atlas" ? world :
    study || tool === "history" ? <SchoolStudy key={String(tool)+chapter} workId={work.id} education={edition}
      initialTool={study ?? "context"} timeline={data?.unlocked.timeline ?? []} onSave={text => addNote(work.id,bookmark,text)} /> :
    <section id="master-panel-discuss">{conversation}</section>} />
}
