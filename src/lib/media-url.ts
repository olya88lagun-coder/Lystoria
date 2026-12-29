// Replaced in #195 under the same filenames. The private media cache lasts seven days.
const portraitRevisions = new Set([
  "portraits/crime-and-punishment/pulcheria.webp",
  "portraits/crime-and-punishment/katerina.webp",
  "portraits/crime-and-punishment/lizaveta.webp",
  "portraits/crime-and-punishment/lebezyatnikov.webp",
  "portraits/crime-and-punishment/nikolai.webp",
  "portraits/crime-and-punishment/svidrigailov.webp",
])

/** Rewrite `/public` paths through the authenticated media route for hosted apps. */
export function mediaUrl(path: string | undefined | null): string | undefined {
  if (!path) return undefined
  if (
    path.startsWith("data:") ||
    path.startsWith("blob:") ||
    path.startsWith("http://") ||
    path.startsWith("https://")
  ) {
    return path
  }
  if (path.startsWith("/api/media/")) return path
  const normalized = path.startsWith("/") ? path.slice(1) : path
  const revision = portraitRevisions.has(normalized) ? "?v=195" : ""
  return `/api/media/${normalized}${revision}`
}
