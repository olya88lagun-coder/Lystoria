"use client"

import { WorkAiChat } from "@/components/work-ai-chat"
import type { Bookmark, Work } from "@/lib/types"
import { useWorkWorld } from "@/lib/work-world-context"

export function WorkCompanion({
  work,
  bookmark,
}: {
  work: Work
  bookmark: Bookmark
}) {
  const { ready, payload } = useWorkWorld()
  const prompts = payload?.companionPrompts ?? []

  if (!ready) {
    return (
      <p className="rounded-[1.4rem] border border-white/10 bg-black/25 px-4 py-3 text-sm text-[#d7cbb6]">
        Готовим темы для разговора…
      </p>
    )
  }

  return (
    <WorkAiChat
      work={work}
      bookmark={bookmark}
      feature="companion"
      title="Собеседник"
      subtitle={`Живой разговор о «${work.title}» — впечатления, споры, вопросы. Только до закладки`}
      prompts={prompts}
      promptsLabel="Темы для разговора"
      emptyHint="Собеседник — про чувство сцены и героев. Можно поспорить, попросить вопросы или разобрать мотив — без спойлеров вперёд."
      placeholder="О чём поговорим? Например: почему герой так поступает…"
      noBookmarkHint="Поставьте закладку на вкладке «Закладка» — тогда Листория сможет говорить строго до неё, без спойлеров."
      showNoWorldBanner={!work.hasWorld}
    />
  )
}
