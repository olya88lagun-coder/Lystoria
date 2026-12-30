"use client"

import Link from "next/link"
import { useState } from "react"
import { heroId, heroMark, heroSource } from "@/lib/hero-chapters"
import { useStore } from "@/lib/store"
import { noteSaveError } from "@/lib/notes"
import { lessonHref } from "@/lib/story-links"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import s from "./war-edition.module.css"
import h from "./hero-edition.module.css"

type Reading = NonNullable<WorldClientPayload["heroEdition"]>
type Step = Reading["readings"][number]

export function Passage({ step }: {step: Step}) {
  return <blockquote className={h.quote}>
    «{step.line}»
    <a href={heroSource(step.chapter)} target="_blank" rel="noreferrer">
      {heroMark(step.chapter).label} · Открыть текст ↗
    </a>
  </blockquote>
}

function Test({ data, index }: {data: Reading; index: number}) {
  const { addNote } = useStore()
  const [part, setPart] = useState(index === 25 ? 0 : index <= 5 ? 1 : 2)
  const [answers, answer] = useState<Record<string, string>>({})
  const [pos, setPos] = useState(0)
  const [notice, notify] = useState("")
  const set = data.check.filter(q => part === 0 || (part === 1 ? Number(q.topicId) <= 5 : Number(q.topicId) > 5))
  const label = !part ? "Весь роман" : part === 1 ? "Часть первая" : "Часть вторая"
  const q = set[pos]
  const chosen = q?.options.find(o => o.id === answers[q.id])
  const review = set.filter(item => item.correctId !== answers[item.id])
  function restart(target: number) {
    setPart(target)
    setPos(0)
    answer({})
    notify("")
  }
  const result = label + " · " + (set.length - review.length) + " из " + set.length
  const revisit = [...new Set(review.map(item => heroMark(Number(item.topicId)).label))]
  return <section aria-label="Проверка понимания" className={h.check}>
    <h2>Проверить понимание</h2>
    <p>Вопросы касаются только прочитанного. Собственные трактовки остаются без оценки.</p>
    <div className={s.actions}>
      <button aria-pressed={part === 1} onClick={() => restart(1)}>Часть первая</button>
      {index >= 6 && <button aria-pressed={part === 2} onClick={() => restart(2)}>Часть вторая</button>}
      {index === 25 && <button aria-pressed={part === 0} onClick={() => restart(0)}>Весь роман</button>}
    </div>
    {index < 25 && <p>Итоговая проверка откроется после последней повести.</p>}
    <div aria-live="polite">
      {q ? <>
        <p>{pos+1} из {set.length} · {label}</p>
        <h3>{q.title}</h3>
        <div className={h.choices}>{q.options.map(o =>
          <button key={o.id} disabled={!!chosen} aria-pressed={o.id === chosen?.id} onClick={() => answer({...answers,[q.id]:o.id})}>
            {o.text}
          </button>)}</div>
        {chosen && <>
          <p><strong>{chosen.id === q.correctId ? "Верно. " : "Посмотрим на текст. "}</strong>{chosen.feedback}</p>
          {chosen.id !== q.correctId && <p>{q.options.find(o => o.id === q.correctId)?.feedback}</p>}
          <div className={s.actions}>
            <button className={s.primary} onClick={() => setPos(pos+1)}>{pos+1 === set.length ? "Посмотреть результат" : "Следующий вопрос"}</button>
            <a href={heroSource(Number(q.topicId))} target="_blank" rel="noreferrer">Сверить с текстом ↗</a>
          </div>
        </>}
      </> : <>
        <h3>{result}</h3>
        {review.length > 0 && <p>Стоит перечитать</p>}
        {revisit.map(label => <p key={label}>{label}</p>)}
        <div className={s.actions}>
          <button disabled={notice === "Результат сохранён"} onClick={() => notify(addNote(heroId, heroMark(index),
            ["Проверка понимания · " + result, ...revisit].join("\n"), "diary") ? "Результат сохранён" : noteSaveError)}>Сохранить результат</button>
          <button onClick={() => restart(part)}>Пройти ещё раз</button>
        </div>
        <p role="status">{notice}</p>
      </>}
    </div>
  </section>
}

export function HeroStudy({ data, index }: {data: Reading; index: number}) {
  const { addNote } = useStore()
  const [source, setSource] = useState(index)
  const page = data.readings[source-1]
  const [draft, setDraft] = useState(["","",""])
  const [notice, notify] = useState("")
  return <>
    <p><Link href={lessonHref(heroId)}>Разобрать предисловие с классом ↗</Link></p>
    <details className={h.essay}>
      <summary>Мастерская сочинения</summary>
      <label>Отрывок для аргумента
        <select value={source} onChange={e => {setSource(Number(e.target.value)); notify("")}}>
          {data.readings.map(p => <option value={p.chapter} key={p.chapter}>{heroMark(p.chapter).label}</option>)}
        </select>
      </label>
      <Passage step={page}/>
      <h3>{page.question}</h3><p>{page.task}</p>
      {["Что я думаю","Какая деталь подтверждает мою мысль","Какое возражение я могу учесть"].map((label,i) =>
        <label key={label}>{label}
          <textarea className="ym-disable-keys" rows={3} value={draft[i]} onChange={e => {
            setDraft(draft.map((v,j) => i === j ? e.target.value : v))
            notify("")
          }}/>
        </label>)}
      <button className={s.primary} disabled={!draft.some(t => t.trim()) || notice === "Сохранено в дневнике"} onClick={() => {
        const text = ["Сочинение · " + heroMark(source).label,page.question,"«" + page.line + "»", ...draft.map(t => t.trim())].filter(Boolean).join("\n\n")
        notify(addNote(heroId,heroMark(index),text,"diary") ? "Сохранено в дневнике" : noteSaveError)
      }}>Сохранить в дневнике</button><p role="status">{notice}</p>
    </details>
    <Test data={data} index={index}/>
  </>
}
