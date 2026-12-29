import { moonChapterCount, moonChapters } from "./master-book-chapters"
import { isUnlocked } from "./bookmark"
import type { Bookmark, Note } from "./types"
import type { WorldClientPayload } from "./world-payload-types"

export const workId = "master-and-margarita"
export const chapterLabel = (index: number) => moonChapters[index - 1]?.label ?? "До первой главы"

export const prompts = {
  note: "Что мне запомнилось?",
  quote: "Какие слова хочется сохранить?",
  change: "Как изменилось моё мнение?",
  ending: "Что останется со мной после романа?",
}
export type Mode = keyof typeof prompts
const ending = "Мой итог\n\n"

// Keep the existing plain-text format so old TXT quotes and replies stay editable.
export function quotation(text: string) {
  const match = /^(?:(Цитата из «[^\n]+»)\n\n)?(«[\s\S]+?»)(?:\n\n(Моя мысль: [\s\S]+))?$/.exec(text)
  return match && { source: match[1], words: match[2], comment: match[3] }
}

export function journalText(mode: Mode, draft: string) {
  const text = draft.trim()
  if (mode === "ending") return ending + text
  if (mode === "change") return `${prompts.change}\n\n${text}`
  if (mode === "quote" && !quotation(text)) return `«${text}»`
  return text
}

export function impressions(notes: Note[], data?: WorldClientPayload) {
  // Editing an early note must not turn it into the latest impression.
  const entries = notes.filter(note => !note.deletedAt && note.origin !== "lesson").sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  const thoughts = entries.filter(({ text }) => !quotation(text) && !text.startsWith(ending) &&
    !text.startsWith("Проверка понимания «") && !text.includes("\n\nОпора: своё издание,") &&
    !text.startsWith("Мой взгляд · "))
  function reply(note?: Note) {
    if (!note || note.bookmark.kind !== "chapter") return
    const chapter = note.bookmark.index
    const split = note.text.indexOf("\n\n")
    const heading = note.text.slice(0, split)
    const isQuestion = split > 0 && (heading.endsWith("?") ||
      (data?.workId === workId && data.chapterGuides.find(guide => guide.index === chapter)?.hint === heading))
    return { id: note.id, chapter, text: isQuestion ? note.text.slice(split + 2) : note.text }
  }
  const summary = entries.findLast(note => note.bookmark.kind === "chapter" &&
    note.bookmark.index === moonChapterCount && note.text.startsWith(ending))
  return {
    first: reply(thoughts[0]),
    last: thoughts.length > 1 ? reply(thoughts.at(-1)) : undefined,
    quote: entries.findLast(note => quotation(note.text)),
    summary: summary?.text.slice(ending.length),
  }
}

const plain = (value: string) => value.replace(/\s+/g, " ").trim()
export const heroHeading = (name: string, question: string) => `Мой взгляд · ${plain(name)}: ${plain(question)}`

export function heroReply(text: string, name: string) {
  const mark = `Мой взгляд · ${name}:`
  if (!text.startsWith(mark)) return
  const split = text.indexOf("\n\n")
  if (split < 0) return
  return text.slice(split + 2)
}

export const views = { character: "cast", scene: "scenes", place: "atlas", plate: "confusion" } as const
export type SaveRef = { kind: keyof typeof views; id: string; chapter: number }
export type SavedItem = SaveRef & { title: string; src?: string }

// Resolve only from the current book; even a previously delivered payload may
// contain material beyond the current bookmark while the new request is in flight.
export function resolveItem(key: string, data: WorldClientPayload | null | undefined, bookmark: Bookmark): SavedItem | undefined {
  if (data?.workId !== workId || !data.depth || bookmark.kind !== "chapter") return
  const [kind, id, extra] = key.split(":")
  if (!id || extra !== undefined) return
  if (kind === "scene") {
    const scene = data.education?.study?.scenes.find(item => item.id === id)
    if (!scene || scene.chapter > bookmark.index || (scene.requiresFinished && bookmark.index !== moonChapterCount)) return
    if (scene.unlockedAt && !isUnlocked(scene.unlockedAt, bookmark)) return
    return { kind, id, chapter: scene.chapter, title: scene.title, src: scene.imageSrc }
  }
  if (kind === "character") {
    const person = data.unlocked.characters.find(item => item.id === id)
    if (person?.unlockedAt.kind === "chapter" && isUnlocked(person.unlockedAt, bookmark)) {
      return { kind, id, chapter: person.unlockedAt.index, title: person.name, src: person.portrait?.imageSrc }
    }
  }
  if (kind === "plate") {
    const page = data.masterFocus?.find(item => String(item.chapter) === id)
    const title = page?.title
    if (page?.image && title && page.chapter <= bookmark.index) {
      return { kind, id, chapter: page.chapter, title, src: page.image.src }
    }
  }
  if (kind === "place") {
    const place = data.unlocked.places.find(item => item.id === id)
    if (place?.unlockedAt.kind === "chapter" && isUnlocked(place.unlockedAt, bookmark)) {
      return { kind, id, chapter: place.unlockedAt.index, title: place.name, src: place.imageSrc }
    }
  }
}

export const storageKey = `lystoria:${workId}:reading-keepsakes:v1`
const legacyKey = `lystoria:${workId}:keepsakes:v1`

function storedSaved() {
  return window.localStorage.getItem(storageKey) ?? window.localStorage.getItem(legacyKey)
}

export function savedSnapshot() {
  try { return storedSaved() } catch { return null }
}

export function savedKeys(raw: string | null) {
  const keys = new Set<string>()
  if (!raw) return keys
  let values: unknown
  try { values = JSON.parse(raw) } catch { return keys }
  if (Array.isArray(values)) {
    for (const value of values) {
      if (typeof value === "string" && /^(character|scene|place|plate):[a-z0-9-]+$/.test(value)) keys.add(value)
    }
  }
  return keys
}

export function subscribeSaved(notify: () => void) {
  window.addEventListener("storage", notify)
  window.addEventListener(storageKey, notify)
  window.addEventListener(legacyKey, notify)
  return () => {
    window.removeEventListener("storage", notify)
    window.removeEventListener(storageKey, notify)
    window.removeEventListener(legacyKey, notify)
  }
}

export function toggleSaved(key: string) {
  // Modify all references, not just the visible subset after a rewind.
  const keys = savedKeys(storedSaved())
  if (!keys.delete(key)) keys.add(key)
  window.localStorage.setItem(storageKey, JSON.stringify([...keys]))
  window.dispatchEvent(new Event(storageKey))
}
