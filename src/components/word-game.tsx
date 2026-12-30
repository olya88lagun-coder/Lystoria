"use client"

import { trackStory } from "@/lib/story-events"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useAccess } from "@/lib/access-context"
import { useStore } from "@/lib/store"
import { familiarScene, storyRound } from "@/lib/game-stories"
import { storyHref } from "@/lib/story-links"
import { mediaUrl } from "@/lib/media-url"
import {
  dailySixWords, msUntilNextUtcMidnight, utcDayKey, utcDayNumber,
  WORD_GAME_WORDS, type WordGameEntry,
} from "@/lib/word-game-words"
import {
  DAILY_SIX_KEY, advanceDailyProgress, readDailySixProgress, recordDailyAnswer,
  writeDailySixProgress, type DailySixProgress,
} from "@/lib/daily-word-progress"
import { GuessStory } from "./guess-story"

const modes = [["daily", "Шесть слов дня"], ["stories", "Узнайте историю"], ["practice", "Тренировка"]] as const
type Mode = typeof modes[number][0]

function NextDeck() {
  const [remaining, setRemaining] = useState(msUntilNextUtcMidnight)
  useEffect(() => {
    const timer = window.setInterval(() => setRemaining(msUntilNextUtcMidnight()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  const seconds = Math.ceil(remaining / 1000)
  return <span className="play-countdown" aria-live="off">Новые слова через {[
    Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60,
  ].map(n => String(n).padStart(2, "0")).join(":")}</span>
}

function Scene({ words, day }: { words: WordGameEntry[]; day: Date }) {
  const { state, ready } = useStore()
  const access = useAccess()
  if (!ready || !access.ready) return <p role="status">Проверяю закладки…</p>
  const scene = familiarScene(state.progress, access.canAccessDepth, words.map(w => w.word), utcDayNumber(day))
  if (!scene) return <div className="play-scene">
    <p>Когда дойдёте до первой сцены и поставите закладку, здесь появится вопрос Лиса о знакомой истории.</p>
    <Link href="/catalog">Выбрать историю →</Link>
  </div>

  const { card, matched } = scene
  const entry = WORD_GAME_WORDS.find(item => item.word === card.term)!
  return <div className="play-scene">
    <div className="play-edition">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt="" src={mediaUrl(card.work.coverSrc)} />
      <div>
        <p className="play-label">{matched ? "Слово дня в знакомой сцене" : "Ещё одно слово из вашей истории"}</p>
        <h3>{card.term} · «{card.work.title}»</h3>
      </div>
    </div>
    <p><b>{entry.word}</b> — {entry.meaning.toLocaleLowerCase("ru")}.</p>
    <p>{card.prompt}</p>
    <Link href={storyHref(card.work, state.progress[card.id])}>Вернуться к истории →</Link>
  </div>
}

function DayResult({ progress, words, onPlay }: {
  progress: DailySixProgress; words: WordGameEntry[]; onPlay: () => void
}) {
  return <div className="play-finish">
    <p className="play-label">Шесть слов дня · Итоги</p>
    <h2>Верно {progress.score} из 6</h2>
    <NextDeck />
    <Scene words={words} day={new Date(progress.dayKey)} />
    <details>
      <summary>Повторить шесть значений</summary>
      {words.map((entry, index) => <p key={entry.word}>
        <b>{progress.results[index] ? "✓" : "×"} {entry.word}</b> — {entry.meaning.toLocaleLowerCase("ru")}.
      </p>)}
    </details>
    <button type="button" className="copper-button" onClick={onPlay}>Узнайте историю</button>
  </div>
}

function WordQuestion({ entry, answer, correct = answer === entry.meaning, index, onPick, onNext, nextLabel }: {
  entry: WordGameEntry; answer: string | null; correct?: boolean; index: number
  onPick: (option: string) => void; onNext: () => void; nextLabel: string
}) {
  const mistakenFor = answer && !correct ? WORD_GAME_WORDS.find(item => item.meaning === answer) : null
  const options = [...entry.distractors]
  const position = (entry.word.charCodeAt(0) + entry.word.length + index) % 4
  options.splice(position, 0, entry.meaning)
  return <>
    <h2>{entry.word}</h2>
    {answer ? <div className="play-reveal" role="status">
      <p className="play-verdict">{correct ? "Именно так!" : "Запомним вместе"}</p>
      <p><b>{entry.meaning}.</b></p>
      {!correct && (mistakenFor
        ? <p>Вы выбрали определение слова «{mistakenFor.word.toLocaleLowerCase("ru")}» — {answer.toLocaleLowerCase("ru")}.</p>
        : <p>Ваш ответ — «{answer}».</p>)}
      <p>{entry.origin}</p>
      <button type="button" className="copper-button" onClick={onNext}>{nextLabel}</button>
    </div> : <>
      <p>Что означает это слово?</p>
      <div className="play-choices">{options.map((option, i) =>
        <button type="button" key={option} onClick={() => onPick(option)}>
          <span aria-hidden>{"АБВГ"[i]}</span>{option}
        </button>)}</div>
    </>}
  </>
}

function Daily({ progress, change }: {
  progress: DailySixProgress; change: (next: DailySixProgress) => void
}) {
  const [error, setError] = useState(false)
  const words = dailySixWords(new Date(progress.dayKey))
  function persist(next: DailySixProgress) {
    try {
      writeDailySixProgress(next)
      setError(false)
    } catch {
      setError(true)
    }
  }
  const { index, results, streak } = progress
  const form = new Intl.PluralRules("ru").select(streak)
  return <>
    <div className="play-meta">
      <span className="play-label">{progress.completed ? "Все слова открыты" : `Слово ${index + 1} из 6`}</span>
      <ol aria-label="Прогресс дня">{words.map((word, i) =>
        <li key={word.word} data-state={results[i] === undefined ? (i === index ? "now" : "next") : results[i] ? "yes" : "no"}>
          <span className="sr-only">{i + 1} · {results[i] === undefined ? "впереди" : results[i] ? "верно" : "ошибка"}</span>
          <span aria-hidden>{results[i] === undefined ? "" : results[i] ? "✓" : "×"}</span>
        </li>)}</ol>
    </div>
    {!progress.completed && <WordQuestion entry={words[index]} index={index} answer={progress.lastAnswer} correct={results[index]}
      onPick={option => change(recordDailyAnswer(progress, option === words[index].meaning, option, persist))}
      onNext={() => {
        const next = advanceDailyProgress(progress, persist)
        if (next.completed) trackStory("daily_finish")
        change(next)
      }}
      nextLabel={index === 5 ? "К итогам дня" : "Следующее слово"} />}
    {streak > 0 && <p className="play-streak">Серия · {streak} {form === "one" ? "день" : form === "few" ? "дня" : "дней"}</p>}
    {error && <p role="alert">Браузер не сохранил результат. До закрытия страницы можно продолжать игру.</p>}
  </>
}

function Practice() {
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [answer, setAnswer] = useState<string | null>(null)
  const word = WORD_GAME_WORDS[index]
  const total = WORD_GAME_WORDS.length
  return <>
    <div className="play-meta">
      <span className="play-label">Слово {index + 1} из {total}</span><span>Верно · {score}</span>
    </div>
    <WordQuestion entry={word} answer={answer} index={index}
      onPick={option => {
        setAnswer(option)
        if (option === word.meaning) setScore(score + 1)
      }}
      onNext={() => {
        setIndex((index + 1) % total)
        setAnswer(null)
        if (index === total - 1) setScore(0)
      }}
      nextLabel={index === total - 1 ? `Ещё круг · ${score} из ${total}` : "Следующее слово"} />
  </>
}

export function WordGame() {
  const [mode, setMode] = useState<Mode>("daily")
  const [progress, setProgress] = useState<DailySixProgress | null>(null)
  const [round, setRound] = useState<ReturnType<typeof storyRound> | null>(null)

  useEffect(() => {
    let dayKey = utcDayKey()
    function refresh() {
      const next = readDailySixProgress()
      dayKey = next.dayKey
      setProgress(next)
    }
    refresh()
    let timer: number
    function midnight() {
      timer = window.setTimeout(() => { refresh(); midnight() }, msUntilNextUtcMidnight() + 50)
    }
    midnight()
    function checkDate() {
      if (dayKey !== utcDayKey()) refresh()
    }
    function sync(event: StorageEvent) {
      if (!event.key || event.key === DAILY_SIX_KEY) refresh()
    }
    window.addEventListener("storage", sync)
    document.addEventListener("visibilitychange", checkDate)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("storage", sync)
      document.removeEventListener("visibilitychange", checkDate)
    }
  }, [])

  function show(next: Mode) {
    if (next === "stories" && !round) setRound(storyRound())
    setMode(next)
  }
  return <section className="play-room paper-surface">
    <div className="play-inner">
      <header className="play-top">
        <h1>Игровая</h1>
        <div className="play-modes" role="group" aria-label="Выбрать игру">
          {modes.map(([key, title]) => <button type="button" key={key} aria-pressed={mode === key}
            onClick={() => show(key)}>{title}</button>)}
        </div>
      </header>
      <div className="play-book">
        <aside className="play-fox">
          <span aria-hidden className="fox-portrait" data-pose={mode === "stories" ? "found" : mode === "practice" ? "reading" : progress?.completed ? "letter" : "reading"} />
          <div>
            <p className="play-label">Лис предлагает</p>
            <p>{mode === "stories" ? "Пять историй по трём подсказкам. Чем раньше угадаете, тем больше очков."
              : mode === "practice" ? "Вся колода из ста слов. Здесь можно ошибаться без риска для серии."
              : progress?.completed ? "Какие слова запомнились? Можно ещё раз взглянуть на все шесть значений."
              : "Выберите значение слова. Я объясню ответ и помогу отличить похожие понятия."}</p>
          </div>
        </aside>
        <div className="play-paper" aria-live="polite">
          <div hidden={mode !== "daily"}>
            {!progress ? <p role="status">Собираю слова дня…</p> : <>
              <Daily key={progress.dayKey} progress={progress} change={setProgress} />
              {progress.completed && <DayResult progress={progress} words={dailySixWords(new Date(progress.dayKey))}
                onPlay={() => show("stories")} />}
            </>}
          </div>
          <div hidden={mode !== "stories"}>{round && <GuessStory initial={round} />}</div>
          <div hidden={mode !== "practice"}><Practice /></div>
        </div>
      </div>
      <footer className="play-bottom">
        <span>{mode === "daily" ? "Новая шестёрка каждый день в полночь по UTC." : "Результат этой игры не влияет на дневную серию."}</span>
        <Link href="/words">Мотив дня →</Link>
      </footer>
    </div>
  </section>
}
