"use client"

import { useEffect, useRef, useState } from "react"
import { trackStory } from "@/lib/story-events"

const steps = [
  {
    title: "Прочитайте вслух",
    minutes: 2,
    quote: "Но, боже мой, какая скука\nС больным сидеть и день и ночь,\nНе отходя ни шагу прочь!",
    prompt: "Прочитайте эти строки сначала с раздражением, затем с усталостью. Какое слово вы выделили во второй раз?",
    host: "Дайте каждому закончить фразу «Мне показалось, что Онегин…». Пока не спорьте.",
  },
  {
    title: "Кого вам жаль?",
    minutes: 3,
    prompt: "Можно ли судить Онегина за мысли, которых дядя не слышал? Разделитесь на две стороны и выберите по слову из отрывка в защиту своей версии.",
    sides: [
      "Онегин жесток. Пока дядя болен, племянник думает о собственной скуке.",
      "Онегин честен с собой. Ему тяжело представить долгие дни у постели дяди. Разве это значит, что он его бросит?",
    ],
    host: "Если все согласны, возьмите другую сторону на себя. Дайте собеседнику минуту на возражение.",
  },
  {
    title: "Поменяйтесь ролями",
    minutes: 3,
    quote: "Так думал молодой повеса,\nЛетя в пыли на почтовых…",
    prompt: "Теперь слово берёт рассказчик. Онегин ещё в пути. Что меняется, когда понимаешь, что сцену у постели он пока только представляет?",
    host: "Защитите чужую версию так, чтобы собеседник узнал свой довод. Спросите, как на него повлияло слово «повеса».",
  },
  {
    title: "Ещё раз с первой строки",
    minutes: 2,
    prompt: "Прочитайте отрывок ещё раз. Как теперь прозвучит «какая скука»? Что в ответе другого человека изменило вашу интонацию или укрепило первое впечатление?",
    host: "Закончите встречу одним вопросом к Онегину от каждого участника. Оставьте эти вопросы до следующей главы.",
  },
]

export function ClubCard() {
  const [index, setIndex] = useState(0)
  const head = useRef<HTMLHeadingElement>(null)
  const opened = useRef(false)
  const finished = useRef(false)
  useEffect(() => {
    if (!opened.current) trackStory("club_open")
    opened.current = true
  }, [])
  const last = index === steps.length - 1
  function turn(next: number) {
    if (next === steps.length - 1 && !finished.current) {
      trackStory("club_finish")
      finished.current = true
    }
    setIndex(next)
    requestAnimationFrame(() => {
      head.current?.focus({ preventScroll: true })
      head.current?.scrollIntoView({ block: "start" })
    })
  }
  return <section className="club-sheet" aria-label="Карточка встречи">
    <div className="club-tools">
      <h2 tabIndex={-1} ref={head}>Шаг {index + 1} из {steps.length} · {steps[index].minutes} мин</h2>
      <button type="button" onClick={() => { trackStory("club_print"); window.print() }}>Распечатать</button>
    </div>
    {steps.map((step, i) => <section key={step.title} className="club-step" data-current={i === index}>
      <h3>{step.title} <small>· {step.minutes} мин</small></h3>
      {!step.quote && <blockquote className="club-reminder">{steps[0].quote}</blockquote>}
      {step.quote && <blockquote>{step.quote}</blockquote>}
      <p>{step.prompt}</p>
      {step.sides && <div className="club-sides">{step.sides.map((side, n) =>
        <p key={side}><b>Версия {n + 1}</b>{side}</p>)}</div>}
      <aside><b>Ведущему</b> {step.host}</aside>
    </section>)}
    <div className="club-tools">
      {index > 0 && <button type="button" onClick={() => turn(index - 1)}>← Назад</button>}
      <button type="button" className="club-action" onClick={() => turn(last ? 0 : index + 1)}>
        {last ? "Начать заново" : "Следующий шаг →"}
      </button>
    </div>
  </section>
}
