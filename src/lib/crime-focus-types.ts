import type { AnnaMode, AnnaView } from "./anna-focus-types"

export type CrimeMode = AnnaMode

export type CrimeFocus = {
  chapter: number
  title: string
  people: string[]
  place?: string
  choices: [string, string]
  question: string
  observation: string
  mode: CrimeMode
  echo?: number
  views?: AnnaView[]
  line?: string
  image?: { src: string; alt: string }
}
