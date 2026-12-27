"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { BRAND_MASCOT_SMALL_SRC } from "@/lib/brand"
import { mediaUrl } from "@/lib/media-url"
import { trackStory } from "@/lib/story-events"

const prompts = [
  ["Кто такой Берлиоз?", "Михаил Александрович Берлиоз — редактор журнала. На Патриарших он объясняет молодому поэту, как стоило написать заказанную поэму. Присмотритесь, кто из двоих привык решать, какой должна быть правда."],
  ["Почему поэта зовут Бездомным?", "Это литературный псевдоним Ивана Николаевича Понырёва. Забавная деталь — в самом начале романа мы встречаем человека с вымышленным именем за спором о том, кто существовал на самом деле."],
  ["Что странного у пруда?", "Жаркий вечер, а на аллее почти никого. Булгаков сначала даёт почувствовать пустоту знакомого места. В такой тишине даже обычный прохожий заставляет насторожиться."],
]

export function FoxSample() {
  const [choice, choose] = useState<number | null>(null)
  return <div className="landing-example-copy">
    <p className="story-kicker">На примере одной истории</p>
    <h2 id="example-title">Мастер и Маргарита</h2>
    <p className="sample-limit">Глава 1 · Без спойлеров дальше этой главы</p>
    <div className="sample-questions" role="group" aria-label="Вопросы по первой главе">
      {prompts.map(([q], i) => <button key={q} type="button" aria-pressed={choice === i}
        onClick={() => { choose(i); trackStory("demo_answer") }}>{q}</button>)}
    </div>
    <div className="sample-reply">
      <img alt="" src={mediaUrl(BRAND_MASCOT_SMALL_SRC)} width={46} height={46} />
      <p aria-live="polite">{choice === null ? "Выберите вопрос. Я отвечу по первой главе, а ваша закладка останется на месте." : prompts[choice][1]}</p>
    </div>
    <Link href="/work/master-and-margarita?tab=path" className="copper-button">К миру романа <ArrowUpRight size={18} aria-hidden="true" /></Link>
    <p className="landing-example-note">Три готовых ответа лиса · Без регистрации</p>
  </div>
}
