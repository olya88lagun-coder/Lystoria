import "server-only"

import type { ClassicEducation } from "@/lib/classic-education"
import type { Bookmark, World } from "@/lib/types"
import { eugeneOneginEducation } from "@/lib/worlds/eugene-onegin-education"
import { schoolOneginUnderstanding } from "./school-onegin-quiz"

const ch = (index: number, label = `Глава ${index}`): Bookmark => ({
  kind: "chapter",
  index,
  label,
})

const portrait = (id: string) => `/portraits/eugene-onegin/${id}.webp` as const
const placeImage = (id: string) => `/places/eugene-onegin/${id}.webp` as const

/**
 * А. С. Пушкин — «Евгений Онегин».
 * Полный мир Листории + образовательный эталон классики для lystoria.ru.
 */
export const eugeneOneginWorld: World = {
  workId: "eugene-onegin",
  atmosphere: {
    imageSrc: "/atmospheres/eugene-onegin.webp",
    tint: "#2a241c",
    glow: "rgba(196, 154, 90, 0.16)",
  },
  silhouetteSrc: portrait("silhouette"),
  placeFogSrc: "/atmospheres/eugene-onegin.webp",
  layerLabels: {
    petersburg: "Петербург",
    village: "Деревня",
    road: "Дорога",
  },
  chapterGuides: [
    {
      index: 1,
      label: "Глава 1. Петербургский день",
      hint: "Знакомство с Онегиным: свет, скука и первые контуры хандры.",
    },
    {
      index: 2,
      label: "Глава 2. Деревня и соседи",
      hint: "Ленский, Ольга, Татьяна и дом Лариных входят в круг романа.",
    },
    {
      index: 3,
      label: "Глава 3. Письмо",
      hint: "Ночной стол, смелость чувства и письмо, которое меняет ритм.",
    },
    {
      index: 4,
      label: "Глава 4. Сад",
      hint: "Разговор на дорожке: отказ, ясность и цена прямоты.",
    },
    {
      index: 5,
      label: "Глава 5. Именины",
      hint: "Сон, гости и деревенский праздник, где частное становится публичным.",
    },
    {
      index: 6,
      label: "Глава 6. Зимнее утро",
      hint: "Ленский и Онегин оказываются на грани, где шутка уже не шутка.",
    },
    {
      index: 7,
      label: "Глава 7. Усадьба и дорога",
      hint: "Татьяна читает следы Онегина в кабинете — и уезжает в новый свет.",
    },
    {
      index: 8,
      label: "Глава 8. Петербургский зал",
      hint: "Поздний свет, встреча и разговор, в котором герои уже другие.",
    },
  ],
  understandingCheck: { unlockedAt: ch(8), questions: schoolOneginUnderstanding },
  characters: [
    {
      id: "onegin",
      name: "Евгений Онегин",
      role: "Петербургский дворянин. Рассказчик знакомит нас с его образованием, светскими привычками и хандрой.",
      unlockedAt: ch(1),
      portrait: {
        description: "Молодой петербургский дворянин: холодная элегантность, усталый взгляд.",
        imageSrc: portrait("onegin"),
        accent: "ink",
        motif: "spectacles",
      },
    },
    {
      id: "tatiana",
      name: "Татьяна Ларина",
      role: "Старшая сестра Ольги. Много читает и держится в стороне от привычных развлечений.",
      unlockedAt: ch(2),
      portrait: {
        description: "Задумчивая девушка с открытым лицом, тихая сила.",
        imageSrc: portrait("tatiana"),
        accent: "ochre",
        motif: "quill",
      },
    },
    {
      id: "lenskii",
      name: "Владимир Ленский",
      role: "Сосед Онегина, молодой поэт. Вернулся из Германии и влюблён в Ольгу.",
      unlockedAt: ch(2),
      portrait: {
        description: "Юный поэт с горящими глазами и романтическим пылом.",
        imageSrc: portrait("lenskii"),
        accent: "mist",
        motif: "quill",
      },
    },
    {
      id: "olga",
      name: "Ольга Ларина",
      role: "Младшая сестра Татьяны. Рассказчик показывает её через привычный образ юной красавицы.",
      unlockedAt: ch(2),
      portrait: {
        description: "Живая румяная девушка, открытая улыбка.",
        imageSrc: portrait("olga"),
        accent: "gold",
        motif: "wing",
      },
    },
  ],
  relations: [
    { from: "onegin", to: "lenskii", relation: "соседская дружба", unlockedAt: ch(2) },
    { from: "lenskii", to: "olga", relation: "влюблённость", unlockedAt: ch(2) },
    { from: "tatiana", to: "olga", relation: "сёстры", unlockedAt: ch(2) },
    { from: "tatiana", to: "onegin", relation: "первое сильное чувство", unlockedAt: ch(3) },
    { from: "onegin", to: "tatiana", relation: "разговор в саду", unlockedAt: ch(4) },
    { from: "onegin", to: "lenskii", relation: "трещина в дружбе", unlockedAt: ch(5) },
    { from: "onegin", to: "lenskii", relation: "зимняя встреча", unlockedAt: ch(6) },
    { from: "tatiana", to: "onegin", relation: "читает его следы", unlockedAt: ch(7) },
    { from: "onegin", to: "tatiana", relation: "поздняя петербургская встреча", unlockedAt: ch(8) },
  ],
  places: [
    {
      id: "petersburg-youth",
      name: "Петербургский день Онегина",
      note: "Театры, балы, прогулки — и усталость от того, что должно бы увлекать. Быт дворянина измеряется расписанием впечатлений.",
      unlockedAt: ch(1),
      layer: "petersburg",
      map: { x: 78, y: 28 },
      imageSrc: placeImage("petersburg-youth"),
    },
    {
      id: "larin-drawing-room",
      name: "Гостиная Лариных",
      note: "Домашний круг: чай, соседи, простота. Французское воспитание соседствует с русской усадебной повседневностью.",
      unlockedAt: ch(2),
      layer: "village",
      map: { x: 32, y: 48 },
      imageSrc: placeImage("larin-drawing-room"),
    },
    {
      id: "writing-desk",
      name: "Ночной письменный стол",
      note: "Место смелости: письмо рождается ночью. Не цитируем письмо в подписи — важна сцена риска.",
      unlockedAt: ch(3),
      layer: "village",
      map: { x: 24, y: 62 },
      imageSrc: placeImage("writing-desk"),
    },
    {
      id: "garden-path",
      name: "Садовая дорожка",
      note: "Полуприватное пространство разговора: здесь сталкиваются чувство и правила.",
      unlockedAt: ch(4),
      layer: "village",
      map: { x: 40, y: 70 },
      imageSrc: placeImage("garden-path"),
    },
    {
      id: "winter-clearing",
      name: "Зимняя поляна",
      note: "Холодный простор, где частная обида становится необратимым шагом. Подпись без развязки.",
      unlockedAt: ch(6),
      layer: "road",
      map: { x: 55, y: 58 },
      imageSrc: placeImage("winter-clearing"),
    },
    {
      id: "onegin-study",
      name: "Кабинет в усадьбе Онегина",
      note: "Книги и следы привычек: Татьяна учится читать человека по кабинету.",
      unlockedAt: ch(7),
      layer: "village",
      map: { x: 48, y: 36 },
      imageSrc: placeImage("onegin-study"),
    },
    {
      id: "petersburg-hall",
      name: "Петербургский зал",
      note: "Поздний свет столицы: другая Татьяна, другой круг. Подпись без развязки.",
      unlockedAt: ch(8),
      layer: "petersburg",
      map: { x: 82, y: 42 },
      imageSrc: placeImage("petersburg-hall"),
    },
  ],
  timeline: [
    { id: "t-petersburg", label: "Светская жизнь Онегина", axis: "petersburg", unlockedAt: ch(1), characterIds: ["onegin"], placeIds: ["petersburg-youth"] },
    { id: "t-village", label: "Переезд в деревню и новые соседи", axis: "village", unlockedAt: ch(2), characterIds: ["onegin", "tatiana", "lenskii", "olga"], placeIds: ["larin-drawing-room"] },
    { id: "t-letter", label: "Письмо Татьяны", axis: "village", unlockedAt: ch(3), characterIds: ["tatiana"], placeIds: ["writing-desk"] },
    { id: "t-garden", label: "Разговор в саду", axis: "village", unlockedAt: ch(4), characterIds: ["onegin", "tatiana"], placeIds: ["garden-path"] },
    { id: "t-name-day", label: "Именины и разлад", axis: "village", unlockedAt: ch(5), characterIds: ["onegin", "lenskii", "olga"] },
    { id: "t-winter", label: "Зимнее утро", axis: "road", unlockedAt: ch(6), characterIds: ["onegin", "lenskii"], placeIds: ["winter-clearing"] },
    { id: "t-study", label: "Кабинет и дорога", axis: "road", unlockedAt: ch(7), characterIds: ["tatiana"], placeIds: ["onegin-study"] },
    { id: "t-return", label: "Снова Петербург", axis: "petersburg", unlockedAt: ch(8), characterIds: ["onegin", "tatiana"], placeIds: ["petersburg-hall"] },
  ],
  confusionNodes: [
    {
      id: "who-is-onegin",
      title: "Кто такой Онегин на этом этапе?",
      summary:
        "В первой главе Онегин — петербургский дворянин, умеющий жить в свете: театр, балы, наряды. Пушкин сразу показывает и блеск, и пустоту. «Хандра» здесь не лень, а усталость от роли. Вывод о «лишнем человеке» — интерпретация; её лучше проверять дальше по роману.\n\nСловарь: хандра — тоска без ясной причины; денди — светский человек моды и манер; свет — общество как сцена и суд.",
      discussionQuestion:
        "Что в первой главе принадлежит свету вокруг Онегина, а что — его собственному взгляду?",
      unlockedAt: ch(1),
    },
    {
      id: "onegin-stanza",
      title: "Зачем онегинская строфа?",
      summary:
        "14 строк ямба со схемой рифм AbAb ccdd EffE gg. Форма — не украшение: она даёт смене сюжета, шутки и лирического дыхания. Лучше прочитать одну строфу вслух, чем заучить схему «для галочки».",
      discussionQuestion:
        "Где в выбранной строфе сюжет, где жест повествователя, где улыбка рифмы?",
      unlockedAt: ch(1),
    },
    {
      id: "creation-story",
      title: "Как рождался роман в стихах?",
      summary:
        "Пушкин писал «Онегина» годами и публиковал главами: современники читали его как сериал эпохи. Роман рос вместе с автором — поэтому в нём слышны светская шутка, деревенская тишина и поздняя горечь. Жанр «романа в стихах» соединяет свободу сюжета с музыкой стиха.",
      discussionQuestion:
        "Что меняется в ощущении героев от того, что историю ведёт стих, а не проза?",
      unlockedAt: ch(1),
    },
    {
      id: "two-sisters",
      title: "Почему Татьяна и Ольга так несхожи?",
      summary:
        "Сёстры даны контрастом: Ольга открыта и жива; Татьяна тише и ближе к книгам. Пушкин не говорит, что одна «лучше»: он показывает два способа быть в одном доме. Ленский влюблён в Ольгу; читательское внимание тянется к Татьяне.",
      discussionQuestion:
        "Какие детали дома Лариных объясняют разные характеры сестёр?",
      unlockedAt: ch(2),
    },
    {
      id: "why-letter",
      title: "Почему письмо — смелость, а не слабость?",
      summary:
        "Письмо нарушает правило: обычно первый шаг делает мужчина. Татьяна пишет сама. В языке слышны романы — и собственный голос: стыд, решимость, просьба о понимании. Пушкин не смеётся над чувством.",
      discussionQuestion:
        "Где в письме голос самой Татьяны, а где отголосок прочитанных романов?",
      unlockedAt: ch(3),
    },
    {
      id: "garden-talk",
      title: "Что происходит в разговоре в саду?",
      summary:
        "Онегин отвечает прямо по своим правилам: не играет в любовь, которую не чувствует. Но прямота может ранить. Сцена важна качеством отказа: учит ли он, унижает ли, оставляет ли достоинство.",
      discussionQuestion:
        "Можно ли назвать отказ честным — и достаточной ли честности для этой сцены?",
      unlockedAt: ch(4),
    },
    {
      id: "name-day-crack",
      title: "Почему на именинах трескается дружба?",
      summary:
        "Праздник делает частное публичным. Шутка, ревность, взгляды гостей — и дружба получает удар. Бал и деревенский праздник — театр, где смотрят и оценивают.",
      discussionQuestion:
        "Какой жест кажется решающим — и почему его нельзя сразу «просто извинить»?",
      unlockedAt: ch(5),
    },
    {
      id: "winter-morning",
      title: "Что поставлено на карту зимним утром?",
      summary:
        "Конфликт выходит на холодный простор. Важно не забегать к исходу: обида, честь и упрямство уже сильнее мягкости. Кодекс дуэли обставляет ссору правилами.",
      discussionQuestion:
        "Чего здесь больше — случая, характера или давления «как принято»?",
      unlockedAt: ch(6),
    },
    {
      id: "reading-the-study",
      title: "Зачем Татьяна читает кабинет Онегина?",
      summary:
        "Она входит в пространство героя без него. Книги и пометки — следы ума и моды. Любовь становится исследованием, а не только мечтой.",
      discussionQuestion:
        "Что важнее в кабинете — книги на полках или следы, как ими пользовались?",
      unlockedAt: ch(7),
    },
    {
      id: "tatiana-final-response",
      title: "Что сказано в финальном ответе Татьяны?",
      summary: "Наблюдение по тексту: в главе VIII финальный ответ — устный разговор при личной встрече Татьяны и Онегина в Петербурге, не письмо. Она признаёт, что любит Онегина, говорит о своём замужестве, просит его оставить её и намерена хранить верность мужу. Письмо Татьяны из главы III — раннее признание; в главе VIII письма пишет Онегин, а заключительное объяснение Татьяна произносит при встрече. Нельзя подменять её финальный отказ описанием смелости раннего письма.\n\nВозможное прочтение: решение можно обсуждать через обязательство, личный выбор и сомнение в причинах поздней страсти Онегина. Эти объяснения нужно подтверждать репликами сцены; они не заменяют различия между сохраняющимся чувством и отказом изменить принятую жизнь. Источник: А. С. Пушкин, «Евгений Онегин», глава VIII, строфы XLII–XLVIII.",
      discussionQuestion: "Какие слова показывают сохраняющееся чувство, а какие — решение героини?",
      unlockedAt: ch(8),
    },
    {
      id: "late-petersburg",
      title: "Почему поздний Петербург — другой мир?",
      summary:
        "Столичный зал снова полон глаз, но герои прошли свой путь. Это не повтор первой встречи, а встреча людей, узнавших цену прежних решений. Школьный ярлык «она отказала» сужает сцену.",
      discussionQuestion:
        "Что изменилось сильнее — свет вокруг героев или их способность видеть друг друга?",
      unlockedAt: ch(8),
    },
    {
      id: "essay-compose",
      title: "Как собрать мысль для сочинения?",
      summary:
        "Мастерская Листории не выдаёт готовый текст. Каркас: тезис одной фразой → два доказательства из разных сцен → контраргумент → вывод без «единственно верной морали». Не начинайте с ярлыка «лишний человек», если можете обойтись наблюдением.",
      discussionQuestion:
        "Какой тезис об Онегине или Татьяне вы готовы защитить двумя сценами?",
      unlockedAt: ch(2),
    },
  ],
}

export function getEugeneOneginEducation(): ClassicEducation {
  return eugeneOneginEducation
}
