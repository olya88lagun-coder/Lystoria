import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { annaLinks } from "@/lib/anna-characters"
import { tiesFor } from "@/lib/crime-characters"
import { masterLinks } from "@/lib/master-characters"
import { oneginLinks } from "@/lib/onegin-characters"
import { soulsLinks } from "@/lib/souls-characters"
import { lessons } from "@/lib/school-lessons"
import { SchoolCoverLinks } from "./school-cover-links"

const covers = [
  ["eugene-onegin", oneginLinks, "onegin"],
  ["dead-souls", soulsLinks, "chichikov"],
  ["crime-and-punishment", tiesFor, "raskolnikov"],
  ["anna-karenina", annaLinks, "stiva"],
  ["master-and-margarita", masterLinks, "ivan"],
] as const

for (const [workId, links, other] of covers) {
  const render = (chapter: number, ready = true) => renderToStaticMarkup(
    <SchoolCoverLinks workId={workId} chapter={chapter} ready={ready}>
      <span>{chapter ? "Закладка" : "Издание"}</span>
    </SchoolCoverLinks>
  )
  it(`${workId} links to a real lesson and a relationship known by chapter one`, () => {
    const cover = render(0)
    expect(lessons.some(lesson => lesson.id === workId)).toBe(true)
    expect(cover).toContain(`href="/catalog/books/school/${workId}"`)
    expect(cover).toContain(`href="/catalog/books/${workId}/characters"`)
    const person = cover.split(`/catalog/books/${workId}/characters#portrait-`)[1]?.split('"')[0]
    expect(person).toBeTruthy()
    expect(links(person, 1).map(link => link.person.id)).toContain(other)
    expect(cover.indexOf("Издание")).toBeGreaterThan(cover.indexOf("Кто есть кто"))
  })
  it(`${workId} keeps the saved chapter first and skips the introductory example`, () => {
    expect(render(0, false)).not.toContain("#portrait-")
    const saved = render(3)
    expect(saved).not.toContain("#portrait-")
    expect(saved).toContain("Закладка")
    expect(saved.indexOf("Закладка")).toBeLessThan(saved.indexOf("<nav"))
    expect(saved).toContain("Кто есть кто")
    expect(saved).toContain("К первой главе")
  })
}
