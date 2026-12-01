"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { useStore } from "@/lib/store"
import { todaysWords } from "@/lib/words"
import { cn } from "@/lib/utils"

export function WordsTrainer() {
  const words = useMemo(() => todaysWords(4), [])
  const { state, answerWord } = useStore()
  const [index, setIndex] = useState(0)
  const [chosen, setChosen] = useState<number | null>(null)

  const current = words[index]
  const answered = state.words.find((item) => item.wordId === current.id)
  const correct = chosen === current.correctIndex

  function choose(optionIndex: number) {
    if (chosen !== null) return
    setChosen(optionIndex)
    answerWord(current.id, optionIndex === current.correctIndex)
  }

  function next() {
    setChosen(null)
    setIndex((value) => Math.min(value + 1, words.length - 1))
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-[2.5rem] border border-white/10 bg-black/20 px-6 py-8 sm:px-10">
        <p className="text-sm uppercase tracking-[0.28em] text-[#d4a05a]">
          Утро · 3 минуты
        </p>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl text-[#f4efe4] sm:text-5xl">
          Угадайте редкое слово из литературы
        </h1>
        <p className="mt-4 max-w-2xl text-[#d7cbb6]/85">
          Короткая разминка с цитатой. Верный ответ даёт искры, слово
          остаётся в вашем словаре Эхо.
        </p>
      </section>

      <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-between text-sm text-[#d7cbb6]">
          <span>
            {index + 1} из {words.length}
          </span>
          {answered && (
            <span>{answered.known ? "Уже в словаре" : "Стоит повторить"}</span>
          )}
        </div>

        <p className="font-[family-name:var(--font-display)] text-4xl text-[#f4efe4]">
          {current.word}{" "}
          <span className="text-2xl text-[#d7cbb6]/70">[{current.phonetic}]</span>
        </p>

        <blockquote className="mt-6 rounded-[1.5rem] border-l-4 border-[#d4a05a] bg-black/20 p-5 text-[#f4efe4]">
          <p className="leading-7">«{current.quote}»</p>
          <p className="mt-3 text-sm text-[#d7cbb6]/70">{current.source}</p>
        </blockquote>

        <div className="mt-6 grid gap-3">
          {current.options.map((option, optionIndex) => {
            const isCorrect = optionIndex === current.correctIndex
            const isChosen = chosen === optionIndex
            return (
              <button
                key={option}
                type="button"
                onClick={() => choose(optionIndex)}
                className={cn(
                  "rounded-3xl border px-4 py-4 text-left text-[#f4efe4] transition",
                  chosen === null && "border-white/10 bg-black/10 hover:bg-white/5",
                  chosen !== null && isCorrect && "border-emerald-400/50 bg-emerald-400/15",
                  chosen !== null && isChosen && !isCorrect && "border-rose-400/50 bg-rose-400/10"
                )}
              >
                {option}
              </button>
            )
          })}
        </div>

        {chosen !== null && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[#d7cbb6]">
              {correct
                ? "Точно. Слово остаётся с вами."
                : `Бывает. Верный ответ: «${current.options[current.correctIndex]}».`}
            </p>
            {index < words.length - 1 ? (
              <Button
                className="bg-[#d4a05a] text-[#10241c] hover:bg-[#e0b36f]"
                onClick={next}
              >
                Следующее слово
              </Button>
            ) : (
              <p className="text-[#d4a05a]">На сегодня хватит — возвращайтесь завтра.</p>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
