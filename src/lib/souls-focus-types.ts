import type { AnnaMode, AnnaView } from "./anna-focus-types"

export type SoulsMode = AnnaMode

export type SoulsFocus = {
  id: string
  chapter: number
  scene: number
  title: string
  people: string[]
  place?: string
  choices: [string, string]
  question: string
  observation: string
  mode: SoulsMode
  echo?: number
  views?: AnnaView[]
  line?: string
  image?: { src: string; alt: string }
}
