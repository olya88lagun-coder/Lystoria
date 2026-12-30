import Link from "next/link"
import { ClubCard } from "@/components/club-card"
import "../together.css"

export const metadata = {
  title: "Евгений Онегин — встреча книжного клуба по первой главе · Листория",
  description: "Две точки зрения на мысли Онегина о дяде. Бесплатная карточка для ведущего, четыре шага на десять минут и версия для печати.",
  alternates: { canonical: "https://lystoria.ru/together/onegin" },
}

export default function OneginClubPage() {
  return <article className="together-page club-page">
    <Link href="/together" className="club-back">← Вместе</Link>
    <header className="club-head">
      <p className="together-kicker">Книжный клуб · Глава первая · Строфы I–II</p>
      <h1>Евгений Онегин</h1>
      <p>10 минут для двоих или компании. Читайте по очереди.</p>
    </header>
    <ClubCard />
    <div className="club-links">
      <Link href="/work/eugene-onegin?tab=path">Перейти к роману →</Link>
      <Link href="/catalog/books/school/eugene-onegin">К уроку по «Онегину» →</Link>
    </div>
  </article>
}
