import { NextResponse } from "next/server"
import { runAi } from "@/lib/ai/gateway"
import type { AiFeature } from "@/lib/ai/types"
import type { Bookmark } from "@/lib/types"

type AiBody = {
  feature?: AiFeature
  workId?: string
  bookmark?: Bookmark
  message?: string
  history?: { role: "user" | "assistant"; content: string }[]
  userId?: string
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AiBody

    if (
      !body.workId ||
      !body.message?.trim() ||
      !body.bookmark ||
      (body.feature !== "companion" && body.feature !== "explain")
    ) {
      return NextResponse.json(
        { error: "Нужны feature (companion|explain), workId, bookmark и message" },
        { status: 400 }
      )
    }

    const result = await runAi({
      feature: body.feature,
      workId: body.workId,
      bookmark: body.bookmark,
      message: body.message.trim(),
      history: body.history ?? [],
      userId: body.userId,
    })

    return NextResponse.json(result)
  } catch {
    return NextResponse.json(
      { error: "Не удалось получить ответ ИИ" },
      { status: 500 }
    )
  }
}