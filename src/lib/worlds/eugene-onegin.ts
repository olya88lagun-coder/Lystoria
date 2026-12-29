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
  chapterIllustrations: [
    { index: 1, unlockedAt: ch(1), src: "chapters/chapter-01.png", alt: "Петербургская юность Онегина", description: "Онегин едет к больному дяде и заранее тяготится уходом за ним. Пока герой в дороге, рассказчик показывает нам его обычный день в Петербурге." },
    { index: 2, unlockedAt: ch(2), src: "chapters/chapter-02.png", alt: "Дом Лариных", description: "В деревне Онегин сближается с молодым поэтом Ленским. Ленский с детства влюблён в Ольгу Ларину. А рассказчику куда интереснее её старшая сестра Татьяна." },
    { index: 3, unlockedAt: ch(3), src: "chapters/chapter-03.png", alt: "Письмо Татьяны", description: "После визита Онегина соседи прочат его в женихи Татьяне. Она пишет ему ночью, а утром просит няню отправить с письмом внука." },
    { index: 4, unlockedAt: ch(4), src: "chapters/chapter-04.png", alt: "Разговор Татьяны и Онегина в саду", description: "В саду Онегин объясняет, почему боится сделать Татьяну несчастной в браке. Она слушает его сквозь слёзы. К дому они возвращаются вместе." },
    { index: 5, unlockedAt: ch(5), src: "chapters/chapter-05.png", alt: "Сон Татьяны", description: "Во сне медведь приводит Татьяну к лесной хижине. Внутри пируют чудовища. На именинах за столом опять тесно, а к концу вечера Ленский уезжает в ярости." },
    { index: 6, unlockedAt: ch(6), src: "chapters/chapter-06.png", alt: "Дуэль Онегина и Ленского", description: "Ссора приводит Онегина и Ленского к дуэли. Ленский погибает. Рассказчик представляет две возможные судьбы поэта — громкую славу и тихую жизнь помещика." },
    { index: 7, unlockedAt: ch(7), src: "chapters/chapter-07.png", alt: "Татьяна в кабинете Онегина у окна, за ней книжные полки", description: "В книгах Онегина Татьяна находит карандашные пометы. Зимой мать везёт её в Москву. На одном из вечеров тётушки замечают, что на Татьяну смотрит генерал." },
    { index: 8, unlockedAt: ch(8), src: "chapters/chapter-08.png", alt: "Татьяна и Онегин в петербургском свете", description: "На приёме Онегин едва узнаёт Татьяну. Позже он пишет ей о своей любви. Когда они наконец говорят наедине, Татьяна признаётся в своём чувстве и решает остаться верной мужу." },
  ],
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
      hint: "Три приглашения на вечер, обед, театр и бал. Откуда у Онегина хандра?",
    },
    {
      index: 2,
      label: "Глава 2. Деревня и соседи",
      hint: "Онегин и Ленский подолгу спорят. А в соседнем доме растут две совсем разные сестры.",
    },
    {
      index: 3,
      label: "Глава 3. Письмо",
      hint: "Татьяна пишет всю ночь. На рассвете ей предстоит решить, как передать письмо.",
    },
    {
      index: 4,
      label: "Глава 4. Сад",
      hint: "В саду Онегин говорит за двоих. Что слышит в его словах Татьяна?",
    },
    {
      index: 5,
      label: "Глава 5. Именины",
      hint: "После страшного сна Татьяну ждут именины. Онегин решает досадить другу.",
    },
    {
      index: 6,
      label: "Глава 6. Зимнее утро",
      hint: "Друзья встречаются у мельницы. Почему никто не заговорил о примирении?",
    },
    {
      index: 7,
      label: "Глава 7. Усадьба и дорога",
      hint: "Сначала Татьяна читает книги Онегина, потом отправляется с матерью в Москву.",
    },
    {
      index: 8,
      label: "Глава 8. Петербургский зал",
      hint: "Онегин не сразу узнаёт Татьяну. Теперь он сам ждёт ответа на письмо.",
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
        description: "Онегин в театре с двойным лорнетом. Черты лица — версия художника.",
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
        description: "Татьяна в задумчивости у окна. Цвет волос выбран художником.",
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
        description: "Молодой поэт с чёрными кудрями до плеч.",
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
        description: "Улыбающаяся Ольга с голубыми глазами и льняными локонами.",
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
    { from: "onegin", to: "lenskii", relation: "ссора на именинах", unlockedAt: ch(5) },
    { from: "onegin", to: "lenskii", relation: "дуэль у мельницы", unlockedAt: ch(6) },
    { from: "tatiana", to: "onegin", relation: "читает его пометы на полях", unlockedAt: ch(7) },
    { from: "onegin", to: "tatiana", relation: "вновь встречаются в Петербурге", unlockedAt: ch(8) },
  ],
  places: [
    {
      id: "petersburg-youth",
      name: "Петербургский день Онегина",
      note: "С бульвара Онегин едет обедать, оттуда спешит в театр. Там он первым делом разглядывает публику в ложах.",
      unlockedAt: ch(1),
      layer: "petersburg",
      map: { x: 78, y: 28 },
      imageSrc: placeImage("petersburg-youth"),
    },
    {
      id: "larin-drawing-room",
      name: "Гостиная Лариных",
      note: "Родители Лариных по вечерам собирали соседей за чаем. В доме помнят и старинные обычаи, и модные в молодости матери романы.",
      unlockedAt: ch(2),
      layer: "village",
      map: { x: 32, y: 48 },
      imageSrc: placeImage("larin-drawing-room"),
    },
    {
      id: "writing-desk",
      name: "Ночной письменный стол",
      note: "В доме все спят. Татьяна просит няню принести перо и бумагу и остаётся одна при луне.",
      unlockedAt: ch(3),
      layer: "village",
      map: { x: 24, y: 62 },
      imageSrc: placeImage("writing-desk"),
    },
    {
      id: "garden-path",
      name: "Садовая дорожка",
      note: "Татьяна бежит через сад. В конце аллеи она видит перед собой Онегина.",
      unlockedAt: ch(4),
      layer: "village",
      map: { x: 40, y: 70 },
      imageSrc: placeImage("garden-path"),
    },
    {
      id: "winter-clearing",
      name: "Зимняя поляна",
      note: "За мельницей Зарецкий отмеряет расстояние между противниками. От одного до другого — тридцать два шага.",
      unlockedAt: ch(6),
      layer: "road",
      map: { x: 55, y: 58 },
      imageSrc: placeImage("winter-clearing"),
    },
    {
      id: "onegin-study",
      name: "Кабинет в усадьбе Онегина",
      note: "Когда Онегин уехал, в кабинете остались книги с его пометами, портрет Байрона и фигурка Наполеона.",
      unlockedAt: ch(7),
      layer: "village",
      map: { x: 48, y: 36 },
      imageSrc: placeImage("onegin-study"),
    },
    {
      id: "petersburg-hall",
      name: "Петербургский зал",
      note: "В зале появляется дама в малиновом берете. Онегин снова и снова подносит к глазам лорнет.",
      unlockedAt: ch(8),
      layer: "petersburg",
      map: { x: 82, y: 42 },
      imageSrc: placeImage("petersburg-hall"),
    },
  ],
  timeline: [
    { id: "t-petersburg", label: "Светская жизнь Онегина", axis: "petersburg", unlockedAt: ch(1), characterIds: ["onegin"], placeIds: ["petersburg-youth"] },
    { id: "t-village", label: "Онегин и Ленский. Семья Лариных", axis: "village", unlockedAt: ch(2), characterIds: ["onegin", "tatiana", "lenskii", "olga"], placeIds: ["larin-drawing-room"] },
    { id: "t-letter", label: "Письмо Татьяны", axis: "village", unlockedAt: ch(3), characterIds: ["tatiana"], placeIds: ["writing-desk"] },
    { id: "t-garden", label: "Разговор в саду", axis: "village", unlockedAt: ch(4), characterIds: ["onegin", "tatiana"], placeIds: ["garden-path"] },
    { id: "t-name-day", label: "Именины Татьяны", axis: "village", unlockedAt: ch(5), characterIds: ["tatiana", "onegin", "lenskii", "olga"], placeIds: ["larin-drawing-room"] },
    { id: "t-winter", label: "Зимнее утро", axis: "road", unlockedAt: ch(6), characterIds: ["onegin", "lenskii"], placeIds: ["winter-clearing"] },
    { id: "t-study", label: "Кабинет и дорога", axis: "road", unlockedAt: ch(7), characterIds: ["tatiana"], placeIds: ["onegin-study"] },
    { id: "t-return", label: "Снова Петербург", axis: "petersburg", unlockedAt: ch(8), characterIds: ["onegin", "tatiana"], placeIds: ["petersburg-hall"] },
  ],
  confusionNodes: [
    {
      id: "who-is-onegin",
      title: "Чем Онегин занят весь день?",
      summary:
        "Онегин ещё в постели, а его уже зовут в три дома. Он может успеть всюду. К концу дня мы видим, что даже в театре он зевает. Рассказчик даёт этой усталости имя — хандра. Одно из возможных объяснений подсказывает сам распорядок дня. Завтра всё начнётся сначала. Глава I, строфы XV, XXI, XXXVI–XXXVIII.",
      discussionQuestion:
        "В какой момент вам впервые стало заметно, что Онегину скучно?",
      unlockedAt: ch(1),
    },
    {
      id: "onegin-stanza",
      title: "Как устроена онегинская строфа?",
      summary:
        "В четырнадцати строках четырёхстопного ямба рифмы идут по схеме AbAb CCdd EffE gg. Прописные буквы обозначают женские рифмы, строчные — мужские. В первой строфе две последние строки рифмуются друг с другом. В них и звучит мысль, которую племянник едва ли высказал бы дяде вслух.",
      discussionQuestion:
        "Как меняется смысл первых четырёх строк, когда вы дочитываете последние две?",
      unlockedAt: ch(1),
    },
    {
      id: "creation-story",
      title: "Как читали роман первые читатели?",
      summary:
        "В 1825 году вышла первая глава. Читатель мог дойти до конца книги и всё ещё не знать, что ждёт Онегина в деревне. Восемь глав под одной обложкой вышли в 1833 году.",
      discussionQuestion:
        "На какой вопрос вы больше всего хотели бы получить ответ после первой главы?",
      unlockedAt: ch(1),
    },
    {
      id: "two-sisters",
      title: "Как рассказчик знакомит нас с сёстрами?",
      summary:
        "Ольгу мы сразу можем представить по улыбке, голубым глазам и льняным локонам. О Татьяне сначала узнаём, что она молчит, сторонится детских игр и подолгу сидит у окна. Для одной сестры рассказчик выбирает черты лица, для другой — привычки. Глава II, строфы XXIII–XXIX.",
      discussionQuestion:
        "Что вы узнали бы об Ольге, если бы о ней рассказывал только Ленский?",
      unlockedAt: ch(2),
    },
    {
      id: "why-letter",
      title: "Чем рискует Татьяна, отправляя письмо?",
      summary:
        "В первых же строках Татьяна допускает, что Онегин может ответить ей презрением. Она объясняет, почему всё-таки пишет. Если бы можно было хотя бы изредка его видеть, она предпочла бы молчать. Рассказчик предупреждает, что перед нами перевод с французского. Глава III, строфы XXVI–XXXI и письмо Татьяны.",
      discussionQuestion:
        "Где вы впервые слышите в письме обращение на «ты»? Что меняется в этот момент?",
      unlockedAt: ch(3),
    },
    {
      id: "garden-talk",
      title: "Почему разговор в саду похож на урок?",
      summary:
        "Онегин обещает ответить на признание такой же откровенностью. Сначала он говорит о своём характере и о том, каким мужем оказался бы. Под конец уже советует Татьяне, как ей вести себя с другими. Рассказчик называет эту речь проповедью. Глава IV, строфы XII–XVII.",
      discussionQuestion:
        "Как изменился бы ваш взгляд на Онегина, если бы он закончил речь до совета?",
      unlockedAt: ch(4),
    },
    {
      id: "name-day-crack",
      title: "За что Онегин мстит Ленскому?",
      summary:
        "Ленский обещал, что на именинах будут только свои. В доме полно гостей, а Онегина сажают напротив взволнованной Татьяны. Он решает досадить другу и приглашает Ольгу танцевать. Ленский видит танец, но о решении Онегина знает только читатель. Главы IV и V.",
      discussionQuestion:
        "На какой поступок Ольги Ленский реагирует острее всего?",
      unlockedAt: ch(5),
    },
    {
      id: "winter-morning",
      title: "Где ещё можно было остановить поединок?",
      summary:
        "Онегин даёт ответ Зарецкому без колебаний. Оставшись один, он уже видит, что сам виноват перед другом. Позже и ревность Ленского проходит. У каждого появляется повод заговорить о мире, но друзья встречаются только у мельницы. Глава VI, строфы IX–XVII, XXVII–XXX.",
      discussionQuestion:
        "Кого Онегин представляет себе, когда думает о возможных насмешках?",
      unlockedAt: ch(6),
    },
    {
      id: "reading-the-study",
      title: "Что Татьяна узнаёт по пометам на полях?",
      summary:
        "Ей попадаются следы ногтей и карандашные пометы. Иногда Онегин оставлял целое слово, иногда только крест или вопросительный знак. У Татьяны возникает новая догадка. Может быть, и он, подобно ей самой, брал пример с книжных героев? Глава VII, строфы XXII–XXIV.",
      discussionQuestion:
        "Какая деталь в кабинете говорит о вкусах хозяина, а какая — о его сомнениях?",
      unlockedAt: ch(7),
    },
    {
      id: "tatiana-final-response",
      title: "Что сказано в финальном ответе Татьяны?",
      summary: "В главе VIII финальный ответ — устный разговор, не письмо. Онегин застаёт Татьяну за чтением, падает к её ногам и молчит. Она напоминает ему о встрече в саду, спрашивает, почему он полюбил её теперь, и просит оставить её. Татьяна по-прежнему любит Онегина и намерена хранить верность мужу. Глава VIII, строфы XL–XLVII.\n\nВозможное прочтение. Татьяна сомневается, что Онегин полюбил бы её, останься она в деревне. Это её догадка о его чувствах. Сам Онегин в этой сцене не успевает ответить.",
      discussionQuestion: "Почему Татьяна вспоминает деревенский дом именно в этом разговоре?",
      unlockedAt: ch(8),
    },
    {
      id: "late-petersburg",
      title: "Почему Онегин не сразу узнаёт Татьяну?",
      summary:
        "Он несколько раз наводит лорнет на даму в малиновом берете. Ему знакомы её черты, но он всё-таки спрашивает князя, кто она. Татьяна при встрече так хорошо владеет собой, что Онегин тщетно ищет на её лице следы волнения. Глава VIII, строфы XVII–XIX.",
      discussionQuestion:
        "Что в поведении Татьяны можно увидеть со стороны, а о чём приходится догадываться?",
      unlockedAt: ch(8),
    },
    {
      id: "essay-compose",
      title: "С чего начать сочинение?",
      summary:
        "Выберите короткий эпизод и запишите, что вас в нём удивило. Например, герои то и дело спорят, а встречаются всё чаще. Предложите своё объяснение. Теперь найдите в другой сцене деталь, из-за которой вашу мысль придётся уточнить.",
      discussionQuestion:
        "Какая реплика героя убедительнее всего возражает вашей версии?",
      unlockedAt: ch(2),
    },
  ],
}

export function getEugeneOneginEducation(): ClassicEducation {
  return eugeneOneginEducation
}
