"use client"

import { readingUnitLabel } from "@/lib/reading-editions"
import { useId, useState } from "react"
import { mediaUrl } from "@/lib/media-url"
import type { AtlasPlacePin } from "@/lib/atlas"

/** A literary diagram, deliberately not a claim about geographical distances. */
export function SchoolAtlasMap({ workId, places, selectedId, labels, onSelect }: {
  workId: string; places: AtlasPlacePin[]; selectedId?: string; labels: Record<string, string>; onSelect: (id: string) => void
}) {
  const [layer, setLayer] = useState("all")
  const id = useId().replace(/:/g, "")
  const onegin = workId === "eugene-onegin"
  const crime = workId === "crime-and-punishment"
  const janeEyre = workId === "jane-eyre"
  const master = workId === "master-and-margarita"
  const pilateUnlocked = master && places.some(place => place.layer === "pilate")
  const illustratedMap = onegin || crime || master
  const janeMap = janeEyre
  const mapCopy = janeEyre
    ? { eyebrow: "Путеводитель по роману", title: "Путь Джейн: от Ловуда до Ферндина", text: "Нарисованная литературная карта связывает дома, школу и северные пустоши романа. Отмеченные места и их истории открываются по мере чтения." }
    : onegin
    ? { eyebrow: "Путеводитель по роману", title: "Где разворачивается роман", text: "Это схема мест и переходов между ними, а не точная географическая карта. Выберите точку — увидите, что уже произошло здесь и кто с этим связан." }
    : crime
      ? { eyebrow: "Путеводитель по роману", title: "Петербург: город и комнаты", text: "Схема связывает улицы и комнаты романа. Выберите метку, чтобы увидеть, какие события и герои уже связаны с этим местом." }
      : master
        ? pilateUnlocked
          ? { eyebrow: "Путеводитель по роману", title: "Два времени: Москва и Ершалаим", text: "На схеме рядом живут московские главы, история Пилата и переходы между ними. Выберите метку — откроются уже прочитанные события." }
          : { eyebrow: "Путеводитель по роману", title: "Москва в романе", text: "Начните с московских глав. Выберите метку — увидите события и героев уже прочитанной части." }
        : null
  const layers = [...new Set(places.map(place => place.layer))]
  const visible = places.filter(place => layer === "all" || place.layer === layer)
  const numbered = places.map((place, index) => ({ ...place, number: index + 1 }))
  const mapPositions: Record<string, { x: number; y: number }> = onegin
    ? { "petersburg-youth": { x: 17, y: 27 }, "petersburg-hall": { x: 19, y: 39 }, "larin-drawing-room": { x: 22, y: 72 }, "writing-desk": { x: 30, y: 77 }, "garden-path": { x: 41, y: 79 }, "winter-clearing": { x: 56, y: 67 }, "onegin-study": { x: 32, y: 68 } }
    : crime
      ? { garret: { x: 17, y: 67 }, staircase: { x: 74, y: 44 }, sennaya: { x: 57, y: 60 }, bridge: { x: 86, y: 76 }, "sonya-room": { x: 40, y: 42 } }
      : master
        ? { "patriarch-ponds": { x: 18, y: 63 }, "moscow-day": { x: 38, y: 46 }, "herod-palace": { x: 83, y: 62 }, "pilate-layer": { x: 67, y: 45 }, griboedov: { x: 32, y: 25 }, clinic: { x: 12, y: 40 }, apartment: { x: 35, y: 70 }, "variety-theatre": { x: 44, y: 37 }, "master-basement": { x: 27, y: 79 }, "bald-mountain": { x: 74, y: 80 } }
        : {}
  const connections = janeEyre ? [] : layers.flatMap(axis => {
    const group = visible.filter(place => place.layer === axis).sort((a, b) => (a.unlockedAt.kind === "chapter" ? a.unlockedAt.index : 0) - (b.unlockedAt.kind === "chapter" ? b.unlockedAt.index : 0))
    return group.slice(1).map((place, index) => ({ a: group[index], b: place }))
  })
  return <div className="school-atlas-map" data-work-id={workId} data-literary-map={illustratedMap ? "illustrated" : undefined} data-jane-map={janeMap ? "drawn" : undefined}>
    {mapCopy && <header className="school-map-intro"><span>{mapCopy.eyebrow}</span><h3>{mapCopy.title}</h3><p>{mapCopy.text}</p></header>}
    {places.length > 0 && <div className="school-map-toolbar" role="group" aria-label="Пространства на карте"><button aria-pressed={layer === "all"} onClick={() => setLayer("all")}>Все места</button>{layers.map(axis => <button key={axis} aria-pressed={layer === axis} onClick={() => setLayer(axis)}>{labels[axis] ?? axis}</button>)}</div>}
    <div className="school-map-scroll" role="region" tabIndex={0} aria-label={onegin ? "Схема пути по роману. Выберите отмеченное место или воспользуйтесь списком ниже." : "Схема мест произведения. Выберите отмеченное место или воспользуйтесь списком ниже."}>
      <div className={master && !pilateUnlocked ? "school-map-board school-map-board--moscow-preview" : "school-map-board"}>{illustratedMap && <img className={`school-map-art${master && !pilateUnlocked ? " school-map-art--moscow-preview" : ""}`} src={mediaUrl(onegin ? "/places/eugene-onegin/map-illustration.png" : `/places/${workId}/map-atlas.png`)} alt="" aria-hidden="true" /> }{master && !pilateUnlocked && <span className="school-map-progress-hint">Новые места откроются дальше</span>}
        <svg viewBox="0 0 600 420" preserveAspectRatio="none" aria-hidden="true">
          <defs><pattern id={`${id}-lines`} width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#a79e86" strokeWidth=".5" opacity=".2" /></pattern></defs>
          <rect width="600" height="420" fill="#eee4d0" /><rect width="600" height="420" fill={`url(#${id}-lines)`} />
          {janeEyre ? <>
            <rect x="10" y="10" width="580" height="400" rx="4" fill="#eee4cf" stroke="#9a815b" strokeWidth="2" />
            <path d="M18 20H582V400H18Z" fill="none" stroke="#bca983" strokeWidth="1" />
            <path d="M25 90Q85 60 145 95T260 77M350 83Q430 55 565 83M25 330Q110 300 175 330T310 315M340 360Q450 320 575 345" fill="none" stroke="#82908a" strokeWidth="1" opacity=".45" />
            <path d="M55 140Q130 120 200 170T300 195Q380 205 420 145T545 140M70 210Q145 260 230 238T370 255Q470 280 535 230" fill="none" stroke="#b69f73" strokeWidth="2" strokeDasharray="2 7" opacity=".75" />
            <path d="M65 145Q135 185 205 192T330 220Q415 230 492 165T535 145" fill="none" stroke="#a85c42" strokeWidth="5" strokeLinecap="round" opacity=".78" />
            <path d="M65 145Q135 185 205 192T330 220Q415 230 492 165T535 145" fill="none" stroke="#f5e8cc" strokeWidth="1.2" strokeDasharray="2 9" />
            <g fill="#72816e" opacity=".85"><path d="M42 72l10-28 10 28zM63 75l8-22 8 22zM112 111l8-24 9 24zM148 77l10-31 11 31zM185 118l8-23 9 23zM264 104l9-28 10 28zM303 84l8-24 10 24zM384 105l9-28 10 28zM447 101l8-25 10 25zM520 96l8-25 10 25zM75 298l9-27 10 27zM140 311l8-25 10 25zM230 292l8-25 10 25zM387 311l9-29 10 29zM468 304l8-23 10 23zM535 300l9-27 10 27z"/></g>
            <g fill="none" stroke="#765d3d" strokeWidth="2">
              <path d="M43 151v-28l21-15 22 15v28zm-5 0h53M48 135h9m12 0h9"/>
              <path d="M183 199v-34l31-21 31 21v34zm-8 0h78M194 177h10m25 0h10"/>
              <path d="M307 224v-31l26-19 26 19v31zm-8 0h68M316 205h12m22 0h12"/>
              <path d="M476 169v-34l29-20 29 20v34zm-7 0h72M486 148h10m22 0h10"/>
              <path d="M489 151q-8-15 0-30m8 30q-8-15 0-30m8 30q-8-15 0-30" opacity=".45"/>
            </g>
            <g fill="#493b2b" fontFamily="Georgia,serif" fontSize="12" letterSpacing="1">
              <text x="30" y="185">ГЕЙТСХЕД</text><text x="168" y="239">ЛОВУД</text>
              <text x="288" y="263">ТОРНФИЛД</text><text x="465" y="205">МУР-ХАУС</text>
              <text x="485" y="194">ФЕРНДИН</text>
            </g>
            <text x="38" y="386" fill="#6e5e48" fontFamily="Arial,sans-serif" fontSize="9" letterSpacing="2">СЕВЕРНАЯ АНГЛИЯ · ЛИТЕРАТУРНЫЙ МАРШРУТ</text>
          </> : onegin ? <>
            <path d="M-25 290Q110 190 193 265T410 300T630 170" fill="none" stroke="#76949c" strokeWidth="38" opacity=".22" />
            <path d="M-25 290Q110 190 193 265T410 300T630 170" fill="none" stroke="#597680" strokeWidth="1" opacity=".45" />
            <path d="M330 0Q280 110 357 180M270 420Q290 350 250 290" fill="none" stroke="#a99770" strokeWidth="2" strokeDasharray="3 6" />
            {[65,100,140,195,235,280].map((x, i) => <g key={x} opacity=".25" transform={`translate(${x} ${40 + i % 3 * 20})`}><path d="M0 29L10 0L20 29ZM3 20L10 5L17 20Z" fill="#64745d" /><path d="M10 28V39" stroke="#64745d" /></g>)}
            <path d="M445 90V58H464V46H480V58H500V90M439 90H507M450 66H458M470 66H478M489 66H496M455 77H490" fill="none" stroke="#8f7954" opacity=".3" />
          </> : crime ? <>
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
        {numbered.filter(place => layer === "all" || place.layer === layer).map(place => <button key={place.id} className="school-map-pin" style={{ left: `${illustratedMap ? mapPositions[place.id]?.x ?? place.x : place.x}%`, top: `${illustratedMap ? mapPositions[place.id]?.y ?? place.y : place.y}%` }} data-label={illustratedMap ? place.name : undefined} title={place.name} aria-label={`На карте: ${place.number}. ${place.name}`} aria-pressed={selectedId === place.id} aria-controls="master-place-detail" onClick={() => onSelect(place.id)}><span>{place.number}</span></button>)}
        <span className="school-map-imprint" aria-hidden="true">{janeEyre ? "ДЖЕЙН ЭЙР · ПУТЬ НА СЕВЕР" : onegin ? "ПРОСТРАНСТВО РОМАНА В СТИХАХ" : crime ? "ПЕТЕРБУРГ · УЛИЦЫ И КОМНАТЫ" : master ? pilateUnlocked ? "МОСКВА · МЕЖДУ МИРАМИ · ЕРШАЛАИМ" : "МОСКВА · ПЕРВАЯ ЛИНИЯ" : "ЛИТЕРАТУРНАЯ СХЕМА"}</span>
      </div>
    </div>
    <p className="school-map-caption">{janeEyre ? "Схема романа, не в масштабе. Отметки и истории мест становятся доступны по мере чтения." : "Литературная схема: расстояния условны. Номера на схеме соответствуют списку. Выберите место — ниже откроются связанные события и герои."}</p>
    <ol className="school-map-key">{numbered.filter(place => layer === "all" || place.layer === layer).map(place => <li key={place.id}><button aria-pressed={selectedId === place.id} aria-controls="master-place-detail" onClick={() => onSelect(place.id)}><span>{place.number}</span><span>{place.name}<small>{labels[place.layer] ?? place.layer} · {place.unlockedAt.kind === "chapter" ? readingUnitLabel(workId, place.unlockedAt.index) : place.unlockedAt.label}</small></span></button></li>)}</ol>
  </div>
}
