import { expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { resolveMasterSection } from "./master-sections"
import { WorkWorkspace } from "@/components/work-workspace"
import { StoreProvider } from "./store"
import { AccessProvider } from "./access-context"
import { getWork } from "./works"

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

it("keeps other workspaces on their existing navigation", () => {
  const html = renderToStaticMarkup(<StoreProvider><AccessProvider><WorkWorkspace work={getWork("little-prince")!} /></AccessProvider></StoreProvider>)
  expect(html).toContain(">Закладка</button>")
  expect(html).not.toContain('class="master-tabs"')
})
