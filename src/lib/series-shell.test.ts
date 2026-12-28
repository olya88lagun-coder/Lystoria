import { describe, expect, it } from "vitest"
import {
  canOpenSeriesQuiz,
  getSeriesShell,
  hasSeriesEpisodeProgress,
  resolveSeriesSection,
  selectSeriesUnderstandingCheck,
  seriesAxesPhrase,
  seriesCompletedBookmark,
  seriesEpisodeBookmark,
  seriesEpisodeFromBookmark,
  seriesSeasonCompletedBookmark,
  seriesSeasonCompletedLabel,
  filterSeriesRelationsForSeason,
  isActiveInSeriesSeason,
  isMultiSeasonSeriesProfile,
  isSeriesSeasonBoundary,
  resolveSeriesSeasonFloorPlanSrc,
  resolveSeriesSeasonSkinClass,
  resolveSeriesSeasonSpec,
  resolveSeriesSeasonWorldAxes,
  seriesSeasonScoped,
  seriesShellSections,
} from "@/lib/series-shell"
import type { UnderstandingQuestion, World } from "@/lib/types"

describe("series shell contract", () => {
  const shell = getSeriesShell("chernobyl")!

  it("registers Chernobyl as closedMini reference with four sections", () => {
    expect(shell.progressProfile).toBe("closedMini")
    expect(shell.quizGate).toBe("endOfSeries")
    expect(shell.seasons).toEqual([{ season: 1, episodeCount: 5, title: "Мини-сериал" }])
    expect(seriesShellSections.map((s) => s.id)).toEqual([
      "about",
      "world",
      "discuss",
      "records",
    ])
    expect(shell.about.still?.imageSrc).toMatch(/reactor-roof/)
    expect(shell.about.makingOf?.facts).toHaveLength(3)
    expect(shell.worldAxes.map((a) => a.id)).toEqual(["plant", "pripyat", "power"])
    expect(shell.about.credits?.years).toBe("2019")
    expect(shell.about.credits?.creator).toMatch(/Мейзин/)
    expect(shell.about.credits?.cast).toHaveLength(5)
    expect(shell.about.credits?.cast[0]).toEqual({
      actor: "Джаред Харрис",
      role: "Валерий Легасов",
    })
    expect(shell.floorPlanSrc).toBe("/places/chernobyl/floor-plan.jpg")
    expect("episodeChips" in shell.about).toBe(false)
  })

  it("maps Prestige-like tab aliases", () => {
    expect(resolveSeriesSection("cast")).toBe("world")
    expect(resolveSeriesSection("quiz")).toBe("discuss")
    expect(resolveSeriesSection("diary")).toBe("records")
  })

  it("gates quiz at end of series for closedMini Chernobyl", () => {
    expect(canOpenSeriesQuiz(shell, seriesEpisodeBookmark(shell, 4))).toBe(false)
    expect(canOpenSeriesQuiz(shell, seriesEpisodeBookmark(shell, 5))).toBe(true)
    expect(canOpenSeriesQuiz(shell, seriesCompletedBookmark(shell))).toBe(true)
    expect(
      canOpenSeriesQuiz(shell, { kind: "episode", season: 1, episode: 5, label: "any" })
    ).toBe(true)
  })

  it("supports longRunning endOfSeason gate without a second registered series", () => {
    const long = {
      ...shell,
      workId: "example-long",
      progressProfile: "longRunning" as const,
      quizGate: "endOfSeason" as const,
      seasons: [
        { season: 1, episodeCount: 10 },
        { season: 2, episodeCount: 8 },
      ],
    }
    expect(
      canOpenSeriesQuiz(long, { kind: "episode", season: 1, episode: 10, label: "S01E10" })
    ).toBe(true)
    expect(
      canOpenSeriesQuiz(long, { kind: "episode", season: 1, episode: 9, label: "S01E09" })
    ).toBe(false)
    expect(
      canOpenSeriesQuiz(long, { kind: "episode", season: 2, episode: 8, label: "S02E08" })
    ).toBe(true)
  })

  it("builds episode progress helpers for Chernobyl", () => {
    expect(hasSeriesEpisodeProgress(shell, seriesEpisodeBookmark(shell, 1))).toBe(true)
    expect(seriesEpisodeFromBookmark(shell, seriesCompletedBookmark(shell))).toBe(5)
    expect(seriesAxesPhrase(shell)).toBe("АЭС / Припять / Власть")
  })

  it("completes a chosen season for longRunning shells", () => {
    const long = {
      ...shell,
      workId: "example-long",
      progressProfile: "longRunning" as const,
      quizGate: "endOfSeason" as const,
      seasons: [
        { season: 1, episodeCount: 9 },
        { season: 2, episodeCount: 10 },
      ],
    }
    expect(seriesSeasonCompletedBookmark(long, 1)).toEqual({
      kind: "episode",
      season: 1,
      episode: 9,
      label: "S01E09",
    })
    const s2 = seriesSeasonCompletedBookmark(long, 2)
    expect(s2.kind).toBe("episode")
    if (s2.kind === "episode") expect(s2.episode).toBe(10)
  })

  it("registers Severance as longRunning endOfSeason shell", () => {
    const severance = getSeriesShell("severance")!
    expect(severance.progressProfile).toBe("longRunning")
    expect(severance.quizGate).toBe("endOfSeason")
    expect(severance.seasons.map((s) => [s.season, s.episodeCount])).toEqual([
      [1, 9],
      [2, 10],
    ])
    expect(severance.skinClass).toBe("severance-series")
    expect(severance.worldAxes.map((a) => a.id)).toEqual(["office", "outside", "company"])
    expect(severance.about.seasons?.map((s) => s.season)).toEqual([1, 2])
    expect(severance.about.seasons?.[0]?.images.length).toBeGreaterThanOrEqual(2)
    expect(severance.seasons.map((s) => s.year)).toEqual([2022, 2025])
    expect(severance.about.credits?.creator).toMatch(/Эриксон/)
    expect(severance.about.credits?.cast.length).toBeGreaterThanOrEqual(4)
    expect(severance.floorPlanSrc).toMatch(/floor-plan/)
    expect(getSeriesShell("chernobyl")?.floorPlanSrc).toBe(
      "/places/chernobyl/floor-plan.jpg"
    )
    expect(severance.copy.placesHeading).toMatch(/этаж/i)
    expect(canOpenSeriesQuiz(severance, seriesEpisodeBookmark(severance, 9, 1))).toBe(true)
    expect(canOpenSeriesQuiz(severance, seriesEpisodeBookmark(severance, 5, 2))).toBe(false)
    expect(canOpenSeriesQuiz(severance, seriesEpisodeBookmark(severance, 10, 2))).toBe(true)
    expect(seriesSeasonCompletedLabel(severance, 1)).toBe("Сезон 1 просмотрен")
    expect(seriesSeasonCompletedLabel(severance, 2)).toBe("Сезон 2 просмотрен")
    expect(
      isSeriesSeasonBoundary(
        { kind: "episode", season: 2, episode: 1, label: "S02E01" },
        1
      )
    ).toBe(false)
    expect(
      isSeriesSeasonBoundary(
        { kind: "episode", season: 2, episode: 1, label: "S02E01" },
        2
      )
    ).toBe(true)
    const markUnlock = { kind: "episode" as const, season: 1, episode: 1, label: "S01E01" }
    expect(isActiveInSeriesSeason(markUnlock, 2)).toBe(false)
    expect(isActiveInSeriesSeason(markUnlock, 2, [1, 2])).toBe(true)
    expect(
      isActiveInSeriesSeason(
        { kind: "episode", season: 2, episode: 1, label: "S02E01" },
        2
      )
    ).toBe(true)
  })

  it("selects per-season understanding checks without spilling S1 quiz into mid-S2", () => {
    const q = (id: string): UnderstandingQuestion => ({
      id,
      title: id,
      topicId: "t",
      kind: "reflection",
      options: [{ id: "a", text: "a", feedback: "f" }],
    })
    const world: Pick<World, "understandingCheck" | "understandingChecks"> = {
      understandingChecks: [
        {
          season: 1,
          unlockedAt: { kind: "episode", season: 1, episode: 9, label: "S01E09" },
          questions: [q("s1")],
        },
        {
          season: 2,
          unlockedAt: { kind: "episode", season: 2, episode: 10, label: "S02E10" },
          questions: [q("s2")],
        },
      ],
    }
    expect(
      selectSeriesUnderstandingCheck(world, {
        kind: "episode",
        season: 1,
        episode: 9,
        label: "S01E09",
      })?.questions[0]?.id
    ).toBe("s1")
    expect(
      selectSeriesUnderstandingCheck(world, {
        kind: "episode",
        season: 2,
        episode: 5,
        label: "S02E05",
      })
    ).toBeUndefined()
    expect(
      selectSeriesUnderstandingCheck(world, {
        kind: "episode",
        season: 2,
        episode: 10,
        label: "S02E10",
      })?.questions[0]?.id
    ).toBe("s2")
  })

  it("treats anthology as multi-season and resolves each season's visuals", () => {
    expect(isMultiSeasonSeriesProfile("anthology")).toBe(true)
    expect(isMultiSeasonSeriesProfile("longRunning")).toBe(true)
    expect(isMultiSeasonSeriesProfile("closedMini")).toBe(false)

    const anthology = {
      ...shell,
      workId: "example-anthology",
      progressProfile: "anthology" as const,
      skinClass: "td-shell",
      worldAxes: [{ id: "shell-axis", label: "Оболочка" }],
      floorPlanSrc: "/places/example/shell-plan.jpg",
      heroFallbackSrc: "/places/example/shell-hero.jpg",
      seasons: [
        {
          season: 1,
          episodeCount: 8,
          skinClass: "td-s1",
          worldAxes: [
            { id: "coast", label: "Побережье" },
            { id: "case", label: "Дело" },
          ],
          floorPlanSrc: "/places/example/s1-plan.jpg",
          heroFallbackSrc: "/places/example/s1-hero.jpg",
        },
        {
          season: 2,
          episodeCount: 8,
          skinClass: "td-s2",
          worldAxes: [{ id: "city", label: "Город" }],
          floorPlanSrc: "/places/example/s2-plan.jpg",
        },
      ],
    }

    expect(resolveSeriesSeasonSpec(anthology, 1).skinClass).toBe("td-s1")
    expect(resolveSeriesSeasonSpec(anthology, 2).floorPlanSrc).toBe(
      "/places/example/s2-plan.jpg"
    )
    expect(resolveSeriesSeasonSpec(anthology, 1).heroFallbackSrc).toBe(
      "/places/example/s1-hero.jpg"
    )
    expect(resolveSeriesSeasonSkinClass(anthology, 1)).toBe("td-s1")
    expect(resolveSeriesSeasonSkinClass(anthology, 2)).toBe("td-s2")
    expect(resolveSeriesSeasonWorldAxes(anthology, 1).map((axis) => axis.id)).toEqual([
      "coast",
      "case",
    ])
    expect(resolveSeriesSeasonWorldAxes(anthology, 2).map((axis) => axis.id)).toEqual([
      "city",
    ])
    expect(resolveSeriesSeasonFloorPlanSrc(anthology, 1)).toBe("/places/example/s1-plan.jpg")
    expect(resolveSeriesSeasonFloorPlanSrc(anthology, 2)).toBe("/places/example/s2-plan.jpg")

    const partial = {
      ...anthology,
      seasons: [
        { season: 1, episodeCount: 8 },
        {
          season: 2,
          episodeCount: 8,
          skinClass: "td-s2",
          worldAxes: [{ id: "city", label: "Город" }],
        },
      ],
    }
    expect(resolveSeriesSeasonSkinClass(partial, 1)).toBe("td-shell")
    expect(resolveSeriesSeasonWorldAxes(partial, 1).map((axis) => axis.id)).toEqual([
      "shell-axis",
    ])
    expect(resolveSeriesSeasonFloorPlanSrc(partial, 1)).toBe("/places/example/shell-plan.jpg")
    expect(resolveSeriesSeasonSkinClass(partial, 2)).toBe("td-s2")
    expect(resolveSeriesSeasonWorldAxes(partial, 2).map((axis) => axis.id)).toEqual(["city"])
    expect(resolveSeriesSeasonFloorPlanSrc(partial, 2)).toBe("/places/example/shell-plan.jpg")
    expect(resolveSeriesSeasonSpec(partial, 99).season).toBe(2)
  })

  it("scopes every multi-season profile and leaves a single-season closed mini unscoped", () => {
    expect(seriesSeasonScoped(shell)).toBe(false)
    expect(
      seriesSeasonScoped({
        ...shell,
        progressProfile: "anthology",
        seasons: [
          { season: 1, episodeCount: 8 },
          { season: 2, episodeCount: 8 },
        ],
      })
    ).toBe(true)
    expect(
      seriesSeasonScoped({
        ...shell,
        progressProfile: "longRunning",
        seasons: [
          { season: 1, episodeCount: 9 },
          { season: 2, episodeCount: 10 },
        ],
      })
    ).toBe(true)
    expect(
      seriesSeasonScoped({
        ...shell,
        progressProfile: "anthology",
        seasons: [{ season: 1, episodeCount: 8 }],
      })
    ).toBe(false)
  })

  it("keeps an earlier-season bond in a later long-running season when both ends stay active", () => {
    const carried = {
      from: "mark",
      to: "helly",
      relation: "напарники",
      unlockedAt: { kind: "episode" as const, season: 1, episode: 2, label: "S01E02" },
    }
    const active = new Set(["mark", "helly"])

    expect(filterSeriesRelationsForSeason("longRunning", [carried], active, 2)).toEqual([carried])
    expect(filterSeriesRelationsForSeason("longRunning", [carried], new Set(["mark"]), 2)).toEqual([])
  })

  it("never carries an earlier-season bond into a later anthology season", () => {
    const seasonOneBond = {
      from: "rust",
      to: "marty",
      relation: "партнёры",
      unlockedAt: { kind: "episode" as const, season: 1, episode: 1, label: "S01E01" },
    }
    const seasonTwoBond = {
      from: "ray",
      to: "ani",
      relation: "следствие",
      unlockedAt: { kind: "episode" as const, season: 2, episode: 1, label: "S02E01" },
    }
    const active = new Set(["rust", "marty", "ray", "ani"])

    expect(
      filterSeriesRelationsForSeason("anthology", [seasonOneBond, seasonTwoBond], active, 2)
    ).toEqual([seasonTwoBond])
  })

  it("registers True Detective as an anthology gated at the end of each season", () => {
    const td = getSeriesShell("true-detective")
    expect(td?.workId).toBe("true-detective")
    expect(td?.progressProfile).toBe("anthology")
    expect(td?.quizGate).toBe("endOfSeason")
    expect(td?.skinClass).toBe("true-detective-series")
    expect(td?.heroFallbackSrc).toBe("/atmospheres/true-detective-s1-hero.jpg")
    expect(td?.floorPlanSrc).toBe("/places/true-detective/s1-map.jpg")
    expect(td?.seasons).toEqual([
      {
        season: 1,
        episodeCount: 8,
        title: "Сезон 1",
        year: 2014,
        skinClass: "true-detective-s1",
        heroLead: expect.stringContaining("1995"),
        worldAxes: [
          { id: "coast", label: "Побережье" },
          { id: "case", label: "Дело" },
          { id: "time", label: "Время рассказа" },
        ],
        floorPlanSrc: "/places/true-detective/s1-map.jpg",
        heroFallbackSrc: "/atmospheres/true-detective-s1-hero.jpg",
      },
      {
        season: 2,
        episodeCount: 8,
        title: "Сезон 2",
        year: 2015,
        skinClass: "true-detective-s2",
        heroLead: expect.stringContaining("Винчи"),
        worldAxes: [
          { id: "city", label: "Город" },
          { id: "corridor", label: "Коридоры власти" },
          { id: "land", label: "Земельная сделка" },
        ],
        floorPlanSrc: "/places/true-detective/s2-map.jpg",
        heroFallbackSrc: "/atmospheres/true-detective-s2-hero.jpg",
      },
    ])
    expect(td && seriesSeasonScoped(td)).toBe(true)
    expect(td && canOpenSeriesQuiz(td, seriesEpisodeBookmark(td, 7, 1))).toBe(false)
    expect(td && canOpenSeriesQuiz(td, seriesEpisodeBookmark(td, 8, 1))).toBe(true)
    expect(td && canOpenSeriesQuiz(td, seriesEpisodeBookmark(td, 4, 2))).toBe(false)
    expect(td && canOpenSeriesQuiz(td, seriesEpisodeBookmark(td, 8, 2))).toBe(true)
    expect(td && seriesSeasonCompletedLabel(td, 1)).toBe("Сезон 1 просмотрен")
    expect(td && seriesSeasonCompletedLabel(td, 2)).toBe("Сезон 2 просмотрен")
  })

  it("resolves True Detective season skin, axes, and map independently", () => {
    const td = getSeriesShell("true-detective")
    expect(td).toBeDefined()
    if (!td) return
    expect(resolveSeriesSeasonSkinClass(td, 1)).toBe("true-detective-s1")
    expect(resolveSeriesSeasonSkinClass(td, 2)).toBe("true-detective-s2")
    expect(resolveSeriesSeasonWorldAxes(td, 1).map((axis) => axis.id)).toEqual([
      "coast",
      "case",
      "time",
    ])
    expect(resolveSeriesSeasonWorldAxes(td, 2).map((axis) => axis.label)).toEqual([
      "Город",
      "Коридоры власти",
      "Земельная сделка",
    ])
    expect(resolveSeriesSeasonFloorPlanSrc(td, 1)).toBe("/places/true-detective/s1-map.jpg")
    expect(resolveSeriesSeasonFloorPlanSrc(td, 2)).toBe("/places/true-detective/s2-map.jpg")
    expect(resolveSeriesSeasonSkinClass(td, 1)).not.toBe(resolveSeriesSeasonSkinClass(td, 2))
  })

  it("keeps True Detective season chapters free of finale spoilers", () => {
    const td = getSeriesShell("true-detective")
    expect(td).toBeDefined()
    if (!td) return
    expect(td.about.makingOf?.title).toBe("По обе стороны камеры")
    expect(td.about.makingOf?.body || td.about.makingOf?.facts?.length).toBeTruthy()
    expect(td.about.seasons).toHaveLength(2)
    expect(td.about.seasons?.map((chapter) => chapter.season)).toEqual([1, 2])
    expect(td.about.seasons?.every((chapter) => chapter.lead.length > 40)).toBe(true)
    expect(td.about.seasons?.every((chapter) => chapter.images.length >= 2)).toBe(true)
    const leads = [td.about.lead, ...(td.about.seasons ?? []).map((chapter) => chapter.lead)].join(
      "\n"
    )
    expect(leads).not.toMatch(
      /чайлдресс|childress|эррол|каркос|погиба|убит|пустын|каталист|catalyst/i
    )
    expect(td.copy.boundaryNote).toMatch(/сезон/i)
    expect(td.copy.boundaryNote).toContain("только из выбранного сезона")
    expect(td.copy.sourcesDisclaimer).toMatch(/HBO/)
    expect(td.about.sources?.some(s => s.url.includes("hbo.com/true-detective"))).toBe(true)
    expect(td.about.sources?.length).toBeGreaterThan(0)
  })

  it("gives True Detective a different cast on each season chapter", () => {
    const td = getSeriesShell("true-detective")
    expect(td).toBeDefined()
    if (!td) return
    const casts = (td.about.seasons ?? []).map((chapter) => chapter.credits?.cast ?? [])
    expect(casts).toHaveLength(2)
    expect(casts[0]?.length).toBeGreaterThanOrEqual(4)
    expect(casts[1]?.length).toBeGreaterThanOrEqual(4)
    expect(casts[0]).not.toEqual(casts[1])
    expect(casts[0]?.some((person) => person.role === "Раст Коул")).toBe(true)
    expect(casts[1]?.some((person) => person.role === "Рэй Велкоро")).toBe(true)
    const firstActors = new Set(casts[0]?.map((person) => person.actor))
    expect(casts[1]?.some((person) => firstActors.has(person.actor))).toBe(false)
  })
})
