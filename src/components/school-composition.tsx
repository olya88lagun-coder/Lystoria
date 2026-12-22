"use client"

import { readingEdition } from "@/lib/reading-editions"
import { useEffect, useState } from "react"
import { Download, Feather } from "lucide-react"
import type { ClassicEducation } from "@/lib/classic-education"
import type { Bookmark, Note } from "@/lib/types"
import type { OpenLeaf } from "@/lib/worlds/master-leaf"

type Draft = { thesis: string; evidence: string; objection: string; conclusion: string }
const empty: Draft = { thesis: "", evidence: "", objection: "", conclusion: "" }
const fields: { id: keyof Draft; label: string; placeholder: string }[] = [
  { id: "thesis", label: "Моя мысль", placeholder: "Что я хочу доказать? Одна точная фраза." },
  { id: "evidence", label: "Опора на текст", placeholder: "Сцена, глава, короткая цитата из своего издания. Как она поддерживает мысль?" },
  { id: "objection", label: "Возможное возражение", placeholder: "Какая деталь не укладывается в мою версию? Что ответит другой читатель?" },
  { id: "conclusion", label: "Уточнённый вывод", placeholder: "Как изменилась мысль после проверки?" },
]

export function SchoolComposition({ workId, education, onSave, leaves, observations }: {
  observations?: Note[]
  workId: string; education: ClassicEducation; onSave: (text: string, position?: Bookmark) => void
  leaves?: OpenLeaf[]
}) {
  const prompts = education.compositionStudio.prompts
  const [selectedId, setSelectedId] = useState("")
  const [drafts, setDrafts] = useState<Record<string, Draft>>({})
  const [ready, setReady] = useState(false)
  const [notice, setNotice] = useState("")
  const [storageError, setStorageError] = useState("")
  const selected = prompts.find(prompt => prompt.id === selectedId) ?? prompts[0]
  const leaf = leaves?.find(item => selected?.id === `leaf-${item.chapter}`)
  const draft = selected ? drafts[selected.id] ?? empty : empty
  const reading = selected?.reading
  const evidence = reading && observations?.find(n => !n.deletedAt && n.origin === "onegin-opening" && n.workId === workId && n.bookmark.kind === "chapter" && n.bookmark.index === reading.chapter)
  const quotes = (education.study?.parallels ?? []).flatMap(parallel => [parallel.a, parallel.b]).filter(side => !side.locked && side.quote).filter((side, index, all) => all.findIndex(other => !other.locked && !side.locked && other.quote?.text === side.quote?.text && other.source.url === side.source.url) === index)
  const key = `lystoria.composition.v1.${workId}`
  useEffect(() => {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(key) ?? "{}")
      if (value && typeof value === "object" && !Array.isArray(value)) {
        const safe: Record<string, Draft> = {}
        for (const [id, candidate] of Object.entries(value)) {
          if (!candidate || typeof candidate !== "object") continue
          safe[id] = { ...empty }
          for (const field of fields) if (typeof candidate[field.id] === "string") safe[id][field.id] = candidate[field.id]
        }
        setDrafts(safe)
      }
    } catch { setStorageError("Не удалось восстановить черновик. Новую мысль можно сохранить в записи или скачать.") }
    setReady(true)
  }, [key])

  function update(field: keyof Draft, value: string) {
    if (!selected) return
    const next = { ...drafts, [selected.id]: { ...draft, [field]: value } }
    setDrafts(next); setNotice("")
    try { localStorage.setItem(key, JSON.stringify(next)); setStorageError("") }
    catch { setStorageError("Браузер не сохранил черновик. Скачайте план, чтобы не потерять текст.") }
  }
  function text() {
    return [selected?.schoolQuestion, "", ...fields.flatMap(field => [field.label, draft[field.id] || "—", ""]), "Опора: своё издание, номера глав и страницы указаны читателем.", `Текст: ${readingEdition(workId).source.url}`].join("\n")
  }
  function download() {
    const url = URL.createObjectURL(new Blob([text()], { type: "text/plain;charset=utf-8" }))
    const link = document.createElement("a"); link.href = url; link.download = `${workId}-my-plan.txt`; link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNotice("План подготовлен для скачивания.")
  }
  return <section className="school-composition" aria-labelledby="school-composition-title">
    {!leaves && <p className="school-eyebrow"><Feather size={16} aria-hidden="true" /> Мастерская сочинения</p>}
    <h3 id="school-composition-title">От наблюдения — к своей мысли</h3>
    {!leaves && <p>{education.compositionStudio.intro}</p>}
    {!selected ? <p className="school-empty">Темы появятся после прочитанных глав. Пока можно оставить свободную запись ниже.</p> : <>
      <label>Выберите вопрос<select value={selected.id} onChange={event => { setSelectedId(event.target.value); setNotice("") }}>{prompts.map(prompt => <option key={prompt.id} value={prompt.id}>{prompt.title}</option>)}</select></label>
      <h3>{selected.schoolQuestion}</h3><details><summary>Вопросы, которые помогут начать</summary><ol>{selected.scaffold.map(step => <li key={step}>{step}</li>)}</ol></details>
      {reading && evidence && <details className="school-evidence-bank"><summary>Моя запись к этой главе</summary>
        <p>{evidence.text}</p><a href={reading.source} target="_blank" rel="noreferrer">{reading.locator}</a>
        <button type="button" className="master-secondary" disabled={!ready || draft.evidence.includes(evidence.text)}
          onClick={() => update("evidence", [draft.evidence, evidence.text, reading.locator, reading.source].filter(Boolean).join("\n\n"))}>
          Добавить запись и источник к аргументам
        </button>
      </details>}
      {leaf ? <details className="school-evidence-bank"><summary>Вспомнить сцену</summary><p>{leaf.observation}</p></details>
        : !!quotes.length && <details className="school-evidence-bank"><summary>Подобрать отрывок из открытых глав</summary><p className="master-small">Каждый отрывок добавляется с главой, ссылкой и наблюдением. Его связь с вашей мыслью сформулируйте сами.</p>{quotes.map((side, index) => !side.locked && side.quote ? <article key={index}><blockquote>{side.quote.text}</blockquote><p>{side.quote.locator}</p><button className="master-secondary" onClick={() => update("evidence", [draft.evidence, `«${side.quote!.text}»\n${side.source.label}\n${side.quote!.locator}\n${side.source.url}\nНаблюдение: ${side.observation}`].filter(Boolean).join("\n\n"))}>Добавить в опору на текст</button></article> : null)}</details>}
      {fields.map(field => <label key={field.id}>{field.label}<textarea name={`composition-${field.id}`} autoComplete="off" value={draft[field.id]} disabled={!ready} onChange={event => update(field.id, event.target.value)} rows={field.id === "evidence" ? 4 : 3} placeholder={field.placeholder} /></label>)}
      <p className="master-small">Черновик сохраняется в этом браузере отдельно для каждой темы. Добавление в записи — по вашей кнопке.</p>
      <div className="school-composition-actions"><button className="master-primary" disabled={!Object.values(draft).some(value => value.trim())} onClick={() => {
        onSave(text(), leaf || reading ? selected.unlockedAt : undefined)
        setNotice(leaves ? "План добавлен в дневник." : "План добавлен в «Мои мысли о книге» ниже.")
      }}>Добавить план в записи</button><button className="master-secondary" onClick={download}><Download size={15} aria-hidden="true" /> Скачать .txt</button></div>
      {notice && <p className="school-composition-status" role="status">{notice}</p>}{storageError && <p className="master-error" role="alert">{storageError}</p>}
    </>}
  </section>
}
