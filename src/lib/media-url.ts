// Replaced files keep their paths on disk. Refresh only those cached URLs.
const portraitRevisions = new Set([
  "portraits/crime-and-punishment/pulcheria.webp",
  "portraits/crime-and-punishment/katerina.webp",
  "portraits/crime-and-punishment/lizaveta.webp",
  "portraits/crime-and-punishment/lebezyatnikov.webp",
  "portraits/crime-and-punishment/nikolai.webp",
  "portraits/crime-and-punishment/svidrigailov.webp",
])

const potterBookRevisions = new Set([
  "portraits/harry-potter-book/petunia.webp",
  "portraits/harry-potter-book/arthur.webp",
  "portraits/harry-potter-book/firenze.webp",
  "portraits/harry-potter-book/quirrell.webp",
  "portraits/harry-potter-book/james.webp",
  "portraits/harry-potter-book/lily.webp",
  "portraits/harry-potter-book/vernon.webp",
])

const oneginRevisions = new Set([
  "portraits/eugene-onegin/onegin.webp",
  "portraits/eugene-onegin/tatiana.webp",
  "portraits/eugene-onegin/lenskii.webp",
  "portraits/eugene-onegin/olga.webp",
  "places/eugene-onegin/scenes/ii-friends.webp",
  "places/eugene-onegin/scenes/iii-night.webp",
  "places/eugene-onegin/scenes/iv-refuse.webp",
  "places/eugene-onegin/scenes/v-revenge.webp",
  "places/eugene-onegin/scenes/vi-poem.webp",
  "places/eugene-onegin/scenes/vi-shot.webp",
  "places/eugene-onegin/scenes/vii-moscow.webp",
  "places/eugene-onegin/scenes/viii-changed.webp",
  "places/eugene-onegin/scenes/viii-answer.webp",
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
  const revision = portraitRevisions.has(normalized) ? "?v=195"
    : /^portraits\/flowers-for-algernon\/(fay|rose|matt)\.webp$/.test(normalized) ? "?v=algernon-2"
    : potterBookRevisions.has(normalized) ? "?v=potter-book-2"
    : oneginRevisions.has(normalized) ? "?v=onegin-2"
    : normalized.startsWith("portraits/nineteen-eighty-four/") ? "?v=orwell-2"
    : normalized.startsWith("portraits/jane-eyre/") ? "?v=jane-2" : ""
  return `/api/media/${normalized}${revision}`
}
