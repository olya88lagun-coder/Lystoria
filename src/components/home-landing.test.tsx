import { expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { HomeLanding } from "./home-landing"
import { HomeShelf } from "./home-shelf"
import { StoreProvider } from "@/lib/store"

it("introduces the companion, links three real formats and labels its example", () => {
  const html = renderToStaticMarkup(<StoreProvider><HomeLanding /></StoreProvider>)
  expect(html).toContain("Обсуждайте книги, фильмы и сериалы")
  expect(html).toContain("Чтение и просмотр — вне сайта")
  for (const format of ["books", "films", "series"]) {
    expect(html).toContain(`href="/catalog/${format}"`)
  }
  expect(html).toContain("На примере одной истории")
  expect(html).not.toContain("Продолжить с закладки")
})

it("shows an honest empty room instead of pre-populating a new visitor's shelf", () => {
  const html = renderToStaticMarkup(<StoreProvider><HomeShelf /></StoreProvider>)
  expect(html).not.toContain("Ну что, обсудим")
  expect(html).not.toContain('class="shelf-book"')
  expect(html).toContain('href="/catalog"')
})
