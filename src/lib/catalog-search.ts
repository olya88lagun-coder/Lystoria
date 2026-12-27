import { catalogEntries, type CatalogEntry } from "./catalog"
import type { WorkKind } from "./types"

export type CatalogOrder = "title" | "newest" | "oldest"
export type CatalogFilters = { order?: CatalogOrder; query: string; genre: string; mood: string; level: "" | CatalogEntry["level"]; readyWorld?: boolean }
export type CatalogSearchParams = Record<string, string | string[] | undefined>

const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] ?? "" : value ?? ""

export function parseCatalogFilters(params: CatalogSearchParams = {}, kind?: WorkKind): CatalogFilters {
  const level = first(params.level)
  const order = first(params.sort)
  const entries = catalogEntries().filter(entry => entry.status === "live" && (!kind || entry.kind === kind))
  const genre = first(params.genre)
  const mood = first(params.mood)
  return { ...(order === "title" || order === "newest" || order === "oldest" ? { order } : {}), ...(first(params.ready) === "1" ? { readyWorld: true } : {}), query: first(params.q).slice(0, 200), genre: entries.some(entry => entry.genre === genre) ? genre : "", mood: entries.some(entry => entry.mood === mood) ? mood : "", level: (level === "card" || level === "guide" || level === "world") && entries.some(entry => entry.level === level) ? level : "" }
}

function normalized(value: string) {
  return value.normalize("NFKC").toLocaleLowerCase("ru").replace(/ё/g, "е").replace(/[^\p{L}\p{N}]+/gu, " ").trim()
}

export function filterCatalog(entries: CatalogEntry[], filters: Partial<CatalogFilters> & { kind?: WorkKind; status?: CatalogEntry["status"] } = {}) {
  const tokens = normalized(filters.query ?? "").split(" ").filter(Boolean)
  const results = entries.filter(entry => {
    const haystack = normalized(`${entry.title} ${entry.author ?? ""}`)
    return entry.status === (filters.status ?? "live") &&
      (!filters.readyWorld || entry.worldReadiness === "ready") &&
      (!filters.kind || entry.kind === filters.kind) &&
      (!filters.genre || entry.genre === filters.genre) &&
      (!filters.mood || entry.mood === filters.mood) &&
      (!filters.level || entry.level === filters.level) &&
      tokens.every(token => haystack.includes(token))
  })
  if (filters.order === "title") results.sort((a, b) => a.title.localeCompare(b.title, "ru", { numeric: true }))
  if (filters.order === "newest" || filters.order === "oldest") {
    const sign = filters.order === "newest" ? -1 : 1
    results.sort((a, b) => {
      if (!a.year || !b.year) return Number(Boolean(b.year)) - Number(Boolean(a.year))
      return sign * (a.year - b.year)
    })
  }
  return results
}

export function catalogFormatQuery(filters: CatalogFilters, kind?: WorkKind) {
  const params = Object.fromEntries(new URLSearchParams(catalogQuery(filters)))
  return catalogQuery(parseCatalogFilters(params, kind))
}

export function catalogQuery(filters: Partial<CatalogFilters>) {
  const params = new URLSearchParams()
  if (filters.query) params.set("q", filters.query)
  if (filters.genre) params.set("genre", filters.genre)
  if (filters.mood) params.set("mood", filters.mood)
  if (filters.level) params.set("level", filters.level)
  if (filters.readyWorld) params.set("ready", "1")
  if (filters.order) params.set("sort", filters.order)
  const value = params.toString()
  return value ? `?${value}` : ""
}
