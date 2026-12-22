import { describe, expect, it } from "vitest"
import { readFileSync, existsSync } from "node:fs"
import path from "node:path"
import { createHash } from "node:crypto"
import { renderToStaticMarkup } from "react-dom/server"
import { schoolEditions, schoolModuleIds } from "./school-editions"
import { getAuthor } from "./authors"
import { getClassicEducation, getWorld } from "./worlds"
import { filterClassicEducation } from "./classic-education"
import { stanzaRhymes, stanzaStress, stanzaSvg } from "./stanza-analysis"
import { SchoolParallels } from "@/components/school-parallels"
import { SchoolAtlasMap } from "@/components/school-atlas-map"
import { buildAtlasPins } from "./atlas"
import { SchoolStanzaLab } from "@/components/school-stanza-lab"
import sitemap from "@/app/sitemap"
import { works } from "./works"
import { authors } from "./authors"

const ch = (index: number) => ({ kind: "chapter" as const, index, label: `Глава ${index}` })
const manifest = JSON.parse(readFileSync("docs/art/2026-12-12-school-literature-art-manifest.json", "utf8"))

describe("school edition acceptance infrastructure", () => {
  for (const [id, edition] of Object.entries(schoolEditions)) {
    it(`${id}: has all twelve known modules and reasons for disabled modules`, () => {
      expect(edition.modules.map(module => module.id)).toEqual([...schoolModuleIds])
      expect(new Set(edition.modules.map(module => module.id)).size).toBe(12)
      expect(edition.modules.filter(module => !module.enabled).every(module => module.reason)).toBe(true)
      expect(edition.hero.gate).toBe(0)
      expect(existsSync(path.join("content/media", edition.hero.path))).toBe(true)
      expect(getAuthor(edition.authorId)).toBeTruthy()
      expect(getWorld(id)?.chapterGuides).toHaveLength(edition.chapters)
      const edu = getClassicEducation(id)!
      expect(edu.glossary.length).toBeGreaterThanOrEqual(12)
      expect((edu.quiz?.questions ?? getWorld(id)?.understandingCheck?.questions ?? []).length).toBeGreaterThan(0)
      expect([...edu.eraGuide, ...edu.creationStory].every(card => card.source?.url.startsWith("https://"))).toBe(true)
      expect(edu.study?.debates.every(debate => debate.source.url.startsWith("https://") && debate.positions.every(position => position.argument.length > 0))).toBe(true)
    })
    it(`${id}: never serializes future excerpts, scene files or interpretations at any chapter`, () => {
      const raw = getClassicEducation(id)!
      for (let chapter = 0; chapter <= edition.chapters; chapter++) {
        const open = filterClassicEducation(raw, ch(chapter), { lastChapterIndex: edition.chapters })
        const json = JSON.stringify(open)
        for (const scene of raw.study!.scenes) {
          if (chapter < scene.chapter) {
            expect(open.study!.scenes.some(item => item.id === scene.id)).toBe(false)
            if (scene.imageSrc) expect(json).not.toContain(scene.imageSrc)
          } else if (chapter < scene.interpretationChapter) expect(open.study!.scenes.find(item => item.id === scene.id)?.interpretation).toBe("")
        }
        for (const parallel of open.study!.parallels) for (const side of [parallel.a, parallel.b]) {
          if (side.chapter > chapter) expect(Object.keys(side).sort()).toEqual(["chapter", "locked"])
          else expect(side.locked).not.toBe(true)
        }
        if (chapter < edition.chapters) expect(open.quiz).toBeNull()
      }
    })
  }
  it("keeps new illustrations and public social images byte-identical to the reviewed manifest", async () => {
    const { default: sharp } = await import("sharp")
    expect(manifest.assets).toHaveLength(9)
    for (const asset of [...manifest.assets, ...manifest.og]) {
      const buffer = readFileSync(asset.path)
      expect(createHash("sha256").update(buffer).digest("hex")).toBe(asset.sha256)
      const meta = await sharp(buffer).metadata()
      expect([meta.width, meta.height]).toEqual([asset.width, asset.height])
      expect(buffer.length).toBe(asset.bytes)
    }
    const registry = JSON.parse(readFileSync("public/og-files.json", "utf8"))
    for (const asset of manifest.og) expect(registry.files[asset.work]).toMatchObject({ path: asset.url, width: 1200, height: 630, sha256: asset.sha256, gate: 0 })
    expect(manifest.assets.filter((asset: { work: string }) => asset.work === "eugene-onegin")).toHaveLength(6)
  })
  it("exports the selected stanza layer, including rhythm, with XML escaped and source included", () => {
    const lines = getClassicEducation("eugene-onegin")!.stanzaLesson!.reveal!.lines
    expect(lines).toHaveLength(14)
    expect(stanzaRhymes).toBe("AbAbCCddEffEgg")
    expect(stanzaStress[1]).not.toContain(6)
    for (const view of ["rhyme", "meter", "thought"] as const) {
      const svg = stanzaSvg(lines, view)
      expect(svg).toContain("https://rvb.ru/pushkin")
      expect(svg).not.toMatch(/<script|<foreignObject|href=/)
    }
    expect(stanzaSvg(lines, "meter", 1)).toContain("Выбрана строка 2")
    expect(stanzaSvg(lines, "meter")).toContain('text-decoration="underline"')
    expect(stanzaSvg(["<&"], "rhyme")).toContain("&lt;&amp;")
    const html = renderToStaticMarkup(<SchoolStanzaLab lesson={getClassicEducation("eugene-onegin")!.stanzaLesson!} />)
    expect(html).toContain("Ритм и размер")
    expect(html.match(/class="school-line-number"/g)).toHaveLength(14)
  })
  it("renders an independently locked column without future labels or excerpt", () => {
    const edu = filterClassicEducation(getClassicEducation("eugene-onegin")!, ch(3))
    const letters = edu.study!.parallels.find(item => item.id === "letters")!
    expect(letters.b).toEqual({ locked: true, chapter: 8 })
    const html = renderToStaticMarkup(<SchoolParallels parallels={[letters]} />)
    expect(html).toContain("Другая сторона пока закрыта")
    expect(html).not.toContain("И предаюсь моей судьбе")
    expect(html).not.toContain("Онегин пишет Татьяне")
  })
  it("builds unique real catalog and author URLs without private pages or invented timestamps", () => {
    const entries = sitemap()
    const urls = entries.map(entry => entry.url)
    expect(new Set(urls).size).toBe(urls.length)
    for (const work of works) expect(urls).toContain(`https://lystoria.ru/work/${work.id}`)
    for (const author of authors) expect(urls).toContain(`https://lystoria.ru/catalog/books/authors/${author.id}`)
    expect(urls.some(url => /\/room|\/diary|\/plans|\/api/.test(url))).toBe(false)
    expect(entries.every(entry => !entry.lastModified)).toBe(true)
  })
})

describe("school atlas safety", () => {
  it("shows the painted Anna atlas and keeps later places behind the bookmark", () => {
    const world = getWorld("anna-karenina")!
    const early = buildAtlasPins(world, ch(1)).filter(pin => pin.unlocked)
    const html = renderToStaticMarkup(<SchoolAtlasMap workId={world.workId} places={early} labels={world.layerLabels ?? {}} onSelect={() => {}} />)
    expect(html).toContain("/places/anna-karenina/map-atlas.webp")
    expect(html).toContain("data-literary-map=\"illustrated\"")
    expect(html).toContain("Художественная карта")
    expect(html).not.toContain("Литературная схема")
    expect(html).toContain("Дом Облонских")
    expect(html).not.toContain("Обираловка")
    expect(existsSync("content/media/places/anna-karenina/map-atlas.webp")).toBe(true)
    const pins = buildAtlasPins(world, ch(239)).filter(pin => pin.unlocked)
    expect(pins).toHaveLength(16)
  })

  it("keeps the Pride map visible before reading while place illustrations unlock with chapters", () => {
    const world = getWorld("pride-and-prejudice")!
    const preview = renderToStaticMarkup(<SchoolAtlasMap workId={world.workId} places={[]} labels={world.layerLabels ?? {}} onSelect={() => {}} />)
    expect(preview).toContain("/places/pride-and-prejudice/map.png")
    expect(preview).not.toContain("school-map-pin")
    expect(existsSync("content/media/places/pride-and-prejudice/map.png")).toBe(true)
    expect(world.places).toHaveLength(6)
    for (const place of world.places) {
      expect(place.imageSrc).toBeTruthy()
      expect(existsSync(path.join("content/media", place.imageSrc!.slice(1)))).toBe(true)
    }
  })

  it("renders the chapter-zero diagram without story labels and has separated 44px marker targets", () => {
    const empty = renderToStaticMarkup(<SchoolAtlasMap workId="eugene-onegin" places={[]} labels={{}} onSelect={() => {}} />)
    expect(empty).toContain("Литературная схема")
    expect(empty).not.toContain("school-map-pin")
    for (const id of Object.keys(schoolEditions)) {
      const world = getWorld(id)!
      const pins = buildAtlasPins(world, ch(schoolEditions[id as keyof typeof schoolEditions].chapters)).filter(pin => pin.unlocked)
      // At its minimum 600×420 board size no two 44px hit areas intersect.
      for (let i = 0; i < pins.length; i++) for (let j = i + 1; j < pins.length; j++) {
        expect(Math.abs(pins[i].x - pins[j].x) * 6 >= 44 || Math.abs(pins[i].y - pins[j].y) * 4.2 >= 44).toBe(true)
      }
      const early = buildAtlasPins(world, ch(1)).filter(pin => pin.unlocked && pin.name)
      const html = renderToStaticMarkup(<SchoolAtlasMap workId={id} places={early} labels={world.layerLabels ?? {}} onSelect={() => {}} />)
      expect(html).not.toMatch(/winter-clearing|Память после|Квартира № 50/)
    }
  })
})
