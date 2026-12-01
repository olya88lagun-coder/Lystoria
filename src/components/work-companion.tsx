"use client"

import { WorkAiChat } from "@/components/work-ai-chat"
import type { Bookmark, Work } from "@/lib/types"

const prompts = [
  "Почему герой поступает именно так?",
  "Задай 3 вопроса по этому месту",
  "Какая мысль здесь главная?",
  "С кем из героев мне поспорить?",
]

export function WorkCompanion({
  work,
  bookmark,
}: {
  work: Work
  bookmark: Bookmark
}) {
  return (
    <WorkAiChat
      work={work}
      bookmark={bookmark}
      feature="companion"
      title="Собеседник"
      subtitle={`Знает «${work.title}» только до вашей закладки`}
      prompts={prompts}
      noBookmarkHint="Поставьте закладку на вкладке «Закладка» — тогда Эхо сможет говорить строго до неё, без спойлеров."
      showNoWorldBanner={!work.hasWorld}
    />
  )
}