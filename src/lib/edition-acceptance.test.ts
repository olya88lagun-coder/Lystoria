import { heroChapters, heroId } from "./hero-chapters"
import { expect, it } from "vitest"
import { existsSync } from "node:fs"
import { annaChapterImage } from "./anna-art"
import { annaChapters } from "./anna-chapters"
import { moonChapterImage } from "./master-book-art"
import { moonChapters } from "./master-book-chapters"
import { catalogEntries } from "./catalog"
import { warChapters, warMark } from "./war-chapters"
import { guestFreeGrants } from "./guest-access"
import { works } from "./works"
import { buildWorldPayload } from "./world-payload"

// The remaining editions already public at d48caf4. This records publication,
// not acceptance. Do not extend it. Move an ID to the checks below on review.
const earlier = new Set([
  "east-of-eden", "dead-souls", "crime-and-punishment",
  "eugene-onegin", "jane-eyre", "nineteen-eighty-four", "harry-potter-book",
  "pride-and-prejudice", "flowers-for-algernon", "little-prince", "beartown",
  "the-prestige", "shutter-island", "shawshank-redemption", "truman-show",
  "arrival", "dead-poets-society", "severance", "true-detective", "dark",
  "interstellar", "inception", "sherlock", "harry-potter-film", "stalker",
  "chernobyl", "friends",
])

type Payload = ReturnType<typeof buildWorldPayload>
type Reading = {
  chapter: number
  line?: string
  question?: string
  choices: string[]
}

function chapterByChapter(
  id: string,
  chapters: { index: number; label: string }[],
  reading: (data: Payload) => Reading[] | undefined,
  art: (index: number, data: Payload) => { src: string; alt: string } | undefined,
) {
  const at = (index: number) => buildWorldPayload(id, {
    kind: "chapter", index, label: chapters[index - 1]?.label ?? "Начало",
  }, { [id]: { access: "owned", source: "test" } })
  expect(chapters.length).toBeGreaterThan(0)
  expect(reading(at(0)) ?? []).toEqual([])
  let previous: string | undefined
  for (const { index, label } of chapters) {
    const data = at(index)
    const steps = reading(data)
    expect(steps, label).toHaveLength(index)
    const current = steps?.at(-1)
    expect(current?.chapter, label).toBe(index)
    expect(current?.line?.trim(), label).toBeTruthy()
    const question = current?.question ?? data.unlocked.confusionNodes.at(-1)?.discussionQuestion
    expect(question?.trim(), label).toBeTruthy()
    expect(new Set(current?.choices.map(x => x.trim()).filter(Boolean)).size, label).toBeGreaterThan(1)
    const image = art(index, data)
    expect(image?.alt?.trim(), label).toBeTruthy()
    expect(image?.src, label).not.toBe(previous)
    expect(existsSync("content/media" + image?.src), label).toBe(true)
    previous = image?.src
  }
  expect(reading(at(1))?.map(step => step.chapter)).toEqual([1])
}

// This edition sends only the current reading. Check both episodes where present.
function warAndPeace() {
  const at = (index: number) => buildWorldPayload("war-and-peace", warMark(index), guestFreeGrants())
  expect(at(0).warReading).toBeUndefined()
  expect(warChapters).toHaveLength(361)
  let extras = 0
  for (const [i, { label }] of warChapters.entries()) {
    const data = at(i + 1)
    const step = data.warReading
    expect(step?.chapter, label).toBe(i + 1)
    if (!step) throw new Error(label)
    const portrait = (id: string | undefined) => data.unlocked.characters.find(c => c.id === id)?.portrait?.imageSrc
    const painting = data.world?.chapterIllustrations?.find(a => a.index === step.illustration)
    const image = step.illustration ? painting?.src : portrait(step.person)
    expect(image, label).toBeTruthy()
    expect(existsSync("content/media" + image), label).toBe(true)
    if (step.second) {
      extras++
      const second = portrait(step.second.person)
      expect(second, label).toBeTruthy()
      expect(existsSync("content/media" + second), label).toBe(true)
    }
    for (const scene of step.second ? [step, step.second] : [step]) {
      expect(scene.line.trim(), label).toBeTruthy()
      expect(scene.commentary.trim(), label).toBeTruthy()
      expect(scene.question.trim(), label).toBeTruthy()
      expect(new Set(scene.views.map(v => v.trim()).filter(Boolean)).size, label).toBeGreaterThan(1)
    }
  }
  expect(extras).toBe(24)
  expect(at(1).warReading?.chapter).toBe(1)
}

// Check what actually opens at a bookmark. Choose a check appropriate to
// the work's form (e.g. scenes within a chapter, episodes or timestamps).
const checks = new Map<string, () => void>([
  [heroId, () => chapterByChapter(heroId, heroChapters, d => d.heroEdition?.readings,
    (index, d) => d.world?.chapterIllustrations?.find(p => p.index === index))],
  ["war-and-peace", warAndPeace],
  ["anna-karenina", () => chapterByChapter("anna-karenina", annaChapters, d => d.annaFocus, annaChapterImage)],
  ["master-and-margarita", () => chapterByChapter("master-and-margarita", moonChapters, d => d.masterFocus, moonChapterImage)],
])

it("requires an acceptance scenario for every new release, including free editions", () => {
  const published = new Set(works.map(w => w.id))
  for (const entry of catalogEntries()) {
    if (entry.status === "live") published.add(entry.workId ?? entry.id)
  }
  expect([...published].filter(id => !earlier.has(id) && !checks.has(id)),
    "Добавьте приёмку произведения по WORLD_ROADMAP.md, включая проверку глубины по закладке").toEqual([])
  expect([...earlier].filter(id => checks.has(id))).toEqual([])
})

for (const [id, check] of checks) {
  it(`walks the published scope of ${id} through the last bookmark`, check, 20000)
}
