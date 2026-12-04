import type { AiFeature, AiHistoryMessage } from "@/lib/ai/types"
import type { ProviderIssue } from "@/lib/ai/provider-status"

export class YandexProviderError extends Error {
  constructor(
    readonly code: ProviderIssue,
    readonly status?: number
  ) {
    super(`Yandex AI: ${code}${status ? ` (${status})` : ""}`)
    this.name = "YandexProviderError"
  }
}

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
        temperature: input.feature === "explain" ? 0.2 : 0.6,
        messages,
      }),
    }
  )

  if (!response.ok) {
    const code: ProviderIssue =
      response.status === 401
        ? "authentication"
        : response.status === 403
          ? "permission"
          : response.status === 404
            ? "model_unavailable"
            : response.status === 429
              ? "rate_limit"
              : response.status === 400 || response.status === 422
                ? "request_rejected"
                : "unavailable"
    // Never pass the upstream response body or credentials to the client.
    throw new YandexProviderError(code, response.status)
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[]
    usage?: { prompt_tokens?: number; completion_tokens?: number }
  }
  const content = data.choices?.[0]?.message?.content?.trim()
  if (!content) {
    throw new YandexProviderError("empty_response")
  }
  if (content.length <= 300 && /^(?:извините[,.!]?\s*)?я не могу (?:обсуждать эту тему|ответить на этот вопрос|помочь с этим запросом)[.!]?(?:\s*давайте поговорим о ч[её]м-нибудь ещ[её][.!]?)?$/i.test(content.trim())) {
    throw new YandexProviderError("content_refused")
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
