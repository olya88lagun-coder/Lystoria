import type { WorkKind } from "@/lib/types"
import { works } from "@/lib/works"

/** Closed-world catalog card — live curated worlds + coming-soon teasers. */
export type CatalogEntry = {
  id: string
  kind: WorkKind
  title: string
  author?: string
  year?: number
  blurb: string
  coverTone: string
  coverSrc?: string
  /** Live = work with curated world; soon = teaser without world data. */
  status: "live" | "soon"
  /** Links into /work/[id] when live. */
  workId?: string
}

const SOON: CatalogEntry[] = [
  {
    id: "soon-got",
    kind: "series",
    title: "Игра престолов",
    author: "Д. Б. Уайсс, Д. Бениофф",
    year: 2011,
    blurb:
      "Многосезонный закрытый мир: дома, карты Вестероса и граница спойлера по SxxExx. В каталоге — следующим после эталона «Чернобыль».",
    coverTone: "from-[#1a1410] via-[#3d2a1c] to-[#8a6a3a]",
    status: "soon",
  },
  {
    id: "soon-tbbt",
    kind: "series",
    title: "Теория большого взрыва",
    author: "Чак Лорри, Билл Приди",
    year: 2007,
    blurb:
      "Длинный ситком как закрытый мир: персонажи, места квартиры и лаборатории, лёгкий тон собеседника без спойлеров сезонов вперёд.",
    coverTone: "from-[#102033] via-[#1e3a5c] to-[#c4a35a]",
    status: "soon",
  },
]

/** Live closed worlds from the shelf, plus curated «скоро» teasers. */
export function catalogEntries(): CatalogEntry[] {
  const live = works
    .filter((work) => work.hasWorld)
    .map(
      (work): CatalogEntry => ({
        id: `live-${work.id}`,
        kind: work.kind,
        title: work.title,
        author: work.author,
        year: work.year,
        blurb: work.synopsis ?? "Закрытый мир Эхо.",
        coverTone: work.coverTone ?? "from-[#1a3328] to-[#10241c]",
        coverSrc: work.coverSrc,
        status: "live",
        workId: work.id,
      })
    )

  return [...live, ...SOON]
}

export function liveClosedWorldIds(): string[] {
  return works.filter((w) => w.hasWorld).map((w) => w.id)
}
