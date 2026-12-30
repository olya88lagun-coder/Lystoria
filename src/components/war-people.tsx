"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowUpRight, ChevronRight, X } from "lucide-react"
import { chapterSource, volumeName, volumes, warChapters, warMark } from "@/lib/war-chapters"
import type { Bookmark, Character, World } from "@/lib/types"
import { mediaUrl } from "@/lib/media-url"
import { warCharactersHref } from "@/lib/story-links"
import s from "./war-edition.module.css"

const numberOf = (b: Bookmark) => b.kind === "chapter" ? b.index : 0
const textLink = (index: number, text = "Открыть главу у Толстого") =>
  <a href={chapterSource(index)} target="_blank" rel="noreferrer">{text} <ArrowUpRight size={15} aria-hidden /></a>

export function Position({ index, apply, cancel, directory }: { index: number; apply: (n: number) => void; cancel: () => void; directory?: boolean }) {
  const [draft, setDraft] = useState(index || 1)
  const [reset, setReset] = useState(false)
  const {volume, part, chapter} = warChapters[draft - 1]
  function choose(v: number, p = 1, c = 1) {
    setDraft(1 + warChapters.findIndex(item => item.volume === v && item.part === p && item.chapter === c))
  }
  return <section className={s.panel} id="reading-position">
    <h2>До какой главы вы дочитали?</h2>
    <p>Отметьте последнюю главу, которую прочли целиком. По ней откроются портреты, связи и разборы.</p>
    <div className={s.picker}>
      <label>Том<select value={volume} onChange={e => choose(+e.target.value)}>
        {volumes.map((_, i) => <option value={i+1} key={i}>{volumeName(i+1)}</option>)}
      </select></label>
      <label>Часть<select value={part} onChange={e => choose(volume, +e.target.value)}>
        {volumes[volume-1].map((_, i) => <option key={i}>{i+1}</option>)}
      </select></label>
      <label>Глава<select value={chapter} onChange={e => choose(volume, part, +e.target.value)}>
        {Array.from({length: volumes[volume-1][part-1]}, (_,i) => <option key={i}>{i+1}</option>)}
      </select></label>
    </div>
    <p>{textLink(draft, "Сверить место в тексте")}</p>
    {!directory && draft < index && <p>Более поздние материалы скроются. Записи в дневнике сохранятся.</p>}
    <div className={s.actions}>
      <button className={s.primary} onClick={() => apply(draft)}>{directory ? "Показать героев" : "Прочитано до этой главы"}</button>
      <button onClick={cancel}>Отмена</button>
    </div>
    {!directory && index > 0 && (reset ? <div>
      <p role="status">Материалы и записи к прочитанным главам скроются. Вы снова увидите их, когда вернёте закладку.</p>
      <div className={s.actions}>
        <button onClick={() => apply(0)}>Скрыть главы и начать заново</button>
        <button onClick={() => setReset(false)}>Оставить закладку</button>
      </div>
    </div> : <button className={s.reset} onClick={() => setReset(true)}>Вернуться к началу и скрыть все главы</button>)}
  </section>
}

export function Portraits({ people, links }: { people: Character[]; links: World["relations"] }) {
  const [query, search] = useState("")
  const [active, select] = useState<Character>()
  const dialog = useRef<HTMLDialogElement>(null)
  const norm = (str: string) => str.toLowerCase().replaceAll("ё", "е")
  const [family, setFamily] = useState("")
  const houses = [
    ["Ростовы", "p09 p10 p11 p12 p13 p14 p23"],
    ["Болконские", "p05 p06 p16 p17"],
    ["Курагины", "p02 p04 p21"],
    ["Друбецкие", "p07 p15"],
  ].filter(([,ids]) => people.some(p => ids.split(" ").includes(p.id)))
  const shown = people.filter(person => (!family || family.split(" ").includes(person.id)) &&
    norm(person.name + " " + person.role).includes(norm(query.trim())))
  function open(person: Character) {
    select(person)
    dialog.current?.showModal()
    dialog.current?.scrollTo(0, 0)
  }
  return <>
    <div className={s.line}><h2>Герои и связи</h2>
      <input type="search" aria-label="Найти героя" placeholder="Имя или фамилия" value={query} onChange={e => search(e.target.value)} />
    </div>
    <p>Открыто {people.length} из 24 · Нажмите на портрет, чтобы увидеть связи.</p>
    <div className={s.actions} aria-label="Семьи">
      <button aria-pressed={!family} onClick={() => setFamily("")}>Все</button>
      {houses.map(([name,ids]) => <button key={name} aria-pressed={family === ids} onClick={() => setFamily(ids)}>{name}</button>)}
    </div>
    {!shown.length && <p>Среди открытых героев совпадений нет. <button onClick={() => { search(""); setFamily("") }}>Сбросить поиск</button></p>}
    <div className={s.grid}>{shown.map(c => <button key={c.id} onClick={() => open(c)} aria-haspopup="dialog">
      <img src={mediaUrl(c.portrait?.imageSrc)} alt="" loading="lazy" width={551} height={691} />
      <span>{c.name}</span>
    </button>)}</div>
    <dialog ref={dialog} className={s.dialog} aria-labelledby="portrait-name" onClose={() => select(undefined)}>
      <button className={s.close} aria-label="Закрыть портрет" onClick={() => dialog.current?.close()}><X /></button>
      {active && <div className={s.bio}>
        <img src={mediaUrl(active.portrait?.imageSrc)} alt={active.portrait?.description} />
        <div key={active.id} aria-live="polite">
          <div className={s.kicker}>{active.unlockedAt.label}</div><h2 id="portrait-name">{active.name}</h2>
          <p>{active.role}</p><p>{active.portrait?.description}</p>
          {textLink(numberOf(active.unlockedAt), "Сверить с романом")}
          <h3>Рядом в романе</h3>
          {people.filter(c => c.id !== active.id).map(c => {
            const pair = links.filter(r => r.from === active.id && r.to === c.id || r.to === active.id && r.from === c.id)
            return pair.length ? <div key={c.id} className={s.pair}>
              <button onClick={() => open(c)}><img src={mediaUrl(c.portrait?.imageSrc)} alt="" />{c.name} <ChevronRight size={15}/></button>
              {pair.map(link => <p key={link.relation}>{link.relation} {textLink(numberOf(link.unlockedAt),link.unlockedAt.label)}</p>)}
            </div> : null
          })}
          {!links.some(r => r.to === active.id || r.from === active.id) && <p>Связи появятся по мере чтения.</p>}
        </div>
      </div>}
    </dialog>
  </>
}


export function WarDirectory({ index, people, links }: { index: number; people: Character[]; links: World["relations"] }) {
  const router = useRouter()
  const [changing, show] = useState(false)
  return <>
    {changing ? <Position index={index} directory apply={n => {
      if (n === index) show(false)
      else router.push(warCharactersHref + "?chapter=" + n)
    }} cancel={() => show(false)} /> :
      <button onClick={() => show(true)}>{warMark(index).label} · Изменить главу</button>}
    <Portraits people={people} links={links}/>
  </>
}
