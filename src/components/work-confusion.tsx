"use client"

import { WorkAiChat } from "@/components/work-ai-chat"
import type { Bookmark, Work } from "@/lib/types"

const prompts = [
  "Что здесь кажется странным?",
  "Разложи сцену по шагам",
  "Кого я могу путать в этой сцене?",
  "Что мне проверить самому?",
]

export function WorkConfusion({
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
      feature="explain"
      title="Путаница"
      subtitle="Структурный разбор без забегания вперёд"
      prompts={prompts}
      noBookmarkHint="Отметьте, где вы сейчас в произведении — режим путаницы работает от закладки."
      showNoWorldBanner={!work.hasWorld}
    />
  )
}