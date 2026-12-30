import { oneginCharactersHref } from "@/lib/story-links"
import { publicMetadata } from "@/lib/public-metadata"
import { getWork } from "@/lib/works"
import Link from "next/link"
import { CopyInvitation } from "@/components/copy-invitation"
import { ClubCard } from "@/components/club-card"
import "../together.css"

export const metadata = publicMetadata({
  path: "/together/onegin",
  title: "Евгений Онегин — встреча книжного клуба по первой главе · Листория",
  description: "Две точки зрения на мысли Онегина о дяде. Бесплатная карточка для ведущего, четыре шага на десять минут и версия для печати.",
  work: getWork("eugene-onegin"),
})

export default function OneginClubPage() {
  return <article className="together-page club-page">
    <Link href="/together" className="club-back">← Вместе</Link>
    <header className="club-head">
      <p className="together-kicker">Книжный клуб · Глава первая · Строфы I–II</p>
      <h1>Евгений Онегин</h1>
      <p>10 минут для двоих или компании. Читайте по очереди.</p>
    </header>
    <ClubCard />
    <CopyInvitation destination="onegin_club" />
    <div className="club-links">
      <Link href={oneginCharactersHref}>Герои и связи →</Link>
      <Link href="/work/eugene-onegin?tab=path">Перейти к роману →</Link>
      <Link href="/catalog/books/school/eugene-onegin">К уроку по «Онегину» →</Link>
    </div>
  </article>
}
