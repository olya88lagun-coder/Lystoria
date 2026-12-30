"use client"

import { useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { WorkShelfButton } from "./work-shelf-button"
import { ArrowRight, ArrowUpRight, Bookmark as Ribbon, Feather } from "lucide-react"
import { annaChapters, annaChapterCount, annaParts } from "@/lib/anna-chapters"
import { getAuthorForWork } from "@/lib/authors"
import { mediaUrl } from "@/lib/media-url"
import { annaCharactersHref } from "@/lib/story-links"
import { useStore } from "@/lib/store"
import type { Bookmark, Work } from "@/lib/types"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { AnnaJournal } from "./anna-journal"
import { AnnaChapter, AnnaTrail } from "./anna-path"
import { AnnaReader, AnnaWorld } from "./anna-reader"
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
  return <header className="anna-cover">
    <WorkShelfButton work={work} />
    <img src={mediaUrl(work.coverSrc)} fetchPriority="high" alt="Анна в чёрном платье при свете люстр" />
    <div>
      <Link className="anna-kicker" href={`/catalog/books/authors/${author.id}`}>Лев Толстой</Link>
      <h1>Анна <em>Каренина</em></h1>
      <p>Что можно узнать о другом человеке по одному взгляду?</p>
      <button className="anna-action" onClick={() => open("path")}>
        {chapter === annaChapterCount ? "Вернуться к роману" : chapter ? "Продолжить путь" : "Начать путь"} <ArrowRight size={18} />
      </button>
      <Link className="anna-family-link" href={annaCharactersHref}>
        Герои и родственные связи <ArrowUpRight size={16} aria-hidden />
      </Link>
      <span>{!ready ? "Открываем закладку…" : chapter ?
        <><Ribbon size={14} /> {annaChapters[chapter - 1]?.label}</> : "1878  ·  8 частей  ·  239 глав"}</span>
    </div>
  </header>
}

function Path({ chapter, data, ready, saving, onSave, saveError, saved, editOnOpen, work }:
  Pick<EditionProps, "data" | "ready" | "saving" | "onSave" | "saveError" | "saved" | "editOnOpen" | "work"> & { chapter: number }) {
  const [editing, setEditing] = useState(editOnOpen)
  const [draft, setDraft] = useState(chapter || 1)
  const part = annaParts.find(part => draft >= part.start && draft <= part.end) ?? annaParts[0]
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
    <div className="anna-position">
      <div><Ribbon size={17} />{chapter ? annaChapters[chapter - 1]?.label : "Мой путь"}</div>
      <progress max={annaChapterCount} value={chapter} aria-label="Прочитано глав" />
      {chapter > 0 && <button className="anna-link" ref={toggle} aria-expanded={editing}
        disabled={saving} onClick={() => editing ? setEditing(false) : change(chapter)}>Изменить главу</button>}
    </div>
    {!chapter && <div className="anna-start">
      <img src={mediaUrl(work.headerSrc)} alt="Заснеженный перрон в свете фонарей" />
      <h2>С чего начнём?</h2>
      <p>Можно открыть первую главу или сразу указать, где вы уже остановились.</p>
      <div className="anna-inline">
        <button className="anna-action" disabled={!ready || saving} onClick={() => void onSave(1)}>Открыть первую главу <ArrowRight size={17} /></button>
        <button className="anna-link" onClick={() => { setEditing(true); setDraft(1) }}>Я уже читаю</button>
      </div>
    </div>}
    {editing && <form className="anna-picker" onSubmit={event => { event.preventDefault(); void onSave(draft) }}>
      <div>
        <label>Часть<select aria-label="Часть" ref={editor} value={part.start} disabled={saving}
          onChange={event => setDraft(Number(event.target.value))}>
          {annaParts.map(p => <option key={p.start} value={p.start}>{p.label}</option>)}
        </select></label>
        <label>Глава<select aria-label="Глава" value={draft} disabled={saving}
          onChange={event => setDraft(Number(event.target.value))}>
          {part.start === 1 && !!chapter && <option value={0}>К началу</option>}
          {annaChapters.slice(part.start - 1, part.end).map(({ index }) =>
            <option key={index} value={index}>Глава {index - part.start + 1}</option>)}
        </select></label>
      </div>
      {draft < chapter && <p role="status">Поздние материалы скроются. Ваши записи сохранятся.</p>}
      {draft > chapter && <p role="status">Станут доступны материалы ко всем главам вплоть до выбранной.</p>}
      <div>
        <button className="anna-action" disabled={!ready || saving || draft === chapter}>
          {saving ? "Сохраняем…" : chapter ? "Сохранить отметку" : "Открыть выбранную главу"}
        </button>
        {!!chapter && <button type="button" className="anna-link" disabled={saving}
          onClick={() => { setEditing(false); toggle.current?.focus() }}>Отмена</button>}
      </div>
      {saveError && <p role="alert">{saveError}</p>}
    </form>}
    {saved && <span className="sr-only" role="status">{saved}</span>}
    {!chapter && <a className="anna-link" target="_blank" rel="noreferrer" href="https://tolstoy.ru/online/90/18/">Открыть текст романа <ArrowUpRight size={16} /></a>}
    {!!chapter && (!ready ? <p role="status">Открываем главу…</p> : !data ? <WorldAccessGate title="Мой путь" /> : <>
      <div className="book-materials" role="group" aria-label="Материалы к главе">
        <button className="anna-link" onClick={() => open("confusion")}>Разбор главы <ArrowUpRight size={16} /></button>
        <button className="anna-link" onClick={() => open("world")}>Все материалы <ArrowUpRight size={16} /></button>
      </div>
      <AnnaChapter chapter={chapter} data={data} />
      <div className="anna-end">
        {chapter < annaChapterCount ?
          <button className="anna-action" disabled={saving} onClick={() => void onSave(chapter + 1)}>Я прочитал: {annaChapters[chapter].label} <ArrowRight size={17} /></button>
          : <button className="anna-action" onClick={() => open("diary")}>Подвести итог <Feather size={17} /></button>}
      </div>
      <AnnaTrail data={data} />
    </>)}
  </>
}

export function AnnaEdition(props: EditionProps) {
  const { work, data, bookmark, notices, route, item, rating, ready } = props
  const { addNote } = useStore()
  const [editOnOpen, setEditOnOpen] = useState(props.editOnOpen)
  const chapter = bookmark.kind === "chapter" ? bookmark.index : 0
  const waiting = !ready ? <p role="status">Открываем материалы…</p> :
    !data ? <WorldAccessGate title="Мир книги" /> : null
  return <article className="work-page master-book school-book anna-edition" data-edition={work.id}>
    <ReadingScreens title={work.title} route={route} item={item} notices={notices} pages={{
      cover: <Cover work={work} chapter={chapter} ready={ready} />,
      path: <Path {...props} chapter={chapter} key={chapter} editOnOpen={editOnOpen}
        onSave={index => { setEditOnOpen(false); return props.onSave(index) }} />,
      world: waiting ?? (data && <AnnaWorld data={data} />),
      diary: <AnnaJournal data={data} bookmark={bookmark} tools={<>
        {data?.education && !!chapter && <details className="anna-fold">
          <summary>Мастерская сочинения</summary>
          <SchoolComposition key={chapter} workId={work.id} education={data.education}
            onSave={text => addNote(work.id, bookmark, text)} />
        </details>}
        {rating}
      </>} />,
    }} detail={waiting ?? (route.detail && data && <AnnaReader key={`${route.detail}:${item}:${chapter}`}
      tool={route.detail} item={item} data={data} work={work} bookmark={bookmark} />)} />
  </article>
}
