"use client"

import { WorkAiChat } from "@/components/work-ai-chat"
import { confusionPrompts } from "@/lib/work-prompts"
import type { Bookmark, Work } from "@/lib/types"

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
      title="Разобраться"
      subtitle="Структурный разбор путаницы в мире — строго до закладки, без забегания вперёд"
      prompts={confusionPrompts(work, bookmark)}
      noBookmarkHint="Отметьте, где вы сейчас в произведении — режим «Разобраться» работает от закладки."
      showNoWorldBanner={!work.hasWorld}
    />
  )
}
