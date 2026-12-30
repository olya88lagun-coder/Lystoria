import Link from "next/link"
import { WarDirectory } from "@/components/war-people"
import s from "@/components/war-edition.module.css"
import { publicMetadata } from "@/lib/public-metadata"
import { warCharactersHref, lessonHref } from "@/lib/story-links"
import { getWork } from "@/lib/works"
import { guestFreeGrants } from "@/lib/guest-access"
import { buildWorldPayload } from "@/lib/world-payload"
import { warMark, warChapters } from "@/lib/war-chapters"

const work = getWork("war-and-peace")!
export const metadata = publicMetadata({
  path: warCharactersHref,
  title: "Герои «Войны и мира» — семьи, имена и связи · Листория",
  description: "Как связаны Ростовы, Болконские и Курагины? Выберите главу и рассмотрите портреты, родственные связи и встречи героев в уже прочитанной части романа.",
  work,
})

export default async function WarCharactersPage({ searchParams }: {
  searchParams: Promise<{ chapter?: string | string[] }>
}) {
  const { chapter } = await searchParams
  const n = typeof chapter === "string" && /^\d{1,3}$/.test(chapter) ? Number(chapter) : 1
  const index = n > 0 && n <= warChapters.length ? n : 1
  const data = buildWorldPayload(work.id, warMark(index), guestFreeGrants())
  return <article className={s.edition}>
    <Link href="/work/war-and-peace">К роману</Link>
    <h1>Герои «Войны и мира»</h1>
    <p>Откройте портрет, чтобы перейти от героя к его близким. Выбор главы здесь меняет только справочник. Закладка в книге сохранится.</p>
    <WarDirectory key={index} index={index} people={data.unlocked.characters} links={data.world?.relations ?? []} />
    <footer className={s.actions}>
      <Link href={lessonHref(work.id)}>К уроку</Link>
      <Link href="/catalog/books/authors/leo-tolstoy#history-war-and-peace">Об авторе и истории создания</Link>
    </footer>
  </article>
}
