import { expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { WorkWorkspace } from "@/components/work-workspace"
import { StoreProvider } from "./store"
import { AccessProvider } from "./access-context"
import { getWork } from "./works"
import { getAuthorForWork } from "./authors"

function page(tab?: string) {
  return renderToStaticMarkup(
    <StoreProvider><AccessProvider>
      <WorkWorkspace work={getWork("master-and-margarita")!} initialTab={tab} />
    </AccessProvider></StoreProvider>,
  )
}

it("opens Master and Margarita as a collector edition with four screens", () => {
  const html = page()
  expect(html.match(/data-screen="/g) ?? []).toHaveLength(4)
  expect(html).toContain('data-screen="cover" aria-current="page"')
  expect(html).not.toMatch(/role="tablist"|role="tab"/)
  expect(html).toContain("/places/master-and-margarita/header-1536.webp")
  expect(html).toContain("/places/master-and-margarita/header-768.webp")
  expect(html).toContain("Михаил Булгаков")
  expect(html).toContain(`href="/catalog/books/authors/${getAuthorForWork("master-and-margarita")!.id}"`)
  expect(html).toContain("Начать путь")
  expect(html).toContain("Вы бы захотели узнать своё будущее?")
  expect(html).not.toContain("У каждого чуда есть вопрос.")
  expect(html).not.toMatch(/Пилат|Лыс|Варьете/)
  for (const active of ["cover", "path", "world", "diary"]) {
    const screen = page(active)
    expect(screen).toContain(`data-screen="${active}" aria-current="page"`)
  }
})

it("keeps the old section links and hides later rooms on the first screen of the path", () => {
  for (const tab of ["bookmark", "about"]) expect(page(tab)).toContain('data-screen="path" aria-current="page"')
  for (const tab of ["cast", "atlas", "confusion"]) expect(page(tab)).toContain('data-screen="world" aria-current="page"')
  expect(page("records")).toContain('data-screen="diary" aria-current="page"')
  expect(page("path")).toContain("С чего начнём?")
  expect(page("path")).toContain("m-bulgakov.ru/sochineniya/master-i-margarita-okonchatelnaya-redakciya")
  expect(page("world")).toContain("Мир книги")
  expect(page("world")).not.toMatch(/herod-palace|bald-mountain|Пилат/)
  expect(page("diary")).toContain("Я и герои")
})
