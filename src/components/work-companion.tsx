"use client"

import { WorkAiChat } from "@/components/work-ai-chat"
import { companionPrompts } from "@/lib/work-prompts"
import type { Bookmark, Work } from "@/lib/types"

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
      subtitle={`Живой разговор о «${work.title}» — впечатления, споры, вопросы. Только до закладки`}
      prompts={companionPrompts(work, bookmark)}
      promptsLabel="Темы для разговора"
      emptyHint="Собеседник — про чувство сцены и героев. Можно поспорить, попросить вопросы или разобрать мотив — без спойлеров вперёд."
      placeholder="О чём поговорим? Например: почему герой так поступает…"
      noBookmarkHint="Поставьте закладку на вкладке «Закладка» — тогда Эхо сможет говорить строго до неё, без спойлеров."
      showNoWorldBanner={!work.hasWorld}
    />
  )
}
