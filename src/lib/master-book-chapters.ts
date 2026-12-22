/** Public structural labels only; no events or future chapter titles. Stable flat indices keep existing notes compatible. */
const parts = [["Часть первая", 18], ["Часть вторая", 14], ["Эпилог", 1]] as const
export const moonChapters = parts.flatMap(([part, count]) => Array.from({ length: count }, (_, i) => ({
  part, chapter: i + 1,
  label: part === "Эпилог" ? "Эпилог" : `${part} · глава ${i + 1}`,
}))).map((chapter, i) => ({ ...chapter, index: i + 1 }))
export function moonChapterLabel(index: number): string {
  return moonChapters.find(chapter => chapter.index === index)?.label ?? (index === 0 ? "Начало" : `Глава ${index}`)
}
export const moonChapterCount = moonChapters.length
export const moonParts = parts.map(([part, count], index) => {
  const start = parts.slice(0, index).reduce((sum, [, size]) => sum + size, 0) + 1
  return { label: part, start, end: start + count - 1 }
})
export const moonChapterUrl = (chapter: number) =>
  `https://m-bulgakov.ru/sochineniya/master-i-margarita-okonchatelnaya-redakciya/p${chapter}`
