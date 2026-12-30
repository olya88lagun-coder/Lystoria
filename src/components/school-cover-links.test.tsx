import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import AuthorPage from "@/app/catalog/books/authors/[id]/page"
import LessonPage from "@/app/catalog/books/school/[id]/page"
import { getAuthorForWork } from "@/lib/authors"
import { StoreProvider } from "@/lib/store"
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
  it(`${workId} connects the prompt, the author and the cover in both directions`, async () => {
    const authorId = getAuthorForWork(workId)!.id
    const author = await AuthorPage({ params: Promise.resolve({ id: authorId }) })
    const lesson = await LessonPage({ params: Promise.resolve({ id: workId }) })
    const profile = renderToStaticMarkup(<StoreProvider>{author}</StoreProvider>)
    const task = renderToStaticMarkup(<StoreProvider>{lesson}</StoreProvider>)
    expect(profile).toContain(`href="/catalog/books/school/${workId}"`)
    expect(task).toContain(`href="/catalog/books/authors/${authorId}#history-${workId}"`)
    expect(task).toContain(`href="/work/${workId}"`)
    expect(task.indexOf('id="lesson-title"')).toBeGreaterThan(-1)
    expect(task.indexOf('id="lesson-title"')).toBeLessThan(task.indexOf("<blockquote"))
    expect(task.indexOf("<blockquote")).toBeLessThan(task.indexOf("<textarea"))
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
