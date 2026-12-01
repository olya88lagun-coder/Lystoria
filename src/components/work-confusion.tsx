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
      subtitle="Структурный разбор путаницы: что уже ясно, где узел, что проверить самому"
      prompts={confusionPrompts(work, bookmark)}
      promptsLabel="Узлы путаницы"
      emptyHint="«Разобраться» — не болтовня, а схема: факты до закладки → где путаница → что можно проверить в тексте. История чата здесь отдельная от Собеседника."
      placeholder="Что спуталось? Например: кто такой… / как связаны…"
      noBookmarkHint="Отметьте, где вы сейчас в произведении — режим «Разобраться» работает от закладки."
      showNoWorldBanner={!work.hasWorld}
    />
  )
}
