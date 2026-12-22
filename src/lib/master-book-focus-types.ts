import type { AnnaMode, AnnaView } from "./anna-focus-types"

export type MasterMode = AnnaMode

export type MasterFocus = {
  chapter: number
  title: string
  people: string[]
  place?: string
  choices: [string, string]
  question: string
  observation: string
  mode: MasterMode
  echo?: number
  views?: AnnaView[]
  line?: string
  image?: { src: string; alt: string }
}
