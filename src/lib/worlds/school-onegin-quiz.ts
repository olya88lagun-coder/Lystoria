import "server-only"
import type { ClassicQuiz } from "@/lib/classic-education"
import type { UnderstandingQuestion } from "@/lib/types"

export const schoolOneginQuiz: ClassicQuiz = {
  id: "onegin-text-facts", requiresFinished: true, title: "Проверить внимательность",
  intro: "Проверяем детали текста. Своё понимание поступков и финала оставьте в записях — оно не оценивается баллами.",
  questions: [
    { id: "stanza", prompt: "Сколько строк в онегинской строфе?", options: ["12", "14", "16"], correctIndex: 1, why: "Глава I, строфа I: четырнадцать строк со схемой AbAb CCdd EffE gg." },
    { id: "sisters", prompt: "Как зовут сестру Татьяны Лариной?", options: ["Ольга", "Светлана", "Нина"], correctIndex: 0, why: "Глава II: рассказчик представляет сестёр Ольгу и Татьяну Лариных." },
    { id: "lenskii", prompt: "Откуда приехал Владимир Ленский?", options: ["Из Италии", "Из Англии", "Из Германии"], correctIndex: 2, why: "Глава II, строфа VI: Ленский приезжает из Германии; рассказчик упоминает Геттинген." },
    { id: "letter-language", prompt: "На каком языке Татьяна написала письмо, по словам рассказчика?", options: ["На французском", "На немецком", "На латыни"], correctIndex: 0, why: "Глава III, строфа XXVI: рассказчик отдельно сообщает язык письма и затем предлагает его перевод." },
    { id: "duel", prompt: "Кто выступает секундантом Ленского?", options: ["Гильо", "Зарецкий", "Трике"], correctIndex: 1, why: "Глава VI: вызов и приготовления к поединку связаны с Зарецким, секундантом Ленского." },
    { id: "study", prompt: "Что Татьяна рассматривает в книгах Онегина?", options: ["Гербарий", "Счета", "Пометки на полях"], correctIndex: 2, why: "Глава VII, строфы XXII–XXIV: её внимание привлекают следы чтения, в том числе пометки карандашом." },
    { id: "husband", prompt: "Кого рассказчик называет мужем Татьяны в восьмой главе?", options: ["Генерала", "Дипломата", "Поэта"], correctIndex: 0, why: "Глава VIII, строфы XIV–XVIII: рядом с Татьяной появляется генерал; Онегин выясняет, что она его жена." },
    { id: "chapters", prompt: "Сколько основных глав включает принятый здесь путь по роману?", options: ["Семь", "Восемь", "Десять"], correctIndex: 1, why: "Основной текст состоит из восьми глав. Отрывки путешествия и незавершённая десятая глава вынесены за этот путь." },
  ],
}
const topics = ["onegin-stanza", "two-sisters", "two-sisters", "why-letter", "winter-morning", "reading-the-study", "late-petersburg", "onegin-stanza"]
export const schoolOneginUnderstanding: UnderstandingQuestion[] = schoolOneginQuiz.questions.map((item, index) => ({
  id: item.id, kind: "observation", topicId: topics[index], title: item.prompt, correctId: String(item.correctIndex),
  options: item.options.map((text, optionIndex) => ({ id: String(optionIndex), text, feedback: item.why })),
}))

// Personal readings remain ungraded, separate from the eight textual facts.
schoolOneginUnderstanding.push(
  { id: "refusal-reading", kind: "reflection", topicId: "garden-talk", title: "Как вы оцениваете отказ в саду?", options: [
    { id: "honesty", text: "Важнее честность Онегина.", feedback: "Подберите реплику, которая подтверждает честность, и проверьте, как она действует на собеседницу." },
    { id: "tone", text: "Важнее поучающий тон.", feedback: "Укажите формулировку, где особенно слышен тон наставника. Что мог бы возразить читатель, который ставит выше прямоту?" },
    { id: "both", text: "Оба ракурса нужно удержать вместе.", feedback: "Сопоставьте две детали сцены: одну о содержании отказа, другую о способе разговора." },
  ] },
  { id: "final-reading", kind: "reflection", topicId: "late-petersburg", title: "Что для вас определяет поздний ответ Татьяны?", options: [
    { id: "promise", text: "Принятое обязательство.", feedback: "Покажите, как в финальной речи соотносятся чувство и решение. Какая реплика усложняет вашу версию?" },
    { id: "doubt", text: "Сомнение в причинах поздней страсти.", feedback: "Найдите вопросы, которые Татьяна задаёт Онегину. Проверьте, объясняют ли они ответ целиком." },
    { id: "memory", text: "Память о прежних встречах.", feedback: "Сопоставьте финальную речь с письмом и садом. Отметьте сходство и различие без требования единственной морали." },
  ] },
)
