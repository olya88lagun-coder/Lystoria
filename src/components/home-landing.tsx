import Link from "next/link"
import { ArrowUpRight, BookOpen, Clapperboard, MessagesSquare, NotebookPen, Tv, Users } from "lucide-react"
import { BookCover } from "./book-cover"
import { DailyWordCard } from "./daily-word-card"
import { FoxSample } from "./fox-sample"
import { HomeContinue } from "./home-continue"
import { catalogEntries } from "@/lib/catalog"
import { getWork } from "@/lib/works"

const formats = [
  { kind: "book", href: "/catalog/books", title: "Книги", description: "Вспомните героев и разберите главу.", workId: "master-and-margarita", Icon: BookOpen },
  { kind: "film", href: "/catalog/films", title: "Фильмы", description: "Обсудите детали и смысл финала.", workId: "harry-potter-film", Icon: Clapperboard },
  { kind: "series", href: "/catalog/series", title: "Сериалы", description: "Вспомните события перед новой серией.", workId: "friends", Icon: Tv },
] as const

export function HomeLanding() {
  const available = catalogEntries().filter(entry => entry.status === "live")
  const example = getWork("master-and-margarita")!
  return (
    <div className="landing-page paper-surface">
      <section className="landing-hero" aria-labelledby="landing-title">
        <div className="landing-hero-art" aria-hidden="true" />
        <HomeContinue />
      </section>
      <div className="landing-body">
        <section className="landing-formats" aria-labelledby="formats-title">
          <div className="landing-section-heading"><div><p className="story-kicker">Каталог Листории</p><h2 id="formats-title">С какой истории начнём?</h2></div><Link href="/catalog" className="story-text-link">Весь каталог</Link></div>
          <div className="landing-format-list">
            {formats.map(({ kind, href, title, description, workId, Icon }) => <Link href={href} className="landing-format" key={kind}>
              <div className="landing-format-top"><Icon size={28} strokeWidth={1.4} aria-hidden="true" /><ArrowUpRight size={20} aria-hidden="true" /></div>
              <h3>{title}</h3><p>{description}</p>
              <span>{available.filter(entry => entry.kind === kind).length} в каталоге</span>
              <div className="landing-format-cover" aria-hidden="true"><BookCover title={getWork(workId)!.title} coverSrc={getWork(workId)!.coverSrc} tone={getWork(workId)!.coverTone ?? ""} compact /></div>
            </Link>)}
          </div>
          <p className="landing-small-print">Библиотека растёт постепенно. Для каждой истории мы указываем, какие материалы уже подготовлены.</p>
        </section>

        <section id="example" className="landing-example" aria-labelledby="example-title">
          <div className="landing-example-visual"><BookCover title={example.title} coverSrc={example.coverSrc} tone={example.coverTone ?? ""} compact /></div>
          <FoxSample />
        </section>

        <section className="landing-features" aria-labelledby="features-title">
          <div><p className="story-kicker">Больше, чем прочитать или посмотреть</p><h2 id="features-title">Останьтесь с историей<br />ещё немного</h2><Link href="/about" className="story-text-link">Как устроена Листория</Link></div>
          <div className="landing-feature-list">
            <article><MessagesSquare aria-hidden="true" /><div><h3>Обсудить с лисом</h3><p>Задавайте вопросы, делитесь впечатлениями и разбирайте мотивы героев в подготовленных историях.</p></div></article>
            <article><Users aria-hidden="true" /><div><h3>Разобраться в истории</h3><p>Герои, их связи, места и пояснения открываются по мере продвижения в подготовленном мире.</p></div></article>
            <article><NotebookPen aria-hidden="true" /><div><h3>Сохранить своё</h3><p>Оставляйте закладки и заметки. Собирайте личную полку книг, фильмов и сериалов.</p></div></article>
          </div>
        </section>

        <section className="landing-return" aria-labelledby="return-title">
          <div><p className="story-kicker">У каждой истории есть своё место</p><h2 id="return-title">Что запомнилось<br />именно вам?</h2><p>Вернитесь к заметкам, найдите пройденные места в атласе и посмотрите, какие истории выбираете чаще.</p><Link href="/room" className="story-text-link">Заглянуть в мою комнату</Link></div>
          <DailyWordCard />
        </section>
      </div>
    </div>
  )
}
