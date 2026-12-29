"use client"

import { getBookWorkspace } from "@/lib/book-workspaces"

import { MoonConversation } from "./master-book-conversation"
import { WorkAiChat } from "@/components/work-ai-chat"
import type { Bookmark, Work } from "@/lib/types"
import { useWorkWorld } from "@/lib/work-world-context"
import { resolveDiscussionTarget, type DiscussionTarget } from "@/lib/discussion-target"

export function WorkCompanion({
  work,
  bookmark,
  discussionTarget,
  onClearSubject,
  recap,
}: {
  work: Work
  bookmark: Bookmark
  discussionTarget?: DiscussionTarget | null
  onClearSubject?: () => void
  recap?: boolean
}) {
  const { ready, payload } = useWorkWorld()
  const subject = resolveDiscussionTarget(payload?.world, bookmark, discussionTarget, payload?.oneginScenes, payload?.crimeFocus)
  if (!ready) {
    return (
      <p className="rounded-[1.4rem] border border-white/10 bg-black/25 px-4 py-3 text-sm text-[#d7cbb6]">
        Готовим темы для разговора…
      </p>
    )
  }

  const shawshank = work.id === "shawshank-redemption"
  const anna = work.id === "anna-karenina"
  const eden = work.id === "east-of-eden"
  const novel = anna || eden || work.id === "beartown"
  const prompts = anna && subject
    ? subject.kind === "character" ? ["Что мы уже знаем об этом человеке?", "Какая деталь лучше всего раскрывает характер?"]
      : subject.kind === "place" ? ["Кто из героев здесь побывал?", "На что обратить внимание в описании этого места?"]
      : subject.prompts.filter(prompt => prompt !== subject.label)
    : subject?.prompts ?? payload?.companionPrompts ?? []
  const illustrated = (work.id === "master-and-margarita" && !!payload?.masterFocus?.length)
    || (work.id === "crime-and-punishment" && !!payload?.crimeFocus?.length)
    || (work.id === "eugene-onegin" && !!payload?.oneginScenes?.length)
  const chat = <WorkAiChat
      embedded={illustrated}
      key={`${subject?.key ?? "general"}:${JSON.stringify(bookmark)}`}
      discussionTarget={subject ? { kind: subject.kind, id: subject.id } : undefined}
      discussionKey={subject?.key}
      work={work}
      bookmark={bookmark}
      feature="companion"
      title={shawshank || anna || eden ? "Обсудить с лисом" : "Собеседник"}
      subtitle={shawshank ? "Поговорим о фильме Фрэнка Дарабонта. В ответах возможны спойлеры." : work.id === "flowers-for-algernon" ? "Что вас задело в записях Чарли? Обсудим только то, что вы уже прочитали." : eden ? "Можно говорить обо всём, что вы уже прочитали. Дальше закладки не заглянем." : anna ? "«Анна Каренина» · Ваша закладка" : work.id === "beartown" ? "Обсудим «Медвежий угол» до вашей закладки" : work.hasWorld ? `Живой разговор о «${work.title}» — впечатления, споры, вопросы. Только до закладки` : `Разговор о «${work.title}» по общим знаниям. Возможны спойлеры.`}
      prompts={prompts}
      promptsLabel="Темы для разговора"
      emptyHint={shawshank ? "Что вы подумали об Энди, когда увидели его в суде? Можно начать с этого или выбрать вопрос ниже." : novel ? "Какая сцена вам запомнилась? Выберите вопрос или расскажите, о чём задумались за чтением." : work.hasWorld ? "Собеседник — про чувство сцены и героев. Можно поспорить, попросить вопросы или разобрать мотив — без спойлеров вперёд." : "Подробный разбор по вашей закладке пока не подготовлен. Для знакомства без раскрытия дальнейшего сюжета используйте путеводитель, если он доступен."}
      placeholder={novel ? "Задайте вопрос о романе…" : "О чём поговорим? Например: почему герой так поступает…"}
      noBookmarkHint={shawshank ? "На вкладке «Закладка» укажите, где остановились, или отметьте фильм просмотренным. В беседе возможны спойлеры. Если смотрите впервые, начните с путеводителя." : work.id === "flowers-for-algernon" ? "В блоке «Мой прогресс» укажите последний прочитанный отчёт. Лис обсудит с вами записи Чарли до этой отметки." : eden ? "Отметьте последнюю прочитанную главу, чтобы начать разговор о романе." : anna ? "Выберите последнюю прочитанную главу на вкладке «Мой путь». Лис не будет забегать вперёд." : Boolean(getBookWorkspace(work.id)) ? "Укажите прочитанную главу в блоке «Мой прогресс» над разделами — тогда лис сможет говорить до неё, без спойлеров." : work.hasWorld ? "Поставьте закладку на вкладке «Закладка» — тогда Листория сможет говорить строго до неё, без спойлеров." : "Поставьте закладку на вкладке «Закладка», чтобы начать разговор. Собеседник использует общие знания; строгая защита от спойлеров пока недоступна."}
      showNoWorldBanner={!work.hasWorld}
    />
  if (illustrated && payload) return <MoonConversation key={`${subject?.key}:${JSON.stringify(bookmark)}`}
    data={payload} subject={subject} recap={recap} clear={onClearSubject}>{chat}</MoonConversation>
  return <div>
    {subject && <div className="master-discussion-subject" role="status"><div><p>Обсуждаем {subject.kind === "character" ? "героя" : subject.kind === "scene" ? "сцену" : "место"}</p><h3>{subject.label}</h3><span>Выберите вопрос ниже или напишите свой.</span></div><button type="button" className="master-secondary" onClick={onClearSubject}>Обсудить всю книгу</button></div>}
    {chat}
  </div>
}
