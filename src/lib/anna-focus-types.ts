export type AnnaMode = "detail" | "pause" | "choice" | "views" | "echo"

export type AnnaView = {
  id: string
  text: string
  question: string
}

export type AnnaFocus = {
  chapter: number
  people: string[]
  place?: string
  choices: [string, string]
  question?: string
  mode?: AnnaMode
  echo?: number
  views?: AnnaView[]
  line?: string
  image?: { src: string; alt: string }
}
