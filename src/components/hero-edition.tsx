"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ArrowRight, Bookmark as Ribbon } from "lucide-react"
import { useWorkWorld } from "@/lib/work-world-context"
import { useStore } from "@/lib/store"
import type { Work } from "@/lib/types"
import type { DiscussionTarget } from "@/lib/discussion-target"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { heroChapters, heroId, heroMark, heroPlaceArt, heroSource } from "@/lib/hero-chapters"
import { mediaUrl } from "@/lib/media-url"
import { heroCharactersHref, lessonHref } from "@/lib/story-links"
import { parseReadingNote, readingNote } from "@/lib/war-journal"
import { noteSaveError } from "@/lib/notes"
import { ChapterLetter } from "./chapter-letter"
import { ChapterSelect, HeroPeople, match } from "./hero-people"
import { HeroStudy, Passage } from "./hero-study"
import { WorkShelfButton } from "./work-shelf-button"
import { WorkCompanion } from "./work-companion"
import { WorkDiary } from "./work-diary"
import { ZoomableImage } from "./zoomable-image"
import s from "./war-edition.module.css"
import h from "./hero-edition.module.css"

const tabs = {
  cover: "Обложка", path: "Мой путь", world: "Мир книги", diary: "Дневник",
  cast: "Герои и связи", atlas: "Карта", events: "События и словарь", gallery: "Галерея",
  voices: "Кто это видел?", practice: "К уроку", companion: "Беседа с Лисом",
}
const primary = ["cover","path","world","diary"] as const
type Tab = keyof typeof tabs
const section = (name?: string | null): Tab => name && Object.hasOwn(tabs, name) ? name as Tab :
  name === "records" || name === "notes" ? "diary" :
  name === "bookmark" || name === "confusion" ? "path" : "cover"
type Reading = NonNullable<WorldClientPayload["heroEdition"]>
type Opened = WorldClientPayload["unlocked"]
type Step = Reading["readings"][number]
type Discuss = (target: DiscussionTarget) => void
const end = heroChapters.length
const author = "/catalog/books/authors/mikhail-lermontov"
const art = (key: string) => mediaUrl(heroPlaceArt(key))!
const source = (n: number, title: string) =>
  <a href={heroSource(n)} target="_blank" rel="noreferrer">{title} ↗</a>

function useOpinions(index: number) {
  const { state } = useStore()
  return state.notes.flatMap(n => {
    if (n.workId !== heroId || n.deletedAt || n.origin !== "diary" || n.bookmark.kind !== "chapter" ||
        n.bookmark.index > index) return []
    const note = parseReadingNote(n.text)
    return note ? [{ ...note, voice: note.subject ?? note.voice, id: n.id, chapter: n.bookmark.index }] : []
  }).reverse().sort((a,b) => a.chapter - b.chapter)
}

function Opinions({ index }: { index: number }) {
  const notes = useOpinions(index)
  const names = [...new Set(notes.map(n => n.voice).filter(Boolean))]
  if (!names.length) return null
  return <section className={h.essay}>
    <h2>Как менялся мой взгляд</h2>
    {names.map(name => <details key={name}>
      <summary>{name}</summary>
      {notes.filter(n => n.voice === name).map(n => <div key={n.id}>
        <span className={s.kicker}>{heroMark(n.chapter).label}</span>
        <h3>{n.question}</h3><p>{n.answer}</p>
      </div>)}
    </details>)}
  </section>
}

function Reflect({ page, earlier, index, name }: { page: Step; earlier?: Step; index: number; name?: string }) {
  const { addNote } = useStore()
  const notes = useOpinions(index)
  const [choice, choose] = useState("")
  const [draft, write] = useState("")
  const [notice, notify] = useState("")
  const previous = notes.filter(n => n.question === page.question)
  const compare = notes.filter(n => n.question === earlier?.question)
  return <section className={s.reading}>
    <span className={s.kicker}>{page.kind}{name && " · " + name}</span>
    <h3>{page.question}</h3>
    {previous.map(n => <p key={n.id}><strong>Моя запись · {heroMark(n.chapter).label}</strong><br/>{n.answer}</p>)}
    <div className={h.choices}>
      {[...page.choices, "У меня другой ответ"].map((item,i) =>
        <button key={item} aria-pressed={choice === item} onClick={() => {
          choose(item)
          if (!draft.trim() || draft === choice) write(i < 2 ? item : "")
          notify("")
        }}>{item}</button>)}
    </div>
    <details open={choice !== "" || previous.length > 0}>
      <summary>Рассмотреть деталь в тексте</summary>
      <p>{page.observation}</p><p><strong>Попробуйте сами</strong><br/>{page.task}</p>
      {earlier && <div className={h.recall}>
        <span className={s.kicker}>Вспомните · {heroMark(earlier.chapter).label}</span>
        <p>{earlier.observation}</p>
        {compare.map(n => <p key={n.id}>Моя запись · {n.answer}</p>)}
        {source(earlier.chapter,"Перечитать этот эпизод")}
      </div>}
    </details>
    <label>{previous.length ? "Дополнить мнение" : "Моя мысль"}
      <textarea className="ym-disable-keys" rows={3} value={draft} onChange={e => {write(e.target.value); notify("")}}/>
    </label>
    <button disabled={!draft.trim()} onClick={() => {
      const saved = addNote(heroId, heroMark(index), readingNote(page.question, draft, undefined, name ?? "Автор предисловия"), "diary")
      notify(saved ? "Сохранено в дневнике" : noteSaveError)
      if (saved) write("")
    }}>Сохранить мысль</button>
    <p role="status">{notice}</p>
  </section>
}

function Scenes({ data, opened, index, current, revisit, discuss, explore }: {
  data: Reading; opened: Opened; index: number; current: number; revisit: (n: number) => void; discuss: Discuss; explore: (view: 'cast'|'atlas', id: string) => void
}) {
  const page = data.readings[current-1]
  const place = opened.places.find(p => p.id === (current === 2 || current === 24 ? "fort" :
    current === 3 ? "station" : current === 5 ? "taman" : current === 25 ? "village" :
    current >= 18 ? "valley" : current >= 6 ? "spring" : ""))
  const person = opened.characters.find(c => c.id === page.witness)
  return <>
    <div className={h.spread}>
      <div>
        <ZoomableImage className={s.zoom} src={art("scene-" + current)} alt={page.alt} caption={page.title} loading="eager"/>
        <Passage step={page}/>
      </div>
      <div>
        <span className={s.kicker}>{current} из {end} · {heroMark(current).label}</span>
        <h2>{page.title}</h2>
        <progress aria-label="Прочитано" value={index} max={end}/>
        <Reflect key={current} page={page} earlier={data.readings[page.recall-1]} index={index} name={person?.name}/>
      </div>
    </div>
    {data.more.filter(p => p.chapter === current).map(p =>
      <details key={p.key} className={h.extra}>
        <summary>Ещё одна сцена · {p.title}</summary>
        <div className={h.spread}>
          <ZoomableImage className={s.zoom} src={art(p.key)} alt={p.alt} caption={p.title}/>
          <div><h3>{p.question}</h3><p>{p.observation}</p>{source(current, "Найти в тексте")}</div>
        </div>
      </details>)}
    <div className={s.actions}>
      {person && <button onClick={() => explore("cast",person.id)}>{person.name} ↗</button>}
      {place && <button onClick={() => explore("atlas",place.id)}>{place.name} на карте ↗</button>}
      <button onClick={() => discuss({kind:"scene",id:"scene-" + current})}>Обсудить сцену с Лисом</button>
      {current > 1 && <button onClick={() => revisit(current-1)}>Предыдущая сцена</button>}
      {current !== index && <button onClick={() => revisit(index)}>Вернуться к закладке</button>}
    </div>
  </>
}

function Atlas({ places, discuss, initial }: { initial?: string; places: Opened["places"]; discuss: Discuss }) {
  const [id, select] = useState(initial)
  const active = places.find(p => p.id === id) ?? places[0]
  if (!active) return <p>Первые места откроются в «Бэле».</p>
  return <>
    <p>Места рассказа и воспоминаний. Расстояния на рисунке условны.</p>
    <div className={s.map + " " + h.atlas}>
      <img src={art("atlas")} alt="Побережье и горные дороги Кавказа"/>
      {places.map((p,i) => <button key={p.id} style={{left:p.map!.x + "%",top:p.map!.y + "%"}}
        aria-pressed={p === active} aria-label={p.name} onClick={() => select(p.id)}>{i+1}</button>)}
    </div>
    <div className={s.actions}>{places.map((p,i) =>
      <button key={p.id} aria-pressed={p === active} onClick={() => select(p.id)}>{i+1}. {p.name}</button>)}</div>
    <section aria-live="polite" className={h.spread}>
      <ZoomableImage className={s.zoom} src={art(active.id)} alt={active.name} caption={active.note || active.name}/>
      <div><h2>{active.name}</h2><p>{active.note}</p>
        <button onClick={() => discuss({kind:"place", id:active.id})}>Обсудить место с Лисом</button>
      </div>
    </section>
  </>
}

function Events({ opened, data, revisit }: {opened: Opened; data: Reading; revisit: (n: number) => void}) {
  const [q, search] = useState("")
  const words = data.glossary.filter(w => match(w.term + " " + w.meaning, q))
  return <>
    <details className={h.essay}>
      <summary>Словарь · {data.glossary.length}</summary>
      <label>Поиск по словарю<input type="search" value={q} onChange={e => search(e.target.value)}/></label>
      {!words.length && <p>В прочитанных отрывках совпадений нет.</p>}
      {words.map(w => <details key={w.term}>
        <summary>{w.term}</summary><p>{w.meaning}</p>{source(w.chapter,heroMark(w.chapter).label)}
      </details>)}
    </details>
    {data.sequence && <section className={h.recall}>
      <h2>Время Печорина</h2>
      {data.sequence.map(t => <p key={t}>{t}</p>)}
    </section>}
    <h2>В порядке чтения</h2>
    <ol className={h.list}>{opened.timeline.map((t,i) =>
      <li key={t.id}><button onClick={() => revisit(i+1)}>
        <span>{i+1} · {heroMark(i+1).label} · {t.axis}</span>{t.label}
      </button></li>)}</ol>
  </>
}

function Witnesses({ data, index, opened }: {data: Reading; index: number; opened: Opened}) {
  const [pos, select] = useState(index)
  const p = data.readings[pos-1]
  const related = data.readings[p.recall-1]
  return <>
    <label className={h.search}>Чей рассказ разбираем
      <select value={pos} onChange={e => select(Number(e.target.value))}>
        {data.readings.map(r => <option key={r.chapter} value={r.chapter}>{heroMark(r.chapter).label}</option>)}
      </select>
    </label>
    <div className={h.spread}>
      <div>
        <h2>{p.speaker}</h2>
        <Passage step={p}/>
        <p>Что здесь можно увидеть или услышать? Где начинается догадка?</p>
        <details key={pos}><summary>Сравнить с разбором</summary>
          <p>{p.perspective}</p>
          {related && <><h3>Раньше · {related.speaker}</h3><Passage step={related}/><p>{related.perspective}</p></>}
        </details>
      </div>
      <Reflect key={pos} page={p} earlier={related} index={index} name={opened.characters.find(c => c.id === p.witness)?.name}/>
    </div>
  </>
}

export function HeroEdition({ work, initialTab }: {work: Work; initialTab?: string}) {
  const { getProgress, patchProgress, restoreBookmark, ready: localReady, state } = useStore()
  const { ready, payload, error, refresh } = useWorkWorld()
  const progress = getProgress(heroId)
  const index = progress.bookmark.kind === "chapter" ? Math.min(end, Math.max(0, progress.bookmark.index)) : 0
  const empty = !state.progress[heroId]
  const saved = ready && !error && empty && payload?.workId === heroId ? payload.heroEdition?.readings.length : 0
  const finding = !localReady || (empty && (!ready || !!saved))
  useEffect(() => {
    if (saved) restoreBookmark(heroId, heroMark(saved), saved === end)
  }, [saved, restoreBookmark])
  const [tab, change] = useState<Tab>(section(initialTab))
  const [editing, edit] = useState(initialTab === "bookmark")
  const [scene, select] = useState(0)
  const [item, setItem] = useState("")
  const [subject, focus] = useState<DiscussionTarget | null>(null)
  const top = useRef<HTMLElement>(null)
  useEffect(() => {
    function back() {
      const value = new URL(location.href).searchParams.get("tab")
      change(section(value)); edit(value === "bookmark"); select(0); focus(null); setItem("")
    }
    window.addEventListener("popstate", back)
    return () => window.removeEventListener("popstate", back)
  }, [])
  function go(target: Tab, choose = false, at = 0) {
    change(target); edit(choose); select(at); setItem("")
    if (target !== "companion") focus(null)
    const url = new URL(location.href)
    url.hash = ""
    url.searchParams.set("tab", choose ? "bookmark" : target)
    if (url.href !== location.href) history.pushState(null, "", url)
    requestAnimationFrame(() => top.current?.scrollIntoView({block:"start"}))
  }
  function move(n: number) {
    patchProgress(heroId, { bookmark: heroMark(n), status: n === end ? "finished" : n ? "in_progress" : "want" })
    go("path")
  }
  const revisit = (n: number) => go("path",false,n)
  const explore = (view: "cast"|"atlas", id: string) => {go(view,false,current); setItem(id)}
  const discuss = (t: DiscussionTarget) => {focus(t); go("companion",false,scene || (tab === "path" ? index : 0))}
  // Do not paint even a single frame from a later bookmark during rollback.
  const data = ready && !error && payload?.depth && payload.workId === heroId &&
    payload.heroEdition?.readings.length === index ? payload.heroEdition : null
  const opened = data && payload?.unlocked
  const cover = tab === "cover" && !editing
  const main = primary.find(key => key === tab) ?? "world"
  const current = scene && scene <= index ? scene : index
  const stop = heroMark(index)
  const controls = <div className={s.actions}>
    {index < end && <button className={s.primary} onClick={() => move(index+1)}>
      {index ? "Прочитано · " + heroMark(index+1).label : "Предисловие прочитано"}
    </button>}
    <button onClick={() => go("path",true)}>{index ? "Изменить закладку" : "Выбрать закладку"}</button>
  </div>
  const portrait = opened?.characters.at(-1)?.portrait?.imageSrc
  const shelves: [Tab, string, string][] = [
    ["voices",art("scene-" + index),"Слова очевидца и его догадки"],
    ["cast",portrait ? mediaUrl(portrait)! : art("start"),
      opened?.characters.length ? "Портреты · " + opened.characters.length : "После «Бэлы»"],
    ["atlas",art("atlas"),"Места на Кавказе · " + (opened?.places.length ?? 0)],
    ["events",art("start"),"Порядок рассказа и значения слов"],
    ["gallery",art("scene-1"),"Иллюстрации · " + (index + (data?.more.length ?? 0))],
    ["practice",art("header"),"Вопросы и мастерская сочинения"],
    ["companion",work.coverSrc ? mediaUrl(work.coverSrc)! : art("start"),"Поговорить о прочитанном"],
  ]
  return <article className={s.edition + " " + h.book} data-cover={cover} ref={top}>
    <nav className={s.nav} aria-label="Разделы романа">
      <span>Герой нашего времени</span>
      {primary.map(key =>
        <button key={key} aria-current={main === key ? "page" : undefined} onClick={() => go(key)}>{tabs[key]}</button>
      )}
    </nav>
    {cover ? <header className={s.hero}>
      <div className={s.artwork}><img src={mediaUrl(work.coverSrc)} alt="Путник в плаще на горной дороге" fetchPriority="high"/></div>
      <div className={s.trail}><WorkShelfButton work={work}/></div>
      <div className={s.title + " " + h.heading}>
        <Link href={author} className={s.kicker}>Михаил Лермонтов</Link>
        <h1>Герой <em>нашего времени</em></h1>
        <span aria-hidden="true" className={s.ornament}>✧</span>
        <p>Кому вы поверите, когда каждый расскажет о Печорине по-своему?</p>
        <button className={s.primary} disabled={finding} onClick={() => go("path")}>
          {finding ? "Ищем закладку…" : index ? "Продолжить чтение" : "Начать путь"} <ArrowRight size={18}/>
        </button>
        <div className={s.meta}>{localReady && index ? stop.label : "1840 · Пять повестей · 25 остановок"}</div>
      </div>
    </header> : <div className={s.line}>
      <h1>{editing ? "Моя закладка" : tab === "path" ? work.title : tabs[tab]}</h1>
      {!editing && localReady && index > 0 && <button onClick={() => go("path",true)}><Ribbon size={16}/> {stop.label}</button>}
    </div>}
    {finding ? !cover && <p role="status">Ищем закладку…</p> : editing ?
      <form className={h.position} onSubmit={e => {
        e.preventDefault()
        move(Number(new FormData(e.currentTarget).get("chapter")))
      }}>
        <ChapterSelect index={index}/>
        <p>Сцены, портреты и разборы откроются до выбранного места включительно. Если вернуться назад, более поздние записи останутся в дневнике и снова появятся, когда вы дойдёте до них.</p>
        <div className={s.actions}>
          <button className={s.primary}>Поставить закладку</button>
          <button type="button" onClick={() => go(tab)}>Отмена</button>
        </div>
      </form> :
      cover ? <div className={s.afterCover}>
        <button onClick={() => go("path",true)}><Ribbon size={16}/> {index ? "Моя закладка" : "Я уже читаю"}</button>
        <Link href={heroCharactersHref + "?chapter=" + (index || 2)}>Кто есть кто</Link>
        <Link href={lessonHref(heroId)}>К уроку</Link>
        <Link href={author + "#history-" + heroId}>История создания</Link>
      </div> : !ready ? <p role="status">Открываем мир до закладки…</p> :
      !data || !opened ? <div role="alert"><p>{error || "Не удалось открыть материалы до закладки."}</p>
        <button onClick={() => void refresh()}>Повторить</button></div> :
      <div key={index}>
        {tab === "diary" && <>
          <Opinions index={index}/>
          <div className={s.tools}>
            <ChapterLetter chapter={index} finished={index === end} letter={progress.letter} save={letter => patchProgress(heroId,{letter})}/>
            <WorkDiary work={work} bookmark={stop} title="Мои мысли о книге"/>
          </div>
        </>}
        {tab !== "diary" && !index && <div className={h.spread}>
          <img src={art("start")} alt="Открытая дорожная тетрадь у окна"/>
          <div><span className={s.kicker}>Перед чтением</span>
            <h2>Кого мы узнаём в чужих рассказах?</h2>
            <p>Вспомните, как два знакомых описывали одного человека. В чём они разошлись? Лермонтов начинает с возражения своим читателям.</p>
            {source(1,"Прочитать предисловие")}
            <p>Отметьте прочитанное, чтобы открыть первую сцену. Если вы уже в середине книги, выберите повесть или дату.</p>
            {controls}
          </div>
        </div>}
        {index > 0 && <>
          {tab === "path" && <>
            <Scenes data={data} opened={opened} index={index} current={current} revisit={revisit} discuss={discuss} explore={explore}/>
            <div className={h.next}>
              <button onClick={() => go("voices")}>Кто это видел?</button>
              <button onClick={() => go("world")}>Открыть мир книги</button>
              {index < end ? <p>{source(index+1,"Читать дальше · " + heroMark(index+1).label)}</p> :
                <><h2>Мы снова слушаем Максима Максимыча</h2>
                  <p>Как звучит его голос теперь, когда вы прочли Журнал? Вернитесь к первому рассказу и загляните в дневник.</p>
                  <button onClick={() => revisit(2)}>Вернуться к «Бэле»</button>
                  <button onClick={() => go("diary")}>Открыть дневник и письмо</button></>}
              {controls}
            </div>
          </>}
          {tab === "world" && <>
            <div className={s.shelves + " " + h.shelves}>
              {shelves.map(([key,img,desc]) => <button key={key} onClick={() => go(key)}>
                <img src={img} alt="" className={key === "cast" ? s.paintedFace : undefined}/>
                <strong>{tabs[key]}</strong><span>{desc}</span>
              </button>)}
            </div>
            <div className={s.actions}><Link href={author}>Жизнь Лермонтова</Link>
              <Link href={author + "#history-" + heroId}>История создания</Link>
              <Link href={lessonHref(heroId)}>Разбор предисловия</Link></div>
          </>}
          {tab === "cast" && <HeroPeople initial={item} people={opened.characters} links={payload?.world?.relations ?? []}
            onDiscuss={c => discuss({kind:"character",id:c.id})}/>}
          {tab === "atlas" && <Atlas initial={item} places={opened.places} discuss={discuss}/>}
          {tab === "voices" && <Witnesses data={data} index={index} opened={opened}/>}
          {tab === "events" && <Events data={data} opened={opened} revisit={revisit}/>}
          {tab === "gallery" && <div className={h.gallery}>
            {data.readings.flatMap(p => [{chapter:p.chapter,key:"scene-"+p.chapter,title:p.title,alt:p.alt},
              ...data.more.filter(m => m.chapter === p.chapter)]).map(a =>
              <figure key={a.key}><ZoomableImage className={s.zoom} src={art(a.key)} alt={a.alt} caption={a.title}/>
                <figcaption><button onClick={() => revisit(a.chapter)}>{a.chapter} · {a.title} ↗</button></figcaption>
              </figure>)}
          </div>}
          {tab === "practice" && <HeroStudy data={data} index={index}/>}
          {tab === "companion" && <div className={s.tools}>
            <WorkCompanion work={work} bookmark={stop} discussionTarget={subject} onClearSubject={() => focus(null)}/>
          </div>}
          {main !== tab && <div className={s.actions}>
            {scene > 0 && scene <= index && <button onClick={() => revisit(scene)}>Вернуться к сцене</button>}
            <button onClick={() => go("world")}>Все разделы мира</button>
            <button onClick={() => go("path")}>Вернуться к закладке</button>
          </div>}
        </>}
      </div>}
  </article>
}
