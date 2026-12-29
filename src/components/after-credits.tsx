"use client"

import { useRef, useState } from "react"
import { UsersRound } from "lucide-react"
import { trackStory } from "@/lib/story-events"

type Round = [question: string, left: string, right: string, followUp: string]
const opening: Record<string, Round> = {
  "the-prestige": ["Что стоит за соперничеством фокусников?", "Любовь к искусству", "Желание победить", "Когда вы впервые заметили, что цена фокуса стала слишком высокой?"],
  "dead-poets-society": ["Чей голос вы запомнили на последнем уроке?", "Тодда", "Китинга", "Какую сцену теперь хочется посмотреть глазами другого ученика?"],
  "truman-show": ["Чьим голосом Марлон говорит на мосту?", "Своим", "Кристофа", "Какие слова вы бы оставили Марлону, если бы он снял наушник?"],
  "shawshank-redemption": ["Что помогает Реду решиться на дорогу?", "Обещание другу", "Собственная мечта", "В какой момент вы впервые услышали надежду в голосе Реда?"],
  "shutter-island": ["Что страшнее на острове?", "Не знать правды", "Узнать правду", "Какому воспоминанию вы доверяли дольше всего?"],
  "arrival": ["Что труднее всего понять?", "Чужой язык", "Собственный выбор", "Какой момент в начале теперь звучит иначе?"],
  "interstellar": ["Что здесь сильнее времени?", "Обещание вернуться", "Желание узнать", "В какой сцене вы особенно остро почувствовали расстояние между близкими?"],
  "inception": ["Что для вас важнее в финале?", "Узнать, где явь", "Увидеть выбор героя", "Как бы вы закончили последний кадр?"],
  "stalker": ["Вы бы вошли в Комнату?", "Войти", "Остаться у порога", "Можно ли быть уверенным в том, чего на самом деле хочешь?"],
  "harry-potter-film": ["Что значит найти свой дом?", "Быть принятым", "Найти своих людей", "В какой сцене школа впервые показалась вам домом?"],
}
const more: Round[] = [
  ["Что осталось после титров?", "Образ или звук", "Слова или поступок", "Попробуйте описать этот момент, чтобы второй человек угадал сцену."],
  ["Если смотреть ещё раз, за чем следить?", "За вторым планом", "За главным героем", "Какую деталь стоит показать друг другу при пересмотре?"],
]

export function AfterCredits({ workId, onDiscuss, onWorld, onNotes }: {
  workId: string
  onDiscuss: () => void
  onWorld: () => void
  onNotes: () => void
}) {
  const [step, change] = useState<"intro" | "first" | "handoff" | "second" | "reveal" | "end">("intro")
  const [round, select] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [matches, setMatches] = useState(0)
  const title = useRef<HTMLHeadingElement>(null)
  if (!opening[workId]) return null
  const prompts = [opening[workId], ...more]
  const [question, a, b, followUp] = prompts[round]
  function go(to: typeof step) {
    change(to)
    requestAnimationFrame(() => title.current?.focus())
  }
  function reset() {
    setMatches(0)
    setAnswers([])
    select(0)
    go("intro")
  }
  function answer(index: number) {
    if (step === "first") {
      setAnswers([index])
      go("handoff")
    } else {
      setAnswers([answers[0], index])
      if (answers[0] === index) setMatches(matches + 1)
      trackStory("duo_reveal")
      go("reveal")
    }
  }
  return <section className="after-credits" aria-label="После титров">
    <p className="story-eyebrow">После титров{step !== "intro" && step !== "end" && ` · ${round + 1} из ${prompts.length}`}</p>
    <h2 ref={title} tabIndex={-1}>{step === "intro" ? question : step === "handoff" ? "Передайте устройство второму зрителю"
      : step === "end" ? `Ваши ответы совпали ${matches} из ${prompts.length} раз`
      : step === "reveal" ? (answers[0] === answers[1] ? "Вы выбрали одно и то же" : "Один фильм, два взгляда") : question}</h2>
    {step === "intro" && <>
      <div className="chapter-links">
        <button type="button" onClick={() => { trackStory("fox_open"); onDiscuss() }}>Обсудить с лисом</button>
        <button type="button" onClick={onWorld}>Герои и связи</button>
        <button type="button" onClick={onNotes}>Записать мысль</button>
      </div>
      <button type="button" className="duo-start" onClick={() => { go("first"); trackStory("duo_start") }}><UsersRound size={18} aria-hidden />Обсудить вдвоём</button>
      <p>Три вопроса на одном устройстве. Ответы откроются после выбора обоих и исчезнут при выходе из игры.</p>
    </>}
    {(step === "first" || step === "second") && <>
      <p>{step === "first" ? "Первый зритель" : "Второй зритель"} · Выберите, что вам ближе</p>
      <div className="duo-choices">{[a, b].map((label, i) => <button type="button" key={label} onClick={() => answer(i)}>{label}</button>)}</div>
    </>}
    {step === "handoff" && <button type="button" onClick={() => go("second")}>Я второй зритель</button>}
    {step === "reveal" && <>
      <div className="duo-choices">{answers.map((choice, i) => <p key={i}><small>Зритель {i + 1}</small>{[a, b][choice]}</p>)}</div>
      <p>{followUp}</p>
      <button type="button" onClick={() => {
        setAnswers([])
        if (round === prompts.length - 1) { go("end"); trackStory("duo_finish") }
        else { select(round + 1); go("first") }
      }}>{round === prompts.length - 1 ? "Итог" : "Следующий вопрос"}</button>
    </>}
    {step === "end" && <p>Что вам захотелось пересмотреть глазами другого зрителя?</p>}
    {step !== "intro" && <button className="duo-exit" type="button" onClick={reset}>{step === "end" ? "Вернуться к фильму" : "Выйти и очистить ответы"}</button>}
  </section>
}
