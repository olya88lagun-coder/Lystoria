import { expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { resolveMasterSection } from "./master-sections"
import { WorkWorkspace } from "@/components/work-workspace"
import { StoreProvider } from "./store"
import { AccessProvider } from "./access-context"
import { getWork } from "./works"
import { SchoolBookHero } from "@/components/school-book-chrome"
import { getAuthorForWork } from "./authors"

it("opens the illustrated edition with one spoiler-free question and the existing navigation", () => {
  const work = getWork("master-and-margarita")!
  const html = renderToStaticMarkup(<StoreProvider><AccessProvider><WorkWorkspace work={work} /></AccessProvider></StoreProvider>)
  expect(html).toContain("До первой главы")
  expect(html).toContain("Вы бы захотели узнать своё будущее?")
  expect(html).toContain("master-and-margarita/header-1536.webp")
  expect(html).toContain(`/catalog/books/authors/${getAuthorForWork(work.id)!.id}`)
  expect(html).toContain("Путь по книге")
  expect(html).toContain('id="about-intro"')
  expect(html).not.toMatch(/chapters\/part-0[12]\.webp|chapters\/epilogue\.webp/)
  expect(html.match(/role="tab"/g)).toHaveLength(4)
  expect(html).not.toMatch(/Как устроена страница|Кто на самом деле на сцене|Нашествие|конферансье|Продолжить с главы/)
})

it("offers the current scene and distinguishes the epilogue from the last numbered chapter", () => {
  const work = getWork("master-and-margarita")!
  const render = (chapter: number) => renderToStaticMarkup(
    <SchoolBookHero work={work} author={getAuthorForWork(work.id)!} chapter={chapter} ready onBegin={() => {}} onExplore={() => {}} />
  )
  expect(render(0)).toContain("Первый вопрос")
  expect(render(12)).toContain("К сцене главы 12")
  expect(render(32)).toContain("К сцене главы 32")
  expect(render(33)).toContain("После финала")
  expect(render(33)).not.toMatch(/глав[аы] 33/i)
})

it("gives Crime and Punishment four sections, its existing cover and its own illustrated header", () => {
  for (const tab of ["cast", "atlas", "confusion", "diary", "bookmark"]) {
    const html = renderToStaticMarkup(<StoreProvider><AccessProvider><WorkWorkspace work={getWork("crime-and-punishment")!} initialTab={tab} /></AccessProvider></StoreProvider>)
    expect(html.match(/role="tab"/g)).toHaveLength(4)
    expect(html).toContain("crime-and-punishment/header-768.webp 768w")
    expect(html).toContain("crime-and-punishment/header-1536.webp 1536w")
    expect(getWork("crime-and-punishment")?.coverSrc).toBe("/brand/covers/crime-and-punishment.webp")
    expect(html).toContain("Человек больше своей идеи.")
    expect(html).not.toMatch(/Лазар|купюру|виновности|Б-612|Ершалаим/)
    if (tab === "diary") expect(html).toContain('id="master-tab-records" role="tab" aria-selected="true"')
  }
})

it("preserves legacy deep links when reducing the book to four sections", () => {
  expect(resolveMasterSection("cast")).toBe("world")
  expect(resolveMasterSection("atlas")).toBe("world")
  expect(resolveMasterSection("confusion")).toBe("discuss")
  expect(resolveMasterSection("companion")).toBe("discuss")
  expect(resolveMasterSection("diary")).toBe("records")
  expect(resolveMasterSection("dossier")).toBe("records")
  expect(resolveMasterSection("unknown")).toBe("about")
})

it("renders the exemplar with four sections, persistent progress and private file import", () => {
  const html = renderToStaticMarkup(<StoreProvider><AccessProvider><WorkWorkspace work={getWork("master-and-margarita")!} initialTab="diary" /></AccessProvider></StoreProvider>)
  expect(html.match(/role="tab"/g)).toHaveLength(4)
  expect(html).toContain('id="master-tab-records" role="tab" aria-selected="true"')
  expect(html).toContain("Мой прогресс")
  expect(html).toContain("Открыть личный файл книги TXT")
  expect(html).toContain("не отправляем её на сервер или лису")
  expect(html).not.toContain(">Закладка</button>")
})

it("gives Beartown the shared book navigation, hero and spoiler-safe map", () => {
  const html = renderToStaticMarkup(<StoreProvider><AccessProvider><WorkWorkspace work={getWork("beartown")!} /></AccessProvider></StoreProvider>)
  expect(html.match(/role="tab"/g)).toHaveLength(4)
  expect(html).toContain('class="school-hero"')
  expect(html).toContain("Карта Медвежьего угла")
  expect(html).toContain("Путь по книге")
  expect(html).not.toContain(">Закладка</button>")
})

it("gives Little Prince the shared layout with its own introduction, author and private records", () => {
  for (const tab of ["diary", "records", "atlas", "confusion", "bookmark"]) {
    const html = renderToStaticMarkup(<StoreProvider><AccessProvider><WorkWorkspace work={getWork("little-prince")!} initialTab={tab} /></AccessProvider></StoreProvider>)
    expect(html.match(/role="tab"/g)).toHaveLength(4)
    expect(html).toContain("Мой прогресс")
    expect(html).toContain("antoine-de-saint-exupery")
    expect(html).toContain("Открыть личный файл книги TXT")
    expect(html).not.toMatch(/Булгаков|Ершалаим|Патриарших|>Закладка<|мастер-и-маргарита/)
    if (tab === "diary" || tab === "records") expect(html).toContain('id="master-tab-records" role="tab" aria-selected="true"')
  }
})
