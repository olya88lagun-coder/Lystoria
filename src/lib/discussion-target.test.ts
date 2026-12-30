import { expect, it } from "vitest"
import { resolveDiscussionTarget, discussionMessages } from "./discussion-target"
import { moonSceneId } from "./master-book-chapters"
import { openMasterFocus } from "./worlds/master-book-focus"
import { getWorld } from "./worlds"
import { normalizeAppState, defaultState } from "./storage"
import type { ChatMessage } from "./types"
const world = getWorld("master-and-margarita")!
const ch = (index: number) => ({ kind: "chapter" as const, index, label: `Глава ${index}` })
it("keeps each Master scene inside the bookmark, including the epilogue", () => {
  const pages = openMasterFocus(33)
  expect(pages).toHaveLength(33)
  for (const page of pages) {
    const target = { kind: "scene" as const, id: moonSceneId(page.chapter) }
    const resolve = (chapter: number) => resolveDiscussionTarget(world, ch(chapter), target, undefined, undefined, pages)
    expect(resolve(page.chapter - 1)).toBeNull()
    expect(resolve(page.chapter)).toMatchObject({ label: page.title, prompts: [page.question] })
    const topic = world.confusionNodes.find(n => n.unlockedAt.kind === "chapter" && n.unlockedAt.index === page.chapter)
    if (topic) expect(resolve(page.chapter)?.key).toBe(`scene:${topic.id}`)
  }
})

it("resolves Berlioz with only chapter-safe questions", () => {
  const subject = resolveDiscussionTarget(world, ch(1), { kind: "character", id: "berlioz" })!
  expect(subject.label).toBe("Берлиоз")
  expect(subject.prompts).toContain("Почему Берлиоз так уверен в себе?")
  expect(JSON.stringify(subject)).not.toMatch(/Трамвай|отменяет ответственность/)
  expect(resolveDiscussionTarget(world, ch(1), { kind: "character", id: "margarita" })).toBeNull()
})
it("resolves place facts without later events and rejects unknown ids", () => {
  const subject = resolveDiscussionTarget(world, ch(1), { kind: "place", id: "patriarch-ponds" })!
  expect(subject.facts).toContain("Разговор у пруда")
  expect(subject.facts).not.toContain("Трамвай")
  expect(resolveDiscussionTarget(world, ch(1), { kind: "place", id: "apartment" })).toBeNull()
  expect(resolveDiscussionTarget(world, ch(32), { kind: "place", id: "invented" })).toBeNull()
})
it("keeps topic threads separate, hides future messages and persists optional keys", () => {
  const base: ChatMessage = { id: "1", workId: world.workId, role: "user", content: "Мысль", bookmark: ch(1), createdAt: "2026-12-04" }
  const chats = [base, { ...base, id: "2", discussionKey: "character:berlioz" }, { ...base, id: "3", discussionKey: "character:berlioz", bookmark: ch(19) }]
  expect(discussionMessages(chats, world.workId, "companion", ch(1), "character:berlioz").map(m => m.id)).toEqual(["2"])
  expect(discussionMessages(chats, world.workId, "companion", ch(1)).map(m => m.id)).toEqual(["1"])
  expect(normalizeAppState({ ...defaultState, chats }).chats[1].discussionKey).toBe("character:berlioz")
})
