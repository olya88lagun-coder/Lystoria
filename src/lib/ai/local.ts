import type { AiContext, AiFeature } from "@/lib/ai/types"

const spoilerPhrases = [
  "конец",
  "финал",
  "спойлер",
  "чем законч",
  "кто убил",
  "что будет дальше",
  "что будет",
  "будет в",
]

function wantsSpoiler(message: string): boolean {
  const lower = message.toLowerCase()
  return spoilerPhrases.some((phrase) => lower.includes(phrase))
}

function bookmarkSummary(ctx: AiContext): string {
  return `«${ctx.workTitle}», закладка: ${ctx.bookmarkLabel}`
}

export function localAiReply(
  feature: AiFeature,
  message: string,
  ctx: AiContext
): string {
  const lower = message.toLowerCase()
  const anchor = bookmarkSummary(ctx)

  if (wantsSpoiler(message)) {
    return `Я держу разговор строго до вашей закладки (${ctx.bookmarkLabel}) — без спойлеров и забегания вперёд по главам. Спросите о том, что уже открыто в прочитанном.`
  }

  if (feature === "explain") {
    const node = ctx.confusionNodes.find((n) =>
      lower.includes(n.title.toLowerCase().slice(0, 8))
    )
    if (node) {
      return `${node.title}: ${node.summary ?? "Узел ещё краток — посмотрите подсказку главы."} Всё опирается только на текст до ${ctx.bookmarkLabel}.`
    }
    const guide = ctx.chapterGuides.at(-1)
    if (guide) {
      return `На вашей главе: ${guide.hint} Я не выхожу за рамки закладки — если нужен финал, сначала дочитайте вперёд сами.`
    }
    return `Объясняю только по уже прочитанному (${ctx.bookmarkLabel}). Уточните, какой момент смущает — без подглядывания в следующие главы.`
  }

  const names = ctx.characters.map((c) => c.name).join(", ")
  const woland = ctx.characters.find((c) =>
    c.name.toLowerCase().includes("воланд")
  )

  if (
    lower.includes("воланд") ||
    (lower.includes("кто") && lower.includes("такой"))
  ) {
    return woland
      ? `До вашей закладки открыт ${woland.name}${woland.role ? ` (${woland.role})` : ""}. Рассказываю только по главам до «${ctx.bookmarkLabel}» — без спойлеров вперёд. Что именно в нём вас цепляет?`
      : `По ${anchor} этого имени ещё нет в открытом слое мира. Прочитайте дальше или спросите о других героях: ${names || "пока никого"}.`
  }

  if (lower.includes("герой") || lower.includes("персонаж") || lower.includes("кто")) {
    return `К закладке уже видны: ${names || "пока никто — откройте первую главу"}. Обсудим любого, но только по событиям до «${ctx.bookmarkLabel}».`
  }

  if (lower.includes("где") || lower.includes("место")) {
    const placeList = ctx.places.map((p) => p.name).join(", ")
    return placeList
      ? `Места в уже прочитанном: ${placeList}. Какое разберём — без подсказок из будущих глав?`
      : `Карта мест пока пуста на ${ctx.bookmarkLabel}. Дочитайте главу — появятся первые точки.`
  }

  return `Читаю с вами ${anchor}. ${
    ctx.characters.length
      ? `Рядом уже слышны ${ctx.characters
          .slice(0, 2)
          .map((c) => c.name)
          .join(" и ")}.`
      : ""
  } Могу помочь с героем, местом или туманным узлом — строго без забегания вперёд. О чём поговорим?`
}