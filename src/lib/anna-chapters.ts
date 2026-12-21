const partLengths = [34, 35, 32, 23, 33, 32, 31, 19]
const partNames = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"]

export const annaChapters = partLengths.flatMap((length, part) => {
  const offset = partLengths.slice(0, part).reduce((sum, count) => sum + count, 0)
  return Array.from({ length }, (_, chapter) => ({
    index: offset + chapter + 1,
    label: `Часть ${partNames[part]} · глава ${chapter + 1}`,
  }))
})

export const annaChapterCount = annaChapters.length

export const annaParts = partLengths.map((length, part) => {
  const start = 1 + partLengths.slice(0, part).reduce((sum, count) => sum + count, 0)
  return { label: `Часть ${partNames[part]}`, start, end: start + length - 1 }
})

export function annaChapterNumber(index: number) {
  const part = annaParts.find(({ start, end }) => index >= start && index <= end)
  return part ? index - part.start + 1 : index
}
