import { getBook, getChapter } from "@/lib/books"

type ChatInput = {
  bookId: string
  chapterNumber: number
  message: string
  history: { role: "user" | "assistant"; content: string }[]
}

function localCompanionReply(input: ChatInput): string {
  const book = getBook(input.bookId)
  if (!book) {
    return "Не нахожу эту книгу на полке. Откройте том из библиотеки Эхо — и продолжим разговор."
  }

  const chapter = getChapter(book, input.chapterNumber)
  const unlocked = book.characters.filter(
    (character) => character.unlockedAtChapter <= input.chapterNumber
  )
  const places = book.places.filter(
    (place) => place.unlockedAtChapter <= input.chapterNumber
  )
  const names = unlocked.map((character) => character.name).join(", ")
  const lower = input.message.toLowerCase()

  const spoilers = [
    "конец",
    "финал",
    "спойлер",
    "чем законч",
    "кто убил",
    "что будет дальше",
  ]
  if (spoilers.some((word) => lower.includes(word))) {
    return `Я вижу сюжет только до главы ${input.chapterNumber} («${chapter?.title ?? "…"}»). Давайте останемся в уже прочитанном — так разговор вкуснее, а книга не теряет тайны.`
  }

  if (lower.includes("герой") || lower.includes("персонаж") || lower.includes("кто")) {
    return `К вашей закладке уже открыты: ${names || "пока никого — прочитайте первую главу"}. Могу разобрать мотивы любого из них, но только по событиям до главы ${input.chapterNumber}. О ком поговорим?`
  }

  if (lower.includes("где") || lower.includes("место") || lower.includes("карта")) {
    const placeList = places.map((place) => place.name).join(", ")
    return placeList
      ? `Места, уже встретившиеся в тексте: ${placeList}. Какое из них хотите рассмотреть ближе?`
      : "Карта ещё пуста — дойдите хотя бы до первой главы, и появятся первые точки."
  }

  if (lower.includes("заметк") || lower.includes("главн") || lower.includes("смысл")) {
    return `В главе «${chapter?.title}» держите в фокусе не сюжетную гонку, а внутренний жест героя. Спросите себя: что он защищает — лицо, привычку или живое чувство? Если надиктуете мысль в заметки, я помогу разложить её по полочкам.`
  }

  if (lower.includes("почему")) {
    const focus = unlocked[0]
    return focus
      ? `Хороший вопрос. Смотря на «${book.title}» до главы ${input.chapterNumber}, я бы начал с ${focus.name}: роль «${focus.role}» уже задаёт угол зрения. Как вам кажется — поступок продиктован долгом, страхом или желанием быть увиденным?`
      : `Давайте разберём вопрос на частях. Что в главе «${chapter?.title}» кажется вам необъяснимым — поступок, молчание или чужая реплика?`
  }

  return `Читаю с вами «${book.title}» ровно до главы ${input.chapterNumber}${chapter ? ` («${chapter.title}»)` : ""}. ${unlocked.length ? `Рядом уже слышны ${unlocked.slice(0, 2).map((c) => c.name).join(" и ")}.` : ""} Я могу поспорить с автором, помочь закрепить главу тремя вопросами или разобрать цитату — без забегания вперёд. Что сейчас живее всего откликается?`
}

export async function companionReply(input: ChatInput): Promise<{
  reply: string
  mode: "live" | "sample"
}> {
  const book = getBook(input.bookId)
  const chapter = book ? getChapter(book, input.chapterNumber) : null
  const apiKey = process.env.OPENAI_API_KEY

  if (!apiKey || !book || !chapter) {
    return { reply: localCompanionReply(input), mode: "sample" }
  }

  const visibleText = book.chapters
    .filter((item) => item.number <= input.chapterNumber)
    .map((item) => `Глава ${item.number}. ${item.title}\n${item.text}`)
    .join("\n\n")

  const system = `Ты — Эхо, тёплый книжный собеседник для внимательного чтения. Говори по-русски, коротко и живо, как умный друг у лампы. Строго запрещено спойлерить события после главы ${input.chapterNumber}. Опирайся только на текст ниже и общие знания без раскрытия дальнейшего сюжета этой книги. Если пользователь просит спойлер — мягко откажись и предложи обсудить уже прочитанное.

Текст до закладки:
${visibleText}`

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.7,
        messages: [
          { role: "system", content: system },
          ...input.history.slice(-8),
          { role: "user", content: input.message },
        ],
      }),
    })

    if (!response.ok) {
      return { reply: localCompanionReply(input), mode: "sample" }
    }

    const data = (await response.json()) as {
      choices?: { message?: { content?: string } }[]
    }
    const content = data.choices?.[0]?.message?.content?.trim()
    if (!content) {
      return { reply: localCompanionReply(input), mode: "sample" }
    }
    return { reply: content, mode: "live" }
  } catch {
    return { reply: localCompanionReply(input), mode: "sample" }
  }
}
