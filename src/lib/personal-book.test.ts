import { expect, it } from "vitest"
import { decodePersonalBook, findBookPassages, MAX_BOOK_BYTES } from "./personal-book"

it("decodes a local UTF-8 text and rejects empty, binary and oversized files", () => {
  const bytes = new TextEncoder().encode("Глава 1\nЧеловек вспоминает вчерашний день.")
  expect(decodePersonalBook(bytes, "роман.txt")).toContain("Человек")
  expect(() => decodePersonalBook(bytes, "роман.pdf")).toThrow(/TXT/)
  expect(() => decodePersonalBook(new Uint8Array(), "пусто.txt")).toThrow(/пуст/)
  expect(() => decodePersonalBook(new Uint8Array(MAX_BOOK_BYTES + 1), "большой.txt")).toThrow(/5 МБ/)
  expect(() => decodePersonalBook(new Uint8Array([0, 1, 0, 3]), "код.txt")).toThrow(/текст/)
})

it("finds repeated matches including ё, ignores blank searches and preserves original text", () => {
  const text = "Ещё одна мысль.\nА здесь ЕЩЁ одна мысль."
  const found = findBookPassages(text, " еще ")
  expect(found).toHaveLength(2)
  expect(found[0].excerpt).toContain("Ещё")
  expect(found[1].offset).toBe(text.indexOf("ЕЩЁ"))
  expect(findBookPassages(text, "")).toEqual([])
  expect(findBookPassages(text, "несуществующее")).toEqual([])
  expect(findBookPassages("слово ".repeat(100), "слово")).toHaveLength(20)
})
