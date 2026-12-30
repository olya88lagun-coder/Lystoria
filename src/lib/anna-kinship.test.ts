import { expect, it } from "vitest"
import { annaChapterCount, annaParts } from "./anna-chapters"
import { annaLinks, annaPeople, familiesAt, findAnnaPeople } from "./anna-characters"

function role(from: string, to: string, mark: number) {
  return annaLinks(from, mark).find(link => link.person.id === to)?.role
}

it("distinguishes the two Sergeys and both Alexeys, including Tolstoy's forms of address", () => {
  const ids = (name: string) => findAnnaPeople(name, 0).map(person => person.id)
  expect(ids("Сергей Иваныч")).toEqual(["koznyshhev"])
  expect(ids("Сергей Алексеич")).toEqual(["seryozha"])
  expect(ids("Алексей Александрович")).toEqual(["karenin"])
  expect(ids("Алексей Кириллович")).toEqual(["vronsky"])
  expect(ids("Варвара Андреевна")).toEqual(["varenka"])
})

it("keeps the three sisters, the Levin brothers and Betsy's two family connections distinct", () => {
  expect(role("kitty", "natalie", 6)).toBe("Старшая сестра")
  expect(role("dolly", "natalie", 6)).toBe("Младшая сестра")
  expect(role("levin", "nikolai", 8)).toMatch(/родной старший брат/i)
  for (const brother of ["levin", "nikolai"]) {
    expect(role(brother, "koznyshhev", 8)).toMatch(/брат по матери/i)
    expect(role("koznyshhev", brother, 8)).toMatch(/брат по матери/i)
  }
  const theatre = annaParts[1].start + 3
  expect(role("anna", "betsy", theatre - 1)).toBeUndefined()
  expect(role("anna", "betsy", theatre)).toBe("Жена двоюродного брата")
  expect(role("vronsky", "betsy", theatre)).toBe("Двоюродная сестра")
})

it("restores the earlier captions when stepping back across the ball and the wedding", () => {
  const wedding = annaParts[4].start + 5
  expect(role("kitty", "levin", wedding)).toBe("Муж")
  expect(role("levin", "kitty", wedding)).toBe("Жена")
  expect(role("stiva", "levin", wedding)).toContain("свояк")
  expect(role("vronsky", "levin", wedding)).toBe("Бывший соперник")
  expect(role("kitty", "levin", wedding - 1)).not.toBe("Муж")
  expect(role("stiva", "levin", wedding - 1)).not.toContain("свояк")
  expect(role("kitty", "vronsky", 23)).toContain("мазурку")
  expect(role("vronsky", "kitty", 23)).toContain("мазурку")
  for (const mark of [22, 0]) expect(role("kitty", "vronsky", mark)).not.toContain("мазурку")
})

it("never links to a hidden card from a family note or another character", () => {
  for (let mark = annaChapterCount; mark >= 0; mark--) {
    const visible = findAnnaPeople("", mark)
    const ids = new Set(visible.map(p => p.id))
    if (!mark) expect(ids.size).toBe(annaPeople.length)
    for (const note of familiesAt(mark)) {
      for (const id of note.ids) if (!ids.has(id)) throw new Error(`${mark}: ${note.title} → ${id}`)
    }
    for (const { id } of visible) {
      const seen = new Set([id])
      for (const { person } of annaLinks(id, mark)) {
        if (!ids.has(person.id) || seen.has(person.id) || !role(person.id, id, mark)) {
          throw new Error(`${mark}: ${id} → ${person.id}`)
        }
        seen.add(person.id)
      }
    }
  }
})
