import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import AuthorPage from "@/app/catalog/books/authors/[id]/page"
import CharactersPage from "@/app/catalog/books/anna-karenina/characters/page"
import LessonPage from "@/app/catalog/books/school/[id]/page"
import { AnnaCard, AnnaFamilies } from "@/components/anna-characters"
import { CatalogCard } from "@/components/catalog-card"
import { annaChapterUrl } from "./anna-chapters"
import { annaLinks, annaPeople, annaTies, findAnnaPeople } from "./anna-characters"
import { catalogEntries, catalogReadinessLabel } from "./catalog"
import { filterCatalog } from "./catalog-search"
import { guestFreeGrants } from "./guest-access"
import { canReadMediaPath } from "./media-access"
import { StoreProvider } from "./store"
import { annaCharactersHref } from "./story-links"
import { annaWorld } from "./worlds/anna-karenina"

const ids = (query: string, chapter = 0) => findAnnaPeople(query, chapter).map(p => p.id)
const role = (from: string, to: string, at: number) =>
  annaLinks(from, at).find(link => link.person.id === to)?.role

it("renders every existing portrait for guests without exposing late families", () => {
  const html = renderToStaticMarkup(<StoreProvider><CharactersPage /></StoreProvider>)
  expect(new Set(ids("")).size).toBe(20)
  const portraits = annaPeople.filter(p => !p.symbol).map(p => p.id).sort()
  expect(portraits).toEqual(annaWorld.characters.map(p => p.id).sort())
  const grants = guestFreeGrants()
  for (const { portrait } of annaWorld.characters) {
    const src = portrait?.imageSrc
    if (!src) throw new Error("Пропущена иллюстрация")
    expect(html).toContain("/api/media" + src)
    expect(canReadMediaPath(src.split("/").slice(1), grants).ok).toBe(true)
  }
  expect(html).toContain("Кто кому приходится")
  expect(html).not.toMatch(/венчания|свояками|Митя|Серёжа и Ани|родился сын|Отец её дочери/)
})

it("finds the two Alexeis, familiar names, patronymics and spelling variants", () => {
  expect(ids("Алексей")).toEqual(["karenin", "vronsky"])
  for (const [query, id] of [
    ["АлександрОВИЧ Алексей", "karenin"], ["Алексей Кириллович", "vronsky"],
    ["Долли", "dolly"], ["Стива", "stiva"], ["Сережа", "seryozha"],
    ["Китти", "kitty"], ["Костя Лёвин", "levin"], ["Константин Дмитрич", "levin"],
    ["Натали", "natalie"], ["Маша", "marya"], ["Весловский", "veselovsky"],
  ]) expect(ids(query), query).toEqual([id])
  expect(ids("Левина")).toEqual([])
  expect(ids("Левина", 129)).toEqual([])
  expect(ids("Кити Левина", 130)).toEqual(["kitty"])
  expect(ids("Бетси Вронская", 37)).toEqual([])
  expect(ids("Бетси Вронская", 38)).toEqual(["betsy"])
})

it("reveals relatives and birth order as the narrator introduces them", () => {
  expect(ids("", 1)).toEqual(["stiva", "dolly"])
  expect(ids("", 2)).toContain("anna")
  expect(ids("", 5)).not.toContain("natalie")
  expect(role("levin", "koznyshhev", 5)).toBe("Брат по матери")
  expect(role("levin", "koznyshhev", 7)).toBe("Старший брат по матери")
  expect(role("kitty", "veselovsky", 163)).toBe("Троюродный брат")
})

it("changes the family labels at the wedding and hides later details on returning", () => {
  expect(role("levin", "kitty", 130)).toBe("Жена")
  expect(role("kitty", "levin", 130)).toBe("Муж")
  expect(role("anna", "vronsky", 132)).toBe("Отец её дочери")
  for (const mark of [239, 227, 226, 133, 132, 131, 130, 129, 38, 8, 1, 0]) {
    const html = renderToStaticMarkup(<>
      <AnnaFamilies chapter={mark} follow={() => {}} />
      {findAnnaPeople("", mark).map(person =>
        <AnnaCard key={person.id} person={person} chapter={mark} follow={() => {}} />)}
    </>)
    expect(html.includes("В замужестве Левина")).toBe(mark >= 130)
    expect(html.includes("стали свояками")).toBe(mark >= 130)
    expect(html.includes("Отец её дочери")).toBe(mark >= 132)
    expect(html.includes("Серёжа и Ани")).toBe(mark >= 133)
    expect(html.includes("Чей сын Митя?")).toBe(mark >= 226)
    for (const person of annaPeople) {
      expect(html.includes(`id="portrait-${person.id}"`)).toBe(!mark || mark >= person.first)
      for (const [since, , note] of person.passages) {
        expect(html.includes(note), note).toBe(mark >= since)
        if (mark >= since) expect(html).toContain(annaChapterUrl(since))
      }
    }
  }
  expect(role("kitty", "levin", 129)).not.toBe("Муж")
  expect(role("stiva", "levin", 0)).toBe("Давний друг")
})

it("uses the right captions from the first chapter where each pair is known", () => {
  const pairs = new Set<string>()
  for (const [a, b, since, forward, reverse, mode] of annaTies) {
    expect(a).not.toBe(b)
    pairs.add([a, b].sort().join(":"))
    expect(role(a, b, since)).toBe(forward)
    expect(role(b, a, since)).toBe(reverse)
    if (since > 1) expect(role(a, b, since - 1)).toBeUndefined()
    expect(!!role(a, b, 0)).toBe(mode !== "chapter-only")
  }
  expect(pairs.size).toBe(annaTies.length)
})

it("keeps the 239 chapters discoverable in the catalog, lesson and biography", async () => {
  const id = "anna-karenina"
  const entries = catalogEntries()
  const entry = entries.find(item => item.workId === id)!
  expect(catalogReadinessLabel(entry)).toBe("Мир создан")
  expect(entry.coverage).toBe("Восемь частей · 239 глав")
  for (const filter of [{ readyWorld: true }, { level: "world" }, { level: "world", readyWorld: true }] as const) {
    expect(filterCatalog(entries, { ...filter, query: "Кознышев" })).toContain(entry)
  }
  const author = await AuthorPage({ params: Promise.resolve({ id: "leo-tolstoy" }) })
  const lesson = await LessonPage({ params: Promise.resolve({ id }) })
  const card = <CatalogCard entry={entry} access="Доступ проверяется" onShelf={false} shelfReady onAdd={() => {}} />
  for (const page of [author, lesson, card]) {
    expect(renderToStaticMarkup(<StoreProvider>{page}</StoreProvider>)).toContain(`href="${annaCharactersHref}"`)
  }
})
