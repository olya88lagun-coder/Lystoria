import { expect, it } from "vitest"
import { annaChapters } from "./anna-chapters"
import { guestFreeGrants } from "./guest-access"
import { buildWorldPayload } from "./world-payload"

const at = (index: number) => buildWorldPayload("anna-karenina", {
  kind: "chapter", index, label: annaChapters[index - 1]?.label ?? "Начало",
}, guestFreeGrants())

it("reveals each relationship with its scene and keeps Vronsky out of the proposal", () => {
  const connected = (index: number, from: string, to: string) =>
    at(index).world?.relations.some(edge => edge.from === from && edge.to === to)
  expect(connected(12, "levin", "kitty")).toBe(false)
  expect(connected(13, "levin", "kitty")).toBe(true)
  expect(at(13).unlocked.characters.some(c => c.id === "vronsky")).toBe(false)
  expect(at(14).unlocked.characters.some(c => c.id === "vronsky")).toBe(true)
  expect(connected(31, "anna", "seryozha")).toBe(false)
  expect(connected(32, "anna", "seryozha")).toBe(true)
})

it("opens the ball, its witnesses, question and writing prompt together", () => {
  const ball = at(23)
  expect(ball.annaFocus?.at(-1)).toMatchObject({ chapter: 23, place: "ballroom" })
  expect(ball.annaFocus?.at(-1)?.people[0]).toBe("kitty")
  expect(ball.companionPrompts[0]).toBe(ball.annaFocus?.at(-1)?.question ?? ball.chapterGuides[22].hint)
  expect(ball.education?.compositionStudio.prompts[0].schoolQuestion).toBe(ball.chapterGuides[22].hint)
  expect(ball.annaFocus?.at(-1)?.line).toBeTruthy()
  expect(at(22).education?.study?.scenes.some(s => s.id === "ball")).toBe(false)
})

it("does not foreshadow the later scene through the title, chapter or ID of a comparison", () => {
  expect(at(18).education?.study?.parallels.some(pair => pair.id === "stations")).toBe(false)
  for (let index = 0; index <= 239; index++) {
    const current = at(index)
    expect(current.annaFocus).toHaveLength(index)
    expect(current.education?.study?.parallels.every(pair =>
      !pair.a.locked && !pair.b.locked && Math.max(pair.a.chapter, pair.b.chapter) <= index
    )).toBe(true)
  }
})
