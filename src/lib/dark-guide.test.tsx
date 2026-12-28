import { existsSync } from "node:fs"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { DarkPath } from "@/components/dark-guide"
import { runAi } from "./ai/gateway"
import { catalogEntries } from "./catalog"
import { darkBookmark, darkSeasonLengths } from "./dark-guide"
import { openDarkScenes } from "./dark-scenes"
import { isGuestFreeWorld } from "./guest-access"
import { canReadMediaPath } from "./media-access"
import { normalizeBookmarkForWork } from "./progress-server"
import { buildWorldPayload } from "./world-payload"

const all = openDarkScenes(darkBookmark(3, 8)!)

describe("Dark illustrated guide", () => {
  it("keeps the guide and spoiler-free art public", () => {
    expect(catalogEntries().find(e => e.workId === "dark")?.level).toBe("guide")
    expect(isGuestFreeWorld("dark")).toBe(true)
    for (const name of ["winden", "letter", "cave", "clock"]) {
      const parts = ["places", "dark", name + ".webp"]
      expect(canReadMediaPath(parts, {}).ok).toBe(true)
      expect(existsSync("content/media/" + parts.join("/"))).toBe(true)
    }
  })

  it("normalizes progress and fails closed on impossible episodes", () => {
    const start = darkBookmark(1, 0)!
    expect(buildWorldPayload("dark", start, {}).darkScenes).toEqual([])
    expect(buildWorldPayload("dark", start, {}).companionPrompts).toEqual([])
    for (const [season, episode] of [[0,1],[1,11],[2,9],[3,9],[4,1],[1,0.5],[1,-1]]) {
      const invalid = { ...start, season, episode }
      expect(normalizeBookmarkForWork("dark", invalid)).toBeNull()
      expect(openDarkScenes(invalid)).toEqual([])
    }
  })

  it("only sends the watched prefix and answers each prepared question locally", async () => {
    expect(darkSeasonLengths).toEqual([10, 8, 8])
    expect(all).toHaveLength(26)
    expect(new Set(all.map(s => s.question)).size).toBe(26)
    let count = 0
    for (const [i, length] of darkSeasonLengths.entries()) {
      for (let episode = 1; episode <= length; episode++) {
        const bookmark = darkBookmark(i + 1, episode)!
        expect(normalizeBookmarkForWork("dark", { ...bookmark, label: "wrong" })).toEqual(bookmark)
        const data = buildWorldPayload("dark", bookmark, {})
        const scene = all[count++]
        expect(data.world).toBeNull()
        expect(data.darkScenes).toEqual(all.slice(0, count))
        expect(data.companionPrompts).toEqual(all.slice(0, count).slice(-3).reverse().map(s => s.question))
        if (count < all.length) expect(JSON.stringify(data)).not.toContain(all[count].hint)
        const result = await runAi({ workId: "dark", bookmark, feature: "companion", message: scene.question, preparedOnly: true })
        expect(result.mode).toBe("local")
        expect(result.reply).toContain(scene.reading)
      }
    }
  })

  it("hides later scenes even if a previous response is still in memory", () => {
    const html = renderToStaticMarkup(<DarkPath ready scenes={all} bookmark={darkBookmark(1, 4)!}
      onEdit={() => {}} onDiscuss={() => {}} />)
    expect(html).toContain(all[3].question)
    expect(html).not.toContain(all[4].label)
    expect(html).not.toContain(all[25].label)
  })
})
