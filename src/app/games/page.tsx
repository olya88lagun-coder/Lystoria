import { WordGame } from "@/components/word-game"

export const metadata = {
  title: "Игровая · Листория",
  description: "Угадайте шесть слов дня или узнайте книгу, фильм и сериал по трём подсказкам Лиса. Без спойлеров.",
}

export default function GamesPage() {
  return <WordGame />
}
