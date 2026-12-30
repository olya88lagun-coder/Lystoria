"use client"

import { useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { WorkShelfButton } from "./work-shelf-button"
import { ArrowRight, ArrowUpRight, Bookmark as Ribbon, Feather } from "lucide-react"
import { moonChapters, moonChapterCount, moonParts } from "@/lib/master-book-chapters"
import { lessonHref, masterCharactersHref } from "@/lib/story-links"
import { getAuthorForWork } from "@/lib/authors"
import { mediaUrl } from "@/lib/media-url"
import { useStore } from "@/lib/store"
import type { Bookmark, Work } from "@/lib/types"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { MoonJournal } from "./master-book-journal"
import { MoonChapter, MoonTrail } from "./master-book-path"
import { MoonReader } from "./master-book-reader"
import { MoonWorld } from "./master-book-world"
import { MoonDesk } from "./master-book-ask"
import { openReadingView as open, readingRoute, ReadingScreens } from "./reading-screens"
import { SchoolComposition } from "./school-composition"
import { WorldAccessGate } from "./world-access-gate"

type EditionProps = {
  work: Work; bookmark: Bookmark; data?: WorldClientPayload
  route: ReturnType<typeof readingRoute>; item?: string; editOnOpen: boolean
  rating: ReactNode; notices: ReactNode; ready: boolean; saving: boolean
  onSave: (index: number) => Promise<void>; saveError: string; saved: string
}

function Cover({ work, chapter, ready }: { work: Work; chapter: number; ready: boolean }) {
  const author = getAuthorForWork(work.id)!
  return <header className="moon-cover">
    <WorkShelfButton work={work} />
    <img
      src={mediaUrl("/places/master-and-margarita/header-1536.webp")}
      srcSet={`${mediaUrl("/places/master-and-margarita/header-768.webp")} 768w, ${mediaUrl("/places/master-and-margarita/header-1536.webp")} 1536w`}
      sizes="100vw"
      fetchPriority="high"
      alt="Патриаршие пруды в сумерках"
    />
    <div>
      <Link className="moon-kicker" href={`/catalog/books/authors/${author.id}`}>Михаил Булгаков</Link>
      <h1>Мастер <em>и Маргарита</em></h1>
      <p>Вы бы захотели узнать своё будущее?</p>
      <button className="moon-action" disabled={!ready} onClick={() => open("path")}>
        {chapter === moonChapterCount ? "Вернуться к роману" : chapter ? "Продолжить путь" : "Начать путь"} <ArrowRight size={18} />
      </button>
      <nav className="moon-shortcuts" aria-label="Справка к роману">
        <Link href={masterCharactersHref}>Герои и связи</Link>
        <Link href={lessonHref(work.id)}>К первой главе</Link>
      </nav>
      <span>{!ready ? "Открываем закладку…" : chapter ?
        <><Ribbon size={14} /> {moonChapters[chapter - 1]?.label}</> : "1967  ·  2 части и эпилог  ·  32 главы"}</span>
    </div>
  </header>
}

function Path({ chapter, data, ready, saving, onSave, saveError, saved, editOnOpen, work }:
  Pick<EditionProps, "data" | "ready" | "saving" | "onSave" | "saveError" | "saved" | "editOnOpen" | "work"> & { chapter: number }) {
  const [editing, setEditing] = useState(editOnOpen)
  const [draft, setDraft] = useState(chapter || 1)
  const part = moonParts.find(part => draft >= part.start && draft <= part.end) ?? moonParts[0]
  const editor = useRef<HTMLSelectElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  function change(index: number) {
    setDraft(index)
    setEditing(true)
    requestAnimationFrame(() => {
      editor.current?.focus({ preventScroll: true })
      editor.current?.scrollIntoView({ block: "center" })
    })
  }
  return <>
    <div className="moon-position">
      <div><Ribbon size={17} />{chapter ? moonChapters[chapter - 1]?.label : "Мой путь"}</div>
      <progress max={moonChapterCount} value={chapter} aria-label="Прочитано глав" />
      {chapter > 0 && <button className="moon-link" ref={toggle} aria-expanded={editing}
        disabled={saving} onClick={() => editing ? setEditing(false) : change(chapter)}>Изменить главу</button>}
    </div>
    {!chapter && <div className="moon-start">
      <img src={mediaUrl(work.headerSrc)} alt="Патриаршие пруды вечером" />
      <h2>С чего начнём?</h2>
      <p>Можно открыть первую главу или сразу указать, где вы уже остановились.</p>
      <div className="moon-inline">
        <button className="moon-action" disabled={!ready || saving} onClick={() => void onSave(1)}>Открыть первую главу <ArrowRight size={17} /></button>
        <button className="moon-link" onClick={() => { setEditing(true); setDraft(1) }}>Я уже читаю</button>
      </div>
    </div>}
    {editing && <form className="moon-picker" onSubmit={event => { event.preventDefault(); void onSave(draft) }}>
      <div>
        <label>Часть<select aria-label="Часть" ref={editor} value={part.start} disabled={saving}
          onChange={event => setDraft(Number(event.target.value))}>
          {moonParts.map(p => <option key={p.start} value={p.start}>{p.label}</option>)}
        </select></label>
        <label>Глава<select aria-label="Глава" value={draft} disabled={saving}
          onChange={event => setDraft(Number(event.target.value))}>
          {part.start === 1 && !!chapter && <option value={0}>К началу</option>}
          {moonChapters.slice(part.start - 1, part.end).map(({ index }) =>
            <option key={index} value={index}>{part.label === "Эпилог" ? "Эпилог" : `Глава ${index - part.start + 1}`}</option>)}
        </select></label>
      </div>
      {draft < chapter && <p role="status">Поздние материалы скроются. Ваши записи сохранятся.</p>}
      {draft > chapter && <p role="status">Откроется всё до главы «{moonChapters[draft - 1].label}».</p>}
      <div>
        <button className="moon-action" disabled={!ready || saving || draft === chapter}>
          {saving ? "Сохраняем…" : chapter ? "Сохранить отметку" : "Открыть выбранную главу"}
        </button>
        {!!chapter && <button type="button" className="moon-link" disabled={saving}
          onClick={() => { setEditing(false); toggle.current?.focus() }}>Отмена</button>}
      </div>
      {saveError && <p role="alert">{saveError}</p>}
    </form>}
    {saved && <span className="sr-only" role="status">{saved}</span>}
    {!chapter && <a className="moon-link" target="_blank" rel="noreferrer" href="https://m-bulgakov.ru/sochineniya/master-i-margarita-okonchatelnaya-redakciya">Открыть текст романа <ArrowUpRight size={16} /></a>}
    {!!chapter && (!ready ? <p role="status">Открываем главу…</p> : !data ? <WorldAccessGate title="Мой путь" /> : <>
      <div className="book-materials" role="group" aria-label="Материалы к главе">
        <button className="moon-link" onClick={() => open("confusion")}>Разбор главы <ArrowUpRight size={16} /></button>
        <button className="moon-link" onClick={() => open("world")}>Все материалы <ArrowUpRight size={16} /></button>
      </div>
      <MoonChapter chapter={chapter} data={data} />
      <div className="moon-end">
        {chapter < moonChapterCount ?
          <button className="moon-action" disabled={saving} onClick={() => void onSave(chapter + 1)}>Я прочитал: {moonChapters[chapter].label} <ArrowRight size={17} /></button>
          : <button className="moon-action" onClick={() => open("diary")}>Подвести итог <Feather size={17} /></button>}
      </div>
      <MoonTrail data={data} />
    </>)}
  </>
}

export function MoonEdition(props: EditionProps) {
  const { work, data, bookmark, notices, route, item, rating, ready } = props
  const { addNote } = useStore()
  const [editOnOpen, setEditOnOpen] = useState(props.editOnOpen)
  const chapter = bookmark.kind === "chapter" ? bookmark.index : 0
  const waiting = !ready ? <p role="status">Открываем материалы…</p> :
    !data ? <WorldAccessGate title="Мир книги" /> : null
  return <article className="work-page master-book school-book moon-edition" data-edition={work.id}>
    <MoonDesk work={work} bookmark={bookmark}>
    <ReadingScreens title={work.title} route={route} item={item} notices={notices} pages={{
      cover: <Cover work={work} chapter={chapter} ready={ready} />,
      path: <Path {...props} chapter={chapter} key={chapter} editOnOpen={editOnOpen}
        onSave={index => { setEditOnOpen(false); return props.onSave(index) }} />,
      world: waiting ?? (data && <MoonWorld data={data} />),
      diary: <MoonJournal data={data} bookmark={bookmark} tools={<>
        {data?.education && !!chapter && <details className="moon-fold">
          <summary>Мастерская сочинения</summary>
          <SchoolComposition key={chapter} workId={work.id} education={data.education}
            onSave={text => addNote(work.id, bookmark, text)} />
        </details>}
        {rating}
      </>} />,
    }} detail={waiting ?? (route.detail && data && <MoonReader key={`${route.detail}:${item}:${chapter}`}
      tool={route.detail} item={item} data={data} work={work} bookmark={bookmark} />)} />
    </MoonDesk>
  </article>
}
