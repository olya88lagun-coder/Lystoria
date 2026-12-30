"use client"

import { useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { WorkShelfButton } from "./work-shelf-button"
import { ArrowRight, ArrowUpRight, Bookmark as Ribbon, Feather } from "lucide-react"
import { soulsChapters, soulsChapterCount, soulsParts } from "@/lib/souls-chapters"
import { getAuthorForWork } from "@/lib/authors"
import { soulsCharactersHref } from "@/lib/story-links"
import { mediaUrl } from "@/lib/media-url"
import { useStore } from "@/lib/store"
import type { Bookmark, Work } from "@/lib/types"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { SoulsJournal } from "./souls-journal"
import { SoulsChapter, SoulsTrail } from "./souls-path"
import { SoulsReader, SoulsWorld } from "./souls-reader"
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
  return <header className="souls-cover">
    <WorkShelfButton work={work} />
    <img src={mediaUrl(work.coverSrc)} fetchPriority="high" alt="Бричка въезжает в губернский город" />
    <div>
      <Link className="souls-kicker" href={`/catalog/books/authors/${author.id}`}>Николай Гоголь</Link>
      <h1>Мёртвые <em>души</em></h1>
      <p>Что рассказчик показывает крупно — и что оставляет неназванным?</p>
      <button className="souls-action" onClick={() => open("path")}>
        {chapter === soulsChapterCount ? "Вернуться к поэме" : chapter ? "Продолжить путь" : "Начать путь"} <ArrowRight size={18} />
      </button>
      <Link className="souls-people-link" href={soulsCharactersHref}>Герои и связи <ArrowUpRight size={16} aria-hidden /></Link>
      <span>{!ready ? "Открываем закладку…" : chapter ?
        <><Ribbon size={14} /> {soulsChapters[chapter - 1]?.label}</> : "1842  ·  том первый  ·  11 глав"}</span>
    </div>
  </header>
}

function Path({ chapter, data, ready, saving, onSave, saveError, saved, editOnOpen, work, item }:
  Pick<EditionProps, "data" | "ready" | "saving" | "onSave" | "saveError" | "saved" | "editOnOpen" | "work" | "item"> & { chapter: number }) {
  const [editing, setEditing] = useState(editOnOpen)
  const [draft, setDraft] = useState(chapter || 1)
  const part = soulsParts.find(part => draft >= part.start && draft <= part.end) ?? soulsParts[0]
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
    <div className="souls-position">
      <div><Ribbon size={17} />{chapter ? soulsChapters[chapter - 1]?.label : "Мой путь"}</div>
      <progress max={soulsChapterCount} value={chapter} aria-label="Прочитано глав" />
      {chapter > 0 && <button className="souls-link" ref={toggle} aria-expanded={editing}
        disabled={saving} onClick={() => editing ? setEditing(false) : change(chapter)}>Изменить главу</button>}
    </div>
    {!chapter && <div className="souls-start">
      <img src={mediaUrl(work.headerSrc)} alt="Бричка у губернской гостиницы" />
      <h2>С чего начнём?</h2>
      <p>Можно открыть первую главу или сразу указать, где вы уже остановились.</p>
      <div className="souls-inline">
        <button className="souls-action" disabled={!ready || saving} onClick={() => void onSave(1)}>Открыть первую главу <ArrowRight size={17} /></button>
        <button className="souls-link" onClick={() => { setEditing(true); setDraft(1) }}>Я уже читаю</button>
      </div>
    </div>}
    {editing && <form className="souls-picker" onSubmit={event => { event.preventDefault(); void onSave(draft) }}>
      <div>
        <label>Часть<select aria-label="Часть" ref={editor} value={part.start} disabled={saving}
          onChange={event => setDraft(Number(event.target.value))}>
          {soulsParts.map(p => <option key={p.start} value={p.start}>{p.label}</option>)}
        </select></label>
        <label>Глава<select aria-label="Глава" value={draft} disabled={saving}
          onChange={event => setDraft(Number(event.target.value))}>
          {part.start === 1 && !!chapter && <option value={0}>К началу</option>}
          {soulsChapters.slice(part.start - 1, part.end).map(({ index }) =>
            <option key={index} value={index}>Глава {index - part.start + 1}</option>)}
        </select></label>
      </div>
      {draft < chapter && <p role="status">Поздние материалы скроются. Ваши записи сохранятся.</p>}
      {draft > chapter && <p role="status">Откроется всё до главы «{soulsChapters[draft - 1].label}».</p>}
      <div>
        <button className="souls-action" disabled={!ready || saving || draft === chapter}>
          {saving ? "Сохраняем…" : chapter ? "Сохранить отметку" : "Открыть выбранную главу"}
        </button>
        {!!chapter && <button type="button" className="souls-link" disabled={saving}
          onClick={() => { setEditing(false); toggle.current?.focus() }}>Отмена</button>}
      </div>
      {saveError && <p role="alert">{saveError}</p>}
    </form>}
    {saved && <span className="sr-only" role="status">{saved}</span>}
    {!chapter && <a className="souls-link" target="_blank" rel="noreferrer" href="https://ru.wikisource.org/wiki/Мёртвые_души_(Гоголь)">Открыть текст поэмы <ArrowUpRight size={16} /></a>}
    {!!chapter && (!ready ? <p role="status">Открываем главу…</p> : !data ? <WorldAccessGate title="Мой путь" /> : <>
      <div className="book-materials" role="group" aria-label="Материалы к главе">
        <button className="souls-link" onClick={() => open("confusion")}>Разбор главы <ArrowUpRight size={16} /></button>
        <button className="souls-link" onClick={() => open("world")}>Все материалы <ArrowUpRight size={16} /></button>
      </div>
      <SoulsChapter chapter={chapter} data={data} sceneId={item} />
      <div className="souls-end">
        {chapter < soulsChapterCount ?
          <button className="souls-action" disabled={saving} onClick={() => void onSave(chapter + 1)}>Я прочитал: {soulsChapters[chapter].label} <ArrowRight size={17} /></button>
          : <button className="souls-action" onClick={() => open("diary")}>Подвести итог <Feather size={17} /></button>}
      </div>
      <SoulsTrail data={data} />
    </>)}
  </>
}

export function SoulsEdition(props: EditionProps) {
  const { work, data, bookmark, notices, route, item, rating, ready } = props
  const { addNote } = useStore()
  const [editOnOpen, setEditOnOpen] = useState(props.editOnOpen)
  const chapter = bookmark.kind === "chapter" ? bookmark.index : 0
  const waiting = !ready ? <p role="status">Открываем материалы…</p> :
    !data ? <WorldAccessGate title="Мир книги" /> : null
  return <article className="work-page master-book school-book souls-edition" data-edition={work.id}>
    <ReadingScreens title={work.title} route={route} item={item} notices={notices} pages={{
      cover: <Cover work={work} chapter={chapter} ready={ready} />,
      path: <Path {...props} chapter={chapter} key={chapter} editOnOpen={editOnOpen}
        onSave={index => { setEditOnOpen(false); return props.onSave(index) }} />,
      world: waiting ?? (data && <SoulsWorld data={data} />),
      diary: <SoulsJournal data={data} bookmark={bookmark} tools={<>
        {data?.education && !!chapter && <details className="souls-fold">
          <summary>Мастерская сочинения</summary>
          <SchoolComposition key={chapter} workId={work.id} education={data.education}
            onSave={text => addNote(work.id, bookmark, text)} />
        </details>}
        {rating}
      </>} />,
    }} detail={waiting ?? (route.detail && data && <SoulsReader key={`${route.detail}:${item}:${chapter}`}
      tool={route.detail} item={item} data={data} work={work} bookmark={bookmark} />)} />
  </article>
}
