"use client"

import { useState } from "react"
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, MessageCircle, MapPin, ListChecks } from "lucide-react"
import { mediaUrl } from "@/lib/media-url"
import { prestigeViews, type PrestigeView } from "@/lib/prestige-workspace"
import type { DiscussionTarget } from "@/lib/discussion-target"
import type { Character, World } from "@/lib/types"
import { ZoomableImage } from "./zoomable-image"
import { IllustratedPlaceCard } from "./illustrated-place-card"

type Props = {
  world: World
  view: PrestigeView
  navigate: (view: PrestigeView) => void
  timeline?: TimelinePosition
  explain: (id: string, position?: TimelinePosition) => void
  quiz: () => void
  ask: (target?: DiscussionTarget) => void
}

function Doors({ world, navigate, explain, quiz, ask }: Props) {
  const stage = world.places.find(p => p.id === "stage")?.imageSrc
  const lab = world.places.find(p => p.id === "tesla-lab")?.imageSrc
  const doors = [
    { title: "Герои и связи", hint: "Кто кому доверяет?", art: world.characters.slice(0, 2).map(c => c.portrait?.imageSrc), go: () => navigate("cast") },
    { title: "Хронология", hint: "Как монтаж меняет историю?", art: [lab], go: () => navigate("timeline") },
    { title: "Разбор финала", hint: "Что мы упустили в начале?", art: [stage], go: () => explain("ending") },
  ]
  return <>
    <div className="pf-intro"><h2>За кулисами «Престижа»</h2><span>Включая развязку</span></div>
    <div className="pf-doors">
      {doors.map(door => <button key={door.title} onClick={door.go}>
        <span className="pf-art">{door.art.map(src => src && <img key={src} src={mediaUrl(src)} alt="" />)}</span>
        <span className="pf-caption"><strong>{door.title}</strong><span>{door.hint}</span></span>
        <ArrowRight aria-hidden size={22} />
      </button>)}
    </div>
    <div className="pf-extras">
      <button onClick={() => navigate("atlas")}><MapPin aria-hidden size={20} />Места фильма</button>
      <button onClick={() => ask()}><MessageCircle aria-hidden size={20} />Спросить лиса</button>
      {world.understandingCheck && <button onClick={quiz}><ListChecks aria-hidden size={21} />Проверить себя</button>}
    </div>
  </>
}

function Face({ person }: { person: Character }) {
  const src = mediaUrl(person.portrait?.imageSrc)
  return src ? <img src={src} alt="" /> : <span aria-hidden>{person.name[0]}</span>
}

function Cast({ world, person, choose, ask }: Pick<Props, "world" | "ask"> & {
  person: Character; choose: (id: string) => void
}) {
  const portrait = mediaUrl(person.portrait?.imageSrc)
  const links = world.relations.flatMap(({ from, to, relation }) => {
    const other = from === person.id ? to : to === person.id ? from : undefined
    const partner = world.characters.find(c => c.id === other)
    return partner ? [{ partner, relation }] : []
  })
  const [selected, select] = useState("")
  function switchPerson(id: string) {
    select("")
    choose(id)
  }
  const link = links.find(l => l.partner.id === selected) ?? links[0]
  const index = world.characters.indexOf(person)
  const step = (offset: number) => switchPerson(world.characters[(index + offset + world.characters.length) % world.characters.length].id)

  return <>
    <div className="pf-faces" role="group" aria-label="Выберите героя">
      {world.characters.map(c => <button key={c.id} aria-pressed={person.id === c.id} aria-label={c.name}
        onClick={() => switchPerson(c.id)}>
        <Face person={c} />{c.id === "alley" ? "Элли" : c.name.split(" ")[0]}
      </button>)}
    </div>
    <div className="pf-picker">
      <button aria-label="Предыдущий герой" onClick={() => step(-1)}><ChevronLeft /></button>
      <select aria-label="Выберите героя" value={person.id} onChange={e => switchPerson(e.target.value)}>
        {world.characters.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <button aria-label="Следующий герой" onClick={() => step(1)}><ChevronRight /></button>
    </div>
    <div className="pf-profile">
      {portrait ? <ZoomableImage src={portrait} alt={person.name} caption={person.name} width={800} height={1100}
        className="film-card-zoom" imgClassName="pf-portrait" /> :
        <div className="pf-monogram" aria-hidden>{person.name.split(" ").map(word => word[0]).join("")}</div>}
      <div className="pf-person" aria-live="polite">
        <h2>{person.name}</h2><p>{person.role}</p>
        <button className="pf-ask" onClick={() => ask({ kind: "character", id: person.id })}><MessageCircle size={18} />Обсудить героя с лисом</button>
      </div>
      {link && <section className="pf-relations" aria-label="Связи героя">
        <h3>Что их связывает?</h3>
        <div className="pf-partners">{links.map(({ partner }) =>
          <button key={partner.id} aria-label={partner.name} title={partner.name}
            aria-pressed={partner === link.partner} onClick={() => select(partner.id)}><Face person={partner} /></button>)}</div>
        <div aria-live="polite">
          <strong>{person.name} и {link.partner.name}</strong>
          <p>{link.relation}</p>
          <button className="pf-link" onClick={() => switchPerson(link.partner.id)}>К герою · {link.partner.name}<ArrowRight size={17} /></button>
        </div>
      </section>}
    </div>
  </>
}

// The axes describe different moments. Preserve a separate selection on each.
const moments: Record<string, [string, string]> = {
  "chronology-early": ["Ученичество", "three-parts"],
  "chronology-julia": ["Водный номер", "water-tank"],
  "chronology-rivalry": ["Соперники", "transported-man"],
  "chronology-tesla": ["Поездка к Тесле", "tesla-machine"],
  "chronology-ending": ["Цена фокуса", "cost-of-prestige"],
  "screen-opening": ["Первые кадры", "three-parts"],
  "screen-investigation": ["Расследование", "water-tank"],
  "screen-diaries": ["Дневники", "diaries"],
  "screen-colorado": ["Колорадо", "tesla-machine"],
  "screen-reveal": ["Развязка", "ending"],
}

type Axis = "chronology" | "film-order"

export type TimelinePosition = {
  axis: Axis
  indices: Record<Axis, number>
  title: string
}

function Timeline({ world, ask, explain, showPerson, timeline }: Pick<Props, "world" | "ask" | "explain" | "timeline"> & {
  showPerson: (id: string) => void
}) {
  const [axis, setAxis] = useState<Axis>(timeline?.axis ?? "chronology")
  const [indices, setIndices] = useState(timeline?.indices ?? { chronology: 0, "film-order": 0 })
  const events = world.timeline.filter(e => e.axis === axis)
  const index = indices[axis]
  const event = events[index]
  if (!event) return null
  const select = (i: number) => setIndices({ ...indices, [axis]: i })
  const [title, topic] = moments[event.id] ?? [event.label]
  const people = world.characters.filter(c => event.characterIds?.includes(c.id))
  const places = world.places.filter(p => event.placeIds?.includes(p.id))
  const art = mediaUrl(places[0]?.imageSrc)
  return <div className="pf-timeline">
    <div className="pf-axis" role="group" aria-label="Порядок событий">
      <button aria-pressed={axis === "chronology"} onClick={() => setAxis("chronology")}>По времени</button>
      <button aria-pressed={axis === "film-order"} onClick={() => setAxis("film-order")}>В фильме</button>
    </div>
    <p>{axis === "chronology" ? "Что случилось с героями, от первых выступлений до развязки." :
      "Как зритель узнаёт о событиях через монтаж, дневники и воспоминания."}</p>
    <div className="pf-strip" role="group" aria-label="Выберите эпизод">
      {events.map((e, i) => <button key={e.id} aria-pressed={i === index} onClick={() => select(i)}>
        <span>0{i + 1}</span><strong>{moments[e.id]?.[0] ?? e.label}</strong>
      </button>)}
    </div>
    <div className="pf-event">
      {art && <img src={art} alt={places[0].name} />}
      <div>
        <div aria-live="polite"><h2>{title}</h2><p>{event.label}.</p></div>
        <div className="pf-links">
          {people.map(c => <button className="pf-link" key={c.id} onClick={() => showPerson(c.id)}>{c.name}</button>)}
        </div>
        <div className="pf-links">
          {places.map(p => <button className="pf-link" key={p.id} onClick={() => ask({ kind: "place", id: p.id })}><MapPin size={16} />Обсудить место · {p.name}</button>)}
        </div>
        {topic && <div className="pf-actions">
          <button className="pf-ask" onClick={() => ask({ kind: "scene", id: topic })}><MessageCircle size={18} />Спросить лиса</button>
          <button className="pf-link" onClick={() => explain(topic, { axis, indices, title })}>Разбор сцены <ArrowRight size={17} /></button>
        </div>}
      </div>
    </div>
  </div>
}

export function PrestigeWorld(props: Props) {
  const { world, view, navigate, ask } = props
  const [id, choose] = useState("")
  const person = world.characters.find(c => c.id === id) ?? world.characters[0]
  if (view === "world") return <Doors {...props} />
  return <>
    <div className="pf-bar">
      <button className="pf-link" onClick={() => navigate("world")}><ArrowLeft size={16} />Мир фильма</button>
      <select aria-label="Раздел мира" value={view} onChange={e => navigate(e.target.value as PrestigeView)}>
        {(["cast", "timeline", "atlas"] as const).map(key => <option key={key} value={key}>{prestigeViews[key]}</option>)}
      </select>
    </div>
    {view === "cast" && person && <Cast world={world} person={person} choose={choose} ask={ask} />}
    {view === "timeline" && <Timeline {...props} showPerson={id => { choose(id); navigate("cast") }} />}
    {view === "atlas" && <div className="prestige-place-grid">{world.places.map(place =>
      <IllustratedPlaceCard key={place.id} name={place.name} note={place.note} imageSrc={place.imageSrc}
        onDiscuss={() => ask({ kind: "place", id: place.id })} />)}</div>}
  </>
}
