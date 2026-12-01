import { afterEach, describe, expect, it } from "vitest"
import { runAi } from "@/lib/ai/gateway"

const savedEnv = { ...process.env }

afterEach(() => {
  process.env = { ...savedEnv }
})

describe("runAi gateway", () => {
  it("uses local mode when Yandex env is missing", async () => {
    delete process.env.YANDEX_API_KEY
    delete process.env.YANDEX_FOLDER_ID
    const res = await runAi({
      feature: "companion",
      workId: "master-and-margarita",
      bookmark: { kind: "chapter", index: 1, label: "Глава 1" },
      message: "Кто такой Воланд?",
    })
    expect(res.mode).toBe("local")
    expect(res.reply.length).toBeGreaterThan(0)
  })

  it("explain mode answers without claiming later-chapter facts in local stub", async () => {
    delete process.env.YANDEX_API_KEY
    delete process.env.YANDEX_FOLDER_ID
    const res = await runAi({
      feature: "explain",
      workId: "master-and-margarita",
      bookmark: { kind: "chapter", index: 1, label: "Глава 1" },
      message: "Что будет в финале?",
    })
    expect(res.reply.toLowerCase()).toMatch(/заклад|спойлер|вперёд|глав/)
  })

  it("attaches a usage event on responses", async () => {
    delete process.env.YANDEX_API_KEY
    const res = await runAi({
      feature: "companion",
      workId: "master-and-margarita",
      bookmark: { kind: "chapter", index: 1, label: "Глава 1" },
      message: "Привет",
      userId: "user-1",
    })
    expect(res.usage).toBeDefined()
    expect(res.usage?.feature).toBe("companion")
    expect(res.usage?.workId).toBe("master-and-margarita")
    expect(res.usage?.userId).toBe("user-1")
  })
})