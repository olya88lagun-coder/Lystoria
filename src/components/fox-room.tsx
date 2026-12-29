"use client"

import { useEffect, useRef, useState } from "react"
import { Pause, Play, Volume2, VolumeX } from "lucide-react"
import { playRoomRain } from "@/lib/room-rain"
import { FoxPicker } from "./fox-picker"

// Coordinates refer to the 2:1 room painting, not the browser viewport.
function RoomPainting() {
  return <div className="room-painting" aria-hidden="true">
    <div className="room-rain">{Array.from({ length: 23 }, (_, i) =>
      <i key={i} style={{
        left: `${(37 * i) % 108}%`, height: `${4 + i % 9}%`,
        animationDuration: `${.9 + (i % 7) * .11}s`, animationDelay: `-${(i * 43) % 190 / 100}s`,
      }} />
    )}</div>
    <div className="room-glow" />
    <div className="room-dust">{Array.from({ length: 14 }, (_, i) =>
      <i key={i} style={{ left: `${(i * 31) % 97}%`, top: `${(i * 23) % 91}%`,
        animationDelay: `-${(i * 7) % 11}s`, animationDuration: `${6 + i % 6}s` }} />
    )}</div>
    <div className="room-steam"><i /><i /><i /></div>
  </div>
}

export function FoxRoom() {
  const scene = useRef<HTMLDivElement>(null)
  const sound = useRef<{ stop: () => void } | null>(null)
  const [motion, setMotion] = useState<boolean | null>(null)
  const [visible, setVisible] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [audioError, setAudioError] = useState(false)

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")
    function preference() { setMotion(!reduced?.matches) }
    preference()
    reduced?.addEventListener("change", preference)
    const observer = typeof IntersectionObserver === "function"
      ? new IntersectionObserver(entries => setVisible(entries[0]?.isIntersecting ?? true))
      : null
    if (scene.current) observer?.observe(scene.current)
    function silence() {
      if (!document.hidden) return
      sound.current?.stop()
      sound.current = null
      setPlaying(false)
    }
    document.addEventListener("visibilitychange", silence)
    return () => {
      reduced?.removeEventListener("change", preference)
      observer?.disconnect()
      document.removeEventListener("visibilitychange", silence)
      sound.current?.stop()
      sound.current = null
    }
  }, [])

  async function toggleSound() {
    if (sound.current) {
      sound.current.stop()
      sound.current = null
      setPlaying(false)
      return
    }
    setAudioError(false)
    let context: AudioContext | undefined
    try {
      context = new AudioContext()
      const current = { stop: () => { void context?.close().catch(() => {}) } }
      sound.current = current
      setPlaying(true)
      await context.resume()
      if (sound.current !== current) return
      current.stop = playRoomRain(context)
    } catch {
      if (context && context.state !== "closed") void context.close().catch(() => {})
      if (scene.current) {
        sound.current = null
        setAudioError(true)
        setPlaying(false)
      }
    }
  }

  return <>
    <div className="room-scene" ref={scene} data-moving={motion === true && visible}>
      <RoomPainting />
      <FoxPicker label="Выбрать на вечер" />
    </div>
    <div className="room-controls" role="group" aria-label="Атмосфера комнаты">
      <button type="button" aria-label="Звук дождя" aria-pressed={playing}
        title={playing ? "Выключить звук дождя" : "Включить звук дождя"} onClick={() => void toggleSound()}>
        {playing ? <Volume2 size={18} aria-hidden /> : <VolumeX size={18} aria-hidden />}
        <span>Дождь</span>
      </button>
      <button type="button" aria-label={motion ? "Остановить анимацию" : "Включить анимацию"}
        title={motion ? "Остановить анимацию" : "Включить анимацию"} onClick={() => setMotion(!motion)}>
        {motion ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
      </button>
      {audioError && <p role="status">Браузер не смог включить звук.</p>}
    </div>
  </>
}
