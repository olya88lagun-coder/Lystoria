/** Gutenberg-style flat chapter indices 1–38. Labels only; no events or titles that reveal later plot. */
export const janeEyreChapters = Array.from({ length: 38 }, (_, i) => ({
  index: i + 1,
  label: `Глава ${i + 1}`,
}))

export function janeEyreChapterLabel(index: number): string {
  return janeEyreChapters.find((c) => c.index === index)?.label ?? (index === 0 ? "Начало" : `Глава ${index}`)
}
