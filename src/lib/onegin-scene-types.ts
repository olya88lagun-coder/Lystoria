export type OneginMode = "pause" | "detail" | "choice" | "views" | "echo"

export type OneginView = {
  id: string
  name: string
  text: string
  question: string
}

export type OneginScene = {
  id: string
  chapter: number
  title: string
  locator: string
  line: string
  source: string
  question: string
  observation: string
  mode: OneginMode
  choices: [string, string]
  image: { src: string; alt: string }
  people: string[]
  views?: OneginView[]
  echo?: string
}
