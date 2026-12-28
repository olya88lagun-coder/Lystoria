import { crimeSceneId } from "./crime-chapters"
import type { DiscussionSubject } from "./discussion-target"
import type { WorldClientPayload } from "./world-payload-types"

export function latestBookScene(data: WorldClientPayload) {
  if (data.workId === "crime-and-punishment") return data.crimeFocus?.at(-1)
  return data.workId === "eugene-onegin" ? data.oneginScenes?.at(-1) : data.masterFocus?.at(-1)
}

// Use only the reader's filtered payload. Never import the full chapter catalogue here.
export function moonTopics(data: WorldClientPayload, subject: DiscussionSubject | null) {
  const page = latestBookScene(data)
  if (!page) return []
  const crime = subject?.kind === "scene" && data.crimeFocus?.find(s => crimeSceneId(s.chapter) === subject.id)
  const boundary = crime ? crime.chapter : page.chapter
  const recap = data.chapterGuides
    .filter(g => g.index <= boundary && g.hint?.trim())
    .slice(-3)
    .map(g => g.hint).join("\n\n")
  const topics = data.unlocked.confusionNodes.filter(t =>
    t.unlockedAt.kind === "chapter" && t.unlockedAt.index <= boundary && t.summary)
  const related = subject
    ? topics.filter(t => subject.prompts.includes(t.title))
    : topics.filter(t => t.unlockedAt.kind === "chapter" && t.unlockedAt.index === page.chapter)
  const options = related.slice(0, 2).map(t => ({
    id: t.id, title: t.title, text: t.summary!, question: t.discussionQuestion,
  }))
  const selected = subject?.kind === "scene" && data.oneginScenes?.find(s => s.id === subject.id && s.chapter <= page.chapter)
  if (selected) {
    options.unshift({
      id: "line", title: "На какую строку обратить внимание?",
      text: `«${selected.line}»\n\n${selected.observation}`, question: selected.question,
    })
    const voice = selected.views?.[0]
    if (voice) options.push({ id: "voice", title: `Другой взгляд · ${voice.name}`, text: voice.text, question: voice.question })
  }
  if (crime) {
    options.unshift({
      id: "line", title: "На какую строку обратить внимание?",
      text: crime.line ? `«${crime.line}»\n\n${crime.observation}` : crime.observation, question: crime.question,
    })
    const voice = crime.views?.[0]
    const person = voice && data.unlocked.characters.find(c => c.id === voice.id)
    if (voice && person) options.push({ id: "voice", title: `Другой взгляд · ${person.name}`, text: voice.text, question: voice.question })
    const echo = crime.echo && data.crimeFocus?.find(s => s.chapter === crime.echo && s.chapter < boundary)
    if (echo) options.push({ id: "echo", title: `Перекличка · ${echo.title}`, text: echo.observation, question: echo.question })
  }
  if (subject && subject.kind !== "scene") {
    const hasEvent = subject.kind === "place" && data.unlocked.timeline.some(event =>
      event.placeIds?.includes(subject.id) && event.unlockedAt.kind === "chapter" && event.unlockedAt.index <= page.chapter)
    options.unshift({
      id: "facts", title: subject.kind === "character" ? "Что мы знаем о герое?"
        : hasEvent ? "Что здесь произошло?" : "Что известно об этом месте?",
      text: subject.facts + ".", question: undefined,
    })
  }
  if (!subject && options.length < 2) {
    options.push({ id: "detail", title: "Какую деталь легко упустить?", text: page.observation, question: page.question })
  }
  return [
    { id: "recap", title: "Напомни, что было", text: recap || (crime || page).observation, question: undefined },
    ...options.slice(0, 2),
  ]
}
