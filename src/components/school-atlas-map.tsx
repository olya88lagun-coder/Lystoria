"use client"

import { readingUnitLabel } from "@/lib/reading-editions"
import { useId, useState, type ReactNode } from "react"
import { mediaUrl } from "@/lib/media-url"
import type { AtlasPlacePin } from "@/lib/atlas"

const annaMapPositions: Record<string, { x: number; y: number }> = {
  home: { x: 12, y: 44 },
  office: { x: 22, y: 23 },
  ice: { x: 19, y: 63 },
  station: { x: 36, y: 28 },
  petersburg: { x: 73, y: 12 },
  fields: { x: 50, y: 78 },
  estate: { x: 87, y: 70 },
  shcherbatsky: { x: 33, y: 47 },
  ballroom: { x: 50, y: 37 },
  racecourse: { x: 89, y: 44 },
  spa: { x: 11, y: 82 },
  church: { x: 8, y: 12 },
  "hotel-nikolai": { x: 71, y: 63 },
  assembly: { x: 72, y: 31 },
  "lydia-house": { x: 87, y: 25 },
  obiralovka: { x: 56, y: 56 },
}

/** A literary diagram, deliberately not a claim about geographical distances. */
export function SchoolAtlasMap({ workId, places, selectedId, labels, onSelect, detail }: {
  detail?: ReactNode
  workId: string; places: AtlasPlacePin[]; selectedId?: string; labels: Record<string, string>; onSelect: (id: string) => void
}) {
  const [layer, setLayer] = useState("all")
  const id = useId().replace(/:/g, "")
  const onegin = workId === "eugene-onegin"
  const crime = workId === "crime-and-punishment"
  const souls = workId === "dead-souls"
  const janeEyre = workId === "jane-eyre"
  const master = workId === "master-and-margarita"
  const orwell = workId === "nineteen-eighty-four"
  const algernon = workId === "flowers-for-algernon"
  const littlePrince = workId === "little-prince"
  const pride = workId === "pride-and-prejudice"
  const beartown = workId === "beartown"
  const harryBook = workId === "harry-potter-book"
  const anna = workId === "anna-karenina"
  const pilateUnlocked = master && places.some(place => place.layer === "pilate")
  const illustratedMap = anna || onegin || crime || souls || master || janeEyre || orwell || algernon || littlePrince || pride || beartown || harryBook
  const janeMap = janeEyre
  const mapCopy = anna
    ? { eyebrow: "Атлас романа", title: "Москва, Петербург и дороги между ними", text: "Художественная карта связывает московские дома, станции и петербургские набережные. Выберите номер или место в списке — откроются иллюстрация и события до вашей закладки." }
    : pride
    ? { eyebrow: "Путеводитель по роману", title: "От Лонгборна к Пемберли", text: "Художественная карта связывает усадьбы и места встреч. Выберите уже открытое место, чтобы увидеть его события и героев без спойлеров." }
    : beartown
    ? { eyebrow: "Путеводитель по роману", title: "Медвежий угол: арена, улица, лес", text: "Художественная карта связывает арену, улицу, дом, бар, кабинет клуба и дорогу к лесу. Выберите уже открытое место — увидите связанные события и героев." }
    : harryBook
    ? { eyebrow: "Путеводитель по роману", title: "От Тисовой улицы к Хогвартсу", text: "Художественная карта связывает дом, Косой переулок, вокзал, замок, Большой зал и Запретный лес. Выберите уже открытое место — увидите связанные события и героев." }
    : janeEyre
    ? { eyebrow: "Путеводитель по роману", title: "Путь Джейн: от Ловуда до Ферндина", text: "Нарисованная литературная карта связывает дома, школу и северные пустоши романа. Отмеченные места и их истории открываются по мере чтения." }
    : orwell
      ? { eyebrow: "Путеводитель по роману", title: "Лондон под надзором", text: "Художественная схема показывает пространство романа, а не точный план города. Выберите уже открытое место — и проследите, как оно связано с памятью, личной жизнью и властью." }
    : onegin
    ? { eyebrow: "Путеводитель по роману", title: "Где разворачивается роман", text: "Это схема мест и переходов между ними, а не точная географическая карта. Выберите точку — увидите, что уже произошло здесь и кто с этим связан." }
    : crime
      ? { eyebrow: "Атлас романа", title: "Петербург: улицы, дворы и комнаты", text: "Художественная карта связывает каморку, лестницу, площадь и канал. На самой картине нет названий: выберите номер или место в списке — откроются иллюстрация и события до вашей закладки." }
    : souls
      ? { eyebrow: "Атлас поэмы", title: "Город, дорога и усадьбы", text: "Художественная карта связывает губернский город, дорогу и усадьбы. На самой картине нет названий: выберите номер или место в списке — откроются иллюстрация и события до вашей закладки." }
      : master
        ? pilateUnlocked
          ? { eyebrow: "Атлас романа", title: "Москва и Ершалаим", text: "Художественная карта связывает пруд, городские дома и дворец прокуратора. На самой картине нет названий: выберите номер или место в списке — откроются иллюстрация и события до вашей закладки." }
          : { eyebrow: "Атлас романа", title: "Москва в романе", text: "Художественная карта показывает уже открытые московские места. На самой картине нет названий: выберите номер или место в списке." }
        : algernon
          ? { eyebrow: "Путеводитель по роману", title: "Нью-Йорк Чарли: от пекарни до лаборатории", text: "Художественная схема связывает места его повседневной жизни. Выберите точку, чтобы увидеть уже открытые места, события и героев." }
          : littlePrince
            ? { eyebrow: "Путеводитель по сказке", title: "От Б-612 к колодцу", text: "Художественная карта связывает астероиды, пустыню и земные встречи. Выберите уже открытое место — увидите связанные события и героев." }
            : null
  const layers = [...new Set(places.map(place => place.layer))]
  const visible = places.filter(place => layer === "all" || place.layer === layer)
  const numbered = places.map((place, index) => ({ ...place, ...(anna ? annaMapPositions[place.id] : undefined), number: index + 1 }))
  const mapPositions: Record<string, { x: number; y: number }> = anna
    ? annaMapPositions
    : pride
    ? { longbourn: { x: 14, y: 18 }, meryton: { x: 16, y: 48 }, netherfield: { x: 52, y: 19 }, hunsford: { x: 61, y: 40 }, rosings: { x: 86, y: 19 }, pemberley: { x: 69, y: 62 } }
    : beartown
    ? { rink: { x: 38, y: 22 }, "bear-bar": { x: 45, y: 48 }, "club-office": { x: 74, y: 44 }, "main-street": { x: 26, y: 68 }, "andersson-house": { x: 66, y: 76 }, "forest-road": { x: 82, y: 28 } }
    : harryBook
    ? { "privet-drive": { x: 14, y: 82 }, "diagon-alley": { x: 68, y: 52 }, platform: { x: 48, y: 72 }, hogwarts: { x: 78, y: 22 }, "great-hall": { x: 86, y: 32 }, forest: { x: 90, y: 48 } }
    : janeEyre
    ? { "p-red-room": { x: 14, y: 22 }, "p-lowood": { x: 56, y: 24 }, "p-library": { x: 44, y: 47 }, "p-garden": { x: 57, y: 52 }, "p-moor-house": { x: 78, y: 73 }, "p-ferndean": { x: 20, y: 77 } }
    : orwell
      ? { p01: { x: 17, y: 30 }, p02: { x: 74, y: 25 }, p03: { x: 48, y: 57 }, p04: { x: 43, y: 64 }, p05: { x: 79, y: 77 }, p06: { x: 20, y: 80 } }
    : algernon
      ? { "p-room": { x: 22, y: 20 }, "p-bakery": { x: 48, y: 18 }, "p-classroom": { x: 78, y: 22 }, "p-laboratory": { x: 78, y: 72 }, "p-park": { x: 52, y: 78 } }
    : littlePrince
      ? { desert: { x: 22, y: 72 }, b612: { x: 12, y: 22 }, "king-asteroid": { x: 32, y: 18 }, "rose-garden": { x: 48, y: 68 }, "wheat-field": { x: 68, y: 72 }, well: { x: 86, y: 78 } }
    : onegin
    ? { "petersburg-youth": { x: 17, y: 27 }, "petersburg-hall": { x: 19, y: 39 }, "larin-drawing-room": { x: 22, y: 72 }, "writing-desk": { x: 30, y: 77 }, "garden-path": { x: 41, y: 79 }, "winter-clearing": { x: 56, y: 67 }, "onegin-study": { x: 32, y: 68 } }
    : crime
      ? { garret: { x: 16, y: 70 }, staircase: { x: 24, y: 54 }, tavern: { x: 34, y: 46 }, sennaya: { x: 49, y: 56 }, bridge: { x: 73, y: 78 }, "sonya-room": { x: 68, y: 42 }, office: { x: 86, y: 58 } }
    : souls
      ? { town: { x: 20, y: 76 }, road: { x: 46, y: 56 }, manilov: { x: 54, y: 40 }, korobochka: { x: 56, y: 34 }, nozdrev: { x: 61, y: 30 }, sobakevich: { x: 52, y: 48 }, plyushkin: { x: 68, y: 18 }, chamber: { x: 28, y: 70 }, ball: { x: 14, y: 68 }, rumor: { x: 24, y: 84 }, officials: { x: 34, y: 74 } }
      : master && detail && !pilateUnlocked
        ? { "patriarch-ponds": { x: 36, y: 76 }, "moscow-day": { x: 76, y: 42 } }
      : master
        ? { "patriarch-ponds": { x: 18, y: 63 }, "moscow-day": { x: 38, y: 46 }, "herod-palace": { x: 83, y: 62 }, "pilate-layer": { x: 67, y: 45 }, griboedov: { x: 32, y: 25 }, clinic: { x: 12, y: 40 }, apartment: { x: 35, y: 70 }, "variety-theatre": { x: 44, y: 37 }, "master-basement": { x: 27, y: 79 }, "bald-mountain": { x: 74, y: 80 } }
        : {}
  const connections = anna || janeEyre || orwell || littlePrince || beartown || harryBook ? [] : layers.flatMap(axis => {
    const group = visible.filter(place => place.layer === axis).sort((a, b) => (a.unlockedAt.kind === "chapter" ? a.unlockedAt.index : 0) - (b.unlockedAt.kind === "chapter" ? b.unlockedAt.index : 0))
    return group.slice(1).map((place, index) => ({ a: group[index], b: place }))
  })
  return <div className="school-atlas-map" data-work-id={workId} data-literary-map={illustratedMap ? "illustrated" : undefined} data-jane-map={janeMap ? "drawn" : undefined}>
    {mapCopy && !detail && <header className="school-map-intro"><span>{mapCopy.eyebrow}</span><h3>{mapCopy.title}</h3><p>{mapCopy.text}</p></header>}
    {places.length > 0 && !anna && (!detail || layers.length > 1) && <div className="school-map-toolbar" role="group" aria-label="Пространства на карте"><button aria-pressed={layer === "all"} onClick={() => setLayer("all")}>Все места</button>{layers.map(axis => <button key={axis} aria-pressed={layer === axis} onClick={() => {
      setLayer(axis)
      if (detail && !places.some(p => p.layer === axis && p.id === selectedId)) {
        const first = places.find(p => p.layer === axis)
        if (first) onSelect(first.id)
      }
    }}>{labels[axis] ?? axis}</button>)}</div>}
    <div className="school-map-scroll" role="region" tabIndex={0} aria-label={onegin ? "Схема пути по роману. Выберите отмеченное место или воспользуйтесь списком ниже." : "Схема мест произведения. Выберите отмеченное место или воспользуйтесь списком ниже."}>
      <div className={master && !pilateUnlocked ? "school-map-board school-map-board--moscow-preview" : "school-map-board"}>{illustratedMap && <img className={`school-map-art${master && !pilateUnlocked ? " school-map-art--moscow-preview" : ""}`} src={mediaUrl(anna ? "/places/anna-karenina/map-atlas.webp" : onegin ? "/places/eugene-onegin/map-illustration.png" : orwell ? "/places/nineteen-eighty-four/map-atlas.webp" : algernon ? "/places/flowers-for-algernon/literary-map.png" : littlePrince ? "/places/little-prince/map.png" : pride ? "/places/pride-and-prejudice/map.png" : beartown ? "/places/beartown/town-map.png" : harryBook ? "/places/harry-potter-book/map.webp" : `/places/${workId}/map-atlas.png`)} alt="" aria-hidden="true" /> }{master && !pilateUnlocked && !detail && <span className="school-map-progress-hint">Новые места откроются дальше</span>}
        <svg viewBox="0 0 600 420" preserveAspectRatio="none" aria-hidden="true">
          <defs><pattern id={`${id}-lines`} width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#a79e86" strokeWidth=".5" opacity=".2" /></pattern></defs>
          {!janeEyre && <><rect width="600" height="420" fill="#eee4d0" /><rect width="600" height="420" fill={`url(#${id}-lines)`} /></>}
          {janeEyre ? null : onegin ? <>
            <path d="M-25 290Q110 190 193 265T410 300T630 170" fill="none" stroke="#76949c" strokeWidth="38" opacity=".22" />
            <path d="M-25 290Q110 190 193 265T410 300T630 170" fill="none" stroke="#597680" strokeWidth="1" opacity=".45" />
            <path d="M330 0Q280 110 357 180M270 420Q290 350 250 290" fill="none" stroke="#a99770" strokeWidth="2" strokeDasharray="3 6" />
            {[65,100,140,195,235,280].map((x, i) => <g key={x} opacity=".25" transform={`translate(${x} ${40 + i % 3 * 20})`}><path d="M0 29L10 0L20 29ZM3 20L10 5L17 20Z" fill="#64745d" /><path d="M10 28V39" stroke="#64745d" /></g>)}
            <path d="M445 90V58H464V46H480V58H500V90M439 90H507M450 66H458M470 66H478M489 66H496M455 77H490" fill="none" stroke="#8f7954" opacity=".3" />
          </> : crime || souls ? <>
            <path d="M-10 325Q130 380 290 210T620 65" fill="none" stroke="#76949c" strokeWidth="32" opacity=".25" />
            <path d="M30 0L460 420M150 0L580 420M0 100L430 420M10 140L540 20M55 270L600 150" fill="none" stroke="#8f7954" strokeWidth="2" opacity=".28" />
            {[60,160,260,360,460].map((x,i) => <path key={x} d={`M${x} ${70+i%2*70}h45v35h-45z`} fill="none" stroke="#8f7954" opacity=".25" />)}
          </> : <>
            <path d="M-20 310Q80 360 170 280T340 320Q390 330 420 360" fill="none" stroke="#76949c" strokeWidth="32" opacity=".22" />
            <path d="M-20 310Q80 360 170 280T340 320Q390 330 420 360" fill="none" stroke="#597680" strokeWidth="1" opacity=".45" />
            <path d="M385 0Q345 150 400 245T380 440" fill="none" stroke="#a08e6d" strokeWidth="1" strokeDasharray="4 7" />
            <path d="M414 347Q485 270 600 330M410 368Q490 315 600 350M405 385Q495 353 600 380" fill="none" stroke="#ae976a" opacity=".3" />
            {[65,105,150,205,250].map((x, i) => <path key={x} d={`M${x} 85V${45 + i % 2 * 12}l15 -8l15 8V85M${x+8} 62v8m14-8v8M${x+8} 75v8m14-8v8`} fill="none" stroke="#8f7954" opacity=".3" />)}
            <path d="M435 110V83H448V62H456V83H470V110M479 110V83Q491 65 503 83V110M427 110H515" fill="none" stroke="#8f7954" opacity=".3" />
          </>}
          {connections.map(({ a, b }) => <path className="school-map-connection" key={`${a.id}-${b.id}`} d={`M${a.x*6} ${a.y*4.2} Q${(a.x+b.x)*3+12} ${(a.y+b.y)*2.1-20} ${b.x*6} ${b.y*4.2}`} fill="none" stroke="#987340" strokeWidth="1.5" strokeDasharray="3 5" />)}
        </svg>
        {numbered.filter(place => layer === "all" || place.layer === layer).map(place => <button key={place.id} className="school-map-pin" style={{ left: `${illustratedMap ? mapPositions[place.id]?.x ?? place.x : place.x}%`, top: `${illustratedMap ? mapPositions[place.id]?.y ?? place.y : place.y}%` }} data-label={illustratedMap && !algernon && !littlePrince && !beartown && !harryBook ? place.name : undefined} title={place.name} aria-label={`На карте: ${place.number}. ${place.name}`} aria-pressed={selectedId === place.id} aria-controls="master-place-detail" onClick={() => onSelect(place.id)}><span>{place.number}</span></button>)}
        <span className="school-map-imprint" aria-hidden="true">{anna ? "МОСКВА · ДОРОГА · ПЕТЕРБУРГ" : janeEyre ? "ДЖЕЙН ЭЙР · ПУТЬ НА СЕВЕР" : onegin ? "ПРОСТРАНСТВО РОМАНА В СТИХАХ" : crime ? "ПЕТЕРБУРГ · УЛИЦЫ И КОМНАТЫ" : souls ? "ГОРОД · ДОРОГА · УСАДЬБЫ" : master ? pilateUnlocked ? "МОСКВА · МЕЖДУ МИРАМИ · ЕРШАЛАИМ" : "МОСКВА · ПЕРВАЯ ЛИНИЯ" : orwell ? "ЛОНДОН · ЛИТЕРАТУРНАЯ СХЕМА" : algernon ? "НЬЮ-ЙОРК · ПУТЬ ЧАРЛИ" : littlePrince ? "Б-612 · ПУСТЫНЯ · КОЛОДЕЦ" : beartown ? "МЕДВЕЖИЙ УГОЛ · АРЕНА · ЛЕС" : harryBook ? "ТИСОВАЯ · ХОГВАРТС · ЛЕС" : "ЛИТЕРАТУРНАЯ СХЕМА"}</span>
      </div>
    </div>
    {detail}
    <p className="school-map-caption">{detail ? "Расстояния на карте условны. Номера мест указаны в списке." : anna || crime || souls || janeEyre || orwell || algernon || littlePrince || beartown || harryBook ? "Художественная карта произведения, не в масштабе. Отметки и истории мест становятся доступны по мере чтения." : "Литературная схема: расстояния условны. Номера на схеме соответствуют списку. Выберите место — ниже откроются связанные события и герои."}</p>
    <ol className="school-map-key">{numbered.filter(place => layer === "all" || place.layer === layer).map(place => <li key={place.id}><button aria-pressed={selectedId === place.id} aria-controls="master-place-detail" onClick={() => onSelect(place.id)}><span>{place.number}</span><span>{place.name}<small>{labels[place.layer] ?? place.layer} · {place.unlockedAt.kind === "chapter" ? readingUnitLabel(workId, place.unlockedAt.index) : place.unlockedAt.label}</small></span></button></li>)}</ol>
  </div>
}
