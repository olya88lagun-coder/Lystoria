/** Stable chapter numbers in the four-part novel. */
const parts = [[1, 11], [12, 22], [23, 33], [34, 55]] as const
export const edenChapters = parts.flatMap(([start, end], i) =>
  Array.from({ length: end - start + 1 }, (_, n) => ({
    index: start + n, label: `Часть ${["I", "II", "III", "IV"][i]} · глава ${start + n}`,
  }))
)
export function edenChapterLabel(index: number): string {
  return edenChapters.find(chapter => chapter.index === index)?.label ?? (index === 0 ? "Начало" : `Глава ${index}`)
}
