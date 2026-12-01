import type { AiFeature, AiHistoryMessage } from "@/lib/ai/types"

export type YandexChatInput = {
  feature: AiFeature
  system: string
  message: string
  history?: AiHistoryMessage[]
}

export type YandexChatResult = {
  reply: string
  model: string
  tokensIn?: number
  tokensOut?: number
}

function resolveModel(feature: AiFeature): string {
  const folderId = process.env.YANDEX_FOLDER_ID
  if (!folderId) {
    throw new Error("YANDEX_FOLDER_ID missing")
  }
  const companion =
    process.env.YANDEX_MODEL_COMPANION ?? "yandexgpt-lite/latest"
  const explain = process.env.YANDEX_MODEL_EXPLAIN ?? companion
  const modelName = feature === "explain" ? explain : companion
  return `gpt://${folderId}/${modelName}`
}

export async function yandexChat(
  input: YandexChatInput
): Promise<YandexChatResult> {
  const apiKey = process.env.YANDEX_API_KEY
  if (!apiKey) {
    throw new Error("YANDEX_API_KEY missing")
  }

  const model = resolveModel(input.feature)
  const messages = [
    { role: "system" as const, content: input.system },
    ...(input.history ?? []).slice(-8).map((item) => ({
      role: item.role,
      content: item.content,
    })),
    { role: "user" as const, content: input.message },
  ]

  const response = await fetch(
    "https://llm.api.cloud.yandex.net/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Api-Key ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.6,
        messages,
      }),
    }
  )

  if (!response.ok) {
    throw new Error(`Yandex API error: ${response.status}`)
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[]
    usage?: { prompt_tokens?: number; completion_tokens?: number }
  }
  const content = data.choices?.[0]?.message?.content?.trim()
  if (!content) {
    throw new Error("Yandex API returned empty content")
  }

  return {
    reply: content,
    model,
    tokensIn: data.usage?.prompt_tokens,
    tokensOut: data.usage?.completion_tokens,
  }
}

export function isYandexConfigured(): boolean {
  return Boolean(process.env.YANDEX_API_KEY && process.env.YANDEX_FOLDER_ID)
}