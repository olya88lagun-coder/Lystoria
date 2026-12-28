import { test, vi, expect } from "vitest"
import { readFileSync, mkdirSync } from "node:fs"
import { renderToStaticMarkup } from "react-dom/server"
import { PrestigeFilmWorkspace } from "./prestige-film-workspace"
import { getWork } from "@/lib/works"
import { buildWorldPayload } from "@/lib/world-payload"
import { prestigeCompletedBookmark } from "@/lib/prestige-workspace"

const bookmark = prestigeCompletedBookmark()
vi.mock("@/lib/store", () => ({ useStore: () => ({ ready: true, state: { progress: {}, notes: [], chats: [] }, getProgress: () => ({ bookmark, status: "finished" }), patchProgress: vi.fn(), addNote: vi.fn() }) }))
vi.mock("@/lib/access-context", () => ({ useAccess: () => ({ canAccessDepth: () => true, status: "ok" }) }))
vi.mock("@/lib/work-world-context", () => ({ useWorkWorld: () => ({ ready: true, payload: buildWorldPayload("the-prestige", bookmark, { "the-prestige": { access: "owned", source: "test" } }) }) }))
vi.mock("./work-diary", () => ({ WorkDiary: () => null }))

test.skipIf(!process.env.PRESTIGE_SNAPSHOTS)("visual snapshots of isolated Prestige sections", async () => {
  const lib = "@playwright/test"
  const { chromium } = await import(/* @vite-ignore */ lib)
  const styles = ["listoria", "stage-2", "master-book", "school-book", "reading-edition", "inception-film", "master-reader", "reader-journey", "fox-room", "story-library", "master-book-world"].map(name => readFileSync("src/app/"+name+".css","utf8")).join("\n")
  const css = styles + readFileSync("src/components/prestige-world.css", "utf8")
  const reset = "*{margin:0;padding:0;box-sizing:border-box;border:0 solid}button,select,input,textarea{font:inherit;color:inherit;background:none}img,svg{display:block;max-width:100%;height:auto}a{color:inherit;text-decoration:none}html{--font-display:Georgia;--font-sans:Arial;font-family:Arial,sans-serif;line-height:1.5}.sr-only{position:absolute;clip-path:inset(50%);width:1px;height:1px}.flex{display:flex}.justify-end{justify-content:flex-end}.relative{position:relative}"
  const browser = await chromium.launch({ channel: "chrome" })
  const page = await browser.newPage({javaScriptEnabled:false})
  await page.route("**/*", (route: {abort():void}) => route.abort())
  mkdirSync("prestige-snapshots",{recursive:true})
  try {
    for (const tab of ["world","cast","timeline","ending","companion","atlas","quiz"]) {
      const markup = renderToStaticMarkup(<PrestigeFilmWorkspace work={getWork("the-prestige")!} initialTab={tab} />)
      const body = markup.replace(/\/api\/media\/((?:places|portraits|brand)\/[a-z0-9/-]+\.webp)/g, (_,src) => "data:image/webp;base64,"+readFileSync("content/media/"+src).toString("base64"))
      for (const width of [1440,390,320,768]) {
        await page.setViewportSize({width,height:width===1440?900:844})
        await page.setContent('<!doctype html><html lang="ru"><style>'+reset+css+'</style><div class="listoria-app illustrated-app"><main class="story-main">'+body+'</main></div></html>')
        const overflow = await page.locator("body").evaluate((body:HTMLElement) => [...body.querySelectorAll("button,select,h2,h3")].filter(el => el.clientWidth && el.scrollWidth > el.clientWidth + 2 && el.tagName!=="SELECT").map(el => el.textContent?.slice(0,36)))
        console.log("Measured",tab,width,JSON.stringify(overflow))
        await page.screenshot({path:"prestige-snapshots/"+tab+"-"+width+".jpeg", quality:75,fullPage:true})
        expect.soft(overflow).toEqual([])
      }
    }
  } finally { await browser.close() }
},90000)
