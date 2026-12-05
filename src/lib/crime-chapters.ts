/** Public structural labels only; no events or future chapter titles. Stable flat indices keep existing notes compatible. */
const parts = [["I", 7], ["II", 7], ["III", 6], ["IV", 6], ["V", 5], ["VI", 8], ["Эпилог", 2]] as const
export const crimeChapters = parts.flatMap(([part, count]) => Array.from({ length: count }, (_, i) => ({
  part, chapter: i + 1, label: `${part === "Эпилог" ? part : `Часть ${part}`} · глава ${i + 1}`,
}))).map((chapter, i) => ({ ...chapter, index: i + 1 }))
export function crimeChapterLabel(index: number): string {
  return crimeChapters.find(chapter => chapter.index === index)?.label ?? (index === 0 ? "Начало" : `Глава ${index}`)
}
