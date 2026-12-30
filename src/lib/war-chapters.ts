import type { Bookmark } from "./types"

// The epilogue is a separate group. Index 0 always means "not yet read".
export const volumes = [
  [25, 21, 19],
  [16, 21, 26, 13, 22],
  [23, 39, 34],
  [16, 19, 19, 20],
  [16, 12],
]
export const volumeName = (v: number) => v === 5 ? "Эпилог" : "Том " + v
export const warChapters = volumes.flatMap((parts, i) => parts.flatMap((count, j) =>
  Array.from({ length: count }, (_, k) => ({
    volume: i + 1, part: j + 1, chapter: k + 1,
    label: volumeName(i + 1) + " · часть " + (j + 1) + " · глава " + (k + 1),
  }))
))
export const warMark = (index: number): Extract<Bookmark, {kind:"chapter"}> =>
  ({ kind: "chapter", index, label: warChapters[index - 1]?.label ?? "До первой главы" })

export function chapterSource(index: number) {
  const chapter = warChapters[index - 1]
  if (!chapter) return "https://ilibrary.ru/text/11/index.html"
  if (index === 82) return "https://ilibrary.ru/text/11/p.82/index.html"
  const { volume, part, chapter: number } = chapter
  const pad = (n: number) => String(n).padStart(3, "0")
  const book = String(Math.min(volume + 8, 12)).padStart(2, "0")
  const prefix = volume === 1 ? "h000009001" : volume === 5 ? "h000007001006" : "h000007001"
  return "https://tolstoy.ru/online/90/" + book + "/#" + prefix + pad(part + 1) + pad(number)
}
