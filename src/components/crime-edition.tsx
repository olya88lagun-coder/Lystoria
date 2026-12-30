"use client"

import { useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { WorkShelfButton } from "./work-shelf-button"
import { ArrowRight, ArrowUpRight, Bookmark as Ribbon, Feather } from "lucide-react"
import { crimeChapters, crimeChapterCount, crimeParts } from "@/lib/crime-chapters"
import { getAuthorForWork } from "@/lib/authors"
import { crimeCharactersHref } from "@/lib/story-links"
import { mediaUrl } from "@/lib/media-url"
import { useStore } from "@/lib/store"
import type { Bookmark, Work } from "@/lib/types"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { MoonDesk } from "./master-book-ask"
import { CrimeJournal } from "./crime-journal"
import { CrimeChapter, CrimeTrail } from "./crime-path"
import { CrimeReader, CrimeWorld } from "./crime-reader"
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
  return <header className="crime-cover">
    <WorkShelfButton work={work} />
    <img src={mediaUrl(work.coverSrc)} fetchPriority="high" alt="Раскольников на мосту, в окне горит свет" />
    <div>
      <Link className="crime-kicker" href={`/catalog/books/authors/${author.id}`}>Фёдор Достоевский</Link>
      <h1>Преступление <em>и наказание</em></h1>
      <p>Что человек говорит вслух — и с чем спорит про себя?</p>
      <button className="crime-action" onClick={() => open("path")}>
        {chapter === crimeChapterCount ? "Вернуться к роману" : chapter ? "Продолжить путь" : "Начать путь"} <ArrowRight size={18} />
      </button>
      <Link className="crime-people-link" href={crimeCharactersHref}>Герои и связи <ArrowUpRight size={16} aria-hidden /></Link>
      <span>{!ready ? "Открываем закладку…" : chapter ?
        <><Ribbon size={14} /> {crimeChapters[chapter - 1]?.label}</> : "1866  ·  6 частей и эпилог  ·  41 глава"}</span>
    </div>
  </header>
}

function Path({ chapter, data, ready, saving, onSave, saveError, saved, editOnOpen, work }:
  Pick<EditionProps, "data" | "ready" | "saving" | "onSave" | "saveError" | "saved" | "editOnOpen" | "work"> & { chapter: number }) {
  const [editing, setEditing] = useState(editOnOpen)
  const [draft, setDraft] = useState(chapter || 1)
  const part = crimeParts.find(part => draft >= part.start && draft <= part.end) ?? crimeParts[0]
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
    <div className="crime-position">
      <div><Ribbon size={17} />{chapter ? crimeChapters[chapter - 1]?.label : "Мой путь"}</div>
      <progress max={crimeChapterCount} value={chapter} aria-label="Прочитано глав" />
      {chapter > 0 && <button className="crime-link" ref={toggle} aria-expanded={editing}
        disabled={saving} onClick={() => editing ? setEditing(false) : change(chapter)}>Изменить главу</button>}
    </div>
    {!chapter && !editing && <div className="crime-start">
      <img src={mediaUrl(work.headerSrc)} alt="Жаркий петербургский двор и лестница" />
      <h2>С чего начнём?</h2>
      <p>Можно открыть первую главу или сразу указать, где вы уже остановились.</p>
      <div className="crime-inline">
        <button className="crime-action" disabled={!ready || saving} onClick={() => void onSave(1)}>Открыть первую главу <ArrowRight size={17} /></button>
        <button className="crime-link" onClick={() => change(1)}>Я уже читаю</button>
      </div>
    </div>}
    {editing && <form className="crime-picker" onSubmit={event => { event.preventDefault(); void onSave(draft) }}>
      {!chapter && <h2>Где вы остановились?</h2>}
      <div>
        <label>Часть<select aria-label="Часть" ref={editor} value={part.start} disabled={saving}
          onChange={event => setDraft(Number(event.target.value))}>
          {crimeParts.map(p => <option key={p.start} value={p.start}>{p.label}</option>)}
        </select></label>
        <label>Глава<select aria-label="Глава" value={draft} disabled={saving}
          onChange={event => setDraft(Number(event.target.value))}>
          {part.start === 1 && !!chapter && <option value={0}>К началу</option>}
          {crimeChapters.slice(part.start - 1, part.end).map(({ index }) =>
            <option key={index} value={index}>Глава {index - part.start + 1}</option>)}
        </select></label>
      </div>
      {draft < chapter && <p role="status">Поздние материалы скроются. Ваши записи сохранятся.</p>}
      {draft > chapter && <p role="status">Откроются материалы по эту главу включительно.</p>}
      <div>
        <button className="crime-action" disabled={!ready || saving || draft === chapter}>
          {saving ? "Сохраняем…" : chapter ? "Сохранить отметку" : "Открыть выбранную главу"}
        </button>
        <button type="button" className="crime-link" disabled={saving}
          onClick={() => { setEditing(false); toggle.current?.focus() }}>Отмена</button>
      </div>
      {saveError && <p role="alert">{saveError}</p>}
    </form>}
    {saved && <span className="sr-only" role="status">{saved}</span>}
    {!chapter && <a className="crime-link" target="_blank" rel="noreferrer" href="https://ilibrary.ru/text/69/index.html">Открыть текст романа <ArrowUpRight size={16} /></a>}
    {!!chapter && (!ready ? <p role="status">Открываем главу…</p> : !data ? <WorldAccessGate title="Мой путь" /> : <>
      <div className="book-materials" role="group" aria-label="Материалы к главе">
        <button className="crime-link" onClick={() => open("confusion")}>Разбор главы <ArrowUpRight size={16} /></button>
        <button className="crime-link" onClick={() => open("world")}>Все материалы <ArrowUpRight size={16} /></button>
      </div>
      <CrimeChapter chapter={chapter} data={data} />
      <div className="crime-end">
        {chapter < crimeChapterCount ?
          <button className="crime-action" disabled={saving} onClick={() => void onSave(chapter + 1)}>Я прочитал: {crimeChapters[chapter].label} <ArrowRight size={17} /></button>
          : <button className="crime-action" onClick={() => open("diary")}>Подвести итог <Feather size={17} /></button>}
      </div>
      <CrimeTrail data={data} />
    </>)}
  </>
}

export function CrimeEdition(props: EditionProps) {
  const { work, data, bookmark, notices, route, item, rating, ready } = props
  const { addNote } = useStore()
  const [editOnOpen, setEditOnOpen] = useState(props.editOnOpen)
  const chapter = bookmark.kind === "chapter" ? bookmark.index : 0
  const waiting = !ready ? <p role="status">Открываем материалы…</p> :
    !data ? <WorldAccessGate title="Мир книги" /> : null
  return <article className="work-page master-book school-book crime-edition" data-edition={work.id}>
    <MoonDesk work={work} bookmark={bookmark}>
      <ReadingScreens title={work.title} route={route} item={item} notices={notices} pages={{
        cover: <Cover work={work} chapter={chapter} ready={ready} />,
        path: <Path {...props} chapter={chapter} key={`${chapter}:${!chapter && item === "choose"}`}
          editOnOpen={editOnOpen || (!chapter && item === "choose")}
          onSave={index => { setEditOnOpen(false); return props.onSave(index) }} />,
        world: waiting ?? (data && <CrimeWorld data={data} />),
        diary: <CrimeJournal data={data} bookmark={bookmark} tools={<>
          {data?.education && !!chapter && <details className="crime-fold">
            <summary>Мастерская сочинения</summary>
            <SchoolComposition key={chapter} workId={work.id} education={data.education}
              onSave={text => addNote(work.id, bookmark, text)} />
          </details>}
          {rating}
        </>} />,
      }} detail={waiting ?? (route.detail && data && <CrimeReader key={`${route.detail}:${item}:${chapter}`}
        tool={route.detail} item={item} data={data} work={work} bookmark={bookmark} />)} />
    </MoonDesk>
  </article>
}
