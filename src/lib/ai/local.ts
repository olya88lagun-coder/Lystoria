import type { AiContext, AiFeature, AiHistoryMessage } from "@/lib/ai/types"

const stopWords = new Set([
  "почему",
  "такой",
  "такая",
  "какую",
  "какой",
  "котор",
  "сейчас",
  "этого",
  "отлич",
  "можно",
  "нужно",
  "вообще",
  "такое",
])
const tokens = (text: string) =>
  [
    ...new Set(
      text
        .toLowerCase()
        .replaceAll("ё", "е")
        .match(/[а-яa-z]{4,}/g) ?? []
    ),
  ]
    .filter((word) => !stopWords.has(word))
    .map((word) => word.slice(0, 5))
const normal = (text: string) =>
  text
    .toLowerCase()
    .replaceAll("ё", "е")
    .replace(/[^а-яa-z0-9]+/g, " ")
    .trim()

function matchTopic(message: string, ctx: AiContext) {
  const query = tokens(message)
  const ranked = ctx.confusionNodes
    .map((node) => {
      const title = tokens(node.title)
      const matches = title.filter((word) => query.includes(word)).length
      // A reader may add textual evidence to a specific question. Require four
      // anchors and nearly the entire title before ignoring that extra length.
      const specificCoverage = title.length >= 4 && matches >= 4 && matches / title.length >= 0.8
      // A shared city or person alone is not evidence that two questions mean the same thing.
      const exact = normal(message) === normal(node.title)
      const alias =
        (/графит|взорв/i.test(message) && /взорв/i.test(node.title)) ||
        (/ликвидатор|зачист/i.test(message) && /зачист/i.test(node.title))
      // Chip variants like «Кто такой Воланд на этом этапе?» share one strong title token.
      const singleProper =
        matches === 1 &&
        title.length === 1 &&
        (title[0]?.length ?? 0) >= 5 &&
        query.includes(title[0]!)
      return {
        node,
        score: exact
          ? 100
          : alias
            ? 10
            : specificCoverage
              ? matches / title.length
              : matches >= 2
              ? matches / Math.max(title.length, query.length)
              : singleProper
                ? 0.5
                : 0,
      }
    })
    .sort((a, b) => b.score - a.score)
  return ranked[0]?.score >= 0.4 ? ranked[0].node : undefined
}

export function preparedTopicReply(
  feature: AiFeature,
  message: string,
  ctx: AiContext,
  history: AiHistoryMessage[] = []
): string | undefined {
  if (/что будет дальше|что будет с|чем законч|кто убил|в конце|в финале|эпилог|спойлер/i.test(message)) return undefined
  let topic = matchTopic(message, ctx)
  if (!topic && /^(?:(?:а|и) )?(?:почему|что это значит|что ты имеешь в виду)[?!.\s]*$/i.test(message.trim())) {
    const lastQuestion = history.findLast(item => item.role === "user")
    if (lastQuestion) topic = matchTopic(lastQuestion.content, ctx)
  }
  if (!topic?.summary) return undefined
  return feature === "explain" ? `Разбор: «${topic.title}»\n\n${topic.summary}` :
    `${topic.summary}${topic.discussionQuestion ? `\n\n${topic.discussionQuestion}` : "\n\nКак ты понимаешь этот поступок или сцену?"}`
}

export function localAiReply(
  feature: AiFeature,
  message: string,
  ctx: AiContext,
  history: AiHistoryMessage[] = []
): string {
  if (
    /что будет дальше|что будет с|чем законч|кто убил|в конце|в финале|эпилог|спойлер/i.test(
      message
    )
  ) {
    return `Держу границу на закладке «${ctx.bookmarkLabel}» — дальше не заглядываю. Можно спросить об уже открытых сценах: ${
      ctx.confusionNodes
        .slice(0, 3)
        .map((n) => `«${n.title}»`)
        .join(", ") || "назовите сцену, которую уже прочитали"
    }.`
  }
  const prepared = preparedTopicReply(feature, message, ctx, history)
  if (prepared) return prepared
  if (ctx.discussion && /^что уже известно:/i.test(message.trim()) && normal(message).includes(normal(ctx.discussion.label))) {
    return `К закладке «${ctx.bookmarkLabel}»: ${ctx.discussion.facts}.\n\nМожем подробнее обсудить: ${ctx.discussion.prompts.filter(p => !p.startsWith("Что уже известно:")).map(p => `«${p}»`).join(", ") || "конкретную сцену, которую вы уже прочитали"}.`
  }
  if (/кто такой|кто такая|расскажи о|опиши/i.test(message)) {
    const query = normal(message)
    const character = ctx.characters.find((c) =>
      tokens(c.name).some((name) => query.includes(name))
    )
    if (character)
      return `${character.name}${character.role ? ` — ${character.role}` : ""}. В подготовленных материалах нет подробного ответа на этот вопрос. Уточни сцену — посмотрим, что о нём уже известно к твоей закладке.`
  }
  return `В открытых материалах до «${ctx.bookmarkLabel}» нет достаточно точного ответа на этот вопрос. Уточни сцену или пришли небольшой отрывок. Для свободного обсуждения нужен подключённый ИИ; локально доступны подготовленные разборы.`
}
