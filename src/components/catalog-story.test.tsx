import { expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { AccessProvider } from "@/lib/access-context"
import { StoreProvider } from "@/lib/store"
import { catalogEntries } from "@/lib/catalog"
import { catalogFormatQuery, filterCatalog, parseCatalogFilters } from "@/lib/catalog-search"
import { catalogRuntime, catalogVisit, invitations } from "@/lib/catalog-story"
import { works } from "@/lib/works"
import { WorkWorkspace } from "./work-workspace"
import { CatalogCard } from "./catalog-card"
import { WorldCatalog } from "./world-catalog"

const live = catalogEntries().filter(item => item.status === "live")
const entry = (id: string) => live.find(item => item.workId === id)!
const chapter = (index: number) => ({
  workId: "jane-eyre", bookmark: { kind: "chapter" as const, index, label: "Глава " + index },
})

it("offers an individual opening question for every published work", () => {
  expect(Object.keys(invitations).sort()).toEqual(live.map(item => item.workId).sort())
  expect(new Set(Object.values(invitations)).size).toBe(live.length)
  expect(Object.values(invitations).every(prompt => prompt.endsWith("?"))).toBe(true)
})

it("keeps a new story on the cover and respects both a bookmark and the end of a book", () => {
  const jane = entry("jane-eyre")
  expect(catalogVisit(jane, { ...chapter(0), status:"want" }).href).toBe("/work/jane-eyre")
  expect(catalogVisit(jane, chapter(12))).toMatchObject({
    action: "Продолжить", position: "Глава 12", href: "/work/jane-eyre?tab=path#reading-position", percent:32,
  })
  expect(catalogVisit(jane, chapter(38))).toMatchObject({
    action:"Обсудить финал", href:"/work/jane-eyre?tab=companion#master-panel-discuss",
  })
  expect(catalogVisit(entry("master-and-margarita"),{...chapter(1),workId:"master-and-margarita"}).href)
    .toBe("/work/master-and-margarita?tab=path")
  expect(catalogVisit(jane,{...chapter(38),workId:"unknown"}).href).toBe("/work/jane-eyre")
})

it("distinguishes a timecode from a completed film and preserves the episode route", () => {
  const film = entry("the-prestige")
  const halfway = { workId: "the-prestige", bookmark:{ kind:"timecode" as const, seconds:3900, label:"" } }
  expect(catalogRuntime(film)).toBe("2 ч 10 мин")
  expect(catalogVisit(film,halfway)).toMatchObject({ action:"Продолжить", percent:50, href:"/work/the-prestige#watch-progress" })
  expect(catalogVisit(film,{...halfway,status:"finished"}).position).toBe("Просмотрено")
  expect(catalogVisit(entry("severance"),{workId:"severance",bookmark:{kind:"episode",season:2,episode:1,label:""}}))
    .toMatchObject({ position:"Сезон 2 · Серия 1",href:"/work/severance?tab=cast#watch-sections" })
})

it("sorts public results without mutating them, preserving supported filters on format links", () => {
  const entries = [entry("jane-eyre"),entry("arrival"),entry("the-prestige")]
  const result = (order: "title" | "oldest" | "newest") => filterCatalog(entries,{order}).map(e => e.workId)
  expect(result("newest")).toEqual(["arrival","the-prestige","jane-eyre"])
  expect(result("oldest")).toEqual(["jane-eyre","the-prestige","arrival"])
  expect(result("title")).toEqual(["jane-eyre","the-prestige","arrival"])
  expect(entries[1].workId).toBe("arrival")
  const filters = parseCatalogFilters({ sort:"newest", genre:"Роман взросления", level:"world", ready:"1", q:"Джейн" })
  const to = (kind: "book" | "film") => new URLSearchParams(catalogFormatQuery(filters,kind))
  expect(to("book").get("genre")).toBe("Роман взросления")
  expect(to("film").has("genre")).toBe(false)
  expect(Object.fromEntries(to("film"))).toEqual({q:"Джейн",sort:"newest",ready:"1",level:"world"})
  expect(parseCatalogFilters({sort:"bogus"}).order).toBeUndefined()
})

it("does not promise future titles in filtered lists or grant access on preview", () => {
  const catalog = renderToStaticMarkup(<StoreProvider><AccessProvider>
    <WorldCatalog initialFilters={parseCatalogFilters({ level:"world" })} />
  </AccessProvider></StoreProvider>)
  expect(catalog).not.toContain("Игра престолов")
  expect(catalog).toContain("Убрать фильтр «Рисованный мир»")
  const html = renderToStaticMarkup(<CatalogCard entry={entry("the-prestige")} shelfReady access="Отдельный доступ"
    restricted onShelf={false} onAdd={()=>{}} />)
  expect(html).toContain("Для мира нужен отдельный доступ")
  expect(html).toContain("Отдельный доступ")
  expect(html).not.toContain("/places/the-prestige/header.webp")
})

it("offers a shelf action on each public work landing without touching the reader's state", () => {
  for (const work of works) {
    const html = renderToStaticMarkup(<StoreProvider><AccessProvider><WorkWorkspace work={work} /></AccessProvider></StoreProvider>)
    expect(html,work.id).toContain(`aria-label="Добавить «${work.title}» на полку"`)
    if (work.id === "jane-eyre") {
      expect(html).toContain("Книга прочитана")
      expect(html).toContain("Отметить первую главу")
      expect(html.match(/Указать главу/g)).toHaveLength(1)
    }
  }
})
