"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Sparkles } from "lucide-react"
import {
  dailySixWords,
  msUntilNextUtcMidnight,
  utcDayKey,
  WORD_GAME_WORDS,
  type WordGameEntry,
} from "@/lib/word-game-words"
import {
  advanceDailyProgress,
  readDailySixProgress,
  recordDailyAnswer,
  type DailySixProgress,
} from "@/lib/daily-word-progress"

type Mode = "daily" | "practice"

function freshProgress(): DailySixProgress {
  return {
    dayKey: utcDayKey(),
    index: 0,
    score: 0,
    completed: false,
    results: [],
    streak: 0,
    lastCompletedDayKey: null,
    awaitingNext: false,
    lastAnswer: null,
  }
}

function formatCountdown(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return `${h.toString().padStart(2, "0")}:${m
    .toString()
    .padStart(2, "0")}:${s.toString().padStart(2, "0")}`
}

function QuizCard({
  word,
  index,
  total,
  answer,
  onPick,
  onNext,
  nextLabel,
  entranceKey,
}: {
  word: WordGameEntry
  index: number
  total: number
  answer: string | null
  onPick: (option: string) => void
  onNext: () => void
  nextLabel: string
  entranceKey: string
}) {
  const options = useMemo(() => {
    const next = [...word.distractors]
    next.splice((index * 3 + 1) % 4, 0, word.meaning)
    return next
  }, [word, index])

  return (
    <div key={entranceKey} className="word-game-card word-enter">
      <p className="story-kicker">
        Слово {index + 1} из {total}
      </p>
      <h2 className="word-head">{word.word}</h2>
      <p>Как ты думаешь, что это значит?</p>
      <div className="word-options">
        {options.map((option) => (
          <button
            key={option}
            disabled={answer !== null}
            aria-pressed={answer === option}
            className={
              answer
                ? option === word.meaning
                  ? "answer-correct"
                  : answer === option
                    ? "answer-wrong"
                    : ""
                : ""
            }
            onClick={() => onPick(option)}
          >
            {option}
          </button>
        ))}
      </div>
      {answer && (
        <div
          className={`word-answer ${
            answer === word.meaning ? "word-answer-ok" : "word-answer-bad"
          }`}
          role="status"
        >
          <h3>{answer === word.meaning ? "Именно так!" : "Запомним вместе"}</h3>
          <p>{word.meaning}.</p>
          <p>{word.origin}</p>
          <button className="copper-button" onClick={onNext}>
            {nextLabel}
          </button>
        </div>
      )}
    </div>
  )
}

export function WordGame() {
  const [mode, setMode] = useState<Mode>("daily")
  const [progress, setProgress] = useState<DailySixProgress>(freshProgress)
  const [answer, setAnswer] = useState<string | null>(null)
  const [practiceIndex, setPracticeIndex] = useState(0)
  const [practiceScore, setPracticeScore] = useState(0)
  const [countdown, setCountdown] = useState(() => msUntilNextUtcMidnight())
  const [burst, setBurst] = useState(false)
  const [shake, setShake] = useState(false)

  const daily = useMemo(() => dailySixWords(), [])

  useEffect(() => {
    const saved = readDailySixProgress()
    setProgress(saved)
    if (saved.awaitingNext && saved.lastAnswer) {
      setAnswer(saved.lastAnswer)
    }
  }, [])

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(msUntilNextUtcMidnight())
    }, 1000)
    return () => window.clearInterval(id)
  }, [])

  const dailyIndex = Math.min(progress?.index ?? 0, 5)
  const dailyDone = progress?.completed ?? false
  const dailyWord = daily[dailyIndex]!
  const practiceWord = WORD_GAME_WORDS[practiceIndex]!
  const activeMeaning =
    mode === "daily" ? dailyWord.meaning : practiceWord.meaning

  const foxMood =
    answer === null ? "fox-wait" : answer === activeMeaning ? "fox-joy" : "fox-soft"

  function flashFeedback(correct: boolean) {
    if (correct) {
      setBurst(true)
      window.setTimeout(() => setBurst(false), 900)
    } else {
      setShake(true)
      window.setTimeout(() => setShake(false), 500)
    }
  }

  return (
    <section className="word-game-page paper-surface">
      <p className="story-eyebrow">
        <Sparkles size={17} />
        Игровая
      </p>
      <h1>Шесть слов дня</h1>
      <p className="story-subtitle">
        Каждый день — новая шестёрка. Угадай значения и вернись завтра за
        следующей.
      </p>

      <div className="word-mode-tabs" role="tablist" aria-label="Режим игры">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "daily"}
          className={mode === "daily" ? "is-active" : undefined}
          onClick={() => {
            setMode("daily")
            setAnswer(null)
          }}
        >
          Сегодня · 6
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "practice"}
          className={mode === "practice" ? "is-active" : undefined}
          onClick={() => {
            setMode("practice")
            setAnswer(null)
          }}
        >
          Вся колода · {WORD_GAME_WORDS.length}
        </button>
      </div>

      {mode === "daily" && (
        <div className="daily-six-meta">
          <ol className="daily-six-beads" aria-label="Прогресс дня">
            {Array.from({ length: 6 }, (_, i) => {
              const result = progress?.results[i]
              return (
                <li
                  key={i}
                  className={[
                    "daily-bead",
                    i === dailyIndex && !dailyDone ? "is-current" : "",
                    result === true ? "is-correct" : "",
                    result === false ? "is-miss" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <span className="sr-only">
                    Слово {i + 1}
                    {result === true
                      ? ": верно"
                      : result === false
                        ? ": иначе"
                        : i === dailyIndex
                          ? ": сейчас"
                          : ": ещё впереди"}
                  </span>
                </li>
              )
            })}
          </ol>
          {(progress?.streak ?? 0) > 0 && (
            <p className="daily-streak" aria-live="polite">
              <span className="daily-streak-flame" aria-hidden="true" />
              Серия {progress?.streak}{" "}
              {progress!.streak === 1
                ? "день"
                : progress!.streak < 5
                  ? "дня"
                  : "дней"}
            </p>
          )}
        </div>
      )}

      <div
        className={`word-game-layout ${foxMood} ${shake ? "is-shake" : ""} ${
          burst ? "is-burst" : ""
        }`}
      >
        <div
          className="word-game-fox"
          role="img"
          aria-label="Лис ждёт твоего ответа"
        >
          {burst && <div className="word-spark-burst" aria-hidden="true" />}
        </div>

        {mode === "daily" && dailyDone && progress ? (
          <div className="word-game-card daily-finish word-enter">
            <p className="story-kicker">Шестёрка закрыта</p>
            <h2 className="daily-finish-title">До завтра</h2>
            <p>
              Сегодня {progress.score} из 6. Новые слова откроются через{" "}
              <strong className="daily-countdown">
                {formatCountdown(countdown)}
              </strong>
              .
            </p>
            {(progress.streak ?? 0) > 0 && (
              <p className="daily-finish-streak">
                Серия сохранится, если вернёшься после полуночи (UTC).
              </p>
            )}
            <div className="daily-finish-actions">
              <button
                type="button"
                className="copper-button"
                onClick={() => {
                  setMode("practice")
                  setAnswer(null)
                }}
              >
                Потренировать колоду
              </button>
              <Link href="/words" className="story-text-link">
                Или мотив дня
              </Link>
            </div>
            <div className="daily-finish-float" aria-hidden="true">
              <span>а</span>
              <span>б</span>
              <span>в</span>
              <span>я</span>
              <span>ю</span>
              <span>ь</span>
            </div>
          </div>
        ) : mode === "daily" ? (
          <QuizCard
            word={dailyWord}
            index={dailyIndex}
            total={6}
            answer={answer}
            entranceKey={`daily-${dailyIndex}-${dailyWord.word}`}
            onPick={(option) => {
              if (answer || progress.awaitingNext) return
              const correct = option === dailyWord.meaning
              flashFeedback(correct)
              setAnswer(option)
              setProgress(recordDailyAnswer(progress, correct, option))
            }}
            onNext={() => {
              const next = advanceDailyProgress(progress)
              setProgress(next)
              setAnswer(null)
            }}
            nextLabel={
              progress.results.length >= 6 ? "К итогам дня" : "Следующее слово"
            }
          />
        ) : (
          <QuizCard
            word={practiceWord}
            index={practiceIndex}
            total={WORD_GAME_WORDS.length}
            answer={answer}
            entranceKey={`practice-${practiceIndex}-${practiceWord.word}`}
            onPick={(option) => {
              if (answer) return
              const correct = option === practiceWord.meaning
              flashFeedback(correct)
              setAnswer(option)
              if (correct) setPracticeScore((value) => value + 1)
            }}
            onNext={() => {
              setPracticeIndex((value) => (value + 1) % WORD_GAME_WORDS.length)
              setAnswer(null)
              if (practiceIndex === WORD_GAME_WORDS.length - 1) {
                setPracticeScore(0)
              }
            }}
            nextLabel={
              practiceIndex === WORD_GAME_WORDS.length - 1
                ? `Ещё круг · ${practiceScore}/${WORD_GAME_WORDS.length}`
                : "Следующее слово"
            }
          />
        )}
      </div>

      <Link href="/words" className="story-text-link">
        Или подумать над мотивом дня
      </Link>
    </section>
  )
}
