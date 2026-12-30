"use client"

import { useRef, useState } from "react"
import { ArrowUp, ArrowUpRight, BookOpen, Search } from "lucide-react"
import { crimeChapters, crimeChapterLabel, crimeChapterUrl, crimeParts } from "@/lib/crime-chapters"
import { crimePortraits, findPortraits, tiesFor } from "@/lib/crime-characters"
import { mediaUrl } from "@/lib/media-url"
import { useStore } from "@/lib/store"

function Chapter({ index, label }: { index: number; label: string }) {
  const { part, chapter } = crimeChapters[index - 1]
  return <a href={crimeChapterUrl(index)} target="_blank" rel="noreferrer"
    aria-label={`${label}. ${crimeChapterLabel(index)}. Читать в новой вкладке`}>
    {label} <span>Ч. {part}, гл. {chapter} <ArrowUpRight size={14} aria-hidden /></span>
  </a>
}

type Person = typeof crimePortraits[number]

export function PortraitCard({ person, chapter, follow }: {
  person: Person; chapter: number; follow: (id: string) => void
}) {
  const { id, name, names, first, firstLabel, sketch, encounter, note } = person
  const ties = tiesFor(id, chapter)
  return <article className="cp-card" id={`portrait-${id}`} tabIndex={-1} aria-labelledby={`name-${id}`}>
    <header>
      <img src={mediaUrl(`/portraits/crime-and-punishment/${id}.webp`)} alt={`Портрет · ${name}`}
        width={120} height={150} loading="lazy" />
      <div><h2 id={`name-${id}`}>{name}</h2><p>{names}</p></div>
    </header>
    <p>{sketch}</p>
    {note && chapter >= note[0] && <p className="cp-detail">{note[1]}</p>}
    <div className="cp-refs">
      <Chapter index={first} label={firstLabel} />
      {encounter && (!chapter || chapter >= encounter[0]) &&
        <Chapter index={encounter[0]} label={encounter[1]} />}
    </div>
    {ties.length > 0 && <details>
      <summary>Связи <span>· {ties.length}</span></summary>
      {ties.map(({ role, person: other }) => <button key={other.id} type="button" onClick={() => follow(other.id)}>
        <span>{role}</span>{other.name}
      </button>)}
    </details>}
  </article>
}

export function CrimeCharacters() {
  const { ready, getProgress } = useStore()
  const bookmark = getProgress("crime-and-punishment").bookmark
  const saved = ready && bookmark?.kind === "chapter" ? bookmark.index : 0
  const [chapter, setChapter] = useState(0)
  const [query, setQuery] = useState("")
  const search = useRef<HTMLInputElement>(null)
  const results = findPortraits(query, chapter)

  function follow(id: string) {
    setQuery("")
    requestAnimationFrame(() => {
      const card = document.getElementById("portrait-" + id)
      card?.focus({ preventScroll: true })
      card?.scrollIntoView({ block: "start" })
    })
  }

  function clearName() {
    setQuery("")
    search.current?.focus()
  }

  return <>
    <section className="cp-tools" aria-label="Поиск героев" id="people-search">
      <div className="cp-fields">
        <label>Имя или фамилия
          <span><Search size={19} aria-hidden />
            <input ref={search} type="search" value={query} maxLength={90} autoComplete="off"
              placeholder="Например, Родя или Сонечка" onChange={e => setQuery(e.target.value)} />
          </span>
        </label>
        <label>Прочитано до
          <select value={chapter} onChange={e => setChapter(Number(e.target.value))}>
            <option value={0}>Все герои без развязки</option>
            {crimeParts.map(part => <optgroup key={part.start} label={part.label}>
              {crimeChapters.slice(part.start - 1, part.end).map(ch =>
                <option key={ch.index} value={ch.index}>{ch.label}</option>)}
            </optgroup>)}
          </select>
        </label>
      </div>
      <div className="cp-help">
        <p>{chapter ? "Только герои и связи, известные к концу выбранной главы. Закладка в книге не меняется."
          : "Выберите последнюю прочитанную главу. Список скроет будущие встречи, а в карточках появятся детали из прочитанного."}</p>
        {saved > 0 && saved !== chapter && <button type="button" onClick={() => setChapter(saved)}>
          <BookOpen size={17} aria-hidden /> По моей закладке
        </button>}
      </div>
    </section>
    <div className="cp-count">
      <p role="status">Герои · {results.length} из {crimePortraits.length}</p>
      {query && <button type="button" onClick={clearName}>Очистить поиск</button>}
    </div>
    {results.length ? <div className="cp-grid">
      {results.map(person => <PortraitCard key={person.id} person={person} chapter={chapter} follow={follow} />)}
    </div> : <div className="cp-empty">
      <h2>В этом списке совпадений нет</h2>
      <p>Попробуйте начало имени или фамилии{chapter ? " или выберите другую главу" : ""}.</p>
    </div>}
    {results.length > 2 && <a className="cp-up" href="#people-search"><ArrowUp size={16} aria-hidden /> К поиску героев</a>}
  </>
}
