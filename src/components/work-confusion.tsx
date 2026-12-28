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
  const eden = work.id === "east-of-eden"
  const prompts = payload?.confusionPrompts ?? []

  if (!ready) {
    return (
      <p className="rounded-[1.4rem] border border-white/10 bg-black/25 px-4 py-3 text-sm text-[#d7cbb6]">
        {eden ? "Подбираем вопросы к вашей главе…" : "Собираем узлы путаницы…"}
      </p>
    )
  }

  return (
    <WorkAiChat
      work={work}
      bookmark={bookmark}
      feature="explain"
      title="Разобраться"
      subtitle="Понятные объяснения сцен, поступков и связей — до вашей закладки"
      prompts={prompts}
      promptsLabel={eden ? "Вопросы к прочитанному" : "Узлы путаницы"}
      emptyHint="Выберите тему или опишите, что осталось непонятным. Разберём сцену на конкретных деталях, отделяя события от интерпретации."
      placeholder={eden ? "Какая деталь в этой сцене вам непонятна?" : "Что спуталось? Например: кто такой… / как связаны…"}
      noBookmarkHint={eden ? "Укажите последнюю прочитанную главу, чтобы открыть разборы." : "Отметьте, где вы сейчас в произведении — режим «Разобраться» работает от закладки."}
      showNoWorldBanner={!work.hasWorld}
    />
  )
}
