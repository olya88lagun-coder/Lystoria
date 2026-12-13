/** Structural labels only. Existing chapter indices stay stable; appendix is a separate final unit. */
export const orwellChapters = [["I", 8], ["II", 10], ["III", 6]].flatMap(([part, count]) =>
  Array.from({ length: Number(count) }, (_, i) => ({ part: String(part), chapter: i + 1, label: `Часть ${part} · глава ${i + 1}` }))
).map((chapter, i) => ({ ...chapter, index: i + 1 }))
orwellChapters.push({ part: "Приложение", chapter: 1, label: "Приложение · О новоязе", index: 25 })
export function orwellChapterLabel(index: number): string {
  return orwellChapters.find(c => c.index === index)?.label ?? (index === 0 ? "Начало" : `Глава ${index}`)
}
export function orwellChapterNumber(index: number): number | string {
  const chapter = orwellChapters.find(c => c.index === index)
  return chapter?.part === "Приложение" ? "О новоязе" : chapter?.chapter ?? index
}
