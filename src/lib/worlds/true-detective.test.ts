import { createHash } from "node:crypto"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { buildWorldPayload } from "@/lib/world-payload"
import {
  canOpenSeriesQuiz,
  getSeriesShell,
  isActiveInSeriesSeason,
  selectSeriesUnderstandingCheck,
} from "@/lib/series-shell"
import { getUnlockedWorld, getWorld, getWork } from "@/lib/worlds"
import { catalogEntries } from "@/lib/catalog"
import { freePersonalBetaWorldIds } from "@/lib/plans"

const ep = (season: number, episode: number) => ({
  kind: "episode" as const,
  season,
  episode,
  label: `S${String(season).padStart(2, "0")}E${String(episode).padStart(2, "0")}`,
})

const S1_LAYERS = new Set(["coast", "case", "time"])
const S2_LAYERS = new Set(["city", "corridor", "land"])

/** Hand-listed stills the world, shell, About chapters, and catalog cover reference. */
const TRUE_DETECTIVE_MEDIA = [
  "/brand/covers/true-detective.webp",
  "/atmospheres/true-detective-s1-hero.jpg",
  "/atmospheres/true-detective-s2-hero.jpg",
  "/portraits/true-detective/rust.jpg",
  "/portraits/true-detective/marty.jpg",
  "/portraits/true-detective/maggie.jpg",
  "/portraits/true-detective/gilbough.jpg",
  "/portraits/true-detective/papania.jpg",
  "/portraits/true-detective/tuttle.jpg",
  "/portraits/true-detective/ledoux.jpg",
  "/portraits/true-detective/errol.jpg",
  "/portraits/true-detective/ray.jpg",
  "/portraits/true-detective/ani.jpg",
  "/portraits/true-detective/paul.jpg",
  "/portraits/true-detective/frank.jpg",
  "/portraits/true-detective/jordan.jpg",
  "/portraits/true-detective/silhouette.jpg",
  "/places/true-detective/cane-field.jpg",
  "/places/true-detective/bayou-road.jpg",
  "/places/true-detective/state-cid.jpg",
  "/places/true-detective/hart-house.jpg",
  "/places/true-detective/interview-2012.jpg",
  "/places/true-detective/burned-church.jpg",
  "/places/true-detective/ledoux-lab.jpg",
  "/places/true-detective/carcosa.jpg",
  "/places/true-detective/vinci-yards.jpg",
  "/places/true-detective/rail-land.jpg",
  "/places/true-detective/caspere-house.jpg",
  "/places/true-detective/vinci-hall.jpg",
  "/places/true-detective/shootout-block.jpg",
  "/places/true-detective/club-room.jpg",
  "/places/true-detective/motel-room.jpg",
  "/places/true-detective/desert-edge.jpg",
  "/places/true-detective/fog.jpg",
  "/places/true-detective/s1-map.jpg",
  "/places/true-detective/s2-map.jpg",
  "/places/true-detective/s1-coast.jpg",
  "/places/true-detective/s1-case.jpg",
  "/places/true-detective/s1-time.jpg",
  "/places/true-detective/s2-city.jpg",
  "/places/true-detective/s2-corridor.jpg",
  "/places/true-detective/s2-land.jpg",
] as const

function referencedMediaSrcs(): string[] {
  const found = new Set<string>()
  const visit = (value: unknown) => {
    if (typeof value === "string") {
      if (
        value.startsWith("/portraits/") ||
        value.startsWith("/places/") ||
        value.startsWith("/atmospheres/") ||
        value.startsWith("/brand/covers/") ||
        value.startsWith("/covers/")
      ) {
        found.add(value)
      }
      return
    }
    if (Array.isArray(value)) {
      for (const item of value) visit(item)
      return
    }
    if (value && typeof value === "object") {
      for (const item of Object.values(value)) visit(item)
    }
  }
  visit(getWork("true-detective"))
  visit(getWorld("true-detective"))
  visit(getSeriesShell("true-detective"))
  return [...found]
}

describe("true detective anthology world", () => {
  it("registers a closed anthology world with sixteen episode guides", () => {
    const work = getWork("true-detective")
    expect(work?.hasWorld).toBe(true)
    expect(work?.kind).toBe("series")
    const shell = getSeriesShell("true-detective")!
    expect(shell.progressProfile).toBe("anthology")
    expect(shell.quizGate).toBe("endOfSeason")
    const guides = getWorld("true-detective")?.episodeGuides
    expect(guides?.length).toBe(16)
    expect(guides?.map((guide) => [guide.season, guide.episode])).toEqual([
      [1, 1],
      [1, 2],
      [1, 3],
      [1, 4],
      [1, 5],
      [1, 6],
      [1, 7],
      [1, 8],
      [2, 1],
      [2, 2],
      [2, 3],
      [2, 4],
      [2, 5],
      [2, 6],
      [2, 7],
      [2, 8],
    ])
    expect(guides?.every((guide) => guide.label.length > 8 && guide.hint.length > 20)).toBe(true)
    expect(guides?.[0]?.hint).not.toMatch(/Каркоз|Чилдресс|Леду|Велкоро|Винчи/)
    expect(guides?.[7]?.hint).not.toMatch(/Велкоро|Винчи|Семион/)
    expect(guides?.[8]?.hint).not.toMatch(/Коул|Харт|Каркоз/)
  })

  it("hides season-2 newcomers at S01E01 and keeps casts off each other's path", () => {
    const world = getWorld("true-detective")
    expect(world).toBeDefined()
    const early = getUnlockedWorld("true-detective", ep(1, 1))
    expect(early.characters.some((c) => c.id === "rust")).toBe(true)
    expect(early.characters.some((c) => c.id === "marty")).toBe(true)
    expect(early.characters.some((c) => c.id === "ray")).toBe(false)
    expect(early.characters.some((c) => c.id === "ani")).toBe(false)
    expect(early.characters.some((c) => c.id === "paul")).toBe(false)
    expect(early.characters.some((c) => c.id === "frank")).toBe(false)

    const openS2 = getUnlockedWorld("true-detective", ep(2, 1))
    expect(openS2.characters.some((c) => c.id === "ray")).toBe(true)
    expect(openS2.characters.some((c) => c.id === "ani")).toBe(true)

    const rust = world?.characters.find((c) => c.id === "rust")
    const ray = world?.characters.find((c) => c.id === "ray")
    expect(rust?.seasons).toBeUndefined()
    expect(ray?.seasons).toBeUndefined()
    expect(isActiveInSeriesSeason(rust!.unlockedAt, 2, rust?.seasons)).toBe(false)
    expect(isActiveInSeriesSeason(ray!.unlockedAt, 1, ray?.seasons)).toBe(false)
    expect(
      world?.characters.some((c) => c.seasons?.includes(1) && c.seasons.includes(2))
    ).toBe(false)
    expect(
      world?.places.some((p) => p.seasons?.includes(1) && p.seasons.includes(2))
    ).toBe(false)
  })

  it("pins places to the axes of the season that introduces them", () => {
    const world = getWorld("true-detective")
    const places = world?.places ?? []
    const seasonOf = (unlockedAt: { kind: string; season?: number }) =>
      unlockedAt.kind === "episode" ? unlockedAt.season : 0
    expect(places.length).toBeGreaterThanOrEqual(8)
    for (const place of places) {
      expect(place.map).toEqual({
        x: expect.any(Number),
        y: expect.any(Number),
      })
      const season = seasonOf(place.unlockedAt)
      if (season === 1) expect(S1_LAYERS.has(place.layer ?? "")).toBe(true)
      if (season === 2) expect(S2_LAYERS.has(place.layer ?? "")).toBe(true)
    }
    const early = getUnlockedWorld("true-detective", ep(1, 1))
    expect(early.places.some((p) => p.id === "carcosa")).toBe(false)
    expect(early.places.some((p) => p.layer === "city")).toBe(false)
    const finale = getUnlockedWorld("true-detective", ep(1, 8))
    expect(finale.places.some((p) => p.id === "carcosa")).toBe(true)
  })

  it("unlocks a late season-1 confusion node only after its source episode", () => {
    const world = getWorld("true-detective")
    const nodes = world?.confusionNodes ?? []
    expect(nodes.length).toBeGreaterThanOrEqual(20)
    const season1 = nodes.filter(
      (node) => node.unlockedAt.kind === "episode" && node.unlockedAt.season === 1
    )
    const season2 = nodes.filter(
      (node) => node.unlockedAt.kind === "episode" && node.unlockedAt.season === 2
    )
    expect(season1.length).toBeGreaterThanOrEqual(10)
    expect(season1.length).toBeLessThanOrEqual(14)
    expect(season2.length).toBeGreaterThanOrEqual(10)
    expect(season2.length).toBeLessThanOrEqual(14)
    expect(nodes.every((node) => (node.discussionQuestion ?? "").length > 10)).toBe(true)

    const late = nodes.find((node) => node.id === "s1-green-ears")
    expect(late?.unlockedAt).toEqual(expect.objectContaining({ kind: "episode", season: 1, episode: 7 }))
    const early = getUnlockedWorld("true-detective", ep(1, 1))
    expect(early.confusionNodes.some((node) => node.id === "s1-green-ears")).toBe(false)
    const before = getUnlockedWorld("true-detective", ep(1, 6))
    expect(before.confusionNodes.some((node) => node.id === "s1-green-ears")).toBe(false)
    const after = getUnlockedWorld("true-detective", ep(1, 7))
    expect(after.confusionNodes.some((node) => node.id === "s1-green-ears")).toBe(true)
    expect(after.confusionNodes.some((node) => node.id === "s2-three-badges")).toBe(false)
  })

  it("gates seasonal quizzes at each finale and redacts the mid-season check", () => {
    const shell = getSeriesShell("true-detective")!
    const world = getWorld("true-detective")
    expect(world).toBeDefined()
    expect(canOpenSeriesQuiz(shell, ep(1, 7))).toBe(false)
    expect(canOpenSeriesQuiz(shell, ep(1, 8))).toBe(true)
    expect(canOpenSeriesQuiz(shell, ep(2, 4))).toBe(false)
    expect(canOpenSeriesQuiz(shell, ep(2, 8))).toBe(true)

    const s1 = selectSeriesUnderstandingCheck(world!, ep(1, 8))
    expect(s1?.questions).toHaveLength(6)
    expect(s1?.questions.filter((q) => q.kind === "observation")).toHaveLength(4)
    expect(s1?.questions.filter((q) => q.kind === "reflection")).toHaveLength(2)
    expect(s1?.questions.every((q) => q.id.startsWith("s1-"))).toBe(true)
    expect(s1?.questions.map((q) => q.title).join(" ")).not.toMatch(/Велкоро|Винчи|Беззеридес|Семион/)

    expect(selectSeriesUnderstandingCheck(world!, ep(2, 4))).toBeUndefined()
    expect(selectSeriesUnderstandingCheck(world!, ep(1, 7))).toBeUndefined()

    const s2 = selectSeriesUnderstandingCheck(world!, ep(2, 8))
    expect(s2?.questions).toHaveLength(6)
    expect(s2?.questions.filter((q) => q.kind === "observation")).toHaveLength(4)
    expect(s2?.questions.filter((q) => q.kind === "reflection")).toHaveLength(2)
    expect(s2?.questions.every((q) => q.id.startsWith("s2-"))).toBe(true)

    const grant = {
      "true-detective": { access: "owned" as const, source: "personal-beta" as const },
    }
    const finale = buildWorldPayload("true-detective", ep(1, 8), grant)
    expect(finale.world?.understandingCheck?.questions[0]?.id.startsWith("s1-")).toBe(true)
    const mid = buildWorldPayload("true-detective", ep(2, 4), grant)
    expect(mid.world?.understandingCheck).toBeUndefined()
    const second = buildWorldPayload("true-detective", ep(2, 8), grant)
    expect(second.world?.understandingCheck?.questions[0]?.id.startsWith("s2-")).toBe(true)
  })

  it("marks both published seasons ready without adding them to the free beta", () => {
    expect(freePersonalBetaWorldIds()).not.toContain("true-detective")
    const entry = catalogEntries().find((item) => item.workId === "true-detective")
    expect(entry?.worldReadiness).toBe("ready")
    expect(entry?.freeMaterials).toBe(false)
    expect(entry?.coverage).toBe(
      "Сезоны 1–2 · 16 серий · два теста"
    )
    expect(entry?.materials).toEqual(
      expect.arrayContaining(["Идея и создание", "Проверка понимания"])
    )
    expect(entry?.blurb.length).toBeGreaterThan(40)
  })

  it("binds every quiz topicId to a confusion node", () => {
    const world = getWorld("true-detective")!
    const ids = new Set(world.confusionNodes.map((node) => node.id))
    const questions = (world.understandingChecks ?? []).flatMap((check) => check.questions)
    expect(questions.length).toBe(12)
    for (const question of questions) {
      expect(ids.has(question.topicId), `${question.id} → ${question.topicId}`).toBe(true)
    }
    const grant = {
      "true-detective": { access: "owned" as const, source: "personal-beta" as const },
    }
    for (const bookmark of [ep(1, 8), ep(2, 8)]) {
      const payload = buildWorldPayload("true-detective", bookmark, grant)
      for (const question of payload.world?.understandingCheck?.questions ?? []) {
        expect(
          payload.unlocked.confusionNodes.some((node) => node.id === question.topicId),
          question.topicId
        ).toBe(true)
      }
    }
  })

  it("does not name the next episode's evidence in the current episode", () => {
    const world = getWorld("true-detective")!
    const visible = [
      ...(world.episodeGuides ?? []).map((guide) => guide.hint),
      ...world.characters.map((character) => character.role),
      ...world.places.map((place) => place.note),
      ...world.confusionNodes.map((node) => `${node.summary} ${node.discussionQuestion ?? ""}`),
      ...world.relations.map((relation) => relation.relation),
    ].join("\n")
    const namedAhead = [
      "бумаги следующей серии",
      "Бумаги следующего вечера",
      "Папка культа",
      "вечеринку и бумаги следующих серий",
      "бумаг 1992 года эта комната",
      "Встреча с ними — ещё не эта серия",
      "серия ещё не сводит их в одной комнате",
      "дом покажет только в следующей серии",
      "сюда вернётся 2002",
    ]
    for (const phrase of namedAhead) {
      expect(visible, phrase).not.toContain(phrase)
    }
  })

  it("isolates both seasons at every bookmark, including chat and finale topics", () => {
    const grant = { "true-detective": { access: "owned" as const, source: "test" as const } }
    for (const season of [1, 2]) {
      for (let episode = 0; episode <= 8; episode++) {
        const data = buildWorldPayload("true-detective", ep(season, episode), grant)
        const w = data.world!
        expect(data.episodeGuides.filter(g => g.hint)).toHaveLength(episode)
        expect(data.unlocked.episodeGuides).toHaveLength(episode)
        for (const guide of data.episodeGuides) {
          expect(guide.season).toBe(season)
          if (guide.episode > episode) expect(guide.label).toMatch(/^S0[12]E0[1-8]$/)
        }
        for (const item of [...w.characters, ...w.places, ...w.relations, ...w.timeline,
          ...w.confusionNodes, ...data.unlocked.confusionNodes]) {
          expect(item.unlockedAt).toMatchObject({ season })
        }
        if (season === 1 && episode < 8) {
          expect(w.characters.some(c => c.name?.includes("Чилдресс"))).toBe(false)
        }
        if (episode > 0) {
          const event = w.timeline.find(t => t.unlockedAt.kind === "episode" && t.unlockedAt.episode === episode)!
          expect(event.label).toBeTruthy()
          const scene = w.confusionNodes.find(n => n.unlockedAt.kind === "episode" && n.unlockedAt.episode === episode)!
          expect(scene.imageSrc).toBeTruthy()
          expect(data.companionPrompts).toContain(w.confusionNodes.at(-1)!.title)
        }
        if (episode < 8) expect(w.understandingCheck).toBeUndefined()
        else for (const q of w.understandingCheck!.questions) {
          expect(w.confusionNodes.some(n => n.id === q.topicId)).toBe(true)
          expect(q.options.every(opt => opt.feedback.trim())).toBe(true)
          if (q.kind === "observation") expect(q.options.filter(o => o.id === q.correctId)).toHaveLength(1)
        }
      }
    }
  })

  it("ships every referenced still, including both season maps and chapter frames", () => {
    const mediaRoot = join(process.cwd(), "content/media")
    const referenced = referencedMediaSrcs()
    expect(referenced).toEqual(expect.arrayContaining([...TRUE_DETECTIVE_MEDIA]))
    for (const src of new Set([...TRUE_DETECTIVE_MEDIA, ...referenced])) {
      const file = join(mediaRoot, src.replace(/^\//, ""))
      expect(existsSync(file), src).toBe(true)
    }
  })

  it("skins both seasons with primary, secondary, ghost, and disabled treatments", () => {
    const css = readFileSync(join(process.cwd(), "src/app/inception-film.css"), "utf8")
    const start = css.indexOf("/* True Detective anthology skins */")
    expect(start).toBeGreaterThan(-1)
    const block = css.slice(start)
    expect(block).not.toMatch(/#995426|--sev-|--ch-|#a56539|#2a524a|#c4a574|#3a4a38/)
    for (const name of ["true-detective-series", "true-detective-s1", "true-detective-s2"]) {
      expect(block).toContain(`.${name} {`)
      expect(block).toContain(`.${name} .master-primary`)
      expect(block).toContain(`.${name} .master-secondary`)
      expect(block).toContain(`.${name} .master-text-button`)
      expect(block).toContain(`.${name} .master-primary:disabled`)
    }
    const token = (name: string, key: string) => {
      const body = block.match(new RegExp(`\\.${name} \\{([^}]+)\\}`))?.[1] ?? ""
      const value = body.match(new RegExp(`${key}:\\s*([^;]+)`))?.[1]?.trim()
      expect(value, `${name} ${key}`).toBeTruthy()
      return value!
    }
    expect(token("true-detective-s1", "--td-primary")).not.toBe(
      token("true-detective-s2", "--td-primary")
    )
    expect(token("true-detective-s1", "--td-accent")).not.toBe(
      token("true-detective-s2", "--td-accent")
    )
    expect(token("true-detective-series", "--td-primary")).toBeTruthy()
  })

  it("records sha256 and byte size for every true detective still", () => {
    const manifestPath = join(
      process.cwd(),
      "docs/art/2026-12-16-true-detective-art-manifest.json"
    )
    expect(existsSync(manifestPath)).toBe(true)
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as {
      assets: { output: string; bytes: number; sha256: string }[]
    }
    for (const src of TRUE_DETECTIVE_MEDIA) {
      const output = `content/media${src}`
      const asset = manifest.assets.find((item) => item.output === output)
      expect(asset, src).toBeTruthy()
      const bytes = readFileSync(join(process.cwd(), output))
      expect(asset!.bytes).toBe(bytes.length)
      expect(asset!.sha256).toBe(createHash("sha256").update(bytes).digest("hex"))
    }
  })
})
