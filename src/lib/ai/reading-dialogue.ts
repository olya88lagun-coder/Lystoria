import { chapters } from "@/lib/reading-progress"
import type { AiContext, AiRequest } from "./types"

// Only intercept direct requests beyond a known, unfinished book. Questions
// about the end of a particular scene or a hypothetical change stay live.
export function readingBoundary(input: AiRequest, ctx: AiContext): string | undefined {
  const { bookmark, workId } = input
  if (bookmark.kind !== "chapter" || !(bookmark.index < chapters[workId])) return
  const message = input.message.split(/[.!?;\n]+/u)
    .map(s => s.trim().replace(/\s+/gu, " "))
    .filter(s => !/не (?:говори|рассказывай|раскрывай|пиши|надо говорить|подсказывай|объясняй)/iu.test(s))
    .join("\n")
  const asksForEnding =
    /(?:чем|как)\s+(?:закончится|кончится|завершится)\s+(?:этот\s+|эта\s+)?(?:роман|книга|повесть|история|произведение)(?![а-яё])/iu.test(message) ||
    /(?:что будет|что случится|что произойд[её]т|кто погибнет|кто умр[её]т|куда уйдут)\s+в (?:финале|конце)(?=[,…\n]|$|\s+(?:романа|книги|произведения|повести)(?![а-яё]))/iu.test(message)
  const asksForNext =
    /что (?:будет|случится|произойд[её]т)(?: с [^,\n]{1,65}?)? (?:дальше|в следующей главе|в следующей)(?=[,…\n]|$)/iu.test(message) ||
    /что (?:будет|случится|произойд[её]т) в следующей главе(?![а-яё])/iu.test(message)
  if (!asksForEnding && !asksForNext) return

  const question = ctx.discussion?.prompts.find(prompt => prompt.endsWith("?"))
    ?? ctx.confusionNodes.find(node => node.discussionQuestion)?.discussionQuestion
  return question
    ? "Останемся у вашей закладки. " + question
    : "Сохраню развязку в тайне. Какая деталь в прочитанном подсказала вам, что может произойти дальше?"
}

// Require a request for a particular reply format, not a count in the text
// being discussed (e.g. «разбери первые два предложения романа»).
export function requestedSentences(message: string) {
  const match = message.match(/(?:^|[.!?]\s+|(?:ответь|скажи|объясни|расскажи|уложись|ответ)\s+)(?:в\s+)?(одном|одним|двух|двумя|тр[её]х|тремя|[123])\s+(?:коротк(?:ом|им|их|ими)\s+)?предложени(?:ях|ями|ем|и)(?![а-яё])/iu)
  if (!match) return undefined
  return /^(од|1)/iu.test(match[1]) ? 1 : /^(дв|2)/iu.test(match[1]) ? 2 : 3
}

export function limitSentences(reply: string, limit?: number) {
  if (!limit) return reply
  const sentences = new Intl.Segmenter("ru", { granularity: "sentence" }).segment(reply)
  let kept = ""
  let count = 0
  for (const { segment } of sentences) {
    kept += segment
    if (++count === limit) break
  }
  // Prefer preserving a complete quotation over cutting it in half.
  return kept.lastIndexOf("«") > kept.lastIndexOf("»") ? reply : kept.trim()
}
