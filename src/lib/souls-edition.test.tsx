import { expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { WorkWorkspace } from "@/components/work-workspace"
import { StoreProvider } from "./store"
import { AccessProvider } from "./access-context"
import { getWork } from "./works"
import { getAuthorForWork } from "./authors"
import { catalogEntries, catalogReadinessLabel } from "./catalog"

function page(tab?: string) {
  return renderToStaticMarkup(
    <StoreProvider><AccessProvider>
      <WorkWorkspace work={getWork("dead-souls")!} initialTab={tab} />
    </AccessProvider></StoreProvider>,
  )
}

it("opens Dead Souls as a collector edition with four screens and Gogol's page", () => {
  const html = page()
  expect(html.match(/data-screen="/g) ?? []).toHaveLength(4)
  expect(html).toContain('data-screen="cover" aria-current="page"')
  expect(html).not.toMatch(/role="tablist"|role="tab"/)
  expect(html).toContain("/brand/covers/dead-souls.webp")
  expect(html).toContain("Николай Гоголь")
  expect(html).toContain(`href="/catalog/books/authors/${getAuthorForWork("dead-souls")!.id}"`)
  expect(html).toContain("Начать путь")
  expect(html).toContain("Что рассказчик показывает крупно")
  expect(html).not.toMatch(/Коробочк|Плюшкин|Копейкин|тройк/)
  for (const active of ["cover", "path", "world", "diary"]) {
    const screen = page(active)
    expect(screen).toContain(`data-screen="${active}" aria-current="page"`)
  }
  const entry = catalogEntries().find(item => item.workId === "dead-souls")!
  expect(entry.coverage).toContain("Первый том, 11 глав")
  expect(catalogReadinessLabel(entry)).toBe("Мир создан")
})

it("keeps the old section links and hides later houses on the first screen of the path", () => {
  for (const tab of ["bookmark", "about"]) expect(page(tab)).toContain('data-screen="path" aria-current="page"')
  for (const tab of ["cast", "atlas", "confusion"]) expect(page(tab)).toContain('data-screen="world" aria-current="page"')
  expect(page("records")).toContain('data-screen="diary" aria-current="page"')
  expect(page("path")).toContain("С чего начнём?")
  expect(page("path")).toContain("Мёртвые_души")
  expect(page("path")).toContain("Открыть текст поэмы")
  expect(page("world")).toContain("Мир книги")
  expect(page("world")).not.toMatch(/korobochka\.webp|plyushkin\.webp|troika\.webp/)
  expect(page("diary")).toContain("Я и герои")
  expect(page("diary")).toContain("открываю поэму")
})
