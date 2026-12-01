"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useStore } from "@/lib/store"
import type { Book } from "@/lib/types"

const prompts = [
  "Почему герой поступает именно так?",
  "Задай 3 вопроса по этой главе",
  "Какая мысль здесь главная?",
  "С кем из героев мне поспорить?",
]

export function CompanionChat({
  book,
  chapterNumber,
}: {
  book: Book
  chapterNumber: number
}) {
  const { state, addChat } = useStore()
  const [message, setMessage] = useState("")
  const [pending, setPending] = useState(false)
  const [mode, setMode] = useState<"live" | "sample" | null>(null)

  const messages = useMemo(
    () => state.chats.filter((item) => item.bookId === book.id),
    [book.id, state.chats]
  )

  async function send(text: string) {
    const trimmed = text.trim()
    if (!trimmed || chapterNumber < 1 || pending) return
    setPending(true)
    setMessage("")
    addChat(book.id, "user", trimmed, chapterNumber)

    const history = messages.map((item) => ({
      role: item.role,
      content: item.content,
    }))

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookId: book.id,
          chapterNumber,
          message: trimmed,
          history,
        }),
      })
      const data = (await response.json()) as {
        reply?: string
        mode?: "live" | "sample"
        error?: string
      }
      addChat(
        book.id,
        "assistant",
        data.reply ??
          data.error ??
          "Сейчас не могу ответить. Попробуйте ещё раз через минуту.",
        chapterNumber
      )
      setMode(data.mode ?? "sample")
    } catch {
      addChat(
        book.id,
        "assistant",
        "Связь оборвалась. Локальный режим тоже бывает молчаливым — отправьте мысль ещё раз.",
        chapterNumber
      )
      setMode("sample")
    } finally {
      setPending(false)
    }
  }

  if (chapterNumber < 1) {
    return (
      <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 text-[#d7cbb6]">
        Отметьте первую главу в читалке — и Эхо заговорит строго до вашей
        закладки, без спойлеров.
      </div>
    )
  }

  return (
    <div className="space-y-4 rounded-[2rem] border border-white/10 bg-white/5 p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="font-[family-name:var(--font-display)] text-2xl text-[#f4efe4]">
            Собеседник Эхо
          </h3>
          <p className="text-sm text-[#d7cbb6]/75">
            Знает «{book.title}» до главы {chapterNumber}. Без забегания вперёд.
          </p>
        </div>
        {mode && (
          <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-[#d7cbb6]">
            {mode === "live" ? "живой ИИ" : "локальный режим"}
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {prompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => send(prompt)}
            className="rounded-full border border-white/10 bg-black/10 px-3 py-1.5 text-left text-xs text-[#f4efe4] transition hover:bg-white/10"
          >
            {prompt}
          </button>
        ))}
      </div>

      <div className="max-h-[420px] space-y-3 overflow-y-auto rounded-[1.5rem] bg-black/20 p-4">
        {messages.length === 0 && (
          <p className="text-sm text-[#d7cbb6]/70">
            Спросите о мотиве героя, попросите закрепить главу или принесите
            цитату — Эхо ответит в рамках уже прочитанного.
          </p>
        )}
        {messages.map((item) => (
          <div
            key={item.id}
            className={
              item.role === "user"
                ? "ml-8 rounded-3xl rounded-br-md bg-[#d4a05a] px-4 py-3 text-[#10241c]"
                : "mr-8 rounded-3xl rounded-bl-md bg-[#1d3a30] px-4 py-3 text-[#f4efe4]"
            }
          >
            <p className="mb-1 text-[11px] uppercase tracking-[0.18em] opacity-70">
              {item.role === "user" ? "Вы" : "Эхо"} · гл. {item.chapterNumber}
            </p>
            <p className="whitespace-pre-wrap text-sm leading-6">{item.content}</p>
          </div>
        ))}
        {pending && (
          <p className="animate-pulse text-sm text-[#d7cbb6]/70">Эхо думает…</p>
        )}
      </div>

      <div className="space-y-3">
        <Textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="О чём поговорим по этой главе?"
          className="min-h-24 border-white/10 bg-black/20 text-[#f4efe4] placeholder:text-[#d7cbb6]/40"
        />
        <Button
          className="bg-[#d4a05a] text-[#10241c] hover:bg-[#e0b36f]"
          disabled={pending || !message.trim()}
          onClick={() => send(message)}
        >
          Отправить
        </Button>
      </div>
    </div>
  )
}
