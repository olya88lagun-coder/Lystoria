import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, expect, it, vi } from "vitest"
import { resolveDiscussionTarget, type DiscussionTarget } from "@/lib/discussion-target"
import { prestigeCompletedBookmark } from "@/lib/prestige-workspace"
import { eugeneOneginWorld as onegin } from "@/lib/worlds/eugene-onegin"
import { masterAndMargaritaWorld as master } from "@/lib/worlds/master-and-margarita"
import { openOneginScenes } from "@/lib/worlds/onegin-scenes"
import { prestigeWorld } from "@/lib/worlds/prestige"
import { severanceWorld } from "@/lib/worlds/severance"
import { DiscussionDrawer, discussionReturnLabel } from "./discussion-drawer"
import { openReadingView } from "./reading-screens"

afterEach(() => { vi.unstubAllGlobals() })

it("returns from a hero or map to the exact stanza without changing the bookmark", () => {
  const location = new URL("https://lystoria.ru/work/eugene-onegin?tab=path&item=iii-letter")
  vi.stubGlobal("window", { location, history: {
    pushState: (_state: unknown, _title: string, href: URL) => { location.href = href.href },
  } })
  openReadingView("cast", "tatiana")
  expect(location.searchParams.get("item")).toBe("tatiana")
  openReadingView("atlas", "night-desk")
  openReadingView("path")
  expect(location.search).toBe("?tab=path&item=iii-letter")
  openReadingView("world")
  openReadingView("cast")
  expect(location.searchParams.has("pathItem")).toBe(false)
})

it.each([
  ["character", "К герою"], ["place", "К месту"], ["scene", "К сцене"],
] as const)("names the return action for a %s independently from the close control", (kind, label) => {
  const html = renderToStaticMarkup(<DiscussionDrawer label={discussionReturnLabel(kind)}
    className="moon-drawer" close={() => {}}>Тема</DiscussionDrawer>)
  expect(html).toContain(label)
  expect(html).toContain('aria-label="Закрыть беседу"')
})

it("checks each book scene against the saved chapter", () => {
  const chapter = (index: number) => ({ kind: "chapter" as const, index, label: "" })
  const letter = { kind: "scene" as const, id: "iii-letter" }
  expect(resolveDiscussionTarget(onegin, chapter(3), letter, openOneginScenes(3))?.label).toBe("Письмо")
  expect(resolveDiscussionTarget(onegin, chapter(2), letter, openOneginScenes(3))).toBeNull()
  const ponds = { kind: "scene" as const, id: "berlioz-and-ivan-manner" }
  expect(resolveDiscussionTarget(master, chapter(1), ponds)?.key).toBe("scene:berlioz-and-ivan-manner")
  expect(resolveDiscussionTarget(master, chapter(0), ponds)).toBeNull()
})

it("requires explicit confirmation for all three film subjects even at full runtime", () => {
  const finished = prestigeCompletedBookmark()
  const subjects: DiscussionTarget[] = [
    { kind: "character", id: "borden" }, { kind: "place", id: "stage" }, { kind: "scene", id: "diaries" },
  ]
  for (const target of subjects) {
    expect(resolveDiscussionTarget(prestigeWorld, { ...finished, label: "Остановился" }, target)).toBeNull()
    expect(resolveDiscussionTarget(prestigeWorld, finished, target)?.id).toBe(target.id)
  }
})

it("can revisit the first episode without opening anything after the viewing boundary", () => {
  const bookmark = { kind: "episode" as const, season: 1, episode: 4, label: "" }
  const scenes = severanceWorld.confusionNodes
  expect(scenes).toHaveLength(19)
  for (const [index, scene] of scenes.entries()) {
    const subject = resolveDiscussionTarget(severanceWorld, bookmark, { kind: "scene", id: scene.id })
    if (index < 4) expect(subject?.label).toBe(scene.title)
    else expect(subject).toBeNull()
  }
})
