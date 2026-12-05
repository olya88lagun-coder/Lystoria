import type { Bookmark } from './types'

/** Public runtime follows Paramount; explicit confirmation is the spoiler permission. */
export const interstellarCompletedBookmark = (): Bookmark => ({kind:'timecode',seconds:168*60,label:'Фильм просмотрен'})
export const canOpenInterstellarAnalysis = (bookmark: Bookmark) => bookmark.kind==='timecode' && bookmark.label==='Фильм просмотрен' && bookmark.seconds>=168*60
