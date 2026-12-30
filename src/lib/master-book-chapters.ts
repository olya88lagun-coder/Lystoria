/** Public structural labels only; no events or future chapter titles. Stable flat indices keep existing notes compatible. */
const parts = [["Часть первая", 18], ["Часть вторая", 14], ["Эпилог", 1]] as const
export const moonChapters = parts.flatMap(([part, count], partIndex) => {
  const start = parts.slice(0, partIndex).reduce((sum, [, size]) => sum + size, 0) + 1
  return Array.from({ length: count }, (_, i) => ({
    part, index: start + i, chapter: part === "Эпилог" ? 1 : start + i,
    label: part === "Эпилог" ? part : `${part} · глава ${start + i}`,
  }))
})
export function moonChapterLabel(index: number): string {
  return moonChapters.find(chapter => chapter.index === index)?.label ?? (index === 0 ? "Начало" : `Глава ${index}`)
}
export const moonSceneId = (chapter: number) => `master-chapter-${chapter}`
export const moonChapterCount = moonChapters.length
export const moonParts = parts.map(([part, count], index) => {
  const start = parts.slice(0, index).reduce((sum, [, size]) => sum + size, 0) + 1
  return { label: part, start, end: start + count - 1 }
})
export const moonChapterUrl = (chapter: number) =>
  `https://m-bulgakov.ru/sochineniya/master-i-margarita-okonchatelnaya-redakciya/p${chapter}`
