import type { EducationGate } from "./classic-education"

export type StudySource = { label: string; url: string }
export type StudyParallel = EducationGate & {
  id: string; title: string; question: string
  a: { label: string; observation: string; chapter: number; source: StudySource }
  b: { label: string; observation: string; chapter: number; source: StudySource }
}
export type StudyScene = EducationGate & {
  id: string; title: string; observation: string; chapter: number
  imageSrc?: string; interpretation: string; interpretationChapter: number; source: StudySource
}
export type StudyDebate = EducationGate & {
  id: string; question: string; positions: { label: string; argument: string }[]; prompt: string; source: StudySource
}
export type LiteraryStudy = {
  parallels: StudyParallel[]; scenes: StudyScene[]; debates: StudyDebate[]
}
