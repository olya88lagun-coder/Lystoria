import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import CharactersPage from "@/app/catalog/books/eugene-onegin/characters/page"
import AuthorPage from "@/app/catalog/books/authors/[id]/page"
import LessonPage from "@/app/catalog/books/school/[id]/page"
import { CatalogCard } from "@/components/catalog-card"
import ClubPage from "@/app/together/onegin/page"
import { OneginCard } from "@/components/onegin-characters"
import { catalogEntries, catalogReadinessLabel } from "./catalog"
import { filterCatalog } from "./catalog-search"
import { findOneginPeople, oneginChapterUrl, oneginChapters, oneginLinks, oneginPeople, oneginTies } from "./onegin-characters"
import { oneginCharactersHref } from "./story-links"
import { StoreProvider } from "./store"
import { eugeneOneginWorld } from "./worlds/eugene-onegin"

const render = (chapter: number) => renderToStaticMarkup(<>
  {findOneginPeople("", chapter).map(person =>
    <OneginCard key={person.id} person={person} chapter={chapter} follow={() => {}} />)}
</>)

it("renders the public notes and all four illustrations without disclosing the ending", () => {
  const html = renderToStaticMarkup(<StoreProvider><CharactersPage /></StoreProvider>)
  expect(oneginPeople).toHaveLength(13)
  expect(new Set(oneginPeople.map(p => p.id)).size).toBe(oneginPeople.length)
  expect(oneginPeople.filter(p => p.portrait).map(p => p.id).sort())
    .toEqual(eugeneOneginWorld.characters.map(p => p.id).sort())
  for (const person of eugeneOneginWorld.characters) {
    expect(html).toContain("/api/media" + person.portrait!.imageSrc)
  }
  for (const person of oneginPeople) expect(html).toContain(person.name)
  expect(html).not.toMatch(/дуэл|секундант|представляет Онегина своей жене|Дама в берете|oneginScenes/i)
  expect(oneginLinks("prince", 0)).toEqual([])
})

it("accepts forms from the text, including later names only once they are known", () => {
  for (const [query, id] of [
    ["Ларина Таня", "tatiana"], ["Ленской", "lenskii"], ["ленский Владимир", "lenskii"],
    ["Guillot", "guillot"], ["Князь Н", "prince"], ["ФИЛИПЬЕВНА", "nanny"], ["Оля", "olga"],
  ]) expect(findOneginPeople(query, 0).map(p => p.id), query).toEqual([id])
  expect(findOneginPeople("Филипьевна", 2)).toEqual([])
  expect(findOneginPeople("Филипьевна", 3).map(p => p.id)).toEqual(["nanny"])
  expect(findOneginPeople("лорнет", 1)).toEqual([])
  expect(findOneginPeople("", 1).map(p => p.id)).toEqual(["onegin", "narrator", "uncle"])
  expect(render(2)).not.toContain("Филипьевна")
  expect(render(3)).toContain("Ночной разговор")
  expect(render(3)).toContain("Утренний чай")
  expect(render(7)).not.toContain("Князь N")
  expect(render(8)).toContain("Дама в берете")
})

it("keeps references and discussion within the selected chapter, including when going back", () => {
  expect(oneginChapters).toHaveLength(8)
  for (let mark = 8; mark >= 1; mark--) {
    const html = render(mark)
    const urls = new Set(Array.from({ length: mark }, (_, i) => oneginChapterUrl(i + 1)))
    expect(new Set([...html.matchAll(/href="([^"]+)"/g)].map(m => m[1]))).toEqual(urls)
    for (const person of oneginPeople) {
      expect(html.includes(`id="portrait-${person.id}"`)).toBe(person.first <= mark)
      for (const [chapter, , label, note] of person.passages) {
        expect(chapter).toBeGreaterThanOrEqual(person.first)
        expect(html.includes(label), label).toBe(chapter <= mark)
        expect(html.includes(note), label).toBe(chapter <= mark)
      }
    }
  }
})

it("shows each pair in both directions at the right time and keeps late connections opt-in", () => {
  for (const [a, b, since, forward, reverse, mode] of oneginTies) {
    for (const [from, to, role] of [[a, b, forward], [b, a, reverse]]) {
      const target = oneginPeople.find(p => p.id === to)!
      expect(target.first).toBeLessThanOrEqual(since)
      expect(oneginLinks(from, since)).toContainEqual({ person: target, role })
      const shown = (chapter: number) => oneginLinks(from, chapter).some(t => t.person.id === to)
      if (since > 1) expect(shown(since - 1)).toBe(false)
      expect(shown(0)).toBe(mode !== "chapter-only")
    }
  }
})

it("keeps the illustrated edition discoverable from catalog, lesson, author and club", async () => {
  const id = "eugene-onegin"
  const entries = catalogEntries()
  const entry = entries.find(item => item.workId === id)!
  expect(catalogReadinessLabel(entry)).toBe("Мир создан")
  expect(entry.coverage).toBe("Восемь глав · 32 сцены")
  for (const filter of [{ readyWorld: true }, { level: "world" }, { level: "world", readyWorld: true }] as const) {
    expect(filterCatalog(entries, { ...filter, query: "Ленский" })).toContain(entry)
  }
  const author = await AuthorPage({ params: Promise.resolve({ id: "alexander-pushkin" }) })
  const lesson = await LessonPage({ params: Promise.resolve({ id }) })
  const card = <CatalogCard entry={entry} access="Доступ проверяется" onShelf={false} shelfReady onAdd={() => {}} />
  for (const page of [author, lesson, card, <ClubPage key="club" />]) {
    expect(renderToStaticMarkup(<StoreProvider>{page}</StoreProvider>)).toContain(`href="${oneginCharactersHref}"`)
  }
})
