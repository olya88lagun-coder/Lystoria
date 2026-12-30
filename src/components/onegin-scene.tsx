"use client"

import { useEffect, useState } from "react"
import { ArrowUpRight, Feather } from "lucide-react"
import { heroHeading } from "@/lib/onegin-journal"
import { mediaUrl } from "@/lib/media-url"
import { noteSaveError } from "@/lib/notes"
import { useStore } from "@/lib/store"
import type { OneginScene } from "@/lib/onegin-scene-types"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { openReadingView as open } from "./reading-screens"
import { ZoomableImage } from "./zoomable-image"

const keyFor = (id: string) => "lystoria.onegin.scene.v1." + id

export function OneginSceneCard({ scene, data, scenes }: {
  scene: OneginScene; data: WorldClientPayload; scenes: OneginScene[]
}) {
  const { ready, state, addNote, trashNote } = useStore()
  const choices = [...scene.choices, "У меня другой ответ"]
  const prefix = scene.question + "\n\n"
  const last = state.notes.find(note => !note.deletedAt && note.workId === "eugene-onegin" &&
    note.text.startsWith(prefix))
  const previous = last?.text.slice(prefix.length)
  const restored = previous?.split("\n")[0]
  const restoredChoice = choices.findIndex(item => item === restored)
  const [choice, setChoice] = useState<number | undefined>()
  const [draft, setDraft] = useState("")
  const [notice, setNotice] = useState("")
  const [view, setView] = useState(0)
  const quiet = scene.mode === "pause" || scene.mode === "detail"
  const echo = scene.echo ? scenes.find(item => item.id === scene.echo) : undefined
  const views = scene.views ?? []
  const current = views[Math.min(view, Math.max(views.length - 1, 0))]
  const answer = [choice !== undefined && choices[choice], draft.trim()].filter(Boolean).join("\n")
  const saved = !!last && last.text === prefix + answer

  useEffect(() => {
    setChoice(restoredChoice >= 0 ? restoredChoice : previous ? choices.length - 1 : undefined)
    setDraft(previous ? previous.split("\n").slice(restoredChoice >= 0 ? 1 : 0).join("\n") : "")
    setNotice("")
    setView(0)
    try {
      const raw = localStorage.getItem(keyFor(scene.id))
      if (!raw || previous) return
      const stored = JSON.parse(raw) as { choice?: number; draft?: string }
      if (Number.isInteger(stored.choice) && choices[stored.choice!]) setChoice(stored.choice)
      if (typeof stored.draft === "string") setDraft(stored.draft)
    } catch { /* keep the restored diary answer */ }
  }, [scene.id, last?.id])

  function remember(nextChoice = choice, nextDraft = draft) {
    try {
      if (nextChoice === undefined && !nextDraft.trim()) localStorage.removeItem(keyFor(scene.id))
      else localStorage.setItem(keyFor(scene.id), JSON.stringify({ choice: nextChoice, draft: nextDraft }))
    } catch { /* private mode still allows a diary save */ }
  }

  return <article className="onegin-scene" data-mode={scene.mode}>
    <figure>
      <ZoomableImage src={mediaUrl(scene.image.src)!} alt={scene.image.alt} loading="eager" />
      <figcaption>{scene.title}</figcaption>
    </figure>
    <div>
      <p className="school-eyebrow">{scene.locator}</p>
      <blockquote>{scene.line}</blockquote>
      <a className="onegin-source" href={scene.source} target="_blank" rel="noreferrer">Текст главы <ArrowUpRight size={15} /></a>
      {echo && <details className="onegin-fold">
        <summary>Вернуться к прошлой сцене</summary>
        <p>{echo.locator}</p>
        <blockquote>{echo.line}</blockquote>
        <button type="button" onClick={() => open("path", echo.id)}>{echo.title}</button>
      </details>}
      {scene.mode === "views" && current && <div className="onegin-voices" role="group" aria-label="Чей голос">
        {views.map((item, index) => {
          const person = data.unlocked.characters.find(hero => hero.id === item.id)
          return <button key={item.id} type="button" aria-pressed={view === index} onClick={() => setView(index)}>
            {person?.portrait?.imageSrc && <img src={mediaUrl(person.portrait.imageSrc)} alt="" />}
            {item.name}
          </button>
        })}
        <p aria-live="polite">{current.text}</p>
        <VoiceNote scene={scene} view={current}
          heroName={data.unlocked.characters.find(hero => hero.id === current.id)?.name ?? current.name} />
      </div>}
      <h3>{scene.question}</h3>
      {quiet && choice === undefined && <button className="onegin-link" type="button"
        onClick={() => { setChoice(choices.length - 1); remember(choices.length - 1, draft) }}>Записать свою мысль</button>}
      {(!quiet || choice !== undefined) && <div className="onegin-choices" role="group" aria-label="Мой взгляд">
        {choices.map((text, index) => <button key={text} type="button" aria-pressed={choice === index}
          onClick={() => { setChoice(index); setNotice(""); remember(index, draft) }}>{text}</button>)}
      </div>}
      {(scene.mode === "detail" || choice !== undefined) && <details className="onegin-fold" open={scene.mode === "detail"}>
        <summary>Что я заметил в тексте</summary><p>{scene.observation}</p>
      </details>}
      {previous && !saved && <details className="onegin-fold"><summary>Мой прошлый ответ</summary><p>{previous}</p></details>}
      {(choice !== undefined || !quiet) && <>
        <label className="onegin-write">Моя мысль
          <textarea aria-label="Моя мысль" rows={2} value={draft} placeholder="Как вы это видите?"
            onChange={event => { setDraft(event.target.value); remember(choice, event.target.value) }} />
        </label>
        {saved ? <div className="onegin-inline">
          <button type="button" className="onegin-link" onClick={() => open("diary")}>В дневнике</button>
          <button type="button" className="onegin-link" onClick={() => {
            if (last) trashNote(last.id)
            setNotice("Запись убрана из дневника.")
          }}>Отменить</button>
        </div> : <button type="button" className="onegin-action" disabled={!answer || !ready} onClick={() => {
          const stored = addNote("eugene-onegin", { kind: "chapter", index: scene.chapter, label: "Глава " + scene.chapter },
            prefix + answer, "onegin-opening")
          if (!stored) { setNotice("Не удалось сохранить запись."); return }
          remember(undefined, "")
          setNotice("Ответ сохранён в дневнике.")
        }}><Feather size={16} />Сохранить в дневник</button>}
      </>}
      {notice && <p role="status">{notice}</p>}
    </div>
  </article>
}

function VoiceNote({ scene, view, heroName }: {
  scene: OneginScene; view: NonNullable<OneginScene["views"]>[number]; heroName: string
}) {
  const { ready, addNote } = useStore()
  const [draft, setDraft] = useState("")
  const [notice, setNotice] = useState("")
  return <div className="onegin-voice-note">
    <label>{view.question}
      <textarea rows={2} value={draft} onChange={event => setDraft(event.target.value)} />
    </label>
    <button type="button" className="onegin-action" disabled={!draft.trim() || !ready} onClick={() => {
      if (!addNote("eugene-onegin", { kind: "chapter", index: scene.chapter, label: "Глава " + scene.chapter },
        `${heroHeading(heroName, view.question)}\n\n${draft.trim()}`, "onegin-opening")) return setNotice(noteSaveError)
      setDraft("")
      setNotice("Взгляд сохранён в истории героя.")
    }}>Сохранить этот взгляд</button>
    {notice && <p role="status">{notice}</p>}
  </div>
}
