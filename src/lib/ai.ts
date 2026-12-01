import { runAi } from "@/lib/ai/gateway"
import type { Bookmark } from "@/lib/types"

/** @deprecated Use runAi from @/lib/ai/gateway or POST /api/ai */
export async function companionReply(input: {
  bookId: string
  chapterNumber: number
  message: string
  history: { role: "user" | "assistant"; content: string }[]
}): Promise<{ reply: string; mode: "live" | "sample" }> {
  const bookmark: Bookmark = {
    kind: "chapter",
    index: input.chapterNumber,
    label: `Глава ${input.chapterNumber}`,
  }
  const result = await runAi({
    feature: "companion",
    workId: input.bookId,
    bookmark,
    message: input.message,
    history: input.history,
  })
  return {
    reply: result.reply,
    mode: result.mode === "yandex" ? "live" : "sample",
  }
}