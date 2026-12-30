import { publicMetadata } from "@/lib/public-metadata"
import { WordGame } from "@/components/word-game"

export const metadata = publicMetadata({
  path: "/games",
  title: "Игровая — слова дня и викторина по подсказкам Лиса · Листория",
  description: "Угадайте шесть слов дня или узнайте книгу, фильм и сериал по трём подсказкам Лиса. Без спойлеров.",
})

export default function GamesPage() {
  return <WordGame />
}
