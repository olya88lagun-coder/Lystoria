const plain = (value: string) => value.replace(/\s+/g, " ").trim()

export const heroHeading = (name: string, question: string) =>
  `Мой взгляд · ${plain(name)}: ${plain(question)}`

export function heroReply(text: string, name: string) {
  const mark = `Мой взгляд · ${name}:`
  if (!text.startsWith(mark)) return
  const split = text.indexOf("\n\n")
  if (split < 0) return
  return text.slice(split + 2)
}
