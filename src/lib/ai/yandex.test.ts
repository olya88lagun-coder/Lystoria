import { afterEach, describe, expect, it, vi } from "vitest"
import { yandexChat } from "./yandex"
const savedEnv = { ...process.env }
afterEach(() => {
  process.env = { ...savedEnv }
  vi.unstubAllGlobals()
})
const input = {
  feature: "companion" as const,
  system: "Обсуди книгу",
  message: "Почему?",
}
describe("Yandex provider diagnostics", () => {
  it("labels the observed short refusal without treating quotations as refusals", async () => {
    process.env.YANDEX_API_KEY = "test-key"
    process.env.YANDEX_FOLDER_ID = "test-folder"
    const refusal = "Я не могу обсуждать эту тему. Давайте поговорим о чём-нибудь ещё."
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ choices: [{ message: { content: refusal } }] }) }))
    await expect(yandexChat(input)).rejects.toMatchObject({ code: "content_refused" })
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ choices: [{ message: { content: 'Фраза «Я не могу обсуждать эту тему» показывает отказ героя от разговора.' } }] }) }))
    await expect(yandexChat(input)).resolves.toHaveProperty("reply")
  })
  it.each([
    [400, "request_rejected"],
    [401, "authentication"],
    [403, "permission"],
    [404, "model_unavailable"],
    [429, "rate_limit"],
    [503, "unavailable"],
  ])(
    "reports HTTP %s without echoing the provider body",
    async (status, code) => {
      process.env.YANDEX_API_KEY = "secret-test-key"
      process.env.YANDEX_FOLDER_ID = "test-folder"
      vi.stubGlobal(
        "fetch",
        vi
          .fn()
          .mockResolvedValue({
            ok: false,
            status,
            text: async () => "private provider body",
          })
      )
      await expect(yandexChat(input)).rejects.toMatchObject({ code, status })
      await expect(yandexChat(input)).rejects.not.toThrow(
        /secret-test-key|private provider body/
      )
    }
  )
  it("labels an empty successful response", async () => {
    process.env.YANDEX_API_KEY = "test-key"
    process.env.YANDEX_FOLDER_ID = "test-folder"
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue({ ok: true, json: async () => ({ choices: [] }) })
    )
    await expect(yandexChat(input)).rejects.toMatchObject({
      code: "empty_response",
    })
  })
})
