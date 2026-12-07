import { expect, it, vi } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { StoreProvider } from "@/lib/store"
import { AccessProvider } from "@/lib/access-context"
import { AppShell } from "./app-shell"
import { WorldCatalog } from "./world-catalog"

vi.mock("next/navigation", () => ({ usePathname: () => "/diary" }))

it("keeps all personal sections reachable and calls statistics My Taste", () => {
  const html = renderToStaticMarkup(<StoreProvider><AccessProvider><AppShell><p>Содержимое</p></AppShell></AccessProvider></StoreProvider>)
  for (const href of ["/catalog", "/games", "/room", "/diary", "/journeys", "/stats", "/about"]) expect(html).toContain(`href="${href}"`)
  expect(html).toContain("Моя комната")
  expect(html).toContain('aria-label="Мой вкус"')
  expect(html).not.toContain("Мой читательский вкус")
})

it("format entry points show only their works and retain format navigation", () => {
  const html = renderToStaticMarkup(<StoreProvider><AccessProvider><WorldCatalog kind="book" /></AccessProvider></StoreProvider>)
  expect(html).toContain("Мастер и Маргарита")
  expect(html).toContain('href="/work/harry-potter-book"')
  expect(html).not.toContain('href="/work/harry-potter-film"')
  expect(html).not.toContain("Друзья")
  expect(html).toContain('href="/catalog/films"')
  expect(html).not.toContain("аккаунте владельца")
})
