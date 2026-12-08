"use client"

import { useMemo, useState } from "react"
import type { ClassicEducation } from "@/lib/classic-education"

type ShelfId = "words" | "form" | "meanings"

const SHELVES: { id: ShelfId; label: string }[] = [
  { id: "words", label: "Слова" },
  { id: "form", label: "Форма" },
  { id: "meanings", label: "Смыслы" },
]

export function WorkEducationShelves({
  education,
}: {
  education: ClassicEducation
}) {
  const [shelf, setShelf] = useState<ShelfId>("words")
  const [openId, setOpenId] = useState<string | null>(null)

  const counts = useMemo(
    () => ({
      words: education.glossary.length,
      form: education.stanzaLesson ? 1 : 0,
      meanings: education.creationStory.length + education.essays.length,
    }),
    [education]
  )

  return (
    <section className="space-y-4" aria-label="Образовательные полки">
      <div>
        <p className="text-xs uppercase tracking-[0.16em] text-[#8d5e2b]">
          Классика
        </p>
        <h3 className="mt-1 font-[family-name:var(--font-display)] text-xl text-[#1f2a22]">
          Слова · форма · смыслы
        </h3>
        <p className="mt-1 text-sm text-[#4a3b28]">
          Не шпаргалка, а опоры для собственного чтения — до вашей закладки.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SHELVES.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={shelf === item.id}
            onClick={() => {
              setShelf(item.id)
              setOpenId(null)
            }}
            className={
              shelf === item.id
                ? "rounded-full border border-[#8d5e2b] bg-[#ead3a6] px-3 py-1.5 text-sm font-medium text-[#1f2a22]"
                : "rounded-full border border-[#aa9066] bg-[#fff5df] px-3 py-1.5 text-sm text-[#2a241c] hover:border-[#8d5e2b]"
            }
          >
            {item.label}
            <span className="ml-2 text-[#725b36]">{counts[item.id]}</span>
          </button>
        ))}
      </div>

      {shelf === "words" ? (
        <ul className="space-y-2">
          {education.glossary.map((entry) => {
            const open = openId === entry.id
            return (
              <li key={entry.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : entry.id)}
                  className="w-full rounded-[1.2rem] border border-[#8d6a45]/55 bg-[#5c4a38] px-4 py-3 text-left text-[#f7efe2]"
                >
                  <span className="font-[family-name:var(--font-display)] text-lg text-[#fff8ee]">
                    {entry.term}
                  </span>
                  {open ? (
                    <span className="mt-2 block space-y-2 text-sm leading-relaxed text-[#f0e6d4]">
                      <span className="block">{entry.meaning}</span>
                      {entry.context ? (
                        <span className="block text-[#e8dcc6]">
                          В романе: {entry.context}
                        </span>
                      ) : null}
                      {entry.whyItMatters ? (
                        <span className="block text-[#f0d7a8]">
                          Зачем: {entry.whyItMatters}
                        </span>
                      ) : null}
                    </span>
                  ) : (
                    <span className="mt-1 block text-sm text-[#e8dcc6]">
                      {entry.meaning}
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}

      {shelf === "form" && education.stanzaLesson ? (
        <div className="space-y-3 rounded-[1.35rem] border border-[#8d6a45]/55 bg-[#5c4a38] px-4 py-4 text-[#f7efe2]">
          <h4 className="font-[family-name:var(--font-display)] text-xl text-[#fff8ee]">
            {education.stanzaLesson.title}
          </h4>
          <p className="text-sm leading-relaxed text-[#f0e6d4]">
            {education.stanzaLesson.summary}
          </p>
          {education.stanzaLesson.sampleStanzas.map((sample) => (
            <div
              key={sample.label}
              className="rounded-[1.1rem] border border-[#aa9066]/45 bg-[#4a3b2e] px-3 py-3"
            >
              <p className="text-xs uppercase tracking-[0.14em] text-[#f0d7a8]">
                {sample.label}
              </p>
              <pre className="mt-2 whitespace-pre-wrap font-sans text-sm text-[#fff8ee]">
                {sample.text}
              </pre>
              <p className="mt-2 text-sm text-[#e8dcc6]">{sample.note}</p>
            </div>
          ))}
        </div>
      ) : null}

      {shelf === "meanings" ? (
        <ul className="space-y-3">
          {education.creationStory.map((story) => (
            <li
              key={story.id}
              className="rounded-[1.35rem] border border-[#8d6a45]/55 bg-[#5c4a38] px-4 py-4"
            >
              <p className="text-xs uppercase tracking-[0.14em] text-[#f0d7a8]">
                История создания
              </p>
              <h4 className="mt-1 font-[family-name:var(--font-display)] text-xl text-[#fff8ee]">
                {story.title}
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-[#f0e6d4]">
                {story.body}
              </p>
            </li>
          ))}
          {education.essays.map((essay) => (
            <li
              key={essay.id}
              className="rounded-[1.35rem] border border-[#8d6a45]/55 bg-[#5c4a38] px-4 py-4"
            >
              <p className="text-xs uppercase tracking-[0.14em] text-[#f0d7a8]">
                Эссе · {essay.schoolQuestion}
              </p>
              <h4 className="mt-1 font-[family-name:var(--font-display)] text-xl text-[#fff8ee]">
                {essay.title}
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-[#f0e6d4]">
                {essay.body}
              </p>
              <p className="mt-3 rounded-[1rem] border border-[#d4a05a]/40 bg-[#3f3226] px-3 py-2 text-sm text-[#f0d7a8]">
                {essay.readerPrompt}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}
