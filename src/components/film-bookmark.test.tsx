import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { FilmBookmark } from "./film-bookmark"
import { StoreProvider } from "@/lib/store"
import { getWork } from "@/lib/works"

it("shows watched first and keeps optional hour/minute fields collapsed on first paint", () => {
  const html = renderToStaticMarkup(<StoreProvider><FilmBookmark work={getWork("harry-potter-film")!} /></StoreProvider>)
  expect(html).toContain('type="checkbox"')
  expect(html).toContain("Фильм просмотрен")
  expect(html.indexOf("Фильм просмотрен")).toBeLessThan(html.indexOf("film-position-details"))
  expect(html).toContain('name="hours"')
  expect(html).toContain('name="minutes"')
  expect(html).not.toContain('name="seconds"')
  expect(html).not.toMatch(/<details[^>]*\bopen(?:=|\s|>)/)
})
