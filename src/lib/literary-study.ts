import type { EducationGate } from "./classic-education"

export type StudySource = { label: string; url: string }
export type OpenStudyParallelSide = {
  locked?: false; label: string; observation: string; chapter: number; source: StudySource
  quote?: { text: string; focus: string; locator: string }
}
export type StudyParallelSide = OpenStudyParallelSide | { locked: true; chapter: number }
export type StudyParallel = EducationGate & {
  id: string; title: string; question: string
  a: StudyParallelSide; b: StudyParallelSide
}
export type StudyScene = EducationGate & {
  id: string; title: string; observation: string; chapter: number
  imageSrc?: string; imageAlt?: string; imageWidth?: number; imageHeight?: number
  sequence?: string
  details?: { label: string; note: string; x: number; y: number }[]
  witnesses?: { characterId: string; observation: string }[]
  interpretation: string; interpretationChapter: number; source: StudySource
}
export type StudyDebate = EducationGate & {
  id: string; question: string
  positions: { label: string; argument: string; attribution?: StudySource }[]
  prompt: string; source: StudySource
}
export type LiteraryStudy = {
  parallels: StudyParallel[]; scenes: StudyScene[]; debates: StudyDebate[]
}
