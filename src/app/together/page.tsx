import { publicMetadata } from "@/lib/public-metadata"
import { getWork } from "@/lib/works"
import Link from "next/link"
import { EveningTicket } from "@/components/prestige-duo"
import { mediaUrl } from "@/lib/media-url"
import "./together.css"

export const metadata = publicMetadata({
  path: "/together",
  title: "Вместе — игра по «Престижу» и книжный клуб · Листория",
  description: "Сравните впечатления от «Престижа» на одном телефоне или проведите встречу книжного клуба по первой главе «Евгения Онегина».",
  work: getWork("the-prestige"),
})

export default function TogetherPage() {
  return <div className="together-page">
    <header className="together-head">
      <h1>Вместе</h1>
      <a href="#book-club">Книжный клуб ↓</a>
    </header>
    <EveningTicket />
    <section className="club-invite" id="book-club" aria-labelledby="club-invite-title">
      <img src={mediaUrl("/places/eugene-onegin/header.webp")} alt="" />
      <div>
        <p className="together-kicker">Книжный клуб · 10 минут · Бесплатно</p>
        <h2 id="club-invite-title">Евгений Онегин</h2>
        <p>Можно ли судить Онегина за мысли, которых дядя не слышал? Прочитайте начало романа в двух интонациях и поменяйтесь ролями.</p>
        <Link className="club-action" href="/together/onegin">Открыть карточку встречи <span aria-hidden>→</span></Link>
      </div>
    </section>
  </div>
}
