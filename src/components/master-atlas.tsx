"use client"

import { useRef, useState } from "react"
import { ArrowUpRight, ChevronDown, LockKeyhole, MapPin } from "lucide-react"
import { buildAtlasPins, buildAtlasRails, getPlaceContext } from "@/lib/atlas"
import { mediaUrl } from "@/lib/media-url"
import type { Bookmark, World } from "@/lib/types"
import { CharacterPortraitImage } from "./character-portrait"
import { ZoomableImage } from "./zoomable-image"
import { SchoolAtlasMap } from "./school-atlas-map"
import { SchoolIllustration, SchoolIllustrationFallback } from "./school-illustration"
import { orwellChapterLabel } from "@/lib/orwell-chapters"
import { flowersForAlgernonChapterLabel } from "@/lib/flowers-for-algernon-chapters"

const chapterLabel = (bookmark: Bookmark, workId: string) =>
  workId === "master-and-margarita" && bookmark.kind === "chapter" && bookmark.index === 33
    ? "Эпилог"
    : workId === "nineteen-eighty-four" && bookmark.kind === "chapter"
      ? orwellChapterLabel(bookmark.index)
      : workId === "flowers-for-algernon" && bookmark.kind === "chapter"
        ? flowersForAlgernonChapterLabel(bookmark.index)
        : bookmark.kind === "chapter" && !bookmark.label ? `Глава ${bookmark.index}` : bookmark.label

export function MasterAtlas({
  world, bookmark, onCharacter, onDiscuss, initialPlaceId,
}: {
  world: World
  bookmark: Bookmark
  onCharacter?: (id: string) => void
  onDiscuss?: (id: string) => void
  initialPlaceId?: string
}) {
  const [selectedId, setSelectedId] = useState<string | null>(initialPlaceId ?? null)
  const detailRef = useRef<HTMLElement>(null)
  const pins = buildAtlasPins(world, bookmark)
  const open = pins.filter(pin => pin.unlocked && pin.name)
  const selected = open.find(pin => pin.id === selectedId) ?? open[0]
  const rails = buildAtlasRails(world, bookmark).filter(rail => rail.events.length)
  const context = selected ? getPlaceContext(world, selected.id, bookmark) : null
  const janeEyre = world.workId === "jane-eyre"
  const eden = world.workId === "east-of-eden"
  const orwell = world.workId === "nineteen-eighty-four"
  const algernon = world.workId === "flowers-for-algernon"
  const littlePrince = world.workId === "little-prince"
  const beartown = world.workId === "beartown"
  const harryBook = world.workId === "harry-potter-book"
  const anna = world.workId === "anna-karenina"
  const school = anna || janeEyre || orwell || algernon || littlePrince || beartown || harryBook || ["eugene-onegin", "master-and-margarita", "crime-and-punishment", "dead-souls", "pride-and-prejudice"].includes(world.workId)
  const locked = pins.length - open.length

  function selectPlace(id: string) {
    const trigger = document.activeElement
    setSelectedId(id)
    requestAnimationFrame(() => {
      const detail = detailRef.current
      // A delayed frame must not take focus back from the reader's next action.
      if (!detail || (document.activeElement !== trigger && document.activeElement !== document.body)) return
      detail.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start",
      })
      detail.focus({ preventScroll: true })
    })
  }

  const placeGallery = <div className="master-place-grid" role="group" aria-label="Выбрать место">
        {open.map(place => <button key={place.id} type="button"
          aria-label={`Выбрать место: ${place.name}`}
          aria-pressed={selected?.id === place.id} aria-controls="master-place-detail"
          onClick={() => selectPlace(place.id)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {anna ? <SchoolIllustration src={place.imageSrc} alt="" /> : place.imageSrc && <img src={mediaUrl(place.imageSrc)} alt="" loading="lazy" decoding="async" width={720} height={540} />}
          <span className="master-place-copy">
            <small>{world.layerLabels?.[place.layer] ?? place.layer} · {chapterLabel(place.unlockedAt, world.workId)}</small>
            <span className="master-place-name">{place.name}</span>
            <span className="master-place-open">Рассмотреть место <ChevronDown size={16} aria-hidden="true" /></span>
          </span>
        </button>)}
      </div>

  return <section className="master-atlas" aria-label="Места и события книги">
    {world.workId === "eugene-onegin" ? <header className="master-atlas-heading">
      <h2>Карта романа</h2>
      <p>Выберите место на карте или в списке, чтобы вспомнить сцену и обсудить её с лисом.</p>
    </header> : <header className="master-atlas-heading">
      <p className="story-eyebrow">География истории</p>
      <h2>{orwell ? "Лондон: места под надзором" : algernon ? "Нью-Йорк Чарли: места повседневной жизни" : littlePrince ? "От Б-612 к колодцу" : beartown ? "По улицам Бьорнстада" : harryBook ? "От Тисовой улицы к Хогвартсу" : "Места, где всё происходит"}</h2>
      <p>{eden ? "Выберите место, чтобы вспомнить, кто здесь бывал и что здесь произошло." : orwell ? "Художественная карта романа и открытые по вашей главе места. Выберите точку, чтобы увидеть связанные события и героев." : littlePrince ? "Художественная карта сказки и открытые по вашей главе места. Выберите точку, чтобы увидеть связанные события и героев." : beartown ? "Найти знакомое место можно на карте или в списке под ней." : harryBook ? "Художественная карта пути и открытые по вашей главе места. Выберите точку, чтобы увидеть связанные события и героев." : "Выберите место: вспомните события и героев, которые с ним связаны. Здесь только то, что уже прочитано."}</p>
    </header>}
    {school && <SchoolAtlasMap workId={world.workId} places={open} selectedId={selected?.id} labels={world.layerLabels ?? {}} onSelect={selectPlace} />}
    {!selected ? <div className="master-atlas-empty">
      <MapPin size={30} aria-hidden="true" />
      <h3>{rails.length ? "Первые места ещё впереди" : "История ещё впереди"}</h3>
      <p>{rails.length ? "Уже прочитанные события доступны ниже. Иллюстрированные места откроются по мере чтения." : "Отметьте первую прочитанную главу в блоке «Мой прогресс» — и откроются первые места."}</p>
    </div> : <>
      {!janeEyre && (school ? <details className="school-atlas-plates"><summary>Иллюстрированные места · {open.length}</summary>{placeGallery}</details> : placeGallery)}

      <section id="master-place-detail" ref={detailRef} tabIndex={-1} aria-label={`Место: ${selected.name}`} className="master-place-detail">
        <div className="master-place-scene">
          {selected.imageSrc ? (
            <ZoomableImage
              src={mediaUrl(selected.imageSrc) ?? selected.imageSrc}
              alt={selected.name}
              caption={selected.name}
              width={720}
              height={540}
              imgClassName="master-place-scene-image"
              fallback={anna ? <SchoolIllustrationFallback /> : undefined}
            />
          ) : anna ? <SchoolIllustrationFallback /> : null}
          <p>{world.layerLabels?.[selected.layer] ?? selected.layer} · {eden ? chapterLabel(selected.unlockedAt, world.workId) : `Знакомо с ${chapterLabel(selected.unlockedAt, world.workId).toLowerCase().replace("глава", "главы")}`}</p>
        </div>
        <div className="master-place-story">
          <h3>{selected.name}</h3>
          <p className="master-place-note">{selected.note}</p>
          {onDiscuss && <button type="button" className="master-primary master-place-discuss" onClick={() => onDiscuss(selected.id)}>Обсудить это место с лисом</button>}
          <h4>Что здесь произошло</h4>
          {context?.events.length ? <ol className="master-place-events">
            {context.events.map(event => <li key={event.id}><small>{chapterLabel(event.unlockedAt, world.workId)}</small><p>{event.label}</p></li>)}
          </ol> : <p className="master-atlas-muted">События этого места ещё не открыты до вашей главы.</p>}
          {!!context?.characters.length && <div className="master-place-people">
            <h4>С этим местом связаны</h4>
            <ul>{context.characters.map(person => <li key={person.id}>
              <button type="button" aria-label={`Открыть героя: ${person.name}${person.role ? ` ${person.role}` : ""}`} onClick={() => onCharacter?.(person.id)} disabled={!onCharacter}>
                <CharacterPortraitImage id={`place-person-${person.id}`} unlocked portrait={person.portrait} alt="" size="md" />
                <span>{person.name} <small>{person.role}</small></span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </button>
            </li>)}</ul>
          </div>}
        </div>
      </section>

    </>}
      {rails.length > 0 && <section className="master-atlas-timeline" aria-label="События до вашей главы">
        <h3>События по ходу чтения</h3>
        <p className="master-atlas-muted">{eden ? "События собраны по частям романа. Номер главы поможет найти нужную сцену." : "Линии сюжета разделены. Номера глав помогут вернуться к нужному эпизоду."}</p>
        <div className="master-timeline-grid">
          {rails.map(rail => <section key={rail.axis} aria-label={`Линия: ${rail.label}`}>
            <h4>{rail.label}</h4>
            <ol>{rail.events.map(event => <li key={event.id}>
              <small>{chapterLabel(event.unlockedAt, world.workId)}</small>
              <p>{event.label}</p>
              {!!event.placeIds?.length && <div className="master-event-places">
                {open.filter(place => event.placeIds?.includes(place.id)).map(place =>
                  <button key={place.id} type="button" aria-label={`Перейти к месту: ${place.name}`} onClick={() => selectPlace(place.id)}>
                    <MapPin size={14} aria-hidden="true" />{place.name}
                  </button>)}
              </div>}
            </li>)}</ol>
          </section>)}
        </div>
      </section>}
    {locked > 0 && <p className="master-atlas-locked"><LockKeyhole size={18} aria-hidden="true" />Следующие места откроются по мере чтения · ещё {locked}</p>}
  </section>
}
