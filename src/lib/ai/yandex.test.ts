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
