import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import CharactersPage from "@/app/catalog/books/master-and-margarita/characters/page"
import AuthorPage from "@/app/catalog/books/authors/[id]/page"
import LessonPage from "@/app/catalog/books/school/[id]/page"
import { CatalogCard } from "@/components/catalog-card"
import { PilateStory, MasterCard } from "@/components/master-characters"
import { catalogEntries, catalogReadinessLabel } from "./catalog"
import { filterCatalog } from "./catalog-search"
import { guestFreeGrants } from "./guest-access"
import { canReadMediaPath } from "./media-access"
import { moonChapterCount, moonChapterUrl } from "./master-book-chapters"
import { findMasterPeople, masterLinks, masterPeople, masterTies } from "./master-characters"
import { masterCharactersHref } from "./story-links"
import { StoreProvider } from "./store"
import { masterAndMargaritaWorld } from "./worlds/master-and-margarita"

const render = (chapter: number) => renderToStaticMarkup(<>
  <PilateStory chapter={chapter} follow={() => {}} />
  {findMasterPeople("", chapter).map(person =>
    <MasterCard key={person.id} person={person} chapter={chapter} follow={() => {}} />)}
</>)

it("includes both cities and all guest-readable portraits without later passages in the public HTML", () => {
  const html = renderToStaticMarkup(<StoreProvider><CharactersPage /></StoreProvider>)
  expect(new Set(masterPeople.map(p => p.id)).size).toBe(30)
  expect(masterPeople.filter(p => p.line === "yershalaim")).toHaveLength(10)
  expect(html).toContain("Москва")
  expect(html).toContain("Ершалаим")
  expect(masterAndMargaritaWorld.characters).toHaveLength(12)
  const grants = guestFreeGrants()
  for (const p of masterAndMargaritaWorld.characters) {
    const src = p.portrait?.imageSrc
    if (!src) throw new Error(`Нет портрета для ${p.id}`)
    expect(html).toContain("/api/media" + src)
    expect(canReadMediaPath(src.split("/").slice(1), grants).ok).toBe(true)
    expect(p.unlockedAt).toMatchObject({ kind: "chapter", index: masterPeople.find(person => person.id === p.id)?.portrait?.[1] })
  }
  for (const person of masterPeople) {
    expect(html).toContain(person.name)
    for (const [, , note] of person.passages) expect(html).not.toContain(note)
  }
  expect(html).not.toMatch(/прощен|лунная дорога|сжёг роман|доносе/)
})

it("distinguishes names, pseudonyms and clues without revealing the next chapter", () => {
  for (const [q, id, since] of [
    ["Иван Понырев", "ivan", 1], ["Бездомный", "ivan", 1], ["Га Ноцри", "yeshua", 2],
    ["пес Пилата", "banga", 2], ["регент", "korovyev", 3], ["Воланд", "woland", 7],
    ["Коровьев", "korovyev", 9], ["Иван Савельевич", "varenukha", 10], ["Фагот", "korovyev", 12],
    ["Бегемот", "behemoth", 12], ["Гелла", "hella", 18], ["Маргарита", "margarita", 19],
    ["Чума", "annushka", 24], ["Афраний", "afranius", 25],
  ] as const) {
    const ids = (chapter: number) => findMasterPeople(q, chapter).map(p => p.id)
    if (since > 1) expect(ids(since - 1), q).toEqual([])
    for (const chapter of [0, since, 33]) expect(ids(chapter), q).toEqual([id])
  }
  expect(findMasterPeople("желтыми цветами", 13)[0].name).toBe("Женщина с жёлтыми цветами")
  expect(findMasterPeople("кот", 4)[0].name).toBe("Чёрный кот")
  expect(render(1)).not.toMatch(/Пилат|Фагот|Коровьев|Воланд|Бегемот/)
  expect(findMasterPeople("Мастер", 12)).toEqual([])
  expect(render(11)).toContain("Фигура на балконе")
  expect(render(11)).not.toMatch(/Фагот|Бегемот|Гелла|Мастер|master-v2/)
  expect(render(16)).toContain("Человек в капюшоне")
  expect(render(24)).not.toContain("Афраний")
  expect(render(18)).not.toContain("Маргарита")
  expect(render(19)).toContain("Маргарита Николаевна")
  expect(render(13)).not.toContain("margarita-v2.jpg")
  expect(render(15)).not.toContain("levi-v3.jpg")
  expect(render(16)).toContain("levi-v3.jpg")
})

it("reveals only the passages and narrators reached at each of 33 positions", () => {
  expect(moonChapterCount).toBe(33)
  for (let ch = 1; ch <= moonChapterCount; ch++) {
    const html = render(ch)
    for (const person of masterPeople) {
      expect(html.includes(`id="portrait-${person.id}"`)).toBe(ch >= person.first)
      if (person.first <= ch) expect(html).toContain(moonChapterUrl(person.first))
      for (const [since, , note] of person.passages) {
        expect(since).toBeGreaterThanOrEqual(person.first)
        expect(since).toBeLessThanOrEqual(moonChapterCount)
        expect(html.includes(note), note).toBe(ch >= since)
      }
    }
    for (const [since, phrase] of [[2, "Рассказ на Патриарших"], [16, "Сон Ивана"],
      [25, "Маргарита начинает читать"], [32, "Голос автора романа"]] as const) {
      expect(html.includes(phrase), phrase).toBe(ch >= since)
    }
  }
})

it("keeps every link reversible and uses the name known at the selected chapter", () => {
  expect(new Set(masterTies.map(([a, b]) => [a, b].sort().join("/"))).size).toBe(53)
  for (let ch = 0; ch <= moonChapterCount; ch++) {
    const people = findMasterPeople("", ch)
    const edges = people.flatMap(p => masterLinks(p.id, ch).map(edge => {
      expect(people.find(other => other.id === edge.person.id)?.name).toBe(edge.person.name)
      return [p.id, edge.person.id, edge.role].join("/")
    }))
    const expected = masterTies.filter(([, , since, , , mode]) => ch ? ch >= since : mode !== "chapter-only")
      .flatMap(([a, b, , forward, reverse]) => [a + "/" + b + "/" + forward, b + "/" + a + "/" + reverse])
    expect(edges.sort()).toEqual(expected.sort())
  }
})

it("keeps the illustrated edition discoverable from catalog, lesson and author", async () => {
  const id = "master-and-margarita"
  const entries = catalogEntries()
  const entry = entries.find(item => item.workId === id)!
  expect(catalogReadinessLabel(entry)).toBe("Мир создан")
  expect(entry.coverage).toBe("Две части · 32 главы и эпилог")
  for (const filter of [{ readyWorld: true }, { level: "world" }, { level: "world", readyWorld: true }] as const) {
    expect(filterCatalog(entries, { ...filter, query: "Фагот" })).toContain(entry)
  }
  const author = await AuthorPage({ params: Promise.resolve({ id: "mikhail-bulgakov" }) })
  const lesson = await LessonPage({ params: Promise.resolve({ id }) })
  const card = <CatalogCard entry={entry} access="Доступ проверяется" onShelf={false} shelfReady onAdd={() => {}} />
  for (const page of [author, lesson, card]) {
    expect(renderToStaticMarkup(<StoreProvider>{page}</StoreProvider>)).toContain(`href="${masterCharactersHref}"`)
  }
})
