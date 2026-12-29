import "server-only"
import type { ClassicQuiz } from "@/lib/classic-education"
import type { UnderstandingQuestion } from "@/lib/types"

export const schoolOneginQuiz: ClassicQuiz = {
  id: "onegin-text-facts", requiresFinished: true, title: "Проверить внимательность",
  intro: "Восемь вопросов по тексту. После них можно поделиться своим взглядом на две встречи героев. За эти ответы баллы не начисляются.",
  questions: [
    { id: "stanza", prompt: "Сколько строк в онегинской строфе?", options: ["12", "14", "16"], correctIndex: 1, why: "Глава I, строфа I: четырнадцать строк со схемой AbAb CCdd EffE gg." },
    { id: "sisters", prompt: "Как зовут сестру Татьяны Лариной?", options: ["Ольга", "Светлана", "Нина"], correctIndex: 0, why: "Глава II: рассказчик представляет сестёр Ольгу и Татьяну Лариных." },
    { id: "lenskii", prompt: "Откуда приехал Владимир Ленский?", options: ["Из Италии", "Из Англии", "Из Германии"], correctIndex: 2, why: "Глава II, строфа VI: Ленский приезжает из Германии; рассказчик упоминает Геттинген." },
    { id: "letter-language", prompt: "На каком языке Татьяна написала письмо, по словам рассказчика?", options: ["На французском", "На немецком", "На латыни"], correctIndex: 0, why: "В строфе XXVI третьей главы рассказчик говорит, что Татьяна писала по-французски. В строфе XXXI он представляет свой перевод." },
    { id: "duel", prompt: "Кто выступает секундантом Ленского?", options: ["Гильо", "Зарецкий", "Трике"], correctIndex: 1, why: "Глава VI: вызов и приготовления к поединку связаны с Зарецким, секундантом Ленского." },
    { id: "study", prompt: "Что Татьяна рассматривает в книгах Онегина?", options: ["Письма между страницами", "Посвящения авторов", "Пометки на полях"], correctIndex: 2, why: "Глава VII, строфы XXII–XXIV: её внимание привлекают следы чтения, в том числе пометки карандашом." },
    { id: "husband", prompt: "Кто оказывается мужем Татьяны на петербургском приёме?", options: ["Генерала", "Дипломата", "Поэта"], correctIndex: 0, why: "Глава VIII, строфы XIV–XVIII: рядом с Татьяной появляется генерал; Онегин выясняет, что она его жена." },
    { id: "chapters", prompt: "Сколько глав в основном тексте романа?", options: ["Семь", "Восемь", "Десять"], correctIndex: 1, why: "В основном тексте восемь глав. «Отрывки из путешествия Онегина» печатаются отдельно от них." },
  ],
}
const topics = ["onegin-stanza", "two-sisters", "two-sisters", "why-letter", "winter-morning", "reading-the-study", "late-petersburg", "onegin-stanza"]
// Address the selected detail before returning to the evidence in the chapter.
const clues: Record<string, string[]> = {
  stanza: ["Двенадцать строк дают три четверостишия. За ними следует ещё двустишие.", "", "В конце строфы всего две строки после трёх четверостиший."],
  sisters: ["", "Имя Светланы встречается в романе в связи с балладой Жуковского.", "Нина Воронская появляется в петербургском обществе в восьмой главе."],
  lenskii: ["Вспомните, с каким университетским городом связан Ленский.", "Англия появляется в описании моды Онегина. Об учёбе Ленского рассказано во второй главе.", ""],
  "letter-language": ["", "С Германией связана учёба Ленского.", "Латынь появляется в рассказе об образовании Онегина."],
  duel: ["Гильо приехал вместе с Онегиным.", "", "Трике поёт куплеты на именинах Татьяны."],
  study: ["Татьяна перечитывает сами страницы и всматривается в следы карандаша.", "Её привлекли знаки, оставленные читателем."],
  husband: ["", "С испанским послом Татьяна беседует на приёме.", "Ленский был влюблён в младшую сестру Татьяны."],
  chapters: ["После поездки в Москву предстоит ещё встреча в Петербурге.", "", "В основной текст не входят черновые фрагменты десятой главы."],
}
export const schoolOneginUnderstanding: UnderstandingQuestion[] = schoolOneginQuiz.questions.map((item, index) => ({
  id: item.id, kind: "observation", topicId: topics[index], title: item.prompt, correctId: String(item.correctIndex),
  options: item.options.map((text, optionIndex) => ({ id: String(optionIndex), text, feedback: [clues[item.id]?.[optionIndex], item.why].filter(Boolean).join(" ") })),
}))

// Personal readings remain ungraded, separate from the eight textual facts.
schoolOneginUnderstanding.push(
  { id: "refusal-reading", kind: "reflection", topicId: "garden-talk", title: "Как вы оцениваете отказ в саду?", options: [
    { id: "honesty", text: "Я ценю его прямоту.", feedback: "О чём Онегину было труднее всего сказать? Вспомните, как Татьяна слушала его." },
    { id: "tone", text: "Мне мешает его наставительный тон.", feedback: "Укажите формулировку, где особенно слышен тон наставника. Что мог бы возразить читатель, который ставит выше прямоту?" },
    { id: "both", text: "Для меня важны и честность, и тон.", feedback: "В какой момент искренний рассказ о себе превращается в совет Татьяне?" },
  ] },
  { id: "final-reading", kind: "reflection", topicId: "late-petersburg", title: "Что помогает вам понять решение Татьяны в финале?", options: [
    { id: "promise", text: "Обещание быть верной мужу.", feedback: "Покажите, как в финальной речи соотносятся чувство и решение. Какая реплика усложняет вашу версию?" },
    { id: "doubt", text: "Сомнения в том, почему Онегин полюбил её только теперь.", feedback: "Найдите вопросы, которые Татьяна задаёт Онегину. Проверьте, объясняют ли они ответ целиком." },
    { id: "memory", text: "Воспоминание о разговоре в саду.", feedback: "Кто говорил, а кто слушал в саду? Что изменилось в Петербурге?" },
  ] },
)
