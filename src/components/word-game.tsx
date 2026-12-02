"use client"

import { useState } from "react"
import Link from "next/link"
import { Sparkles } from "lucide-react"

const words = [
  {
    word: "Апломб",
    meaning: "Излишняя самоуверенность в поведении и речи",
    distractors: [
      "Тихая печаль перед расставанием",
      "Небольшой архитектурный выступ",
      "Внезапный порыв вдохновения",
    ],
    origin: "Из французского aplomb — устойчивость, равновесие.",
  },
  {
    word: "Палимпсест",
    meaning: "Рукопись поверх стёртого прежнего текста",
    distractors: [
      "Короткий рассказ с неожиданным финалом",
      "Собрание писем одного автора",
      "Указатель мест и имён в книге",
    ],
    origin: "Из греческого: «вновь» и «соскобленный».",
  },
  {
    word: "Пиетет",
    meaning: "Глубокое уважение и почтение",
    distractors: [
      "Склонность к долгим спорам",
      "Резкая перемена настроения",
      "Тяга к дальним путешествиям",
    ],
    origin: "Восходит к латинскому pietas — почтительность.",
  },
  {
    word: "Анахронизм",
    meaning: "То, что не соответствует своему историческому времени",
    distractors: [
      "Повествование от лица нескольких героев",
      "Намеренно пропущенный эпизод",
      "Непрерывное повторение одного мотива",
    ],
    origin: "Из греческого: «против» и «время».",
  },
]
export function WordGame() {
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const word = words[index]
  // Stable, non-random order avoids hydration mismatches and moving answers.
  const options = [...word.distractors]
  options.splice((index * 3 + 1) % 4, 0, word.meaning)
  return (
    <section className="word-game-page paper-surface">
      <p className="story-eyebrow">
        <Sparkles size={17} />
        Игровая
      </p>
      <h1>Незнакомые знакомые слова</h1>
      <p className="story-subtitle">
        Несколько минут любопытства — и мир становится чуть шире
      </p>
      <div className="word-game-layout">
        <div
          className="word-game-fox"
          role="img"
          aria-label="Лис ждёт твоего ответа"
        />
        <div className="word-game-card">
          <p className="story-kicker">
            Слово {index + 1} из {words.length}
          </p>
          <h2>{word.word}</h2>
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
                onClick={() => {
                  setAnswer(option)
                  if (option === word.meaning) setScore(score + 1)
                }}
              >
                {option}
              </button>
            ))}
          </div>
          {answer && (
            <div className="word-answer" role="status">
              <h3>
                {answer === word.meaning ? "Именно так!" : "Запомним вместе"}
              </h3>
              <p>{word.meaning}.</p>
              <p>{word.origin}</p>
              <button
                className="copper-button"
                onClick={() => {
                  setIndex((index + 1) % words.length)
                  setAnswer(null)
                  if (index === words.length - 1) setScore(0)
                }}
              >
                {index === words.length - 1
                  ? `Ещё круг · результат ${score}/${words.length}`
                  : "Следующее слово"}
              </button>
            </div>
          )}
        </div>
      </div>
      <Link href="/words" className="story-text-link">
        Или подумать над мотивом дня
      </Link>
    </section>
  )
}
