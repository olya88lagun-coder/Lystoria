import type { Bookmark } from "./types"

export const heroId = "hero-of-our-time"
// Reading order follows the two prefaces, five stories and the dated entries within Princess Mary.
export const heroChapters = [
  "Предисловие к роману",
  "Бэла",
  "Максим Максимыч",
  "Предисловие к Журналу Печорина",
  "Тамань",
  "Княжна Мери · 11 мая",
  "Княжна Мери · 13 мая",
  "Княжна Мери · 16 мая",
  "Княжна Мери · 21 мая",
  "Княжна Мери · 22 мая",
  "Княжна Мери · 23 мая",
  "Княжна Мери · 29 мая",
  "Княжна Мери · 3 июня",
  "Княжна Мери · 4 июня",
  "Княжна Мери · 5 июня",
  "Княжна Мери · 6 июня",
  "Княжна Мери · 7 июня",
  "Княжна Мери · 10 июня",
  "Княжна Мери · 11 июня",
  "Княжна Мери · 12 июня",
  "Княжна Мери · 14 июня",
  "Княжна Мери · 15 июня",
  "Княжна Мери · 16 июня",
  "Княжна Мери · Запись без даты",
  "Фаталист",
].map((label, i) => ({ index: i + 1, label }))

export function heroMark(index: number): Extract<Bookmark, {kind: "chapter"}> {
  return { kind: "chapter", index, label: heroChapters[index - 1]?.label ?? "До предисловия" }
}
export const heroSource = (index: number) =>
  index > 0 && index <= heroChapters.length ? "https://ilibrary.ru/text/12/p." + index + "/index.html" : "https://ilibrary.ru/text/12/index.html"

export const heroPlaceArt = (key: string) => "/places/" + heroId + "/" + key + ".webp"
