import Link from "next/link"
import { Sparkles } from "lucide-react"

export function DailyWordCard() {
  return (
    <aside className="daily-word">
      <Sparkles aria-hidden="true" />
      <p className="story-kicker">Небольшой ритуал на каждый день</p>
      <h2>Шесть слов дня</h2>
      <p className="daily-word-hint">Проверьте, какие слова вам знакомы.<br />Каждый день — новая шестёрка.</p>
      <Link href="/games" className="copper-button">Играть сегодня</Link>
    </aside>
  )
}
