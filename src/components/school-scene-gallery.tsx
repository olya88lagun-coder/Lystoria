"use client"

import { readingUnitLabel } from "@/lib/reading-editions"
import { useEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowRight, ExternalLink, LockKeyhole, Pause, Play } from "lucide-react"
import type { StudyScene } from "@/lib/literary-study"
import { mediaUrl } from "@/lib/media-url"

export function SchoolSceneGallery({ scenes, workId = "" }: { scenes: StudyScene[]; workId?: string }) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [detail, setDetail] = useState<number | null>(null)
  const [reduced, setReduced] = useState(true)
  const [visible, setVisible] = useState(false)
  const [hovering, setHovering] = useState(false)
  const sceneRef = useRef<HTMLElement>(null)
  const gallery = useRef<HTMLDivElement>(null)
  const currentIndex = Math.min(index, Math.max(0, scenes.length - 1))
  const scene = scenes[currentIndex]
  // A changed server slice resets playback; a chapter rollback cannot retain a late image/detail.
  const sceneKey = scenes.map(scene => scene.id).join("|")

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
      if (!document.hidden) timer = setInterval(() => { setIndex(value => (value + 1) % scenes.length); setDetail(null) }, 9000)
    }
    schedule()
    document.addEventListener("visibilitychange", schedule)
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", schedule) }
  }, [playing, reduced, visible, hovering, scenes.length, sceneKey])

  function select(next: number) { setPlaying(false); setDetail(null); setIndex(next) }

  return <div className="school-gallery" ref={gallery} role="region" aria-roledescription="галерея" aria-label="Сцены по прочитанным главам" onMouseEnter={() => setHovering(true)} onMouseLeave={() => setHovering(false)} onFocusCapture={() => setPlaying(false)} onKeyDown={event => {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault()
      select(Math.min(scenes.length - 1, Math.max(0, currentIndex + (event.key === "ArrowRight" ? 1 : -1))))
      requestAnimationFrame(() => sceneRef.current?.focus({ preventScroll: true }))
    }
  }}>
    {!scene ? <p className="school-empty">Сцены откроются после прочитанных глав.</p> : <>
      <div className="school-scene-controls">
        <span aria-live={playing ? "off" : "polite"}>{currentIndex + 1} / {scenes.length}</span>
        {!reduced && scenes.length > 1 && <button onClick={() => setPlaying(value => !value)}>{playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}{playing ? "Пауза" : "Автопоказ"}</button>}
        <button disabled={currentIndex === 0} aria-label="Назад: предыдущая сцена" onClick={() => select(currentIndex - 1)}><ArrowLeft size={16} aria-hidden="true" /><span>Назад</span></button>
        <button disabled={currentIndex === scenes.length - 1} aria-label="Дальше: следующая сцена" onClick={() => select(currentIndex + 1)}><span>Дальше</span><ArrowRight size={16} aria-hidden="true" /></button>
      </div>
      <article ref={sceneRef} tabIndex={-1} className="school-scene" key={scene.id} aria-roledescription="слайд" aria-label={`${currentIndex + 1} из ${scenes.length}: ${scene.title}`}>
        {scene.imageSrc && <div className="school-scene-stage"><div className="school-scene-art" style={{ maxWidth: `${560 * (scene.imageWidth ?? 1440) / (scene.imageHeight ?? 1080)}px` }}>
          <img src={mediaUrl(scene.imageSrc)} alt={scene.imageAlt ?? scene.title} width={scene.imageWidth ?? 1440} height={scene.imageHeight ?? 1080} loading="lazy" decoding="async" />
          {scene.details?.map((item, i) => <button className="school-art-point" key={item.label} style={{ left: `${item.x}%`, top: `${item.y}%` }} aria-label={`Деталь ${i + 1}: ${item.label}`} aria-pressed={detail === i} onClick={() => { setPlaying(false); setDetail(detail === i ? null : i) }}>{i + 1}</button>)}
        </div></div>}
        <div className="school-scene-copy">
          <p className="school-eyebrow">{readingUnitLabel(workId, scene.chapter)} · {scene.sequence ? "цикл «Сон Татьяны»" : "событие"}</p><h3>{scene.title}</h3><p>{scene.observation}</p>
          {!!scene.details?.length && <div className="school-art-details"><p className="school-eyebrow">Рассмотреть деталь</p><div>{scene.details.map((item, i) => <button key={item.label} aria-pressed={detail === i} onClick={() => { setPlaying(false); setDetail(detail === i ? null : i) }}>{i + 1}. {item.label}</button>)}</div>{detail !== null && scene.details[detail] && <p role="status">{scene.details[detail].note}</p>}</div>}
          {scene.interpretation ? <aside><p className="school-eyebrow">Возможное прочтение</p><p>{scene.interpretation}</p></aside> : <p className="school-sealed"><LockKeyhole size={15} aria-hidden="true" />Позднее толкование пока закрыто.</p>}
          <a href={scene.source.url} target="_blank" rel="noreferrer">Источник: {scene.source.label}<ExternalLink size={13} aria-hidden="true" /></a>
        </div>
      </article>
      <div className="school-scene-strip" role="group" aria-label="Выбрать сцену">{scenes.map((item, i) => <button key={item.id} aria-pressed={currentIndex === i} onClick={() => select(i)}><span>{String(i + 1).padStart(2, "0")}</span>{item.title}</button>)}</div>
      <p className="school-gallery-caption">Художественные иллюстрации. Детали помогают свериться с текстом; изображение не устанавливает единственную трактовку.</p>
    </>}
  </div>
}
