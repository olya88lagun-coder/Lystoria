export type BookStatus = "want" | "reading" | "finished"

export type Character = {
  id: string
  name: string
  role: string
  unlockedAtChapter: number
  links: { to: string; relation: string }[]
}

export type Place = {
  id: string
  name: string
  unlockedAtChapter: number
  note: string
}

export type Chapter = {
  id: string
  number: number
  title: string
  text: string
}

export type Book = {
  id: string
  title: string
  author: string
  year: number
  century: number
  country: string
  genre: string
  coverTone: string
  atmosphere: string
  synopsis: string
  chapters: Chapter[]
  characters: Character[]
  places: Place[]
}

export type Note = {
  id: string
  bookId: string
  chapterNumber: number
  text: string
  createdAt: string
}

export type Quote = {
  id: string
  bookId: string
  chapterNumber: number
  text: string
  createdAt: string
}

export type ChatMessage = {
  id: string
  bookId: string
  role: "user" | "assistant"
  content: string
  chapterNumber: number
  createdAt: string
}

export type BookProgress = {
  bookId: string
  status: BookStatus
  chapterNumber: number
  rating: number | null
  liked: boolean
  lastReadAt: string | null
}

export type WordCard = {
  id: string
  word: string
  phonetic: string
  quote: string
  source: string
  options: string[]
  correctIndex: number
}

export type WordProgress = {
  wordId: string
  known: boolean
  answeredAt: string
}

export type AppState = {
  progress: Record<string, BookProgress>
  notes: Note[]
  quotes: Quote[]
  chats: ChatMessage[]
  words: WordProgress[]
  streak: {
    count: number
    lastActiveDate: string | null
  }
  sparks: number
}
