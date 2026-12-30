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
      <WorkWorkspace work={getWork("crime-and-punishment")!} initialTab={tab} />
    </AccessProvider></StoreProvider>,
  )
}

it("opens Crime and Punishment as a collector edition with four screens", () => {
  const html = page()
  expect(html.match(/data-screen="/g) ?? []).toHaveLength(4)
  expect(html).toContain('data-screen="cover" aria-current="page"')
  expect(html).not.toMatch(/role="tablist"|role="tab"/)
  expect(html).toContain("/brand/covers/crime-and-punishment.webp")
  expect(html).toContain("Фёдор Достоевский")
  expect(html).toContain(`href="/catalog/books/authors/${getAuthorForWork("crime-and-punishment")!.id}"`)
  expect(html).toContain("Начать путь")
  expect(html).toContain('href="/catalog/books/crime-and-punishment/characters"')
  expect(html).toContain("Что человек говорит вслух")
  expect(html).not.toContain("Человек больше своей идеи.")
  expect(html).not.toMatch(/Лазар|Порфирий|контор/)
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
  expect(page("path")).toContain("ilibrary.ru/text/69")
  expect(page("world")).toContain("Мир книги")
  expect(page("world")).not.toMatch(/sonya-room|office\.webp|Лазар/)
  expect(page("diary")).toContain("Я и герои")
})
