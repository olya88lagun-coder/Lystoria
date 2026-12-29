"use client"

import { SecondLook } from "./second-look"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { ArrowRight, ArrowUpRight, Bookmark, Check, ChevronLeft, ChevronRight, Feather, Mail, Plus, Search, X } from "lucide-react"
import { useStore } from "@/lib/store"
import { mediaUrl } from "@/lib/media-url"
import { selectNotes } from "@/lib/notes"
import { filterShelf, roomShelf, type ShelfFilter, type ShelfItem } from "@/lib/room-shelf"
import { discussionHref } from "@/lib/reader-return"
import { kindName } from "@/lib/story-links"
import type { Work } from "@/lib/types"
import { storyAtmosphere } from "@/lib/story-atmosphere"
import { DeskAtmosphere } from "./story-atmosphere"
import { DailyWordCard } from "./daily-word-card"
import { FoxPicker } from "./fox-picker"
import { RoomKeepsakes, type RoomView } from "./room-keepsakes"
import { RoomDiary, RoomQuickNote } from "./room-diary"

const stages = [
  ["all", "Все"], ["active", "В процессе"], ["planned", "В планах"], ["done", "Завершено"],
] as const
const formats = [
  ["all", "Все форматы", "/catalog"], ["book", "Книги", "/catalog/books"],
  ["film", "Фильмы", "/catalog/films"], ["series", "Сериалы", "/catalog/series"],
] as const
const initial: ShelfFilter = { stage: "all", kind: "all", query: "" }

function Cover({ work, priority = false }: { work: Work; priority?: boolean }) {
  return <span className="desk-cover" aria-hidden="true">
    {work.coverSrc && (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={mediaUrl(work.coverSrc)} alt="" width="132" height="184" loading={priority ? "eager" : "lazy"} decoding="async" />
    )}
  </span>
}

function Desk({ items, open }: { items: ShelfItem[]; open: (view: RoomView) => void }) {
  const [selected, select] = useState("")
  const current = Math.max(0, items.findIndex(item => item.work.id === selected))
  const item = items[current]
  const { work } = item
  const [failed, markFailed] = useState("")
  const { state } = useStore()
  const scene = storyAtmosphere(work, state.progress[work.id])
  const painting = scene?.image || work.headerSrc || work.coverSrc
  function move(step: number) {
    select(items[(current + step + items.length) % items.length].work.id)
  }
  return <section className="desk-hero" aria-label="Моя комната">
    <div className="desk-art" aria-hidden="true">
      {painting && failed !== painting && (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={painting} src={mediaUrl(painting)} alt="" onError={() => markFailed(painting)} />
      )}
    </div>
    <div className="desk-frame">
      <div className="desk-top">
        <p className="desk-label">Моя комната</p>
        {items.length > 1 && <div className="desk-switch" role="group" aria-label="Листать истории на полке">
          <button type="button" aria-label="Предыдущая история" onClick={() => move(-1)}><ChevronLeft size={19} aria-hidden /></button>
          <span>{current + 1} / {items.length}</span>
          <button type="button" aria-label="Следующая история" onClick={() => move(1)}><ChevronRight size={19} aria-hidden /></button>
        </div>}
      </div>
      <div className="desk-selection">
        <Link className="desk-volume" prefetch={false} href={`/work/${work.id}`} aria-label={`Открыть обложку «${work.title}»`}>
          <Cover work={work} priority />
        </Link>
        <div className="desk-info" aria-live="polite" aria-atomic="true">
          <p>{[kindName[work.kind], work.author, work.year].filter(Boolean).join(" · ")}</p>
          <h1>{work.title}</h1>
          <div className="desk-position">
            {item.stage === "done" ? <Check size={17} aria-hidden /> : <Bookmark size={16} aria-hidden />}
            <span>{item.position}{item.percent !== null && ` · ${item.percent}%`}</span>
          </div>
        </div>
        <div className="desk-actions">
          <Link prefetch={false} className="desk-primary" href={item.href}>{item.action}<ArrowUpRight size={17} aria-hidden /></Link>
          <RoomQuickNote work={work} />
          {item.letter ? <button type="button" className="desk-link" aria-haspopup="dialog" onClick={() => open({ section: "letters", id: work.id })}>
            <Mail size={17} aria-hidden />{item.finale ? "К письму из прошлого" : "К письму"}
          </button> : null}
          {item.finale ? <Link className="desk-link" href={item.path} prefetch={false}>К последней главе</Link>
            : item.stage === "active" && work.kind !== "film" && <Link className="desk-link" href={discussionHref(work)} prefetch={false}>Поговорить с лисом</Link>}
          {(item.finale || work.id === "harry-potter-film" || work.id === "harry-potter-book") &&
            <SecondLook work={work} key={work.id} compact />}
        </div>
      </div>
      {scene && <DeskAtmosphere key={work.id + scene.title} work={work} scene={scene} />}
    </div>
  </section>
}

function ShelfCard({ item }: { item: ShelfItem }) {
  const { work, percent } = item
  return <li>
    <Link prefetch={false} href={item.href} className="desk-card">
      <Cover work={work} />
      <div className="desk-copy">
        <p>{kindName[work.kind]}{work.year && ` · ${work.year}`}</p>
        <h3>{work.title}</h3>
        <span className="desk-status">{item.stage === "done" && <Check size={16} aria-hidden />}{item.position}</span>
        {percent !== null && <div className="desk-progress">
          <progress max={100} value={percent} aria-label={`Прогресс «${work.title}»`} />{percent}%
        </div>}
        {item.letter && <span className="desk-letter"><Mail size={15} aria-hidden />{item.letter}</span>}
        <span className="desk-go">{item.finale ? item.action : item.stage === "active" ? "Продолжить" : "Открыть"} <ArrowRight size={16} aria-hidden /></span>
      </div>
    </Link>
  </li>
}

function Shelf({ items }: { items: ShelfItem[] }) {
  const [filter, update] = useState(initial)
  const [searchOpen, toggle] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const visible = filterShelf(items, filter)
  const catalog = formats.find(([key]) => key === filter.kind)![2]
  function closeSearch() {
    update({ ...filter, query: "" })
    toggle(false)
    trigger.current?.focus()
  }
  return <section id="shelf" aria-labelledby="shelf-title">
    <div className="desk-heading">
      <h2 id="shelf-title">Моя полка <span>{items.length}</span></h2>
      <Link href="/catalog"><Plus size={17} aria-hidden />Из каталога</Link>
    </div>
    <div className="desk-toolbar">
      <div className="desk-stages" role="group" aria-label="Статус истории">
        {stages.map(([key, label]) => <button key={key} type="button" aria-pressed={filter.stage === key}
          onClick={() => update({ ...filter, stage: key })}>{label}</button>)}
      </div>
      <div className="desk-tools">
        <select value={filter.kind} aria-label="Формат произведения" onChange={event => update({ ...filter, kind: event.target.value as ShelfFilter["kind"] })}>
          {formats.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <button type="button" ref={trigger} aria-expanded={searchOpen} aria-controls="shelf-find" aria-label={searchOpen ? "Закрыть поиск" : "Искать на полке"}
          onClick={() => { if (searchOpen) closeSearch(); else { toggle(true); requestAnimationFrame(() => input.current?.focus()) } }}>
          {searchOpen ? <X size={20} aria-hidden /> : <Search size={20} aria-hidden />}
        </button>
      </div>
    </div>
    <input type="search" id="shelf-find" ref={input} hidden={!searchOpen} placeholder="Название или автор" aria-label="Найти на своей полке"
      value={filter.query} onKeyDown={event => { if (event.key === "Escape") closeSearch() }}
      onChange={event => update({ ...filter, query: event.target.value })} />
    <p className="sr-only" role="status">На полке найдено {visible.length} из {items.length}</p>
    {visible.length ? <ul className="desk-grid">{visible.map(item => <ShelfCard key={item.work.id} item={item} />)}</ul>
      : <div className="desk-empty"><h3>{filter.query.trim() ? "На полке ничего не нашлось" : "В этом разделе пока пусто"}</h3>
        <button type="button" onClick={() => update(initial)}>Сбросить фильтры и поиск</button>
        <Link href={catalog}>Открыть каталог <ArrowUpRight size={16} aria-hidden /></Link>
      </div>}
  </section>
}

export function HomeShelf() {
  const { state, ready } = useStore()
  const [view, open] = useState<RoomView | null>(null)
  const items = ready ? roomShelf(state) : []
  useEffect(() => {
    if (!ready) return
    function showLetter() {
      const id = window.location.hash.match(/^#letter-([a-z0-9-]+)$/)?.[1]
      if (id && roomShelf(state).some(item => item.work.id === id && item.finale && item.letter)) {
        open({ section: "letters", id })
        window.history.replaceState(window.history.state, "", location.pathname + location.search)
      }
    }
    showLetter()
    window.addEventListener("hashchange", showLetter)
    return () => window.removeEventListener("hashchange", showLetter)
  }, [ready, state])
  const notes = ready ? selectNotes(state.notes) : []
  return <div className="reading-room">
    {items.length ? <Desk items={items} open={open} /> :
      <section className="desk-hero desk-start" aria-busy={!ready}>
        <div className="desk-art" aria-hidden="true" />
        <div className="desk-frame">
          <p className="desk-label">Моя комната</p>
          {ready ? <>
            <h1>Что поставим на полку?</h1>
            <p>Выберите книгу, фильм или сериал и нажмите «На полку». Здесь можно будет вернуться к закладке и записать свои впечатления.</p>
          </> : <h1 role="status">Открываем полку…</h1>}
          <div className="desk-actions">
            <Link href="/catalog" className="desk-primary">Открыть каталог <ArrowUpRight size={18} aria-hidden /></Link>
            {ready && <FoxPicker />}
          </div>
        </div>
      </section>}
    {ready && <RoomKeepsakes shelf={items.map(item => item.work)} view={view} open={open} />}
    {ready && <div className="paper-surface">
      <div className="desk-frame">
        {items.length > 0 && <Shelf items={items} />}
        <nav className="desk-passports" aria-label="Мои истории">
          <Link href="/passport">Литературный паспорт <ArrowRight size={17} aria-hidden /></Link>
          <Link href="/stats">Мой портрет <ArrowRight size={17} aria-hidden /></Link>
        </nav>
        <div className="desk-extras">
          <RoomDiary notes={notes} onPin={id => open({ section: "souvenirs", id })} />
          <DailyWordCard />
        </div>
        <p className="desk-local"><Feather size={15} aria-hidden />Полка и личные записи хранятся в этом браузере.</p>
      </div>
    </div>}
  </div>
}
