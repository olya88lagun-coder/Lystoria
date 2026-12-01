"use client"

import { WorkAiChat } from "@/components/work-ai-chat"
import type { Bookmark, Work } from "@/lib/types"
import { useWorkWorld } from "@/lib/work-world-context"

export function WorkConfusion({
  work,
  bookmark,
}: {
  work: Work
  bookmark: Bookmark
}) {
  const { ready, payload } = useWorkWorld()
  const prompts = payload?.confusionPrompts ?? []

  if (!ready) {
    return (
      <p className="rounded-[1.4rem] border border-white/10 bg-black/25 px-4 py-3 text-sm text-[#d7cbb6]">
        Собираем узлы путаницы…
      </p>
    )
  }

  return (
    <WorkAiChat
      work={work}
      bookmark={bookmark}
      feature="explain"
      title="Разобраться"
      subtitle="Структурный разбор путаницы: что уже ясно, где узел, что проверить самому"
      prompts={prompts}
      promptsLabel="Узлы путаницы"
      emptyHint="«Разобраться» — не болтовня, а схема: факты до закладки → где путаница → что можно проверить в тексте. История чата здесь отдельная от Собеседника."
      placeholder="Что спуталось? Например: кто такой… / как связаны…"
      noBookmarkHint="Отметьте, где вы сейчас в произведении — режим «Разобраться» работает от закладки."
      showNoWorldBanner={!work.hasWorld}
    />
  )
}
