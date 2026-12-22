/** Public structural labels only. Volume one has eleven travel chapters. */
const romans = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"] as const

export const soulsChapters = romans.map((roman, i) => ({
  index: i + 1,
  chapter: i + 1,
  roman,
  label: `Глава ${i + 1}`,
}))

export function soulsChapterLabel(index: number): string {
  return soulsChapters.find(chapter => chapter.index === index)?.label ?? (index === 0 ? "Начало" : `Глава ${index}`)
}

export const soulsChapterCount = soulsChapters.length
export const soulsParts = [{ label: "Том первый", start: 1, end: soulsChapterCount }]
export const soulsChapterUrl = (chapter: number) =>
  `https://ru.wikisource.org/wiki/Мёртвые_души_(Гоголь)/Том_I/Глава_${soulsChapters[chapter - 1]?.roman ?? "I"}`
export const soulsTextUrl = "https://ru.wikisource.org/wiki/Мёртвые_души_(Гоголь)"
