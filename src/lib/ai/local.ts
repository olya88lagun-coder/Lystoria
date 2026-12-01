import type { AiContext, AiFeature } from "@/lib/ai/types"

const spoilerPhrases = [
  "конец",
  "финал",
  "спойлер",
  "чем законч",
  "кто убил",
  "что будет дальше",
  "что будет с",
  "в конце",
  "эпилог",
]

function wantsSpoiler(message: string): boolean {
  const lower = message.toLowerCase()
  return spoilerPhrases.some((phrase) => lower.includes(phrase))
}

function suggestOpenTopics(ctx: AiContext): string {
  const topics = [
    ...ctx.confusionNodes.slice(0, 2).map((n) => n.title),
    ...ctx.characters.slice(0, 2).map((c) => c.name),
  ].filter(Boolean)
  if (topics.length === 0) {
    return "Спросите о сцене у пруда или о том, что уже слышно в прочитанных главах."
  }
  return `Можно спросить, например: «${topics.slice(0, 3).join("», «")}».`
}

function matchConfusion(message: string, ctx: AiContext) {
  const lower = message.toLowerCase()
  return ctx.confusionNodes.find((node) => {
    const title = node.title.toLowerCase()
    const key = title
      .replace(/[«»?!.]/g, "")
      .split(/\s+/)
      .filter((w) => w.length > 3)
    return (
      lower.includes(title.slice(0, 12)) ||
      key.filter((word) => lower.includes(word)).length >= 2 ||
      (lower.includes("воланд") && title.includes("воланд")) ||
      (lower.includes("москв") && title.includes("москв")) ||
      (lower.includes("пилат") && title.includes("пилат")) ||
      (lower.includes("квартир") && title.includes("квартир")) ||
      (lower.includes("свит") && title.includes("свит")) ||
      (lower.includes("варьете") && title.includes("варьете")) ||
      (lower.includes("сеанс") && title.includes("сеанс")) ||
      (lower.includes("мастер") && title.includes("мастер"))
    )
  })
}

function matchCharacter(message: string, ctx: AiContext) {
  const lower = message.toLowerCase()
  return ctx.characters.find((c) => lower.includes(c.name.toLowerCase().slice(0, 5)))
}

function matchPlace(message: string, ctx: AiContext) {
  const lower = message.toLowerCase()
  return ctx.places.find((p) => {
    const name = p.name.toLowerCase()
    return (
      lower.includes(name.slice(0, 6)) ||
      (lower.includes("пруд") && name.includes("патриарш")) ||
      (lower.includes("ершалаим") && name.includes("ершалаим")) ||
      (lower.includes("дворец") && name.includes("дворец")) ||
      (lower.includes("варьете") && name.includes("варьете")) ||
      (lower.includes("квартир") && name.includes("квартир"))
    )
  })
}

function currentGuide(ctx: AiContext) {
  return ctx.chapterGuides.at(-1)
}

export function localAiReply(
  feature: AiFeature,
  message: string,
  ctx: AiContext
): string {
  const lower = message.toLowerCase()
  const guide = currentGuide(ctx)

  if (wantsSpoiler(message)) {
    return [
      `Держу границу на закладке «${ctx.bookmarkLabel}» — дальше по главам не заглядываю.`,
      suggestOpenTopics(ctx),
    ].join(" ")
  }

  const confusion = matchConfusion(message, ctx)
  if (confusion?.summary) {
    const lead =
      feature === "explain"
        ? `${confusion.title} — коротко по уже прочитанному.`
        : `На закладке «${ctx.bookmarkLabel}» вот что уже видно.`
    return `${lead} ${confusion.summary}`
  }

  const character = matchCharacter(message, ctx)
  if (
    character &&
    (lower.includes("кто") ||
      lower.includes("такой") ||
      lower.includes("каков") ||
      lower.includes("почему") ||
      feature === "companion")
  ) {
    return [
      `${character.name}${character.role ? ` — ${character.role}` : ""}.`,
      guide ? `На вашей главе: ${guide.hint}` : null,
      `Говорю только до «${ctx.bookmarkLabel}». Что в нём вас цепляет сильнее всего?`,
    ]
      .filter(Boolean)
      .join(" ")
  }

  if (
    lower.includes("москв") &&
    (lower.includes("пилат") || lower.includes("ершалаим") || lower.includes("связ"))
  ) {
    const node = ctx.confusionNodes.find((n) =>
      n.title.toLowerCase().includes("москв")
    )
    if (node?.summary) return node.summary
  }

  if (
    lower.includes("варьете") ||
    lower.includes("сеанс") ||
    lower.includes("разоблач")
  ) {
    const node = ctx.confusionNodes.find((n) =>
      n.title.toLowerCase().includes("варьете")
    )
    if (node?.summary) return node.summary
    if (guide?.hint.toLowerCase().includes("варьете")) {
      return `${guide.hint} Разбираем только то, что уже случилось до «${ctx.bookmarkLabel}».`
    }
  }

  const place = matchPlace(message, ctx)
  if (place) {
    return [
      `${place.name}${place.note ? `: ${place.note}` : "."}`,
      `Опираюсь только на текст до «${ctx.bookmarkLabel}».`,
    ].join(" ")
  }

  if (lower.includes("герой") || lower.includes("персонаж") || lower.includes("кто")) {
    const names = ctx.characters.map((c) => c.name).join(", ")
    return `К закладке уже видны: ${names || "пока никто — откройте первую главу"}. Обсудим любого, но только по событиям до «${ctx.bookmarkLabel}».`
  }

  if (feature === "explain") {
    if (guide) {
      return `На «${guide.label}»: ${guide.hint} Если путаница в другом месте — назовите сцену или героя из уже открытого.`
    }
    return `Объясняю только по уже прочитанному («${ctx.bookmarkLabel}»). Уточните момент — без подглядывания в следующие главы.`
  }

  if (guide) {
    return [
      `Читаю с вами «${ctx.workTitle}» до «${ctx.bookmarkLabel}».`,
      guide.hint,
      ctx.characters.length
        ? `Уже на сцене: ${ctx.characters
            .slice(0, 3)
            .map((c) => c.name)
            .join(", ")}.`
        : null,
      "Спросите о герое, месте или странном узле — без забегания вперёд.",
    ]
      .filter(Boolean)
      .join(" ")
  }

  return `Читаю с вами «${ctx.workTitle}» до «${ctx.bookmarkLabel}». О чём поговорим в уже открытом слое?`
}
