import { expect, it } from "vitest"
import { canOpenInceptionAnalysis, inceptionCompletedBookmark, resolveFilmSection } from "./inception-workspace"
import { resolveDiscussionTarget, discussionMessages } from "./discussion-target"
import { inceptionWorld } from "./inception-content"

it("requires explicit completion rather than a large or old timecode", () => {
  expect(canOpenInceptionAnalysis({ kind: "timecode", seconds: 28800, label: "На 8 ч 0 мин" })).toBe(false)
  expect(canOpenInceptionAnalysis({ kind: "timecode", seconds: 8880, label: "На 2 ч 28 мин" })).toBe(false)
  expect(canOpenInceptionAnalysis(inceptionCompletedBookmark())).toBe(true)
  expect(canOpenInceptionAnalysis({ kind: "chapter", index: 1, label: "Фильм просмотрен" })).toBe(false)
})

it("preserves previous section links", () => {
  expect(resolveFilmSection("guide")).toBe("about")
  expect(resolveFilmSection("cast")).toBe("world")
  expect(resolveFilmSection("atlas")).toBe("world")
  expect(resolveFilmSection("confusion")).toBe("discuss")
  expect(resolveFilmSection("companion")).toBe("discuss")
  expect(resolveFilmSection("quiz")).toBe("discuss")
  expect(resolveFilmSection("diary")).toBe("records")
  expect(resolveFilmSection("dossier")).toBe("records")
  expect(resolveFilmSection("bookmark")).toBe("about")
})

it("separates film scene histories and rejects unavailable scenes", () => {
  const bookmark = inceptionCompletedBookmark()
  const corridor = resolveDiscussionTarget(inceptionWorld, bookmark, { kind: "scene", id: "corridor" })!
  const mal = resolveDiscussionTarget(inceptionWorld, bookmark, { kind: "scene", id: "mal" })!
  const messages = [{ id: "1", workId: "inception", feature: "explain" as const, discussionKey: corridor.key, role: "user" as const, content: "Почему?", bookmark, createdAt: "2026-12-04" }]
  expect(discussionMessages(messages, "inception", "explain", bookmark, corridor.key)).toHaveLength(1)
  expect(discussionMessages(messages, "inception", "explain", bookmark, mal.key)).toHaveLength(0)
  expect(resolveDiscussionTarget(inceptionWorld, { kind: "timecode", seconds: 0, label: "Начало" }, { kind: "scene", id: "ending" })).toBeNull()
})
