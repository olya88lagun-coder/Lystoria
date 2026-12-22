import { existsSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { buildWorldPayload } from "./world-payload"
import { OneginEdition } from "@/components/onegin-edition"
import { StoreProvider } from "./store"
import { WorkWorldProvider } from "./work-world-context"
import { getWork } from "./works"

const id = "eugene-onegin"
const work = getWork(id)!
const edition = (index: number, screen: "cover" | "path" | "world" | "diary", item?: string) => renderToStaticMarkup(
  <StoreProvider><WorkWorldProvider work={work} bookmark={chapter(index)} depthOpen>
    <OneginEdition work={work} bookmark={chapter(index)} item={item}
      route={{ screen }} data={payload(index)} progress={null} notices={null} rating={null}
      world={null} conversation={null} ready saving={false} onChoose={() => {}} />
  </WorkWorldProvider></StoreProvider>)
const chapter = (index: number) => ({ kind: "chapter" as const, index, label: String(index) })
const payload = (index: number) => buildWorldPayload(id, chapter(index), { [id]: { access: "owned", source: "test" } })
const scenes = (index: number) => payload(index).oneginScenes ?? []

describe("Onegin stanza scenes", () => {
  it("opens four scenes per read chapter and hides later scenes after rollback", () => {
    expect(scenes(0)).toEqual([])
    for (const index of [1, 3, 6, 8, 3, 0]) {
      const open = scenes(index)
      expect(open).toHaveLength(index * 4)
      expect(open.every(scene => scene.chapter <= index)).toBe(true)
      if (index) expect(open.filter(scene => scene.chapter === index)).toHaveLength(4)
    }
  })

  it("gives every scene a personal question, a sourced line, a picture and one action", () => {
    const open = scenes(8)
    expect(new Set(open.map(scene => scene.id)).size).toBe(32)
    expect(new Set(open.map(scene => scene.question)).size).toBe(32)
    for (const scene of open) {
      expect(scene.question).toMatch(/\?$/)
      expect(scene.question).not.toMatch(/определите|докажите|найдите в тексте/i)
      expect(scene.line.length).toBeGreaterThan(8)
      expect(scene.locator).toMatch(/Глава /)
      expect(scene.source).toContain("0836-0" + scene.chapter + ".htm")
      expect(scene.image.src).toMatch(/^\/places\/eugene-onegin\/scenes\//)
      expect(existsSync(`content/media${scene.image.src}`), scene.image.src).toBe(true)
      expect(["pause", "detail", "choice", "views", "echo"]).toContain(scene.mode)
      expect(scene.choices).toHaveLength(2)
    }
    for (let index = 1; index < open.length; index++) {
      expect(open[index].image.src, open[index].id).not.toBe(open[index - 1].image.src)
    }
  })

  it("keeps the voice shift inside the bookmark and out of the zero chapter", () => {
    const early = JSON.stringify(payload(1))
    expect(early).not.toMatch(/другому отдана|Убит|письмо Татьяны|Я к вам пишу/)
    const views = scenes(8).filter(scene => scene.mode === "views")
    expect(views.length).toBeGreaterThanOrEqual(6)
    for (const scene of views) {
      expect(scene.views?.length).toBeGreaterThanOrEqual(2)
      for (const view of scene.views ?? []) {
        if (["onegin", "tatiana", "lenskii", "olga"].includes(view.id)) {
          expect(scenes(scene.chapter).some(item => item.id === scene.id)).toBe(true)
          const unlocked = payload(scene.chapter).unlocked.characters.map(person => person.id)
          expect(unlocked).toContain(view.id)
        }
      }
    }
    expect(scenes(5).some(scene => scene.views?.some(view => view.text.includes("Убит")))).toBe(false)
  })

  it("shows the current chapter scenes on the path and the hero history in the diary", () => {
    const data = payload(3)
    const html = edition(3, "path", "iii-letter")
    expect(html).toContain(data.oneginScenes!.find(scene => scene.id === "iii-letter")!.question)
    expect(html).toContain("Я к вам пишу")
    expect(edition(3, "path")).toContain(data.oneginScenes!.at(-1)!.question)
    expect(html).not.toContain("Но я другому отдана")
    const world = edition(3, "world")
    expect(world).toContain("Герои")
    expect(world).toContain("onegin-shelves")
    const diary = edition(3, "diary")
    expect(diary).toContain("Я и герои")
  })

  it("opens a collector cover on the winter picture with one question and one action", () => {
    const cover = edition(0, "cover")
    expect(cover).toContain('class="onegin-cover"')
    expect(cover).toContain("/api/media/brand/covers/eugene-onegin.webp")
    expect(cover).toContain("Александр Пушкин")
    expect(cover).toContain("Евгений")
    expect(cover).toContain("Онегин")
    expect(cover).toContain("Что говорит о человеке больше — первая мысль или то, как он поступил?")
    expect(cover).toContain("Начать знакомство")
    expect(cover).toContain("1833")
    expect(cover).toContain("8 глав")
    expect(cover).not.toContain("school-hero")
    expect(cover).not.toContain("Классика. Своими глазами")
    expect(cover).not.toContain("Библиотека")
    expect(cover).not.toContain("Материалы открываются по мере чтения")
    expect(cover).not.toContain("header-1536")
    const started = edition(3, "cover")
    expect(started).toContain("Продолжить")
    expect(started).toContain("Глава 3")
    expect(started).not.toContain("Начать знакомство")
    expect(existsSync("content/media/brand/covers/eugene-onegin.webp")).toBe(true)
    expect(work.coverSrc).toBe("/brand/covers/eugene-onegin.webp")
  })
})
