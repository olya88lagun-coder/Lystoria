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
  return `/api/media/${normalized}`
}
