import { expect, it, vi } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { StatsView } from "./stats-view"
import { WorkDossier } from "./work-dossier"
import { defaultState, defaultWorkProgress } from "@/lib/storage"
import { getWork } from "@/lib/works"
import type { Note } from "@/lib/types"

const fixture = vi.hoisted(() => ({ notes: [] as Note[] }))
vi.mock("@/lib/store", () => ({
  useStore: () => ({
    state: { ...defaultState, notes: fixture.notes },
    ready: true,
    getProgress: defaultWorkProgress,
    resetAll: vi.fn(),
    patchProgress: vi.fn(),
  }),
}))
vi.mock("@/lib/work-world-context", () => ({
  useWorkWorld: () => ({ ready: true, payload: null }),
}))

it("excludes trashed notes from taste and dossier counters and last-note text", () => {
  const work = getWork("master-and-margarita")!
  const bookmark = defaultWorkProgress(work.id).bookmark
  fixture.notes = [{
    id: "trashed", workId: work.id, bookmark,
    text: "This note is in the trash", createdAt: "2026-12-01T10:00:00Z",
    deletedAt: "2026-12-04T10:00:00Z",
  }]
  const taste = renderToStaticMarkup(<StatsView />)
  const dossier = renderToStaticMarkup(<WorkDossier work={work} bookmark={bookmark} />)
  expect(taste).toContain("<dt>Заметки</dt><dd>0</dd>")
  expect(dossier).toMatch(/Заметки<\/p><p[^>]*>0<\/p>/)
  for (const html of [taste, dossier]) expect(html).not.toContain("This note is in the trash")

  fixture.notes.push({ id: "active", workId: work.id, bookmark, text: "Visible note", createdAt: "2026-12-05T10:00:00Z" })
  expect(renderToStaticMarkup(<StatsView />)).toContain("<dt>Заметки</dt><dd>1</dd>")
})
