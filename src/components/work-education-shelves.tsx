"use client"

import { useEffect, useMemo, useState } from "react"
import {
  GLOSSARY_THEME_LABELS,
  type ClassicEducation,
  type GlossaryThemeId,
} from "@/lib/classic-education"
import {
  filterGlossaryEntries,
  glossaryAlphabetLetters,
  glossaryInitialLetters,
  GLOSSARY_PAGE_SIZE,
  paginateGlossary,
} from "@/lib/glossary-nav"
import { WorkMotiveCards } from "./work-motive-cards"
import { WorkCreationPath } from "./work-creation-path"
import { TatianaLetter } from "./tatiana-letter"
import { OneginStanzaScroll } from "./onegin-stanza-scroll"

type ShelfId = "words" | "form" | "meanings"

const SHELVES: { id: ShelfId; label: string }[] = [
  { id: "words", label: "Слова" },
  { id: "form", label: "Форма" },
  { id: "meanings", label: "Смыслы" },
]

const THEME_ORDER: GlossaryThemeId[] = ["society", "byt", "poetics", "duel"]

export function WorkEducationShelves({
  education,
  onSaveThought,
  onOpenPlace,
}: {
  education: ClassicEducation
  onSaveThought?: (text: string) => void
  onOpenPlace?: (placeId: string) => void
}) {
  const [shelf, setShelf] = useState<ShelfId>("words")
  const [openId, setOpenId] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const [letter, setLetter] = useState<string | null>(null)
  const [theme, setTheme] = useState<GlossaryThemeId | null>(null)
  const [visibleCount, setVisibleCount] = useState(GLOSSARY_PAGE_SIZE)
  const [azOpen, setAzOpen] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px)")
    setAzOpen(mq.matches)
    const onChange = () => setAzOpen(mq.matches)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  const counts = useMemo(
    () => ({
      words: education.glossary.length,
      form: education.stanzaLesson ? 1 : 0,
      meanings:
        education.creationStory.length +
        education.essays.length +
        (education.motiveScenes?.length ?? 0) +
        (education.creationTimeline?.length ? 1 : 0) +
        (education.letterArtifact ? 1 : 0),
    }),
    [education]
  )

  const availableLetters = useMemo(
    () => glossaryInitialLetters(education.glossary),
    [education.glossary]
  )

  const availableThemes = useMemo(() => {
    const present = new Set(
      education.glossary.map((entry) => entry.theme).filter(Boolean)
    )
    return THEME_ORDER.filter((id) => present.has(id))
  }, [education.glossary])

  const filteredGlossary = useMemo(
    () => filterGlossaryEntries(education.glossary, { query, letter, theme }),
    [education.glossary, query, letter, theme]
  )

  const { visible, remaining } = useMemo(
    () => paginateGlossary(filteredGlossary, visibleCount),
    [filteredGlossary, visibleCount]
  )

  useEffect(() => {
    setVisibleCount(GLOSSARY_PAGE_SIZE)
    setOpenId(null)
  }, [query, letter, theme])

  return (
    <section id="about-words" className="space-y-4" aria-label="Образовательные полки">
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
        <div className="space-y-3">
          <label className="block space-y-1.5">
            <span className="text-sm text-[#4a3b28]">Найти слово…</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Боливар, хандра, фараон…"
              className="w-full rounded-[1rem] border border-[#c9b18a] bg-[#fffaf0] px-3 py-2.5 text-sm text-[#1f2a22] outline-none ring-[#8d5e2b] placeholder:text-[#9a8463] focus:ring-2"
            />
          </label>

          {availableThemes.length > 0 ? (
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Темы словаря">
              <button
                type="button"
                aria-pressed={theme === null}
                onClick={() => setTheme(null)}
                className={
                  theme === null
                    ? "rounded-md bg-[#1f3a2d] px-2.5 py-1.5 text-xs font-medium text-[#f7f1e6]"
                    : "rounded-md border border-[#c9b18a] bg-[#fffaf0] px-2.5 py-1.5 text-xs text-[#1f2a22]"
                }
              >
                Все
              </button>
              {availableThemes.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={theme === id}
                  onClick={() => setTheme((current) => (current === id ? null : id))}
                  className={
                    theme === id
                      ? "rounded-md bg-[#1f3a2d] px-2.5 py-1.5 text-xs font-medium text-[#f7f1e6]"
                      : "rounded-md border border-[#c9b18a] bg-[#fffaf0] px-2.5 py-1.5 text-xs text-[#1f2a22]"
                  }
                >
                  {GLOSSARY_THEME_LABELS[id]}
                </button>
              ))}
            </div>
          ) : null}

          <div className="glossary-az">
            <button
              type="button"
              className="glossary-az-toggle"
              aria-expanded={azOpen}
              onClick={() => setAzOpen((value) => !value)}
            >
              Азбука{letter ? ` · ${letter}` : ""}
            </button>
            {azOpen ? (
              <div className="flex flex-wrap gap-1" role="group" aria-label="Буквы словаря">
                {glossaryAlphabetLetters.map((item) => {
                  const enabled = availableLetters.includes(item)
                  const active = letter === item
                  return (
                    <button
                      key={item}
                      type="button"
                      disabled={!enabled}
                      aria-pressed={active}
                      onClick={() => {
                        if (!enabled) return
                        setLetter((current) => (current === item ? null : item))
                      }}
                      className={
                        active
                          ? "min-w-8 rounded-md bg-[#1f3a2d] px-1.5 py-1 text-center text-xs font-medium text-[#f7f1e6]"
                          : enabled
                            ? "min-w-8 rounded-md border border-[#c9b18a] bg-[#fffaf0] px-1.5 py-1 text-center text-xs text-[#1f2a22] hover:border-[#8d5e2b]"
                            : "min-w-8 rounded-md px-1.5 py-1 text-center text-xs text-[#c4b49a]"
                      }
                    >
                      {item}
                    </button>
                  )
                })}
              </div>
            ) : null}
          </div>

          {visible.length === 0 ? (
            <p className="rounded-[1.2rem] border border-dashed border-[#c9b18a] bg-[#fffaf0] px-4 py-3 text-sm text-[#4a3b28]">
              Нет такого слова в открытой части словаря.
            </p>
          ) : (
            <>
              <ul className="space-y-2">
                {visible.map((entry) => {
                  const open = openId === entry.id
                  return (
                    <li key={entry.id}>
                      <button
                        type="button"
                        onClick={() => setOpenId(open ? null : entry.id)}
                        className="w-full rounded-[1.2rem] border border-[#c9b18a] bg-[#fffaf0] px-4 py-3 text-left text-[#1f2a22] shadow-[0_1px_0_rgba(31,42,34,0.04)]"
                      >
                        <span className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-[family-name:var(--font-display)] text-lg text-[#1f3a2d]">
                            {entry.term}
                          </span>
                          {entry.unlockedAt && "label" in entry.unlockedAt ? (
                            <span className="text-xs text-[#6a5840]">
                              {entry.unlockedAt.label}
                            </span>
                          ) : null}
                        </span>
                        {open ? (
                          <span className="mt-2 block space-y-2 text-sm leading-relaxed text-[#3d3226]">
                            <span className="block">{entry.meaning}</span>
                            {entry.context ? (
                              <span className="block text-[#5a4a36]">
                                В романе: {entry.context}
                              </span>
                            ) : null}
                            {entry.whyItMatters ? (
                              <span className="block text-[#1f3a2d]">
                                Зачем: {entry.whyItMatters}
                              </span>
                            ) : null}
                            {entry.quote ? (
                              <span className="block border-l-2 border-[#c9b18a] pl-3 italic text-[#4a3b28]">
                                {entry.quote}
                              </span>
                            ) : null}
                            {entry.readerPrompt ? (
                              <span className="block rounded-xl border border-[#d4a05a]/50 bg-[#fff5df] px-3 py-2 text-[#1f3a2d]">
                                {entry.readerPrompt}
                              </span>
                            ) : null}
                          </span>
                        ) : (
                          <span className="mt-1 block text-sm text-[#5a4a36]">
                            {entry.meaning}
                          </span>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
              {remaining > 0 ? (
                <button
                  type="button"
                  className="master-secondary w-full border-[#c9b18a] text-[#1f2a22]"
                  onClick={() => setVisibleCount((count) => count + GLOSSARY_PAGE_SIZE)}
                >
                  Показать ещё · {remaining}
                </button>
              ) : null}
            </>
          )}
        </div>
      ) : null}

      {shelf === "form" && education.stanzaLesson ? (
        <div className="space-y-3 rounded-[1.35rem] border border-[#c9b18a] bg-[#fffaf0] px-4 py-4 text-[#1f2a22]">
          <h4 className="font-[family-name:var(--font-display)] text-xl text-[#1f3a2d]">
            {education.stanzaLesson.title}
          </h4>
          <p className="text-sm leading-relaxed text-[#3d3226]">
            {education.stanzaLesson.summary}
          </p>
          {education.stanzaLesson.reveal ? (
            <OneginStanzaScroll
              label={education.stanzaLesson.reveal.label}
              lines={education.stanzaLesson.reveal.lines}
              note={education.stanzaLesson.reveal.note}
            />
          ) : null}
          {education.stanzaLesson.sampleStanzas.map((sample) => (
            <div
              key={sample.label}
              className="rounded-[1.1rem] border border-[#c9b18a]/70 bg-[#fff5df] px-3 py-3"
            >
              <p className="text-xs uppercase tracking-[0.14em] text-[#8d5e2b]">
                {sample.label}
              </p>
              <pre className="mt-2 whitespace-pre-wrap font-sans text-sm text-[#1f2a22]">
                {sample.text}
              </pre>
              <p className="mt-2 text-sm text-[#5a4a36]">{sample.note}</p>
            </div>
          ))}
        </div>
      ) : null}

      {shelf === "meanings" ? (
        <div className="space-y-4">
          {education.letterArtifact ? (
            <TatianaLetter artifact={education.letterArtifact} />
          ) : null}
          {education.creationTimeline?.length || education.heroRoute?.length ? (
            <WorkCreationPath
              timeline={education.creationTimeline ?? []}
              route={education.heroRoute ?? []}
              onOpenPlace={onOpenPlace}
            />
          ) : null}
          {education.motiveScenes?.length ? (
            <WorkMotiveCards scenes={education.motiveScenes} onSaveThought={onSaveThought} />
          ) : null}
          <ul className="space-y-3">
            {education.creationStory.map((story) => (
              <li
                key={story.id}
                className="rounded-[1.35rem] border border-[#c9b18a] bg-[#fffaf0] px-4 py-4"
              >
                <p className="text-xs uppercase tracking-[0.14em] text-[#8d5e2b]">
                  История создания
                </p>
                <h4 className="mt-1 font-[family-name:var(--font-display)] text-xl text-[#1f3a2d]">
                  {story.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#3d3226]">{story.body}</p>
              </li>
            ))}
            {education.essays.map((essay) => (
              <li
                key={essay.id}
                className="rounded-[1.35rem] border border-[#c9b18a] bg-[#fffaf0] px-4 py-4"
              >
                <p className="text-xs uppercase tracking-[0.14em] text-[#8d5e2b]">
                  Эссе · {essay.schoolQuestion}
                </p>
                <h4 className="mt-1 font-[family-name:var(--font-display)] text-xl text-[#1f3a2d]">
                  {essay.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#3d3226]">{essay.body}</p>
                <p className="mt-3 rounded-[1rem] border border-[#d4a05a]/50 bg-[#fff5df] px-3 py-2 text-sm text-[#1f3a2d]">
                  {essay.readerPrompt}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  )
}
