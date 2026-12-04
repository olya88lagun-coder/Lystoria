/** Browser-only helpers. No network, storage or AI transport of book text. */
export const MAX_BOOK_BYTES = 5 * 1024 * 1024

export function decodePersonalBook(bytes: Uint8Array, filename: string): string {
  if (!filename.toLowerCase().endsWith(".txt")) throw new Error("Выберите текстовый файл TXT. EPUB и FB2 пока не поддерживаются.")
  if (bytes.length > MAX_BOOK_BYTES) throw new Error("Выберите TXT размером до 5 МБ.")
  let text: string
  try {
    const encoding = bytes[0] === 0xff && bytes[1] === 0xfe ? "utf-16le" : bytes[0] === 0xfe && bytes[1] === 0xff ? "utf-16be" : "utf-8"
    text = new TextDecoder(encoding, { fatal: true }).decode(bytes)
  } catch { throw new Error("Не удалось прочитать текст. Сохраните файл в кодировке UTF-8 и откройте снова.") }
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text)) throw new Error("Этот файл не похож на обычный текст TXT.")
  text = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").trim()
  if (!text) throw new Error("Файл пуст. Откройте TXT с текстом книги.")
  return text
}

export type BookPassage = { offset: number; excerpt: string; matchStart: number; matchLength: number }
const fold = (value: string) => value.toLowerCase().replaceAll("ё", "е")

export function findBookPassages(text: string, query: string): BookPassage[] {
  const needle = fold(query.trim())
  if (!needle) return []
  const haystack = fold(text)
  const results: BookPassage[] = []
  let cursor = 0
  while (results.length < 20) {
    const offset = haystack.indexOf(needle, cursor)
    if (offset < 0) break
    const start = Math.max(0, offset - 100)
    results.push({ offset, excerpt: text.slice(start, offset + needle.length + 180), matchStart: offset - start, matchLength: needle.length })
    cursor = offset + needle.length
  }
  return results
}
