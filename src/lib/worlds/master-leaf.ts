/** Editorial copy lives in the server-only volumes. Only unlocked leaves travel to the reader. */
export type MasterLeaf = {
  chapter: number
  title: string
  observation: string
  interpretation: string
  question: string
  readings: [Reading, Reading]
  task: string
  hint: string
  person: string
  thread: number
  echo: string
  eraTitle: string
  era: string
}

type Reading = { label: string; argument: string }
export type OpenLeaf = MasterLeaf & { placeId: string; pathQuestion: string }
