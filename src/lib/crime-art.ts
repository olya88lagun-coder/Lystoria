import type { WorldClientPayload } from "@/lib/world-payload-types"

export type CrimeShownImage = { src: string; alt: string; portrait: boolean }

const chapterIndex = (mark: { kind: string; index?: number }) =>
  mark.kind === "chapter" ? mark.index ?? 0 : 0

function openedBy(chapter: number, mark: { kind: string; index?: number }) {
  return mark.kind !== "chapter" || chapterIndex(mark) <= chapter
}

function candidates(chapter: number, data: WorldClientPayload) {
  const focus = data.crimeFocus?.[chapter - 1]
  if (!focus) return []
  const people = focus.people.flatMap(id => data.unlocked.characters.filter(person => person.id === id))
  const place = data.unlocked.places.find(item => item.id === focus.place)
  const items: { src: string; alt: string }[] = []
  const add = (src: string | undefined, alt: string | undefined) => {
    if (src && alt && !items.some(item => item.src === src)) items.push({ src, alt })
  }
  add(focus.image?.src, focus.image?.alt)
  add(place?.imageSrc, place?.name)
  for (const person of people) add(person.portrait?.imageSrc, person.name)
  for (const item of data.unlocked.places.filter(item => openedBy(chapter, item.unlockedAt))) {
    add(item.imageSrc, item.name)
  }
  for (const person of data.unlocked.characters.filter(item => openedBy(chapter, item.unlockedAt))) {
    add(person.portrait?.imageSrc, person.name)
  }
  add(data.atmosphere?.imageSrc, "Преступление и наказание")
  return items
}

function pick(chapter: number, data: WorldClientPayload, previous?: string): CrimeShownImage | undefined {
  const items = candidates(chapter, data)
  const chosen = items.find(item => item.src !== previous) ?? items[0]
  if (!chosen) return undefined
  return { ...chosen, portrait: chosen.src.includes("/portraits/") }
}

export function crimeChapterImage(chapter: number, data: WorldClientPayload): CrimeShownImage | undefined {
  let previous: string | undefined
  let shown: CrimeShownImage | undefined
  for (let index = 1; index <= chapter; index++) {
    shown = pick(index, data, previous)
    previous = shown?.src
  }
  return shown
}
