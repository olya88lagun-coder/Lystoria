import type { Bookmark } from './types'
export const harryCompletedBookmark = (): Bookmark => ({ kind: 'timecode', seconds: 152 * 60, label: 'Фильм просмотрен' })
export const canOpenHarryAnalysis = (bookmark: Bookmark) => bookmark.kind === 'timecode' && bookmark.label === 'Фильм просмотрен' && bookmark.seconds >= 152 * 60
