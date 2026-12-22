import { expect, it } from "vitest"
import { existsSync } from "node:fs"
import { annaChapterImage } from "./anna-art"
import { annaChapters } from "./anna-chapters"
import { guestFreeGrants } from "./guest-access"
import { buildWorldPayload } from "./world-payload"

const at = (index: number) => buildWorldPayload("anna-karenina", {
  kind: "chapter", index, label: annaChapters[index - 1]?.label ?? "Начало",
}, guestFreeGrants())

it("shows a loaded picture on every reading and never repeats the previous chapter", () => {
  const data = at(239)
  let previous = ""
  for (let chapter = 1; chapter <= 239; chapter++) {
    const image = annaChapterImage(chapter, data)
    expect(image, `chapter ${chapter}`).toBeTruthy()
    expect(existsSync(`content/media${image!.src}`), image!.src).toBe(true)
    expect(image!.src, `chapter ${chapter}`).not.toBe(previous)
    previous = image!.src
  }
  expect(annaChapterImage(219, data)?.src).toBe("/places/anna-karenina/plate-219.webp")
  expect(annaChapterImage(220, data)?.src).not.toBe("/places/anna-karenina/plate-219.webp")
})

it("keeps an earlier chapter on pictures already open by that chapter", () => {
  const data = at(239)
  const early = annaChapterImage(18, data)
  const laterPlaces = data.unlocked.places
    .filter(place => place.unlockedAt.kind === "chapter" && place.unlockedAt.index > 18)
    .map(place => place.imageSrc)
  expect(laterPlaces).not.toContain(early?.src)
})
