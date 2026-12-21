"use client"

import { readingUnitLabel } from "@/lib/reading-editions"
import { useEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowRight, ExternalLink, LockKeyhole, Pause, Play } from "lucide-react"
import type { StudyScene } from "@/lib/literary-study"
import type { Character } from "@/lib/types"
import { mediaUrl } from "@/lib/media-url"
import { CharacterPortraitImage } from "./character-portrait"
import { SchoolIllustration } from "./school-illustration"

export function SchoolSceneGallery({ scenes, workId = "", characters = [] }: {
  scenes: StudyScene[]; workId?: string; characters?: Character[]
}) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [detail, setDetail] = useState<number | null>(null)
  const [reduced, setReduced] = useState(true)
  const [visible, setVisible] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [visited, setVisited] = useState<string[]>([])
  const [restored, setRestored] = useState(false)
  const [resumed, setResumed] = useState(false)
  const sceneRef = useRef<HTMLElement>(null)
  const gallery = useRef<HTMLDivElement>(null)
  const currentIndex = Math.min(index, Math.max(0, scenes.length - 1))
  const scene = scenes[currentIndex]
  const anna = workId === "anna-karenina"
  // A changed server slice resets playback; a chapter rollback cannot retain a late image/detail.
  const sceneKey = scenes.map(scene => scene.id).join("|")
  const storageKey = `lystoria.scene-route.v1.${workId}`

  useEffect(() => {
    if (!workId || !scenes.length) { setRestored(true); return }
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null") as { sceneId?: unknown; visited?: unknown } | null
      if (saved && typeof saved === "object") {
        const restoredIndex = typeof saved.sceneId === "string" ? scenes.findIndex(item => item.id === saved.sceneId) : -1
        if (restoredIndex >= 0) { setIndex(restoredIndex); setResumed(true) }
        const available = new Set(scenes.map(item => item.id))
        if (Array.isArray(saved.visited)) setVisited(saved.visited.filter((id): id is string => typeof id === "string" && available.has(id)))
      }
    } catch { /* Continue from the first scene if local storage is unavailable. */ }
    setRestored(true)
  }, [storageKey, sceneKey, workId])

  useEffect(() => {
    if (!scene || !visible) return
    setVisited(current => current.includes(scene.id) ? current : [...current, scene.id])
  }, [scene?.id, visible])

  useEffect(() => {
    if (!restored || !workId || !scene) return
    try { localStorage.setItem(storageKey, JSON.stringify({ sceneId: scene.id, visited })) }
    catch { /* Gallery navigation remains usable without persistence. */ }
  }, [restored, storageKey, workId, scene?.id, visited])

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => { setReduced(preference.matches); if (preference.matches) setPlaying(false) }
    update()
    preference.addEventListener("change", update)
    return () => preference.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.2 })
    if (gallery.current) observer.observe(gallery.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!playing || reduced || !visible || hovering) return
    let timer: ReturnType<typeof setInterval> | undefined
    function schedule() {
      clearInterval(timer)
      if (!document.hidden) timer = setInterval(() => { setIndex(value => (value + 1) % scenes.length); setDetail(null); setResumed(false) }, 9000)
    }
    schedule()
    document.addEventListener("visibilitychange", schedule)
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", schedule) }
  }, [playing, reduced, visible, hovering, scenes.length, sceneKey])

  function select(next: number) { setPlaying(false); setDetail(null); setResumed(false); setIndex(next) }

  return <div className="school-gallery" ref={gallery} role="region" aria-roledescription="галерея" aria-label="Сцены по прочитанным главам" onMouseEnter={() => setHovering(true)} onMouseLeave={() => setHovering(false)} onFocusCapture={() => setPlaying(false)} onKeyDown={event => {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault()
      select(Math.min(scenes.length - 1, Math.max(0, currentIndex + (event.key === "ArrowRight" ? 1 : -1))))
      requestAnimationFrame(() => sceneRef.current?.focus({ preventScroll: true }))
    }
  }}>
    {!scene ? <p className="school-empty">Сцены откроются после прочитанных глав.</p> : <>
      {resumed && <p className="school-gallery-resume" role="status">Вы остановились на сцене «{scene.title}». Место и просмотренные сцены сохраняются в этом браузере.</p>}
      <div className="school-scene-controls">
        <span className="school-scene-current" aria-live={playing ? "off" : "polite"}><b>Сцена {currentIndex + 1} из {scenes.length}</b><small>{scene.title} · разбор рядом с иллюстрацией</small></span>
        {!reduced && scenes.length > 1 && <button onClick={() => setPlaying(value => !value)}>{playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}{playing ? "Пауза" : "Автопоказ"}</button>}
        <button disabled={currentIndex === 0} aria-label="Назад: предыдущая сцена" onClick={() => select(currentIndex - 1)}><ArrowLeft size={16} aria-hidden="true" /><span>Назад</span></button>
        <button disabled={currentIndex === scenes.length - 1} aria-label="Дальше: следующая сцена" onClick={() => select(currentIndex + 1)}><span>Дальше</span><ArrowRight size={16} aria-hidden="true" /></button>
      </div>
      <article ref={sceneRef} tabIndex={-1} className="school-scene" key={scene.id} aria-roledescription="слайд" aria-label={`${currentIndex + 1} из ${scenes.length}: ${scene.title}`}>
        {(anna || scene.imageSrc) && <div className="school-scene-stage"><div className="school-scene-art" style={{ maxWidth: `${560 * (scene.imageWidth ?? 1440) / (scene.imageHeight ?? 1080)}px` }}>
          {anna
            ? <SchoolIllustration src={scene.imageSrc} alt={scene.imageAlt ?? scene.title} width={scene.imageWidth ?? 1440} height={scene.imageHeight ?? 1080} />
            : <img src={mediaUrl(scene.imageSrc)} alt={scene.imageAlt ?? scene.title} width={scene.imageWidth ?? 1440} height={scene.imageHeight ?? 1080} loading="lazy" decoding="async" />}
          {scene.details?.map((item, i) => <button className="school-art-point" key={item.label} style={{ left: `${item.x}%`, top: `${item.y}%` }} aria-label={`Деталь ${i + 1}: ${item.label}`} aria-pressed={detail === i} onClick={() => { setPlaying(false); setDetail(detail === i ? null : i) }}>{i + 1}</button>)}
        </div></div>}
        <div className="school-scene-copy">
          <p className="school-eyebrow">Что происходит</p>
          <p className="school-eyebrow">{readingUnitLabel(workId, scene.chapter)} · {scene.sequence ? "цикл «Сон Татьяны»" : "событие"}</p><h3>{scene.title}</h3><p>{scene.observation}</p>
          {!!scene.witnesses?.length && (
            <section className="school-witnesses" aria-label="Свидетели">
              <h4>Свидетели</h4>
              <ul>{scene.witnesses.map(witness => {
                const person = characters.find(character => character.id === witness.characterId)
                if (!person) return null
                return <li key={person.id}>
                  <CharacterPortraitImage id={`witness-${scene.id}-${person.id}`} unlocked portrait={person.portrait} size="sm" />
                  <div><strong>{person.name}</strong><p>{witness.observation}</p></div>
                </li>
              })}</ul>
            </section>
          )}
          {!!scene.details?.length && <div className="school-art-details"><p className="school-eyebrow">Рассмотреть деталь</p><div>{scene.details.map((item, i) => <button key={item.label} aria-pressed={detail === i} onClick={() => { setPlaying(false); setDetail(detail === i ? null : i) }}>{i + 1}. {item.label}</button>)}</div>{detail !== null && scene.details[detail] && <p role="status">{scene.details[detail].note}</p>}</div>}
          {scene.interpretation ? <details className="school-scene-reading"><summary>Как можно прочитать сцену</summary><p>{scene.interpretation}</p></details> : <p className="school-sealed"><LockKeyhole size={15} aria-hidden="true" />Позднее толкование пока закрыто.</p>}
          <a href={scene.source.url} target="_blank" rel="noreferrer">Источник: {scene.source.label}<ExternalLink size={13} aria-hidden="true" /></a>
        </div>
      </article>
      <div className="school-gallery-progress"><span>Вы уже посмотрели {visited.length} из {scenes.length} сцен</span><div role="progressbar" aria-label="Просмотренные сцены" aria-valuemin={0} aria-valuemax={scenes.length} aria-valuenow={visited.length}><i style={{ width: `${scenes.length ? visited.length / scenes.length * 100 : 0}%` }} /></div></div>
      <div className="school-scene-strip" role="group" aria-label="Выбрать сцену">{scenes.map((item, i) => <button key={item.id} aria-pressed={currentIndex === i} aria-current={currentIndex === i ? "step" : undefined} aria-label={`Сцена ${i + 1}: ${item.title}${visited.includes(item.id) ? ", просмотрена" : ""}`} onClick={() => select(i)}><span>{String(i + 1).padStart(2, "0")}{visited.includes(item.id) ? " · просмотрена" : ""}</span>{item.title}</button>)}</div>
      <p className="school-gallery-caption">Художественные иллюстрации. Детали помогают свериться с текстом; изображение не устанавливает единственную трактовку.</p>
    </>}
  </div>
}
