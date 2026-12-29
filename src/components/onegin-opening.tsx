"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { ArrowRight, Feather } from "lucide-react"
import type { CompositionPrompt, StanzaLesson } from "@/lib/classic-education"
import type { Note } from "@/lib/types"
import styles from "./onegin-opening.module.css"

type Props = {
  chapter: number
  prompt?: CompositionPrompt
  lesson?: StanzaLesson | null
  notes: Note[]
  onSave: (text: string) => boolean
  onRecords: () => void
}
const before = [
  ["Мне было бы стыдно", "А если вы просто устали? Что вы хотели бы знать о человеке, прежде чем его осудить?"],
  ["Облегчение ещё ничего не говорит о дружбе", "Представьте, что друг узнал о вашей радости. Как бы вы ему объяснили, что всё ещё хотите помочь?"],
  ["Важнее, что я сделаю потом", "А если друг так и не попросит о помощи снова? Как вы покажете ему, что вы рядом?"],
]
const routes = ["К уроку", "Для себя"]

export function OneginOpening({ chapter, lesson, notes, onSave, onRecords, prompt }: Props) {
  const scene = chapter === 1 && lesson?.reveal ? lesson.opening : undefined
  const reading = prompt?.reading
  const choices = [...(reading?.choices ?? before), ["У меня свой ответ", "Какая деталь привела вас к этой мысли? С неё можно начать свою запись."]]
  const [pick, setPick] = useState<number | null>(null)
  const [route, setRoute] = useState<number | null>(null)
  const [done, setDone] = useState(false)
  const [saved, setSaved] = useState(false)
  const [failed, setFailed] = useState(false)
  const [draft, setDraft] = useState("")
  const [temporary, setTemporary] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  const key = "lystoria.onegin.opening.v1." + chapter
  const previous = notes.find(note => note.workId === "eugene-onegin" && !note.deletedAt &&
    note.origin === "onegin-opening" && note.bookmark.kind === "chapter" && note.bookmark.index <= chapter)
  const question = scene ? "Вы бы осудили Онегина?" : prompt?.schoolQuestion ?? "Можно ли судить за одну мысль?"

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key)
      if (!raw) return
      const data = JSON.parse(raw)
      if (Number.isInteger(data?.pick) && choices[data.pick] && (data.route === 0 || data.route === 1) &&
        typeof data.draft === "string" && data.draft.trim()) {
        setPick(data.pick)
        setRoute(data.route)
        setDraft(data.draft)
      }
    } catch { setTemporary(true) }
  }, [key, choices.length])

  function updateDraft(value: string, direction = route, position = pick) {
    setFailed(false)
    setDraft(value)
    try {
      if (value.trim()) localStorage.setItem(key, JSON.stringify({ draft: value, route: direction, pick: position }))
      else localStorage.removeItem(key)
      setTemporary(false)
    } catch { setTemporary(true) }
  }

  function focusStep() {
    requestAnimationFrame(() => {
      title.current?.focus({ preventScroll: true })
      title.current?.scrollIntoView({ block: "start" })
    })
  }

  function finish(save: boolean) {
    if (pick === null || done) return
    if (save && route !== null && draft.trim()) {
      const stored = onSave([question, "Первое впечатление — " + choices[pick][0], routes[route] + " · " +
        (reading?.locator ?? "До чтения"), draft.trim()].join("\n"))
      if (!stored) { setFailed(true); return }
      updateDraft("")
    }
    setSaved(save)
    setDone(true)
    focusStep()
  }

  const bridge = chapter <= 1 || chapter === 5 || chapter === 8
  const heading = done ? bridge ? "Кому вы поверите на балу?" : "К чему вернуться в этой главе?" : pick === null ? question :
    route === 0 ? "На чём держится ваша версия?" : route === 1 ? "Что вы думаете теперь?" :
    scene ? "А где сейчас Онегин?" : reading ? "Проверим по тексту" : "А если всё изменится?"
  return <div className={styles.scene}>
    <p className="school-eyebrow"><Feather size={15} aria-hidden="true" />{done && bridge ? "Другая книга · та же тема" : prompt?.title ?? "До чтения · 2 минуты"}</p>
    <h2 ref={title} tabIndex={-1} id="school-overview-title">{heading}</h2>
    {previous && !done && <details className={styles.memory}>
      <summary>Вспомнить свою запись</summary>
      <p>{previous.text}</p>
      <button onClick={onRecords}>Открыть мои мысли</button>
    </details>}
    {done ? <>
      <p role="status">{saved ? "Мысль добавлена в ваши записи." : draft.trim() ? "Вы пропустили запись. Черновик остался в форме." : "Вы можете вернуться к вопросу в любой момент."}</p>
      {bridge ? <><p>В «Гордости и предубеждении» Джейн Остин познакомьтесь с мистером Дарси глазами гостей на балу. Что вы заметили сами, а что вам подсказали окружающие?</p>
      <Link className={styles.primary} href="/work/pride-and-prejudice">Заглянуть к Джейн Остин <ArrowRight size={17} aria-hidden="true" /></Link></> :
        <p>{reading?.personal}</p>}
      {saved && <button onClick={onRecords}>Открыть мои мысли</button>}
      <button onClick={() => {
        if (!draft.trim()) { setPick(null); setRoute(null) }
        setDone(false); focusStep()
      }}>{draft.trim() ? "Вернуться к черновику" : "Вернуться к вопросу"}</button>
    </> : pick === null ? <>
      {scene ? <>
        <blockquote>{lesson?.reveal?.lines.slice(-4).join("\n")}</blockquote>
        <a href={scene.source} target="_blank" rel="noreferrer">Глава I, строфа I · текст Пушкина</a>
      </> : reading ? <><blockquote>{reading.excerpt}</blockquote>
        <a href={reading.source} target="_blank" rel="noreferrer">{reading.locator} · текст Пушкина</a>
      </> : <p>Вы обещали помочь другу в выходной. Он пишет, что справится сам. Первая мысль — «Какое счастье!» Что это говорит о вас?</p>}
      {choices.map(([answer], index) => <button key={answer} onClick={() => {
        setPick(index); updateDraft(draft, route, index); focusStep()
      }}>{answer}</button>)}
    </> : <>
      {route === null ? <>
        <p className={styles.reply}><b>Лис</b> · {choices[pick][1]}</p>
        {scene ? <>
          <blockquote>{scene.lines.join("\n")}</blockquote>
          <a href={scene.source} target="_blank" rel="noreferrer">Глава I, строфа II · текст Пушкина</a>
          <p>{scene.observation}</p>
        </> : <p>{reading?.detail ?? "Через минуту вы всё-таки звоните и спрашиваете, точно ли помощь не нужна. Изменилось ли ваше первое впечатление? В начале романа попробуйте так же разделить мысль героя и поступок."}</p>}
        {routes.map((label, index) => <button key={label} onClick={() => {
          setRoute(index); updateDraft(draft, index); focusStep()
        }}>{label} · {index ? "сравнить с собой" : "найти аргумент"}</button>)}
      </> : <>
        <p>{route === 0 ? scene?.prompt ?? (reading ? `${question} Найдите подтверждение в тексте и одно возможное возражение.` : "Когда начнёте читать, выпишите одну мысль героя и одно его действие. Согласуются ли они? Укажите строфу, которая помогла вам решить.") :
          reading?.personal ?? "Вспомните случай, когда вы подумали одно, а сделали другое. Как вы хотели бы, чтобы о вас судили в тот момент?"}</p>
        <label>{routes[route]} · моя мысль
          <textarea rows={3} placeholder={route === 0 ? "Сначала кажется, что… Но одна деталь…" : "Я думаю, что…"} value={draft} onChange={event => updateDraft(event.target.value)} />
        </label>
        <small>{temporary ? "Черновик доступен только до закрытия страницы. Скопируйте текст." : "Черновик остаётся в этом браузере."}</small>
        <button className={styles.primary} disabled={!draft.trim()} onClick={() => finish(true)}>Сохранить в мои мысли</button>
        {failed && <p role="alert">Запись не сохранилась. Скопируйте текст или освободите место в браузере и попробуйте ещё раз.</p>}
      </>}
      <button onClick={() => finish(false)}>Продолжить без записи</button>
      <button className={styles.back} onClick={() => {
        if (route !== null) setRoute(null)
        else setPick(null)
        focusStep()
      }}>{route !== null ? "Сменить направление" : "Изменить ответ"}</button>
    </>}
  </div>
}
