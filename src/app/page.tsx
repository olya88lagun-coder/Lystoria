import { publicMetadata } from "@/lib/public-metadata"
import { HomeLanding } from "@/components/home-landing"

export const metadata = publicMetadata({
  path: "/",
  title: "Листория — спутник к книгам, фильмам и сериалам",
  description: "Вспомните героев и их связи, разберите главу книги или сцену фильма, обсудите сериал с Лисом. Закладка скроет события, до которых вы ещё не дошли.",
})

export default function HomePage() {
  return <HomeLanding />
}
