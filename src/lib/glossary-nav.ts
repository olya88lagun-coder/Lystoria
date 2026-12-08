import type { GlossaryEntry } from "@/lib/classic-education"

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
  options: { query?: string; letter?: string | null } = {}
): GlossaryEntry[] {
  const query = normalize(options.query ?? "")
  const letter = options.letter?.trim()
    ? options.letter.trim().toLocaleUpperCase("ru")
    : null

  return entries.filter((entry) => {
    if (letter && termInitial(entry.term) !== letter) return false
    if (!query) return true
    const haystack = [entry.term, entry.meaning, entry.context, entry.whyItMatters]
      .filter(Boolean)
      .join("\n")
    return normalize(haystack).includes(query)
  })
}
