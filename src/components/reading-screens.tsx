"use client"

import { useEffect, useRef, type ReactNode } from "react"
import { ArrowLeft } from "lucide-react"

const screens = [
  { id: "cover", label: "Обложка" },
  { id: "path", label: "Мой путь" },
  { id: "world", label: "Мир книги" },
  { id: "diary", label: "Дневник" },
] as const
type Screen = typeof screens[number]["id"]

// Older room, bookmark and note links still identify the corresponding tool.
export function readingRoute(tab?: string, from?: string | null): { screen: Screen; detail?: string } {
  const origin = screens.find(s => s.id === from)?.id
  switch (tab) {
    case "about": case "bookmark": case "path": return { screen: "path" }
    case "diary": case "records": case "dossier": case "journal": return { screen: "diary" }
    case "world": return { screen: "world" }
    case "companion": case "discuss": return { screen: origin ?? "path", detail: "companion" }
    case "cast": case "atlas": case "confusion": case "practice": case "quiz":
    case "scenes": case "context": case "voices": case "history": case "gallery":
    case "words": case "form": case "parallels": case "investigation":
      return { screen: origin ?? "world", detail: tab }
    default: return { screen: "cover" }
  }
}

export function openReadingView(tab: string, item?: string) {
  const url = new URL(window.location.href)
  const parent = readingRoute(url.searchParams.get("tab") ?? undefined, url.searchParams.get("from"))
  const detail = readingRoute(tab).detail
  const pathItem = parent.screen === "path" ? url.searchParams.get(parent.detail ? "pathItem" : "item") : null
  if (detail && parent.screen !== "cover") url.searchParams.set("from", parent.screen)
  else url.searchParams.delete("from")
  // A reader can revisit an earlier stanza without moving the saved chapter.
  if (detail && pathItem) url.searchParams.set("pathItem", pathItem)
  else url.searchParams.delete("pathItem")
  if (tab === "path" && parent.detail && !item && pathItem) item = pathItem
  url.searchParams.set("tab", tab)
  if (item) url.searchParams.set("item", item)
  else url.searchParams.delete("item")
  url.hash = ""
  if (url.href !== window.location.href) window.history.pushState(null, "", url)
  else window.scrollTo({ top: 0, behavior: "instant" })
}

export function ReadingScreens({ route, title, pages, detail, notices, item }: {
  route: ReturnType<typeof readingRoute>
  title: string
  pages: Record<Screen, ReactNode>
  detail: ReactNode
  notices: ReactNode
  item?: string | null
}) {
  const { screen, detail: tool } = route
  const active = tool ? `${tool}:${item ?? ""}` : screen
  const previous = useRef(active)
  const content = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (previous.current === active) return
    previous.current = active
    if (window.location.hash) return
    window.scrollTo({ top: 0, behavior: "instant" })
    content.current?.focus({ preventScroll: true })
  }, [active])

  return <>
    <nav className="reading-nav" aria-label="Разделы книги">
      <span>{title}</span>
      {screens.map(({ id, label }) => <a key={id} href={`?tab=${id}`} data-screen={id}
        aria-current={screen === id ? "page" : undefined}
        onClick={e => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
          e.preventDefault()
          openReadingView(id)
        }}>{label}</a>)}
    </nav>
    <div ref={content} className="reading-pages" tabIndex={-1}>
      {notices}
      {/* Keep drafts, the local quotation file and search state across visits. */}
      {screens.map(({ id, label }) => <section key={id} id={`reading-${id}`} aria-label={label}
        className={id === "cover" ? undefined : "master-sheet paper-surface"}
        hidden={screen !== id || Boolean(tool)}>{pages[id]}</section>)}
      {tool && <section className="master-sheet paper-surface reading-tool">
        <button className="reading-link reading-return" onClick={() => openReadingView(screen)}>
          <ArrowLeft size={17} />{screens.find(s => s.id === screen)?.label}
        </button>
        {detail}
      </section>}
    </div>
  </>
}
