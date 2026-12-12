import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { parseReadingPosition, readingPositionNote } from "./reading-position"
import { getClassicEducation } from "./worlds"
import { SchoolReadingPath } from "@/components/school-book-chrome"
import { SchoolStanzaLab } from "@/components/school-stanza-lab"
import { filterClassicEducation } from "./classic-education"

describe("personal reading draft recovery", () => {
  it("keeps late questions in storage without requiring them in the current open slice", () => {
    const stored = parseReadingPosition(JSON.stringify({ selectedId: "final-answer", drafts: { narrator: "Ранняя мысль", "final-answer": "Моя финальная мысль", invalid: 42, "__proto__": "ignored" } }))
    expect(stored.drafts).toEqual({ narrator: "Ранняя мысль", "final-answer": "Моя финальная мысль" })
    const open = filterClassicEducation(getClassicEducation("eugene-onegin")!, { kind: "chapter", index: 1, label: "Глава 1" })
    expect(open.study!.debates.find(debate => debate.id === stored.selectedId)).toBeUndefined()
    expect(stored.drafts[open.study!.debates[0].id]).toBe("Ранняя мысль")
  })
  it("handles empty/invalid shapes and lets the UI report corrupt JSON without silently overwriting it", () => {
    expect(parseReadingPosition(null)).toEqual({ selectedId: "", drafts: {} })
    expect(parseReadingPosition("[]").drafts).toEqual({})
    expect(() => parseReadingPosition("{broken")).toThrow()
    expect(parseReadingPosition('{"selectedId":"<script>","drafts":{"<script>":"x","valid-id":"свой текст"}}')).toEqual({ selectedId: "", drafts: { "valid-id": "свой текст" } })
  })
  it("exports the chosen question, reader's text and deduplicated sources without copying someone else's position", () => {
    const debate = getClassicEducation("eugene-onegin")!.study!.debates.find(item => item.id === "dream-readings")!
    const note = readingPositionNote(debate, "  Моя собственная мысль.  ")
    expect(note).toContain(debate.question)
    expect(note).toContain("Моя собственная мысль.")
    expect(note).toContain(debate.source.url)
    expect(note.match(/https:\/\/feb-web.ru/g)).toHaveLength(1)
    expect(note).not.toContain(debate.positions[0].argument)
  })
})

describe("visible labels remain part of accessible button names", () => {
  function check(html: string) {
    const decode = (text: string) => text.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    const normalize = (text: string) => decode(text).replace(/\s+/g, " ").trim().toLocaleLowerCase("ru")
    const buttons = [...html.matchAll(/<button\b[^>]*aria-label="([^"]*)"[^>]*>([\s\S]*?)<\/button>/g)]
    expect(buttons.length).toBeGreaterThan(0)
    for (const [, name, content] of buttons) {
      const visible = normalize(content.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]*>/g, ""))
      expect(normalize(name), visible).toContain(visible)
    }
  }
  it("works before reading, at a current chapter and for the epilogue", () => {
    for (const chapter of [0, 2, 33]) check(renderToStaticMarkup(<SchoolReadingPath workId="master-and-margarita" chapter={chapter} max={33} guides={[]} onChoose={() => {}} onExplore={() => {}} />))
  })
  it("keeps the poem, number and rhyme letter contiguous in the accessible name", () => {
    check(renderToStaticMarkup(<SchoolStanzaLab lesson={getClassicEducation("eugene-onegin")!.stanzaLesson!} />))
  })
})
