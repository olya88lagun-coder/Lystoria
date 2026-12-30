import { expect, it } from "vitest"
import { resolveDiscussionTarget, discussionMessages } from "./discussion-target"
import { moonSceneId } from "./master-book-chapters"
import { openMasterFocus } from "./worlds/master-book-focus"
import { moonTopics } from "./moon-conversation"
import { buildWorldPayload } from "./world-payload"
import { getWorld } from "./worlds"
import { normalizeAppState, defaultState, serializeState } from "./storage"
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

it("a recap of a revisited scene stops at its own chapter", () => {
  for (const workId of ["master-and-margarita", "eugene-onegin"]) {
    const data = buildWorldPayload(workId, ch(3), { [workId]: { access: "owned", source: "test" } })
    const scene = data.oneginScenes?.[0] ?? data.masterFocus![0]
    const target = { kind: "scene" as const, id: data.oneginScenes?.[0]?.id ?? moonSceneId(1) }
    const subject = resolveDiscussionTarget(data.world, ch(3), target, data.oneginScenes, undefined, data.masterFocus)
    const topics = moonTopics(data, subject)
    expect(topics[0].text).toBe(data.chapterGuides.find(g => g.index === 1)?.hint || scene.observation)
    expect(topics[1].text).toContain(scene.observation)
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

it("restores an actual scene thread after reload without mixing in the general chat or later answers", () => {
  const first = resolveDiscussionTarget(world, ch(1), { kind: "scene", id: moonSceneId(1) },
    undefined, undefined, openMasterFocus(1))!
  const base: ChatMessage = { id: "book", workId: world.workId, role: "user", content: "Вопрос", bookmark: ch(1), createdAt: "2026-12-30" }
  const scene = { ...base, discussionKey: first.key, id: "question" }
  const chats: ChatMessage[] = [
    base, scene, { ...scene, id: "answer", role: "assistant" },
    { ...scene, id: "later", bookmark: ch(3) },
    { ...scene, id: "elsewhere", discussionKey: "place:patriarch-ponds" },
    { ...scene, id: "other", discussionKey: "scene:another-scene" },
    { ...scene, id: "different-work", workId: "war-and-peace" },
  ]
  let state = { ...defaultState, chats }
  for (let reload = 0; reload < 2; reload++) {
    state = normalizeAppState(JSON.parse(serializeState(state)))
    const ids = (chapter: number, key?: string) =>
      discussionMessages(state.chats, world.workId, "companion", ch(chapter), key).map(m => m.id)
    expect(ids(3, first.key)).toEqual(["question", "answer", "later"])
    expect(ids(1, first.key)).toEqual(["question", "answer"])
    expect(ids(3)).toEqual(["book"])
    expect(ids(3, "place:patriarch-ponds")).toEqual(["elsewhere"])
  }
})
