import type { DiscussionSubject } from "./discussion-target"
import type { WorldClientPayload } from "./world-payload-types"

// Use only the reader's filtered payload. Never import the full chapter catalogue here.
export function moonTopics(data: WorldClientPayload, subject: DiscussionSubject | null) {
  const page = data.masterFocus?.at(-1)
  if (!page) return []
  const recap = data.chapterGuides
    .filter(g => g.index <= page.chapter && g.hint?.trim())
    .slice(-3)
    .map(g => g.hint).join("\n\n")
  const topics = data.unlocked.confusionNodes.filter(t =>
    t.unlockedAt.kind === "chapter" && t.unlockedAt.index <= page.chapter && t.summary)
  const related = subject
    ? topics.filter(t => subject.prompts.includes(t.title))
    : topics.filter(t => t.unlockedAt.kind === "chapter" && t.unlockedAt.index === page.chapter)
  const options = related.slice(0, 2).map(t => ({
    id: t.id, title: t.title, text: t.summary!, question: t.discussionQuestion,
  }))
  if (subject && subject.kind !== "scene") {
    options.unshift({
      id: "facts", title: subject.kind === "place" ? "Что здесь произошло?" : "Что мы знаем о герое?",
      text: subject.facts + ".", question: undefined,
    })
  }
  if (!subject && options.length < 2) {
    options.push({ id: "detail", title: "Какую деталь легко упустить?", text: page.observation, question: page.question })
  }
  return [
    { id: "recap", title: "Напомни, что было", text: recap || page.observation, question: undefined },
    ...options.slice(0, 2),
  ]
}
