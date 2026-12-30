export type CharacterEntry = {
  id: string
  name: string
  names: string
  first: number
  sketch: string
}

export type CharacterTie = [
  from: string, to: string, chapter: number, forward: string, reverse: string,
  visibility?: "chapter-only",
]

const normalize = (text: string) => text.toLowerCase().replace(/ё/g, "е").replace(/[^а-я0-9a-z]+/g, " ").trim()

export function searchCharacters<T extends CharacterEntry>(
  people: T[], query: string, chapter: number, aliases?: (person: T) => string,
) {
  const search = normalize(query)
  if (query.trim() && !search) return []
  const words = search.split(" ").sort((a, b) => b.length - a.length)
  return people.filter(person => {
    if (chapter && person.first > chapter) return false
    // "Пётр Петрович" needs two distinct words, even with prefix matching.
    const parts = normalize([person.name, person.names, aliases?.(person)].join(" ")).split(" ")
    return words.every(word => {
      const match = parts.findIndex(part => part.startsWith(word))
      if (match < 0) return false
      parts.splice(match, 1)
      return true
    })
  })
}

export function characterLinks<T extends CharacterEntry>(
  people: T[], ties: CharacterTie[], id: string, chapter: number,
) {
  return ties.flatMap(([from, to, since, forward, reverse, visibility]) => {
    if (id !== from && id !== to) return []
    if (chapter ? chapter < since : visibility === "chapter-only") return []
    const person = people.find(p => p.id === (id === from ? to : from))
    return person ? [{ person, role: id === from ? forward : reverse }] : []
  })
}
