import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import CharactersPage from "@/app/catalog/books/crime-and-punishment/characters/page"
import AuthorPage from "@/app/catalog/books/authors/[id]/page"
import LessonPage from "@/app/catalog/books/school/[id]/page"
import { CatalogCard } from "@/components/catalog-card"
import { PortraitCard } from "@/components/crime-characters"
import { catalogEntries, catalogReadinessLabel } from "./catalog"
import { filterCatalog } from "./catalog-search"
import { crimeChapterCount, crimeChapterUrl } from "./crime-chapters"
import { crimePortraits, crimeTies, findPortraits, tiesFor } from "./crime-characters"
import { crimeCharactersHref } from "./story-links"
import { StoreProvider } from "./store"
import { crimeWorld } from "./worlds/crime-and-punishment"

const render = (chapter: number) => renderToStaticMarkup(<>
  {findPortraits("", chapter).map(person =>
    <PortraitCard key={person.id} person={person} chapter={chapter} follow={() => {}} />)}
</>)

it("shows all fifteen public portraits in the initial HTML without loading chapter summaries", () => {
  const html = renderToStaticMarkup(<StoreProvider><CharactersPage /></StoreProvider>)
  expect(crimePortraits).toHaveLength(15)
  expect(crimePortraits.map(p => p.id).sort()).toEqual(crimeWorld.characters.map(p => p.id).sort())
  for (const person of crimeWorld.characters) {
    expect(html).toContain("/api/media" + person.portrait!.imageSrc)
  }
  expect(html).toContain("Родион Романович Раскольников")
  expect(html).not.toMatch(/признаётся в убийстве|каторг|убийц|приговор|chapterGuides|воскрешени/i)
})

it("matches short names, spelling variants and reordered words without searching plot text", () => {
  for (const [q, id] of [
    ["родя", "raskolnikov"], ["СОНЕЧКА", "sonya"], ["Семеновна Софья", "sonya"],
    ["дунечка", "dunya"], ["Петр Петрович", "luzhin"], ["Вразумихин", "razumikhin"],
    ["Миколка", "nikolai"], ["процентщица", "alyona"],
  ]) expect(findPortraits(q, 0).map(p => p.id), q).toEqual([id])
  expect(findPortraits("Сонечка", 1)).toEqual([])
  expect(findPortraits("Вразумихин", 9)).toEqual([])
  expect(findPortraits("перчатки", 0)).toEqual([])
  expect(findPortraits("!!!", 0)).toEqual([])
})

it("distinguishes a report or a letter from a meeting, including the end of part II", () => {
  expect(findPortraits("", 1).map(p => p.id)).toEqual(["raskolnikov", "alyona", "lizaveta"])
  expect(render(1)).not.toMatch(/Дуня|Софья|Младшая сестра|На Сенной/)
  expect(render(2)).toContain("В рассказе отца")
  expect(render(2)).not.toContain("У порога комнаты")
  expect(render(4)).toContain("Дмитрий Прокофьевич")
  expect(render(4)).not.toContain("Встреча с другом")
  expect(render(9)).toContain("Встреча с другом")
  expect(render(13)).not.toContain("У порога комнаты")
  expect(render(14)).toContain("У порога комнаты")
  expect(render(14)).toContain("У брата в Петербурге")
  expect(render(19)).not.toContain("Называет себя Родиону")
  expect(render(20)).toContain("Называет себя Родиону")
  expect(render(26)).not.toContain("В споре с Лужиным")
  expect(render(27)).toContain("В споре с Лужиным")
})

it("never links further than the selected chapter, even when stepping back", () => {
  for (let mark = crimeChapterCount; mark >= 1; mark--) {
    const html = render(mark)
    const allowed = new Set(Array.from({ length: mark }, (_, i) => crimeChapterUrl(i + 1)))
    const links = [...html.matchAll(/href="([^"]+)"/g)].map(m => m[1])
    expect(links.length).toBeGreaterThan(0)
    for (const href of links) expect(allowed.has(href)).toBe(true)
    for (const person of crimePortraits) {
      if (person.first > mark) expect(html).not.toContain(person.name)
      if (person.note) expect(html.includes(person.note[1])).toBe(mark >= person.note[0])
    }
  }
})

it("opens each connection in both directions only after both people are known", () => {
  for (const [a, b, since, forward, reverse] of crimeTies) {
    for (const [from, to, role] of [[a, b, forward], [b, a, reverse]]) {
      const target = crimePortraits.find(person => person.id === to)!
      expect(target.first).toBeLessThanOrEqual(since)
      expect(tiesFor(from, since)).toContainEqual({ person: target, role })
      if (since > 1) expect(tiesFor(from, since - 1).some(t => t.person.id === to)).toBe(false)
    }
  }
})

it("keeps the illustrated edition discoverable from catalog, lesson and author", async () => {
  const id = "crime-and-punishment"
  const entries = catalogEntries()
  const entry = entries.find(item => item.workId === id)!
  expect(catalogReadinessLabel(entry)).toBe("Мир создан")
  expect(entry.coverage).toBe("Шесть частей и эпилог · 41 глава")
  for (const filter of [{ readyWorld: true }, { level: "world" }, { level: "world", readyWorld: true }] as const) {
    expect(filterCatalog(entries, { ...filter, query: "Раскольников" })).toContain(entry)
  }
  const author = await AuthorPage({ params: Promise.resolve({ id: "fyodor-dostoevsky" }) })
  const lesson = await LessonPage({ params: Promise.resolve({ id }) })
  const card = <CatalogCard entry={entry} access="Доступ проверяется" onShelf={false} shelfReady onAdd={() => {}} />
  for (const page of [author, lesson, card]) {
    expect(renderToStaticMarkup(<StoreProvider>{page}</StoreProvider>)).toContain(`href="${crimeCharactersHref}"`)
  }
})
