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

// In the online edition parts I–IV are sections 002–005 of text 9,
// and parts V–VIII are sections 001–004 of text 7 in the next volume.
export function annaChapterUrl(index: number) {
  const part = annaParts.findIndex(({ start, end }) => index >= start && index <= end)
  const section = part < 4 ? `h00000900${part + 2}` : `h00000700${part - 3}`
  const chapter = String(annaChapterNumber(index)).padStart(3, "0")
  return `https://tolstoy.ru/online/90/${part < 4 ? 18 : 19}/#${section}${chapter}`
}
