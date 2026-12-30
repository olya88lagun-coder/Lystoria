import Link from "next/link"
import { ChapterSelect, HeroPeople } from "@/components/hero-people"
import s from "@/components/war-edition.module.css"
import h from "@/components/hero-edition.module.css"
import { publicMetadata } from "@/lib/public-metadata"
import { heroCharactersHref, lessonHref } from "@/lib/story-links"
import { getWork } from "@/lib/works"
import { guestFreeGrants } from "@/lib/guest-access"
import { buildWorldPayload } from "@/lib/world-payload"
import { heroMark, heroChapters, heroId } from "@/lib/hero-chapters"

const work = getWork(heroId)!
export const metadata = publicMetadata({
  path: heroCharactersHref,
  title: "Герои «Героя нашего времени» · Печорин и его окружение · Листория",
  description: "Кто рассказывает о Печорине? Портреты, семья Бэлы, знакомые на водах и встречи в Журнале Печорина. Выберите прочитанную повесть или запись.",
  work,
})

export default async function HeroDirectory({ searchParams }: {
  searchParams: Promise<{chapter?: string | string[]}>
}) {
  const { chapter } = await searchParams
  const parsed = typeof chapter === "string" && /^\d{1,2}$/.test(chapter) ? Number(chapter) : 2
  const index = parsed >= 1 && parsed <= heroChapters.length ? parsed : 2
  const data = buildWorldPayload(heroId, heroMark(index), guestFreeGrants())
  return <article className={s.edition + " " + h.book}>
    <Link href={"/work/" + heroId}>← К роману</Link>
    <h1>Печорин и его окружение</h1>
    <p>Выбор повести здесь меняет только справочник. Ваша закладка в романе сохранится.</p>
    <form className={h.position} action={heroCharactersHref} key={"position-" + index}>
      <ChapterSelect index={index} directory />
      <button className={s.primary}>Показать героев</button>
    </form>
    {index === 2 && <p>В «Бэле» мы знаем Печорина со слов Максима Максимыча. Его портрет появится при личной встрече в следующей повести.</p>}
    <HeroPeople key={"people-" + index} people={data.unlocked.characters} links={data.world?.relations ?? []}/>
    <footer className={s.actions}>
      <Link href={lessonHref(work.id)}>К уроку</Link>
      <Link href="/catalog/books/authors/mikhail-lermontov#history-hero-of-our-time">Об авторе и истории создания</Link>
    </footer>
  </article>
}
