"use client"

import { useEffect, useRef, useState } from "react"
import { Pause, Play, Volume2, VolumeX } from "lucide-react"
import { useAtmosphere } from "./use-atmosphere"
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
  const { moving, motion, toggleMotion, playing, audioError, toggleSound } = useAtmosphere()
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    if (!scene.current || typeof IntersectionObserver !== "function") return
    const observer = new IntersectionObserver(entries => setVisible(entries[0]?.isIntersecting ?? true))
    observer.observe(scene.current)
    return () => observer.disconnect()
  }, [])

  return <>
    <div className="room-scene" ref={scene} data-moving={moving && visible}>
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
        title={motion ? "Остановить анимацию" : "Включить анимацию"} onClick={toggleMotion}>
        {motion ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
      </button>
      {audioError && <p role="status">Браузер не смог включить звук.</p>}
    </div>
  </>
}
