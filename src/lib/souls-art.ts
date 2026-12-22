import type { WorldClientPayload } from "@/lib/world-payload-types"

export type SoulsShownImage = { src: string; alt: string; portrait: boolean }

export function soulsSceneImage(sceneId: string, data: WorldClientPayload): SoulsShownImage | undefined {
  const pages = data.soulsFocus ?? []
  const index = pages.findIndex(page => page.id === sceneId)
  if (index < 0) return undefined
  let previous: string | undefined
  let shown: SoulsShownImage | undefined
  for (let cursor = 0; cursor <= index; cursor++) {
    const page = pages[cursor]
    const src = page.image?.src
    const alt = page.image?.alt
    if (!src || !alt) continue
    shown = { src, alt, portrait: src.includes("/portraits/") }
    previous = src
  }
  void previous
  return shown
}

export function soulsChapterImage(chapter: number, data: WorldClientPayload): SoulsShownImage | undefined {
  const page = [...(data.soulsFocus ?? [])].reverse().find(item => item.chapter === chapter)
  return page ? soulsSceneImage(page.id, data) : undefined
}

/** How many reading scenes a bookmark has opened. Chapter 1 and 11 have three; the others have two. */
export function soulsOpenedSceneCount(chapter: number) {
  if (!Number.isInteger(chapter) || chapter < 1) return 0
  const last = Math.min(chapter, 11)
  let count = 0
  for (let index = 1; index <= last; index++) count += index === 1 || index === 11 ? 3 : 2
  return count
}
