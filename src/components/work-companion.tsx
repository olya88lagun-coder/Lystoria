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
      subtitle={`Знает «${work.title}» только до вашей закладки`}
      prompts={companionPrompts(work, bookmark)}
      noBookmarkHint="Поставьте закладку на вкладке «Закладка» — тогда Эхо сможет говорить строго до неё, без спойлеров."
      showNoWorldBanner={!work.hasWorld}
    />
  )
}
