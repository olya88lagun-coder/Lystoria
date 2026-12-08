import type { GlossaryEntry, GlossaryThemeId } from "@/lib/classic-education"

export const glossaryAlphabetLetters = [
  "А",
  "Б",
  "В",
  "Г",
  "Д",
  "Е",
  "Ё",
  "Ж",
  "З",
  "И",
  "Й",
  "К",
  "Л",
  "М",
  "Н",
  "О",
  "П",
  "Р",
  "С",
  "Т",
  "У",
  "Ф",
  "Х",
  "Ц",
  "Ч",
  "Ш",
  "Щ",
  "Ъ",
  "Ы",
  "Ь",
  "Э",
  "Ю",
  "Я",
] as const

export const GLOSSARY_PAGE_SIZE = 12

function normalize(value: string): string {
  return value.trim().toLocaleLowerCase("ru")
}

function termInitial(term: string): string {
  const first = term.trim().charAt(0)
  return first.toLocaleUpperCase("ru")
}

export function glossaryInitialLetters(entries: GlossaryEntry[]): string[] {
  const present = new Set(entries.map((entry) => termInitial(entry.term)))
  return glossaryAlphabetLetters.filter((letter) => present.has(letter))
}

export function filterGlossaryEntries(
  entries: GlossaryEntry[],
  options: {
    query?: string
    letter?: string | null
    theme?: GlossaryThemeId | null
  } = {}
): GlossaryEntry[] {
  const query = normalize(options.query ?? "")
  const letter = options.letter?.trim()
    ? options.letter.trim().toLocaleUpperCase("ru")
    : null
  const theme = options.theme ?? null

  return entries.filter((entry) => {
    if (theme && entry.theme !== theme) return false
    if (letter && termInitial(entry.term) !== letter) return false
    if (!query) return true
    const haystack = [
      entry.term,
      entry.meaning,
      entry.context,
      entry.whyItMatters,
      entry.quote,
      entry.readerPrompt,
    ]
      .filter(Boolean)
      .join("\n")
    return normalize(haystack).includes(query)
  })
}

export function paginateGlossary(
  entries: GlossaryEntry[],
  visibleCount: number
): { visible: GlossaryEntry[]; remaining: number } {
  const visible = entries.slice(0, Math.max(0, visibleCount))
  return { visible, remaining: Math.max(0, entries.length - visible.length) }
}
