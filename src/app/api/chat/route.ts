import { NextResponse } from "next/server"
import { companionReply } from "@/lib/ai"

/** Legacy chat endpoint — prefer POST /api/ai */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      bookId?: string
      chapterNumber?: number
      message?: string
      history?: { role: "user" | "assistant"; content: string }[]
    }

    if (!body.bookId || !body.message?.trim() || !body.chapterNumber) {
      return NextResponse.json(
        { error: "Нужны bookId, chapterNumber и message" },
        { status: 400 }
      )
    }

    const result = await companionReply({
      bookId: body.bookId,
      chapterNumber: body.chapterNumber,
      message: body.message.trim(),
      history: body.history ?? [],
    })

    return NextResponse.json(result)
  } catch {
    return NextResponse.json(
      { error: "Не удалось получить ответ собеседника" },
      { status: 500 }
    )
  }
}