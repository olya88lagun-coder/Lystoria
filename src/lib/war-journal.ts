// Keep the human-readable question and answer in ordinary diary entries. Existing
// entries use the same two paragraphs without the optional second heading line.
const byline = "Точка зрения · "

const about = "Эпизод · "

export function readingNote(question: string, answer: string, voice?: string, subject?: string) {
  const label = voice ? byline + voice : subject ? about + subject : ""
  return question + (label ? "\n" + label : "") + "\n\n" + answer.trim()
}

export function parseReadingNote(text: string) {
  const split = text.indexOf("\n\n")
  if (split < 1) return
  const [question, line, ...rest] = text.slice(0, split).split("\n")
  if (rest.length || !question.endsWith("?") || question.startsWith("Сочинение · ")) return
  if (line?.startsWith(about)) return { question, subject: line.slice(about.length), answer: text.slice(split + 2) }
  if (line !== undefined && !line.startsWith(byline)) return
  return { question, voice: line?.slice(byline.length), answer: text.slice(split + 2) }
}

export function belongsTo(name: string, voice: string) {
  return voice === name || voice.startsWith(name + " · ")
}
