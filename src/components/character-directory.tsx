import { useRef, useState, type ComponentType, type ReactNode } from "react"
import { ArrowUp, BookOpen, Search } from "lucide-react"
import type { CharacterEntry } from "@/lib/character-directory"
import { useStore } from "@/lib/store"
import "./character-directory.css"

export type CardProps<T> = {
  person: T
  chapter: number
  follow: (id: string) => void
}

export function CharacterCard({ person, follow, ties, art, detail, children }: {
  person: CharacterEntry
  follow: (id: string) => void
  ties: { role: string; person: CharacterEntry }[]
  art: ReactNode
  detail?: ReactNode
  children: ReactNode
}) {
  const { id, name, names, sketch } = person
  return <article className="cp-card" id={`portrait-${id}`} tabIndex={-1} aria-labelledby={`name-${id}`}>
    <header>
      {art}
      <div><h2 id={`name-${id}`}>{name}</h2><p>{names}</p></div>
    </header>
    <p>{sketch}</p>
    {detail && <p className="cp-detail">{detail}</p>}
    <div className="cp-refs">{children}</div>
    {ties.length > 0 && <details>
      <summary>Связи <span>· {ties.length}</span></summary>
      {ties.map(({ role, person: other }) => <button key={other.id} type="button" onClick={() => follow(other.id)}>
        <span>{role}</span>{other.name}
      </button>)}
    </details>}
  </article>
}

export function CharacterDirectory<T extends CharacterEntry>({ workId, count, placeholder, options, find, Card, Guide, ChapterPicker, groups }: {
  workId: string
  count: number
  placeholder: string
  groups?: { label: string; includes: (person: T) => boolean }[]
  options?: ReactNode
  ChapterPicker?: ComponentType<{ chapter: number; onChange: (chapter: number) => void }>
  find: (query: string, chapter: number) => T[]
  Card: ComponentType<CardProps<T>>
  Guide?: ComponentType<Pick<CardProps<T>, "chapter" | "follow">>
}) {
  const { ready, getProgress } = useStore()
  const bookmark = getProgress(workId).bookmark
  const saved = ready && bookmark?.kind === "chapter" ? bookmark.index : 0
  const [chapter, setChapter] = useState(0)
  const [query, setQuery] = useState("")
  const search = useRef<HTMLInputElement>(null)
  const [group, setGroup] = useState(0)
  const choices = groups && find("", chapter)
  const matches = choices && !query.trim() ? choices : find(query, chapter)
  const filter = groups?.[group - 1]
  const results = filter ? matches.filter(filter.includes) : matches

  function changeChapter(value: number) {
    setChapter(value)
    if (filter && !find("", value).some(filter.includes)) setGroup(0)
  }

  function follow(id: string) {
    setQuery("")
    if (filter && !find("", chapter).some(p => p.id === id && filter.includes(p))) setGroup(0)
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
              placeholder={placeholder} onChange={e => setQuery(e.target.value)} />
          </span>
        </label>
        {ChapterPicker ? <ChapterPicker chapter={chapter} onChange={changeChapter} /> : <label>Прочитано до
          <select value={chapter} onChange={e => changeChapter(Number(e.target.value))}>
            <option value={0}>Все герои без развязки</option>
            {options}
          </select>
        </label>}
      </div>
      <div className="cp-help">
        <p>{chapter ? "Только герои и связи, известные к концу выбранной главы. Закладка в книге не меняется."
          : "Выберите последнюю прочитанную главу. Список скроет будущие встречи, а в карточках появятся детали из прочитанного."}</p>
        {saved > 0 && saved !== chapter && <button type="button" onClick={() => changeChapter(saved)}>
          <BookOpen size={17} aria-hidden /> По моей закладке
        </button>}
      </div>
    </section>
    {groups && <div className="cp-groups" role="group" aria-label="Где происходит действие">
      <button type="button" aria-pressed={!group} onClick={() => setGroup(0)}>Все</button>
      {groups.map(({ label, includes }, i) =>
        <button key={label} type="button" aria-pressed={group === i + 1}
          disabled={!choices?.some(includes)} onClick={() => setGroup(i + 1)}>{label}</button>)}
    </div>}
    {Guide && !query.trim() && <Guide chapter={chapter} follow={follow} />}
    <div className="cp-count">
      <p role="status">Герои · {results.length} из {count}</p>
      {query && <button type="button" onClick={clearName}>Очистить поиск</button>}
    </div>
    {results.length ? <div className="cp-grid">
      {results.map(person => <Card key={person.id} person={person} chapter={chapter} follow={follow} />)}
    </div> : <div className="cp-empty">
      <h2>В этом списке совпадений нет</h2>
      {filter && matches.length ? <button type="button" className="cp-show-all" onClick={() => setGroup(0)}>
        Искать во всём романе · {matches.length}
      </button> : <p>Попробуйте начало имени или фамилии{chapter ? " или выберите другую главу" : ""}.</p>}
    </div>}
    {results.length > 2 && <a className="cp-up" href="#people-search"><ArrowUp size={16} aria-hidden /> К поиску героев</a>}
  </>
}
