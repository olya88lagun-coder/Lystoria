"use client"

import { ArrowUpRight } from "lucide-react"
import type { ReactNode } from "react"
import { useAccess } from "@/lib/access-context"
import { mediaUrl } from "@/lib/media-url"
import { readingUnitLabel } from "@/lib/reading-editions"
import { useStore } from "@/lib/store"
import { getWork } from "@/lib/works"
import { useWorkWorld } from "@/lib/work-world-context"
import type { ChapterReflection } from "@/lib/world-payload-types"
import { ReadingReflection } from "./reading-reflection"

const work = getWork("master-and-margarita")!

// Public invitation: no names, quotes or events from the novel before chapter one.
const invitation = {
  chapter: 0,
  question: "Вы бы захотели узнать своё будущее?",
  context: "Представьте, что можно узнать одну подробность завтрашнего дня. Но забыть её уже не получится.",
  choices: [
    { label: "Да, чтобы успеть что-то изменить", response: "А если именно ваши попытки всё изменить и приведут к предсказанному? Вспомните об этом, когда начнёте читать." },
    { label: "Нет, пусть останется тайной", response: "Есть ли разница между предсказанием и предупреждением? Попробуйте провести эту границу в первой главе." },
  ],
} satisfies Omit<ChapterReflection, "placeId">

export function MasterOpening({ onRecords, onCharacter, children }: {
  onRecords: () => void
  onCharacter: (id: string) => void
  children: ReactNode
}) {
  const { getProgress } = useStore()
  const { bookmark } = getProgress(work.id)
  const { ready, payload } = useWorkWorld()
  const { canAccessDepth } = useAccess()
  if (bookmark.kind !== "chapter") return null
  const chapter = bookmark.index
  if (!chapter) {
    return <><ReadingReflection key={0} scene={invitation} work={work} bookmark={bookmark}
      label="До первой главы" onRecords={onRecords}
      illustration={{ src: `/places/${work.id}/header-1536.webp`, alt: "Москва. Вечер у пруда" }} />
      {children}</>
  }

  // The previous payload can still be present on the first render after a rewind.
  if (!ready || !canAccessDepth(work.id) || !payload?.depth ||
      payload.workId !== work.id || payload.reflection?.chapter !== chapter) return null

  const { reflection, unlocked } = payload
  const place = unlocked.places.find(p => p.id === reflection.placeId)
  const faces = new Set(unlocked.timeline
    .filter(event => event.unlockedAt.kind === "chapter" && event.unlockedAt.index === chapter)
    .flatMap(event => event.characterIds ?? []))
  const featured = payload.leaves?.at(-1)?.person
  if (featured) faces.add(featured)
  const people = unlocked.characters.filter(person => faces.has(person.id) && person.portrait?.imageSrc)
    .sort((a, b) => Number(b.id === featured) - Number(a.id === featured))

  return <>
    <ReadingReflection key={chapter} scene={reflection} work={work} bookmark={bookmark}
      label={readingUnitLabel(work.id, chapter)} onRecords={onRecords}
      illustration={place?.imageSrc ? { src: place.imageSrc, alt: place.name } : undefined} />
    {children}
    {people.length > 0 && <section className="edition-faces" aria-label="Герои рядом">
      <h2>В фокусе чтения</h2>
      <div>{people.map(person => <button key={person.id} onClick={() => onCharacter(person.id)}>
        <img src={mediaUrl(person.portrait?.imageSrc)} alt="" loading="lazy" />
        <span>{person.name} <ArrowUpRight size={18} aria-hidden="true" /></span>
      </button>)}</div>
    </section>}
  </>
}
