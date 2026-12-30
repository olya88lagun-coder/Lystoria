"use client"

import { useEffect, useId, useMemo, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { EchoPanel, EchoSectionTitle } from "@/components/echo-surface"
import { BRAND_MASCOT_SMALL_SRC } from "@/lib/brand"
import { mediaUrl } from "@/lib/media-url"
import { formatBookmark } from "@/lib/bookmark"
import { useStore } from "@/lib/store"
import { syncBookmarkToServer } from "@/lib/sync-progress"
import type { AiFeature } from "@/lib/ai/types"
import { providerIssueText, type ProviderIssue } from "@/lib/ai/provider-status"
import type { Bookmark, Work } from "@/lib/types"
import { discussionMessages, type DiscussionTarget } from "@/lib/discussion-target"

type Props = {
  embedded?: boolean
  discussionTarget?: DiscussionTarget
  discussionKey?: string
  work: Work
  bookmark: Bookmark
  feature: AiFeature
  title: string
  subtitle: string
  prompts: string[]
  promptsLabel: string
  emptyHint: string
  placeholder: string
  noBookmarkHint: string
  showNoWorldBanner: boolean
  /** Put provider/status notice under the title instead of above it. */
  statusAfterTitle?: boolean
  className?: string
}

function bookmarkReady(bookmark: Bookmark): boolean {
  if (bookmark.kind === "chapter") return bookmark.index > 0
  if (bookmark.kind === "episode") return bookmark.episode > 0
  if (bookmark.kind === "timecode") return bookmark.seconds > 0
  if (bookmark.kind === "moment") return bookmark.label.length > 0
  return false
}

export function WorkAiChat({
  work,
  bookmark,
  feature,
  title,
  subtitle,
  prompts,
  promptsLabel,
  emptyHint,
  placeholder,
  noBookmarkHint,
  showNoWorldBanner,
  statusAfterTitle = false,
  embedded = false,
  className,
  discussionTarget,
  discussionKey,
}: Props) {
  const { state, addChat } = useStore()
  const [message, setMessage] = useState("")
  const [pending, setPending] = useState(false)
  const [mode, setMode] = useState<"yandex" | "local" | null>(null)
  const [fallbackReason, setFallbackReason] = useState<string | null>(null)
  const [preparedAnswer, setPreparedAnswer] = useState(false)
  const [suggestedPrompts, setSuggestedPrompts] = useState<string[]>([])
  const [providerIssue, setProviderIssue] = useState<ProviderIssue | null>(null)
  const active = useRef(true)
  const requestController = useRef<AbortController | null>(null)
  useEffect(() => {
    active.current = true
    return () => { active.current = false; requestController.current?.abort() }
  }, [])

  const messages = useMemo(
    () =>
      discussionMessages(state.chats, work.id, feature, bookmark, discussionKey),
    [work.id, state.chats, feature, bookmark, discussionKey]
  )

  const historyBox = useRef<HTMLDivElement>(null)
  const historyId = useId()
  const [historyOpen, setHistoryOpen] = useState(false)
  useEffect(() => {
    const log = historyBox.current
    if (!embedded || !historyOpen || !log) return
    log.scrollTop = log.scrollHeight
    // Keep a new reply in the drawer viewport even when the keyboard reduces its height.
    if (log.closest("dialog[open]")) log.scrollIntoView({ block: "nearest" })
  }, [embedded, historyOpen, messages.length, pending])

  async function send(text: string) {
    const trimmed = text.trim()
    if (!trimmed || !bookmarkReady(bookmark) || pending) return
    if (embedded) setHistoryOpen(true)
    setPending(true)
    setMode(null)
    setFallbackReason(null)
    setPreparedAnswer(false)
    setMessage("")
    addChat(work.id, "user", trimmed, bookmark, feature, discussionKey)

    const history = messages.slice(-10).map((item) => ({
      role: item.role,
      content: item.content,
    }))

    try {
      const synced = await syncBookmarkToServer(work.id, bookmark)
      if (!active.current) return
      if (!synced.ok) {
        addChat(work.id, "assistant", synced.error, bookmark, feature, discussionKey)
        return
      }

      const controller = new AbortController()
      requestController.current = controller
      const response = await fetch("/api/ai", {
        signal: controller.signal,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          feature,
          workId: work.id,
          message: trimmed,
          history,
          discussionTarget,
          bookmark: synced.bookmark,
        }),
      })
      const data = (await response.json()) as {
        reply?: string
        mode?: "yandex" | "local"
        fallbackReason?: string
        providerIssue?: ProviderIssue
        error?: string
        bookmark?: Bookmark
        preparedAnswer?: boolean
        suggestedPrompts?: string[]
      }
      if (!active.current) return
      addChat(
        work.id,
        "assistant",
        data.reply ??
          data.error ??
          "Сейчас не могу ответить. Попробуйте ещё раз через минуту.",
        data.bookmark ?? synced.bookmark,
        feature,
        discussionKey
      )
      setMode(data.mode ?? null)
      setFallbackReason(data.fallbackReason ?? null)
      setPreparedAnswer(Boolean(data.preparedAnswer))
      // Prepared replies otherwise reset this edition to the very first three topics.
      setSuggestedPrompts(work.id === "master-and-margarita" ? [] : data.suggestedPrompts ?? [])
      setProviderIssue(data.providerIssue ?? null)
    } catch {
      if (!active.current) return
      addChat(
        work.id,
        "assistant",
        "Связь оборвалась — отправьте мысль ещё раз.",
        bookmark,
        feature,
        discussionKey
      )
      setMode("local")
    } finally {
      if (active.current) setPending(false)
    }
  }

  if (!bookmarkReady(bookmark)) {
    return (
      <EchoPanel>
        <p className="text-[#d7cbb6]">{noBookmarkHint}</p>
      </EchoPanel>
    )
  }

  const master = work.id === "master-and-margarita"
  const afterTitle = statusAfterTitle || master
  const statusNotice = fallbackReason === "reading_boundary" ? (
    <p className="work-ai-status">Лис ответил по прочитанному. При следующем вопросе недавняя переписка может передаваться в Yandex Cloud.</p>
  ) : (master || embedded) ? (
    <p className="work-ai-status">
      {mode === "local" && (fallbackReason === "guest_prepared" || fallbackReason === "not_configured")
        ? "Сейчас доступны подготовленные разборы до вашей закладки."
        : <>
          {mode === "local" && (preparedAnswer ? (work.kind === "film" ? "Ответ из материалов фильма. " : "Ответ из материалов книги. ") : "Не удалось получить ответ. ")}
          {mode === "yandex" ? "Для ответа Yandex AI" : "Если подключён Yandex AI,"} сообщение и недавняя переписка передаются в Yandex Cloud.
        </>}
    </p>
  ) : (
    <>
      {showNoWorldBanner && (
        <p className="work-ai-status rounded-2xl border border-[#d4a05a]/30 bg-[#d4a05a]/10 px-4 py-3 text-sm text-[#f0d7a8]">
          Для этой истории пока нет разбора по сценам. В ответе могут встретиться спойлеры.
        </p>
      )}
      {mode === "yandex" ? (
        <p className="work-ai-status rounded-2xl border border-[#d4a05a]/25 bg-[#d4a05a]/10 px-4 py-3 text-xs leading-5 text-[#f0d7a8]">
          Для ответа Yandex AI сообщение и недавняя переписка передаются в Yandex Cloud.
        </p>
      ) : (
        <p className="work-ai-status rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-xs leading-5 text-[#d7cbb6]/80">
          {fallbackReason === "guest_prepared"
            ? "Сейчас доступны подготовленные разборы до вашей главы. Выберите вопрос или уточните героя и сцену."
            : fallbackReason === "provider_refused"
            ? preparedAnswer ? "Yandex AI не ответил. Ниже — подготовленный разбор по доступным материалам." : "Yandex AI не ответил. Подходящего разбора пока нет — можно выбрать другой вопрос."
            : mode === "local"
            ? fallbackReason === "provider_unavailable"
              ? `${providerIssue ? providerIssueText[providerIssue] : "Не удалось получить ответ Yandex AI."} Сейчас ответ взят из подготовленного разбора.`
              : fallbackReason === "not_configured"
                ? "Сейчас доступны подготовленные разборы Листории."
                : "Этот ответ взят из подготовленных материалов."
            : "При подключённом Yandex AI ваше сообщение и недавняя переписка передаются в Yandex Cloud. В остальных случаях лис отвечает по готовым материалам."}
        </p>
      )}
    </>
  )

  return (
    <EchoPanel className={["space-y-4", className].filter(Boolean).join(" ")}>
      {!embedded && <>
      {!afterTitle ? statusNotice : null}

      {feature === "companion" && <img className="chat-fox" src={mediaUrl(BRAND_MASCOT_SMALL_SRC)} width={50} height={50} alt="" />}
      <EchoSectionTitle
        title={master && feature === "companion" ? "Обсудить с лисом" : title}
        subtitle={master && bookmark.kind === "chapter"
          ? bookmark.index === 33 ? "После эпилога" : `Ваша закладка · Глава ${bookmark.index}`
          : `${subtitle} · ${formatBookmark(bookmark)}`}
        aside={master ? null :
          <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-[#d7cbb6]">
            {feature === "explain" ? "разбор" : "разговор"}
            {mode ? ` · ${mode === "yandex" ? "Yandex AI" : "локально"}` : ""}
          </span>
        }
      />

      {afterTitle ? statusNotice : null}

      <div className="space-y-2">
        <p className="work-ai-prompts-label text-[11px] uppercase tracking-[0.16em] text-[#d7cbb6]/55">
          {promptsLabel}
        </p>
        <div className="fox-suggestions flex flex-wrap gap-2">
          {(suggestedPrompts.length ? suggestedPrompts : prompts).map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={pending}
              onClick={() => send(prompt)}
              className="rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-left text-xs text-[#f4efe4] transition hover:border-[#d4a05a]/35 hover:bg-white/10"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      </>}
      {embedded && messages.length > 0 && (
        <button type="button" className="moon-history-toggle" aria-controls={historyId}
          aria-expanded={historyOpen} onClick={() => setHistoryOpen(!historyOpen)}>
          {historyOpen ? "Свернуть переписку" : "Показать переписку"}
        </button>
      )}
      <div ref={historyBox} id={historyId} role="log" hidden={embedded ? !historyOpen : master && !messages.length && !pending} aria-label={`История: ${title}`} aria-live="polite" aria-relevant="additions text" tabIndex={0} className="work-ai-history max-h-[420px] space-y-3 overflow-y-auto rounded-[1.5rem] border border-white/5 bg-[#07140f]/45 p-4">
        {messages.length === 0 && (
          <p className="text-sm text-[#d7cbb6]/70">{emptyHint}</p>
        )}
        {messages.map((item) => (
          <div
            key={item.id}
            className={
              item.role === "user"
                ? "ml-6 rounded-[1.35rem] rounded-br-md bg-[#d4a05a] px-4 py-3 text-[#10241c] shadow-[0_10px_30px_rgba(212,160,90,0.18)] sm:ml-10"
                : "mr-6 rounded-[1.35rem] rounded-bl-md border border-white/8 bg-[#1d3a30]/90 px-4 py-3 text-[#f4efe4] sm:mr-10"
            }
          >
            <p className="work-ai-message-label mb-1 text-[11px] uppercase tracking-[0.18em] opacity-70">
              {item.role === "user"
                ? "Вы"
                : feature === "explain"
                  ? "Листория · разбор"
                  : embedded ? "Лис" : "Листория · разговор"}{" "}
              · {formatBookmark(item.bookmark)}
            </p>
            <p className="whitespace-pre-wrap text-sm leading-6">
              {item.content}
            </p>
          </div>
        ))}
        {pending && (
          <p className="animate-pulse text-sm text-[#d7cbb6]/70">
            {embedded ? "Лис обдумывает ответ…" : "Листория думает…"}
          </p>
        )}
      </div>

      {embedded && statusNotice}
      <div className="space-y-3 rounded-[1.35rem] border border-white/10 bg-black/25 p-3">
        <Textarea
          aria-label="Ваш вопрос лису"
          maxLength={embedded ? 2000 : undefined}
          disabled={pending}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder={master || embedded ? "Задайте свой вопрос…" : placeholder}
          className="min-h-24 border-0 bg-transparent text-[#f4efe4] shadow-none placeholder:text-[#d7cbb6]/40 focus-visible:ring-0"
        />
        <div className="flex justify-end">
          <Button
            className="work-ai-send rounded-full bg-[#d4a05a] px-5 text-[#10241c] hover:bg-[#e0b36f]"
            disabled={pending || !message.trim()}
            onClick={() => send(message)}
          >
            Отправить
          </Button>
        </div>
      </div>
    </EchoPanel>
  )
}
