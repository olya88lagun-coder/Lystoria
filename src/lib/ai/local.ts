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
    return "Спросите о сцене или герое из уже открытого слоя."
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
      (lower.includes("мастер") && title.includes("мастер")) ||
      (lower.includes("легасов") && title.includes("легасов")) ||
      (lower.includes("щарбин") && title.includes("щербин")) ||
      (lower.includes("щербин") && title.includes("щербин")) ||
      ((lower.includes("графит") || lower.includes("взорв")) &&
        title.includes("взорв")) ||
      (lower.includes("шахт") && title.includes("шахт")) ||
      (lower.includes("дятлов") &&
        (title.includes("дятлов") || title.includes("виноват"))) ||
      (lower.includes("хомюк") &&
        (title.includes("хомюк") || title.includes("виноват"))) ||
      ((lower.includes("зачист") || lower.includes("ликвидатор")) &&
        title.includes("зачист")) ||
      (lower.includes("суд") && title.includes("суду"))
    )
  })
}

function matchCharacter(message: string, ctx: AiContext) {
  const lower = message.toLowerCase()
  return ctx.characters.find((c) => {
    const name = c.name.toLowerCase()
    const parts = name.split(/\s+/).filter((part) => part.length > 3)
    return (
      lower.includes(name.slice(0, 5)) ||
      parts.some((part) => lower.includes(part.slice(0, 5)))
    )
  })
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
      (lower.includes("квартир") && name.includes("квартир")) ||
      (lower.includes("пульт") && name.includes("управлен")) ||
      (lower.includes("мост") && name.includes("мост")) ||
      (lower.includes("крыш") && name.includes("крыш")) ||
      (lower.includes("больниц") && name.includes("больниц")) ||
      ((lower.includes("москв") || lower.includes("кабинет")) &&
        name.includes("москв")) ||
      ((lower.includes("шахт") || lower.includes("под реактор")) &&
        name.includes("реактор")) ||
      ((lower.includes("двор") || lower.includes("припят")) &&
        name.includes("припят")) ||
      (lower.includes("суд") && name.includes("суд"))
    )
  })
}

function currentGuide(ctx: AiContext) {
  return ctx.chapterGuides.at(-1)
}

function explainConfusion(
  title: string,
  summary: string,
  bookmarkLabel: string
): string {
  return [
    `Разбор: «${title}»`,
    ``,
    `1) Уже ясно до «${bookmarkLabel}»: ${summary}`,
    `2) Где путаница: не смешивайте открытые факты с тем, что ещё за закладкой.`,
    `3) Что проверить самому: вернитесь к сцене, где узел впервые появляется, и отметьте, что сказано прямо, а что вы додумали.`,
  ].join("\n")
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
      `Держу границу на закладке «${ctx.bookmarkLabel}» — дальше не заглядываю.`,
      suggestOpenTopics(ctx),
    ].join(" ")
  }

  const confusion = matchConfusion(message, ctx)
  if (confusion?.summary) {
    if (feature === "explain") {
      return explainConfusion(
        confusion.title,
        confusion.summary,
        ctx.bookmarkLabel
      )
    }
    return [
      `Если коротко по ощущению сцены: ${confusion.summary}`,
      `Что в этом вас задевает сильнее — тайна, тон или чья-то уверенность?`,
    ].join(" ")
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
    if (feature === "explain") {
      return [
        `Факт до закладки: ${character.name}${character.role ? ` — ${character.role}` : ""}.`,
        guide ? `Контекст сегмента: ${guide.hint}` : null,
        `Проверьте в уже открытом: какие его слова или жесты даны прямо, а какие вы сами достраиваете.`,
      ]
        .filter(Boolean)
        .join(" ")
    }
    return [
      `${character.name}${character.role ? ` — ${character.role}` : ""}.`,
      guide ? `Сейчас вокруг: ${guide.hint}` : null,
      `Что в нём вас цепляет сильнее всего — и с кем бы вы его сравнили из уже открытых?`,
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
    if (node?.summary) {
      return feature === "explain"
        ? explainConfusion(node.title, node.summary, ctx.bookmarkLabel)
        : `${node.summary} Вам ближе московский спор или древний допрос?`
    }
  }

  if (
    lower.includes("варьете") ||
    lower.includes("сеанс") ||
    lower.includes("разоблач")
  ) {
    const node = ctx.confusionNodes.find((n) =>
      n.title.toLowerCase().includes("варьете")
    )
    if (node?.summary) {
      return feature === "explain"
        ? explainConfusion(node.title, node.summary, ctx.bookmarkLabel)
        : `${node.summary} Кого из зала вы бы узнали в жизни?`
    }
  }

  if (
    lower.includes("графит") ||
    (lower.includes("взорв") && lower.includes("станц"))
  ) {
    const node = ctx.confusionNodes.find((n) =>
      n.title.toLowerCase().includes("взорв")
    )
    if (node?.summary) {
      return feature === "explain"
        ? explainConfusion(node.title, node.summary, ctx.bookmarkLabel)
        : `${node.summary} Что для вас страшнее — незнание или чужая уверенность в пультовой?`
    }
  }

  if (lower.includes("шахт") || lower.includes("под реактор")) {
    const node = ctx.confusionNodes.find((n) =>
      n.title.toLowerCase().includes("шахт")
    )
    if (node?.summary) {
      return feature === "explain"
        ? explainConfusion(node.title, node.summary, ctx.bookmarkLabel)
        : `${node.summary} Кому вы бы доверили этот расчёт — учёному или бригадиру?`
    }
  }

  if (
    lower.includes("зачист") ||
    lower.includes("ликвидатор") ||
    lower.includes("доз")
  ) {
    const node = ctx.confusionNodes.find((n) =>
      n.title.toLowerCase().includes("зачист")
    )
    if (node?.summary) {
      return feature === "explain"
        ? explainConfusion(node.title, node.summary, ctx.bookmarkLabel)
        : `${node.summary} Где для вас кончается героизм и начинается приказ?`
    }
  }

  const place = matchPlace(message, ctx)
  if (place) {
    if (feature === "explain") {
      return [
        `Место: ${place.name}${place.note ? ` — ${place.note}` : "."}`,
        `Опора только до «${ctx.bookmarkLabel}». Сверьте: что место показывает само, без будущих глав/серий.`,
      ].join(" ")
    }
    return [
      `${place.name}${place.note ? `: ${place.note}` : "."}`,
      `Какое ощущение от этого места у вас сильнее — страх, ирония или тишина?`,
    ].join(" ")
  }

  if (lower.includes("герой") || lower.includes("персонаж") || lower.includes("кто")) {
    const names = ctx.characters.map((c) => c.name).join(", ")
    if (feature === "explain") {
      return `Открыты к закладке: ${names || "пока никто"}. Назовите одного — разложу, что о нём уже сказано прямо.`
    }
    return `К закладке уже видны: ${names || "пока никто"}. С кем хотите поговорить или поспорить?`
  }

  if (feature === "explain") {
    if (guide) {
      return [
        `Схема сегмента «${guide.label}»:`,
        `1) Суть: ${guide.hint}`,
        `2) Назовите сцену или героя из уже открытого — разберём узел по шагам.`,
      ].join("\n")
    }
    return `Режим разбора: только факты до «${ctx.bookmarkLabel}». Уточните момент путаницы.`
  }

  if (guide) {
    return [
      `Читаю с вами «${ctx.workTitle}» до «${ctx.bookmarkLabel}».`,
      guide.hint,
      ctx.characters.length
        ? `Рядом: ${ctx.characters
            .slice(0, 3)
            .map((c) => c.name)
            .join(", ")}.`
        : null,
      "О чём вам важнее поговорить — о человеке, месте или странном чувстве сцены?",
    ]
      .filter(Boolean)
      .join(" ")
  }

  return `Читаю с вами «${ctx.workTitle}» до «${ctx.bookmarkLabel}». О чём поговорим в уже открытом слое?`
}
