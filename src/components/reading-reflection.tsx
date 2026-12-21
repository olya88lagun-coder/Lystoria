"use client"

import { useId, useRef, useState } from "react"
import { ArrowRight, Check, Feather } from "lucide-react"
import { mediaUrl } from "@/lib/media-url"
import { useStore } from "@/lib/store"
import type { Bookmark, Work } from "@/lib/types"
import type { ChapterReflection } from "@/lib/world-payload-types"
import { ZoomableImage } from "./zoomable-image"

type Props = {
  work: Work
  bookmark: Bookmark
  scene: Omit<ChapterReflection, "placeId">
  label: string
  illustration?: { src: string; alt: string }
  onRecords: () => void
}

export function ReadingReflection({ work, bookmark, scene, label, illustration, onRecords }: Props) {
  const { state, addNote, ready } = useStore()
  const questionId = useId()
  const [selected, setSelected] = useState<number | "own" | null>(null)
  const [draft, setDraft] = useState("")
  const reply = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const choice = typeof selected === "number" ? scene.choices[selected] : undefined
  const answer = [choice?.label, draft.trim()].filter(Boolean).join("\n\n")
  const text = `${scene.question}\n\n${answer}`
  const previous = state.notes.find(note =>
    !note.deletedAt && note.workId === work.id &&
    note.bookmark.kind === "chapter" && note.bookmark.index === scene.chapter &&
    note.text.startsWith(`${scene.question}\n\n`)
  )
  const saved = previous?.text === text
  const src = mediaUrl(illustration?.src)

  function answerQuestion(value: number | "own") {
    setSelected(value)
    requestAnimationFrame(() => {
      if (value === "own") input.current?.focus({ preventScroll: true })
      const target = value === "own" ? input.current : reply.current
      if (target && target.getBoundingClientRect().bottom > window.innerHeight - 90) {
        target.scrollIntoView({ block: "center" })
      }
    })
  }

  return <section className="reading-reflection" aria-labelledby={questionId}>
    {src && illustration && <figure className={scene.chapter ? "reflection-scene" : "reflection-frontispiece"}>
      <ZoomableImage src={src} alt={illustration.alt} className="reflection-art" loading="eager" />
      <figcaption>{illustration.alt}</figcaption>
    </figure>}
    <div className="reflection-copy">
      <p className="reflection-label">{label}</p>
      <h2 id={questionId}>{scene.question}</h2>
      <p className="reflection-context">{scene.context}</p>
      {previous && selected === null && <details className="reflection-previous">
        <summary>Моя прошлая мысль</summary>
        <p>{previous.text.slice(scene.question.length).trim()}</p>
      </details>}
      <div className="reflection-options" role="group" aria-labelledby={questionId}>
        {scene.choices.map(({ label }, index) =>
          <button key={label} aria-pressed={selected === index} onClick={() => answerQuestion(index)}>
            {label}{selected === index ? <Check size={17} /> : <ArrowRight size={17} />}
          </button>
        )}
        <button className="reflection-own" aria-pressed={selected === "own"} onClick={() => answerQuestion("own")}>
          <Feather size={16} />У меня свой ответ
        </button>
      </div>
      <div aria-live="polite" ref={reply}>
        {choice && <p className="reflection-response">{choice.response}</p>}
      </div>
      {selected !== null && <>
        <label className="reflection-draft">
          {choice ? "Добавить мысль (необязательно)" : "Мой ответ"}
          <textarea ref={input} rows={2} value={draft} onChange={event => setDraft(event.target.value)} />
        </label>
        {saved ? <div className="reflection-saved" role="status">
          Сохранено в этом браузере
          <button onClick={onRecords}>Мои записи <ArrowRight size={15} /></button>
        </div> : <button className="reflection-save" disabled={!ready || !answer} onClick={() => addNote(work.id, bookmark, text)}>
          {previous ? "Сохранить новую мысль" : "Сохранить в записи"}
        </button>}
      </>}
    </div>
  </section>
}
