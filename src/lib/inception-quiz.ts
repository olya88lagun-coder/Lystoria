type QuizOption = { id: string; text: string; feedback: string }
type QuizQuestionBase = { id: string; title: string; topicId: string; options: QuizOption[] }
export type InceptionQuizQuestion = QuizQuestionBase & (
  | { kind: "observation"; correctId: string }
  | { kind: "reflection" }
)
export type QuizAnswers = Record<string, string>

/** Editorial companion to the film, not an assessment of intelligence or a definitive meaning. */
export const inceptionQuiz: InceptionQuizQuestion[] = [
  { id: "corridor", kind: "observation", correctId: "fall", topicId: "corridor", title: "Почему в отеле исчезает вес?", options: [
    { id: "turn", text: "Юсуф резко выворачивает руль", feedback: "На поворотах в отеле меняется наклон пола. Артур окончательно отрывается от него, когда колёса фургона уже не касаются дороги." },
    { id: "fall", text: "Фургон срывается с моста", feedback: "Вместе с машиной падает спящий Артур. Пока фургон летит к воде, Артур в своём сне может оттолкнуться от стены и проплыть по коридору." },
    { id: "lift", text: "Артур взрывает крепления лифта", feedback: "К этому моменту в коридоре уже можно плавать. Лифт понадобился Артуру именно потому, что обычное падение устроить уже не получается." },
  ] },
  { id: "browning", kind: "observation", correctId: "projection", topicId: "charles", title: "Кто появляется в отеле в облике Питера Браунинга?", options: [
    { id: "eames", text: "Имс продолжает играть роль крёстного", feedback: "В городе так и было. В отеле Имс сам замечает второго Браунинга и предлагает понаблюдать, как тот себя поведёт." },
    { id: "uncle", text: "Настоящий Браунинг подключился к общему сну", feedback: "Крёстного нет среди пассажиров, подключённых к аппарату. Зато Фишер хорошо его знает и способен представить его в мельчайших подробностях." },
    { id: "projection", text: "Это проекция, которую создаёт подсознание Роберта", feedback: "По поведению крёстного команда теперь может судить, удалось ли посеять в Роберте недоверие к нему." },
  ] },
  { id: "fischer", kind: "observation", correctId: "photo", topicId: "idea", title: "Где мы уже видели бумажную вертушку из сейфа?", options: [
    { id: "photo", text: "На фотографии маленького Роберта с отцом", feedback: "Роберт сам поставил снимок у постели Мориса. Ему казалось, что отец даже не заметил фотографию. Тем важнее для него находка в сейфе." },
    { id: "beach", text: "В руках детей, которые играют на берегу", feedback: "В первых кадрах дети играют с песком. Вертушка связана с детством другого героя, Роберта Фишера." },
    { id: "safe", text: "В маленьком сейфе Мол", feedback: "Кобб запер там вращающийся волчок. Бумажная игрушка возвращает Фишера к воспоминанию об отце." },
  ] },
  { id: "last-frame", kind: "observation", correctId: "cut", topicId: "ending", title: "Что успевает показать камера перед титрами?", options: [
    { id: "falls", text: "Волчок падает на бок, пока Кобб идёт к детям", feedback: "В другой сцене мы действительно видим, как волчок падает. В финале изображение исчезает раньше." },
    { id: "cut", text: "Кобб уходит к детям. Волчок покачивается и продолжает крутиться", feedback: "Зрители видят волчок ещё несколько секунд после того, как Кобб от него отвернулся. Дальше экран темнеет." },
    { id: "watching", text: "Кобб у стола следит за волчком до самого конца", feedback: "За движением волчка продолжаем следить мы. Кобб уже пошёл встречать детей." },
  ] },
  { id: "choice", kind: "reflection", topicId: "idea", title: "Как вы восприняли встречу Фишера с отцом?", options: [
    { id: "experience", text: "Роберт наконец позволил себе жить по-своему", feedback: "Когда вам впервые показалось, что он сам этого хочет?" },
    { id: "manipulation", text: "Мне было больно видеть, как точно команда рассчитала его реакцию", feedback: "Какая деталь выдала вам чужой замысел в этой семейной сцене?" },
    { id: "tension", text: "Я радуюсь за Роберта и всё же не доверяю этой встрече", feedback: "Как изменилось бы ваше впечатление, если бы мы не знали о сделке Сайто и Кобба?" },
  ] },
  { id: "home", kind: "reflection", topicId: "ending", title: "Какая деталь финала осталась с вами?", options: [
    { id: "reality", text: "Лёгкое покачивание волчка", feedback: "Какого ещё мгновения вам хватило бы, чтобы решить для себя, где находится Кобб?" },
    { id: "faces", text: "Дети наконец повернулись лицом", feedback: "Вспомните, как Кобб прежде видел детей. Что изменилось для вас, когда они обернулись?" },
    { id: "letting-go", text: "Кобб больше не смотрит на стол", feedback: "Как вы думаете, почему именно сейчас он смог уйти, не дождавшись результата?" },
  ] },
]

export function quizSummary(answers: QuizAnswers, questions = inceptionQuiz) {
  const answered = questions.filter(q => q.options.some(option => option.id === answers[q.id]))
  return {
    totalAnswered: answered.length,
    complete: answered.length === questions.length,
    observationsTotal: questions.filter(q => q.kind === "observation").length,
    observationsMatched: answered.filter(q => q.kind === "observation" && q.correctId === answers[q.id]).length,
    reflectionsAnswered: answered.filter(q => q.kind === "reflection").length,
  }
}

export function quizRecord(answers: QuizAnswers, questions = inceptionQuiz, title = "Проверка понимания «Начала»"): string | null {
  const summary = quizSummary(answers, questions)
  if (!summary.complete) return null
  return [title, `Совпали с показанными событиями: ${summary.observationsMatched} из ${summary.observationsTotal} наблюдений. Личные трактовки не оцениваются.`, ...questions.map(q => {
    const option = q.options.find(o => o.id === answers[q.id])!
    return `${q.title}\n${q.kind === "reflection" ? "Моё прочтение" : "Мой ответ"}: ${option.text}\nКомментарий к ответу: ${option.feedback}`
  })].join("\n\n")
}
