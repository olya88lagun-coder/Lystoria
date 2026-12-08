"use client"

import { useState } from "react"
import type { MotiveScene } from "@/lib/classic-education"

export function WorkMotiveCards({
  scenes,
  onSaveThought,
}: {
  scenes: MotiveScene[]
  onSaveThought?: (text: string) => void
}) {
  const [picked, setPicked] = useState<Record<string, string>>({})
  const [savedId, setSavedId] = useState<string | null>(null)

  if (!scenes.length) return null

  return (
    <section className="motive-cards" aria-label="Мотивы ключевых сцен">
      <div className="motive-cards-intro">
        <p className="text-xs uppercase tracking-[0.16em] text-[#8d5e2b]">
          Смыслы · гипотезы
        </p>
        <h3 className="font-[family-name:var(--font-display)] text-2xl text-[#1f3a2d]">
          Почему герой так поступает?
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#3d3226]">
          Выберите убедительную версию. Здесь нет «правильного ответа» — есть ваш спор с текстом.
        </p>
      </div>
      <ul className="motive-card-list">
        {scenes.map((scene) => {
          const choice = picked[scene.id]
          const motive = scene.motives.find((item) => item.id === choice)
          return (
            <li key={scene.id} className="motive-card">
              <p className="motive-card-kicker">{scene.sceneLabel}</p>
              <h4>{scene.title}</h4>
              <p className="motive-card-prompt">{scene.prompt}</p>
              {scene.quote ? (
                <blockquote className="motive-card-quote">{scene.quote}</blockquote>
              ) : null}
              <div className="motive-options" role="group" aria-label={`Гипотезы: ${scene.title}`}>
                {scene.motives.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={choice === option.id}
                    onClick={() =>
                      setPicked((current) => ({ ...current, [scene.id]: option.id }))
                    }
                  >
                    <strong>{option.label}</strong>
                    {option.hint ? <span>{option.hint}</span> : null}
                  </button>
                ))}
              </div>
              {motive && onSaveThought ? (
                <button
                  type="button"
                  className="master-secondary motive-save"
                  onClick={() => {
                    onSaveThought(
                      `${scene.sceneLabel}. ${scene.title}: ${motive.label}${
                        motive.hint ? ` — ${motive.hint}` : ""
                      }`
                    )
                    setSavedId(scene.id)
                  }}
                >
                  {savedId === scene.id ? "Мысль сохранена" : "Сохранить мысль"}
                </button>
              ) : null}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
