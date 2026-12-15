import "server-only"
import type { Bookmark, World } from "@/lib/types"
import { prideAndPrejudiceQuiz } from "./pride-and-prejudice-quiz"

const ch = (index: number): Bookmark => ({ kind: "chapter", index, label: `Глава ${index}` })
const portrait = (id: string) => `/portraits/pride-and-prejudice/${id}.png`
const placeImage = (id: string) => `/places/pride-and-prejudice/${id}.webp`

/** Сквозная нумерация 61 главы; поздние сведения открываются только после закладки. */
export const prideAndPrejudiceWorld: World = {
  workId: "pride-and-prejudice",
  atmosphere: { imageSrc: "/places/pride-and-prejudice/header.png", tint: "#34483a", glow: "rgba(202, 170, 110, .14)" },
  understandingCheck: { unlockedAt: ch(61), questions: prideAndPrejudiceQuiz },
  layerLabels: { hertfordshire: "Хартфордшир", kent: "Кент", derbyshire: "Дербишир" },
  chapterGuides: Array.from({ length: 61 }, (_, i) => {
    const index = i + 1
    const hints: Record<number, string> = {
      1: "Новость о Незерфилде и семейный разговор.",
      3: "Танцы в Меритоне и первое впечатление.",
      18: "Бал в Незерфилде и разговоры, которые легко понять неверно.",
      24: "Новый том: письма и ожидания после зимы.",
      34: "Разговор в Хансфорде меняет ход взаимных суждений.",
      35: "Письмо предлагает другой взгляд на знакомые события.",
      43: "Поездка в Дербишир и встреча с Пемберли.",
      59: "Открытый разговор во время прогулки.",
      61: "Последняя глава: жизнь после принятых решений.",
    }
    return { index, label: `Глава ${index}`, hint: hints[index] ?? (index <= 23 ? "Том I: следите за тем, что герои видят сами и что слышат от других." : index <= 42 ? "Том II: сравнивайте прежние суждения с новыми сведениями." : "Том III: замечайте, как меняются поступки и разговоры.") }
  }),
  characters: [
    { id: "elizabeth", name: "Элизабет Беннет", role: "одна из пяти сестёр", unlockedAt: ch(1), portrait: { description: "Наблюдательная молодая женщина с выразительным взглядом.", imageSrc: portrait("elizabeth"), accent: "ochre", motif: "quill" } },
    { id: "jane", name: "Джейн Беннет", role: "старшая сестра Элизабет", unlockedAt: ch(1), portrait: { description: "Красота и спокойная, добрая манера держаться.", imageSrc: portrait("jane"), accent: "mist", motif: "wing" } },
    { id: "darcy", name: "Фицуильям Дарси", role: "гость мистера Бингли", unlockedAt: ch(3), portrait: { description: "Статный молодой джентльмен с красивым лицом и сдержанными манерами.", imageSrc: portrait("darcy"), accent: "ink", motif: "hat" } },
    { id: "bingley", name: "Чарльз Бингли", role: "новый жилец Незерфилда", unlockedAt: ch(3), portrait: { description: "Приятное лицо и непринуждённые манеры.", imageSrc: portrait("bingley"), accent: "gold", motif: "hat" } },
    { id: "mrs-bennet", name: "Миссис Беннет", role: "мать пяти дочерей", unlockedAt: ch(1), portrait: { description: "Живая, тревожная хозяйка дома.", imageSrc: portrait("mrs-bennet"), accent: "ember", motif: "quill" } },
    { id: "mr-bennet", name: "Мистер Беннет", role: "отец семейства", unlockedAt: ch(1), portrait: { description: "Ироничный наблюдатель в семейной гостиной.", imageSrc: portrait("mr-bennet"), accent: "ink", motif: "spectacles" } },
    { id: "charlotte", name: "Шарлотта Лукас", role: "подруга Элизабет", unlockedAt: ch(5), portrait: { description: "Рассудительная подруга Элизабет, около двадцати семи лет; скромный внешний образ.", imageSrc: portrait("charlotte"), accent: "ochre", motif: "quill" } },
    { id: "wickham", name: "Джордж Уикхем", role: "офицер ополчения", unlockedAt: ch(15), portrait: { description: "Красивый, обходительный молодой человек в гражданской одежде при первом появлении.", imageSrc: portrait("wickham"), accent: "mist", motif: "mask" } },
  ],
  relations: [
    { from: "elizabeth", to: "jane", relation: "сёстры и доверенные собеседницы", unlockedAt: ch(1) },
    { from: "mrs-bennet", to: "mr-bennet", relation: "супруги с разными взглядами", unlockedAt: ch(1) },
    { from: "mrs-bennet", to: "elizabeth", relation: "мать и дочь", unlockedAt: ch(1) },
    { from: "bingley", to: "darcy", relation: "друзья", unlockedAt: ch(3) },
    { from: "bingley", to: "jane", relation: "взаимная симпатия", unlockedAt: ch(6) },
    { from: "charlotte", to: "elizabeth", relation: "подруги с разным взглядом на брак", unlockedAt: ch(22) },
    { from: "wickham", to: "darcy", relation: "противоречащие рассказы о прошлом", unlockedAt: ch(16) },
    { from: "elizabeth", to: "darcy", relation: "взаимные суждения меняются", unlockedAt: ch(43) },
  ],
  places: [
    { id: "longbourn", name: "Лонгборн", note: "Дом Беннетов: здесь частные решения становятся семейным делом.", layer: "hertfordshire", map: { x: 14, y: 18 }, imageSrc: placeImage("longbourn"), unlockedAt: ch(1) },
    { id: "meryton", name: "Меритон", note: "Соседские новости, знакомства и танцы.", layer: "hertfordshire", map: { x: 16, y: 48 }, imageSrc: placeImage("meryton"), unlockedAt: ch(3) },
    { id: "netherfield", name: "Незерфилд", note: "Новый дом Бингли и место светских встреч.", layer: "hertfordshire", map: { x: 52, y: 19 }, imageSrc: placeImage("netherfield"), unlockedAt: ch(3) },
    { id: "hunsford", name: "Хансфорд", note: "Скромный дом в тени Розингса; разговоры требуют пересмотра.", layer: "kent", map: { x: 61, y: 40 }, imageSrc: placeImage("hunsford"), unlockedAt: ch(27) },
    { id: "rosings", name: "Розингс", note: "Усадьба леди Кэтрин, где статус постоянно напоминает о себе.", layer: "kent", map: { x: 86, y: 19 }, imageSrc: placeImage("rosings"), unlockedAt: ch(29) },
    { id: "pemberley", name: "Пемберли", note: "Поместье Дарси в Дербишире: архитектура и люди меняют взгляд гостьи.", layer: "derbyshire", map: { x: 69, y: 62 }, imageSrc: placeImage("pemberley"), unlockedAt: ch(43) },
  ],
  timeline: [
    { id: "new-neighbour", label: "Новость о Незерфилде", axis: "hertfordshire", placeIds: ["longbourn"], characterIds: ["mrs-bennet", "mr-bennet"], unlockedAt: ch(1) },
    { id: "assembly", label: "Соседский бал", axis: "hertfordshire", placeIds: ["meryton"], characterIds: ["elizabeth", "darcy"], unlockedAt: ch(3) },
    { id: "netherfield-ball", label: "Бал в Незерфилде", axis: "hertfordshire", placeIds: ["netherfield"], unlockedAt: ch(18) },
    { id: "hunsford-talk", label: "Разговор в Хансфорде", axis: "kent", placeIds: ["hunsford"], unlockedAt: ch(34) },
    { id: "letter", label: "Письмо и новое прочтение прошлого", axis: "kent", unlockedAt: ch(35) },
    { id: "derbyshire", label: "Поездка в Дербишир", axis: "derbyshire", placeIds: ["pemberley"], unlockedAt: ch(43) },
    { id: "open-talk", label: "Прогулка и открытый разговор", axis: "hertfordshire", unlockedAt: ch(59) },
  ],
  confusionNodes: [
    { id: "inheritance", title: "Почему наследство Лонгборна тревожит семью?", summary: "Условия наследования ограничивают будущее дочерей. Это объясняет давление вокруг брака, но не определяет чувства каждой из них.", discussionQuestion: "Где в первой главе тревога о будущем звучит громче шутки?", unlockedAt: ch(1) },
    { id: "first-impression", title: "Что Элизабет знает о Дарси после бала?", summary: "Отделите его слова и поступки от реакции гостей и собственной обиды Элизабет.", discussionQuestion: "Какая деталь бала для вас факт, а какая — уже толкование?", unlockedAt: ch(3) },
    { id: "charlotte", title: "Почему Шарлотта выбирает иначе?", summary: "Для Шарлотты устойчивое положение значит больше, чем романтическое ожидание. Сравните её обстоятельства с обстоятельствами Элизабет.", discussionQuestion: "Чей довод о браке вам ближе — Шарлотты или Элизабет — и почему?", unlockedAt: ch(22) },
    { id: "letter-reading", title: "Что меняет письмо Дарси?", summary: "Письмо предлагает его версию событий. Элизабет перечитывает её вместе с прежними свидетельствами, а не просто принимает на веру.", discussionQuestion: "Какой прежний «факт» вам труднее всего пересмотреть вместе с ней?", unlockedAt: ch(36) },
    { id: "pemberley-perspective", title: "Почему Пемберли важно для нового взгляда?", summary: "Дом, слуги и привычная жизнь хозяина дают Элизабет сведения вне бала и прежних слухов.", discussionQuestion: "Что убеждает сильнее — вид дома или слова людей о хозяине?", unlockedAt: ch(43) },
    { id: "open-judgment", title: "Что значит преодолеть предубеждение к финалу?", summary: "Поздние разговоры показывают взаимный пересмотр ошибок. Можно читать финал как победу чувства, как победу самокритики или как умение говорить открыто — текст держит эти линии рядом.", discussionQuestion: "Какая перемена для вас главная — в фактах, в самооценке или в тоне разговора?", unlockedAt: ch(59) },
  ],
}
