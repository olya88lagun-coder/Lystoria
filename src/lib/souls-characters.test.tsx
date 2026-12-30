import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import CharactersPage from "@/app/catalog/books/dead-souls/characters/page"
import AuthorPage from "@/app/catalog/books/authors/[id]/page"
import LessonPage from "@/app/catalog/books/school/[id]/page"
import { CatalogCard } from "@/components/catalog-card"
import { EstateRoute, SoulsCard } from "@/components/souls-characters"
import { catalogEntries, catalogReadinessLabel } from "./catalog"
import { filterCatalog } from "./catalog-search"
import { guestFreeGrants } from "./guest-access"
import { canReadMediaPath } from "./media-access"
import { soulsChapterCount, soulsChapterUrl } from "./souls-chapters"
import { estateVisits, findSoulsPeople, soulsLinks, soulsPeople, soulsTies } from "./souls-characters"
import { soulsCharactersHref } from "./story-links"
import { StoreProvider } from "./store"
import { soulsWorld } from "./worlds/dead-souls"

const render = (chapter: number) => renderToStaticMarkup(<>
  <EstateRoute chapter={chapter} follow={() => {}} />
  {findSoulsPeople("", chapter).map(person =>
    <SoulsCard key={person.id} person={person} chapter={chapter} follow={() => {}} />)}
</>)

it("includes twelve guest-readable portraits and three notes in the initial public HTML", () => {
  const html = renderToStaticMarkup(<StoreProvider><CharactersPage /></StoreProvider>)
  expect(new Set(soulsPeople.map(p => p.id)).size).toBe(15)
  expect(soulsWorld.characters).toHaveLength(12)
  expect(soulsPeople.filter(p => !p.symbol).map(p => p.id).sort())
    .toEqual(soulsWorld.characters.map(p => p.id).sort())
  const grants = guestFreeGrants()
  for (const person of soulsWorld.characters) {
    const src = person.portrait?.imageSrc
    if (!src) throw new Error(`Нет портрета для ${person.id}`)
    expect(html).toContain("/api/media" + src)
    expect(canReadMediaPath(src.split("/").slice(1), grants).ok).toBe(true)
  }
  for (const person of soulsPeople) expect(html).toContain(person.name)
  for (const visit of estateVisits) expect(html).not.toContain(visit.answer)
  expect(html).not.toMatch(/похищени|Опекунском совете|Дочери губернатора|chapterGuides/i)
})

it("finds both ladies, occupations, spelling variants and the names learned later", () => {
  for (const [query, id] of [
    ["Павел Иванович", "chichikov"], ["НОЗДРЕВ", "nozdrev"], ["кучер", "selifan"],
    ["Просто приятная", "pleasant-lady"], ["Софья Ивановна", "pleasant-lady"],
    ["во всех отношениях", "lady-all"], ["Анна Григорьевна", "lady-all"],
    ["Семенович Михаил", "sobakevich"], ["Михайло", "sobakevich"], ["плотник", "probka"],
  ]) expect(findSoulsPeople(query, 0).map(p => p.id), query).toEqual([id])
  expect(findSoulsPeople("Семёнович", 4)).toEqual([])
  expect(findSoulsPeople("Иван Андреевич", 7)).toEqual([])
  expect(findSoulsPeople("Иван Андреевич", 8).map(p => p.id)).toEqual(["postmaster"])
  for (const chapter of [0, 5, 7]) expect(findSoulsPeople("дочь губернатора", chapter)).toEqual([])
  expect(findSoulsPeople("дочь губернатора", 8).map(p => p.id)).toEqual(["girl"])
})

it("distinguishes first mentions from visits, including the postmaster and Plyushkin", () => {
  expect(findSoulsPeople("", 1).map(p => p.id)).toEqual([
    "chichikov", "manilov", "nozdrev", "sobakevich", "selifan", "petrushka", "governor", "postmaster",
  ])
  expect(render(1)).not.toContain("estate-route")
  expect(render(4)).not.toContain("Плюшкин")
  expect(render(5)).toContain("В разговоре за обедом")
  expect(render(5)).not.toContain("Во дворе усадьбы")
  expect(render(6)).toContain("Во дворе усадьбы")
  expect(render(7)).not.toContain("Встреча на балу")
  expect(render(9)).not.toContain("Копейкин")
  expect(render(10)).not.toContain("Опекунском совете")
})

it("hides later episodes and estate outcomes again when moving the filter back", () => {
  expect(estateVisits.map(v => [v.id, v.chapter])).toEqual([
    ["manilov", 2], ["korobochka", 3], ["nozdrev", 4], ["sobakevich", 5], ["plyushkin", 6],
  ])
  for (let mark = soulsChapterCount; mark >= 1; mark--) {
    const html = render(mark)
    const urls = new Set(Array.from({ length: mark }, (_, i) => soulsChapterUrl(i + 1)))
    expect(new Set([...html.matchAll(/href="([^"]+)"/g)].map(m => m[1]))).toEqual(urls)
    for (const visit of estateVisits) expect(html.includes(visit.answer)).toBe(mark >= visit.chapter)
    for (const person of soulsPeople) {
      expect(html.includes(`id="portrait-${person.id}"`)).toBe(mark >= person.first)
      for (const [since, , note] of person.passages) {
        expect(html.includes(note), note).toBe(mark >= since)
      }
    }
  }
})

it("shows each pair in both directions at the right time and keeps late connections opt-in", () => {
  for (const [a, b, since, forward, reverse, mode] of soulsTies) {
    for (const [from, to, role] of [[a, b, forward], [b, a, reverse]]) {
      const target = soulsPeople.find(p => p.id === to)!
      expect(target.first).toBeLessThanOrEqual(since)
      expect(soulsLinks(from, since)).toContainEqual({ person: target, role })
      const shown = (chapter: number) => soulsLinks(from, chapter).some(t => t.person.id === to)
      if (since > 1) expect(shown(since - 1)).toBe(false)
      expect(shown(0)).toBe(mode !== "chapter-only")
    }
  }
})

it("keeps the illustrated edition discoverable from catalog, lesson and author", async () => {
  const id = "dead-souls"
  const entries = catalogEntries()
  const entry = entries.find(item => item.workId === id)!
  expect(catalogReadinessLabel(entry)).toBe("Мир создан")
  expect(entry.coverage).toBe("Первый том, 11 глав · 24 сцены по мере чтения")
  for (const filter of [{ readyWorld: true }, { level: "world" }, { level: "world", readyWorld: true }] as const) {
    expect(filterCatalog(entries, { ...filter, query: "Чичиков" })).toContain(entry)
  }
  const author = await AuthorPage({ params: Promise.resolve({ id: "nikolai-gogol" }) })
  const lesson = await LessonPage({ params: Promise.resolve({ id }) })
  const card = <CatalogCard entry={entry} access="Доступ проверяется" onShelf={false} shelfReady onAdd={() => {}} />
  for (const page of [author, lesson, card]) {
    expect(renderToStaticMarkup(<StoreProvider>{page}</StoreProvider>)).toContain(`href="${soulsCharactersHref}"`)
  }
})
