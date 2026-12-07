/** Novel progress reports as chapter-index bookmarks (Отчёт N). */
export const flowersForAlgernonChapters = Array.from({ length: 17 }, (_, i) => ({
  index: i + 1,
  label: `Отчёт ${i + 1}`,
}))

export function flowersForAlgernonChapterLabel(index: number): string {
  return flowersForAlgernonChapters.find((c) => c.index === index)?.label ?? (index === 0 ? "Начало" : `Отчёт ${index}`)
}
