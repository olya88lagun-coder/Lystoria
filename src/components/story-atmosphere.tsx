"use client"

import Link from "next/link"
import { useRef, useState } from "react"
import { AudioLines, Pause, Play, Volume2, VolumeX, Wind, X } from "lucide-react"
import { foxWelcome, waitingBook } from "@/lib/fox-welcome"
import { mediaUrl } from "@/lib/media-url"
import { atLastChapter } from "@/lib/reader-return"
import { storyAtmosphere, type Scenery } from "@/lib/story-atmosphere"
import { useStore } from "@/lib/store"
import type { Work } from "@/lib/types"
import { FoxVoice } from "./fox-voice"
import { useAtmosphere } from "./use-atmosphere"

function Light({ scene, moving }: { scene: Scenery; moving: boolean }) {
  return <span className="story-light" data-light={scene.light} aria-hidden="true">
    {moving && Array.from({ length: 16 }, (_, i) =>
      <i key={i} style={{
        left: (i * 31 % 98) + "%", top: (i * 67 % 95) + "%",
        animationDelay: -(i * 1.31) + "s",
        animationDuration: ((scene.light === "rain" ? 1.1 : 6) + (i % 5) * (scene.light === "rain" ? .12 : .85)) * scene.pace + "s",
      }} />)}
  </span>
}

function Controls({ scene, controls }: { scene: Scenery; controls: ReturnType<typeof useAtmosphere> }) {
  const { motion, toggleMotion, playing, toggleSound, audioError } = controls
  return <div className="scene-controls" role="group" aria-label="Настройки атмосферы">
    <button type="button" aria-pressed={playing} aria-label={`Звук · ${scene.title}`}
      title={playing ? "Выключить звук" : "Включить звук"} onClick={() => void toggleSound(scene.sound, scene.pace)}>
      {playing ? <Volume2 size={18} aria-hidden /> : <VolumeX size={18} aria-hidden />}
      <span>{scene.title}</span>
    </button>
    <button type="button" aria-label={motion ? "Остановить анимацию" : "Включить анимацию"}
      title={motion ? "Остановить анимацию" : "Включить анимацию"} onClick={toggleMotion}>
      {motion ? <Pause size={17} aria-hidden /> : <Play size={17} aria-hidden />}
    </button>
    {audioError && <p role="status">Не удалось включить звук. Попробуйте ещё раз.</p>}
  </div>
}

type SceneProps = { work: Work; scene: Scenery & { image?: string } }

export function DeskAtmosphere({ work, scene }: SceneProps) {
  const { state } = useStore()
  const controls = useAtmosphere()
  const voice = foxWelcome(work, state, scene.question, waitingBook(state, Date.now()))
  return <>
    <Light scene={scene} moving={controls.moving} />
    <div className="desk-fox">
      <FoxVoice {...voice} />
      <Controls scene={scene} controls={controls} />
    </div>
  </>
}

function WorkScene({ work, scene }: SceneProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [opened, setOpened] = useState(false)
  const [picture, setPicture] = useState(scene.image)
  const { state } = useStore()
  const controls = useAtmosphere()
  const saved = state.progress[work.id]
  const letter = saved?.letter && saved.status !== "want" && atLastChapter(work, saved)
  const voice = foxWelcome(work, state, scene.question, waitingBook(state, Date.now()))

  return <>
    <Light scene={scene} moving={controls.moving} />
    <button type="button" className="scene-trigger" data-playing={controls.playing}
      title="Атмосфера истории" aria-haspopup="dialog"
      aria-label={controls.playing ? "Атмосфера истории, звук включён" : "Атмосфера истории"}
      onClick={() => { setOpened(true); dialog.current?.showModal() }}>
      {controls.playing ? <AudioLines size={20} aria-hidden /> : <Wind size={20} aria-hidden />}
      <span>Атмосфера</span>
    </button>
    <dialog ref={dialog} className="scene-window" aria-labelledby="scene-title"
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
      <div className="scene-paper">
        <div className="scene-picture">
          {opened && picture && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={mediaUrl(picture)} alt="" onError={() => setPicture(picture === work.coverSrc ? undefined : work.coverSrc)} />
          )}
          <Light scene={scene} moving={controls.moving} />
          <button type="button" className="scene-dismiss" aria-label="Закрыть" onClick={() => dialog.current?.close()}>
            <X size={21} aria-hidden />
          </button>
          <h2 id="scene-title">{work.title}</h2>
        </div>
        <FoxVoice {...voice} />
        {letter && <Link className="scene-letter" href={"/room#letter-" + work.id}>К письму из прошлого</Link>}
        <Controls scene={scene} controls={controls} />
        <p className="scene-hint" role="status">{controls.playing
          ? "Звук продолжится и после закрытия этого окна."
          : "Нажмите на динамик, чтобы включить звук."}</p>
      </div>
    </dialog>
  </>
}

export function WorkAtmosphere({ work }: { work: Work }) {
  const { state, ready } = useStore()
  const scene = storyAtmosphere(work, ready ? state.progress[work.id] : undefined)
  return scene ? <WorkScene key={work.id + scene.title} work={work} scene={scene} /> : null
}
