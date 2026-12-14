import "server-only"
import { littlePrinceTopics } from "./little-prince-topics"
import { littlePrinceQuiz } from "./little-prince-quiz"
import type { Bookmark, World } from "@/lib/types"

const ch = (index: number, label = `Глава ${index}`): Bookmark => ({
  kind: "chapter",
  index,
  label,
})

const portrait = (id: string) => `/portraits/little-prince/${id}.jpg` as const
const placeImage = (id: string) => `/places/little-prince/${id}.jpg` as const

export const LITTLE_PRINCE_SILHOUETTE_SRC =
  "/portraits/little-prince/silhouette.jpg"

/**
 * Антуан де Сент-Экзюпери — «Маленький принц».
 * Free personal-beta book world: Sahara / asteroids / Earth axes, chapter unlocks.
 */
export const littlePrinceWorld: World = {
  workId: "little-prince",
  atmosphere: {
    imageSrc: "/atmospheres/little-prince.jpg",
    tint: "#1a2438",
    glow: "rgba(242, 193, 78, 0.14)",
  },
  silhouetteSrc: LITTLE_PRINCE_SILHOUETTE_SRC,
  placeFogSrc: "/atmospheres/little-prince.jpg",
  understandingCheck: { unlockedAt: ch(27), questions: littlePrinceQuiz },
  layerLabels: {
    memory: "Воспоминания",
    sahara: "Сахара",
    asteroids: "Астероиды",
    earth: "Земля",
  },
  chapterGuides: [
    {
      index: 1,
      label: "Глава 1. Рисунок №1",
      hint: "Взрослые видят шляпу. Лётчик помнит, как рисовал удава — и как его не поняли.",
    },
    {
      index: 2,
      label: "Глава 2. Маленький принц",
      hint: "Сахара, сломанный мотор и голос: «Нарисуй мне барашка».",
    },
    {
      index: 3,
      label: "Глава 3. Планета",
      hint: "Разговор о планете: куда он уходит и откуда пришёл.",
    },
    {
      index: 4,
      label: "Глава 4. Б-612",
      hint: "Астероид Б-612 и взрослые, которые верят только цифрам.",
    },
    {
      index: 5,
      label: "Глава 5. Баобабы",
      hint: "Маленькие ростки, которые нельзя оставлять — иначе они разорвут мир.",
    },
    {
      index: 6,
      label: "Глава 6. Закаты",
      hint: "На крошечной планете можно увидеть сорок три заката в один день.",
    },
    {
      index: 7,
      label: "Глава 7. Цветок",
      hint: "Первые намёки на цветок, который важнее всех закатов.",
    },
    {
      index: 8,
      label: "Глава 8. Роза",
      hint: "Рассказ о появлении цветка: красота, просьбы и слова, которые принц принимает слишком близко к сердцу.",
    },
    {
      index: 9,
      label: "Глава 9. Прощание",
      hint: "Последний день на своей планете: вулканы, баобабы и прощание с розой.",
    },
    {
      index: 10,
      label: "Глава 10. Король",
      hint: "Первый астероид: король без подданных, который повелевает тем, что и так случится.",
    },
    {
      index: 11,
      label: "Глава 11. Честолюбец",
      hint: "Человек, которому нужны только аплодисменты — даже пустые.",
    },
    {
      index: 12,
      label: "Глава 12. Пьяница",
      hint: "Круг стыда: пьёт, чтобы забыть, что ему стыдно пить.",
    },
    {
      index: 13,
      label: "Глава 13. Деловой человек",
      hint: "Считает звёзды, которыми нельзя владеть — и считает это серьёзным делом.",
    },
    {
      index: 14,
      label: "Глава 14. Фонарщик",
      hint: "Фонарщик занят не только собой: принц уважает его труд, хотя распоряжение стало почти невыполнимым.",
    },
    {
      index: 15,
      label: "Глава 15. Географ",
      hint: "Учёный, который записывает горы, но никогда не выходит посмотреть на цветок.",
    },
    {
      index: 16,
      label: "Глава 16. Земля",
      hint: "Земля огромна: короли, фонари и географы уже не на крошечных шариках.",
    },
    {
      index: 17,
      label: "Глава 17. Змея",
      hint: "Пустыня и тонкая золотая змея, которая говорит о возвращении «туда, откуда пришёл».",
    },
    {
      index: 18,
      label: "Глава 18. Цветок в песках",
      hint: "Одинокий цветок на Земле — и вопрос, где же люди.",
    },
    {
      index: 19,
      label: "Глава 19. Гора",
      hint: "Эхо с вершины: пустыня отвечает только собственным голосом.",
    },
    {
      index: 20,
      label: "Глава 20. Сад роз",
      hint: "Сад роз заставляет принца усомниться в неповторимости своего цветка.",
    },
    {
      index: 21,
      label: "Глава 21. Лис",
      hint: "Приручить — значит создать узы. «Ты навсегда в ответе за тех, кого приручил».",
    },
    {
      index: 22,
      label: "Глава 22. Стрелочник",
      hint: "Люди гонят поезда туда-сюда и сами не знают, чего ищут.",
    },
    {
      index: 23,
      label: "Глава 23. Торговец",
      hint: "Таблетки от жажды: экономия времени ценой самого питья.",
    },
    {
      index: 24,
      label: "Глава 24. Колодец",
      hint: "Лётчик и принц идут искать воду. К рассвету они находят колодец.",
    },
    {
      index: 25,
      label: "Глава 25. Вода",
      hint: "Вода из колодца сладка трудом и дружбой — не только влагой.",
    },
    {
      index: 26,
      label: "Глава 26. Возвращение",
      hint: "Разговор со змеёй у стены: тело слишком тяжёлое для пути домой.",
    },
    {
      index: 27,
      label: "Глава 27. Если звезда",
      hint: "Лётчик смотрит на небо: барашек съел розу или нет — и звезда смеётся иначе.",
    },
  ],
  characters: [
    {
      id: "pilot",
      name: "Лётчик",
      role: "рассказчик",
      unlockedAt: ch(1),
      portrait: {
        description:
          "Взрослый мужчина с усталыми добрыми глазами, кожаная лётная куртка, песок Сахары на лице.",
        imageSrc: portrait("pilot"),
        accent: "mist",
        motif: "quill",
      },
    },
    {
      id: "prince",
      name: "Маленький принц",
      role: "необычный собеседник лётчика",
      unlockedAt: ch(2),
      portrait: {
        description:
          "Мальчик с золотыми волосами, зелёный плащ и шарф, любопытный спокойный взгляд.",
        imageSrc: portrait("prince"),
        accent: "gold",
        motif: "crown",
      },
    },
    {
      id: "rose",
      name: "Роза",
      role: "цветок с Б-612",
      unlockedAt: ch(8),
      portrait: {
        description:
          "Гордый нежный цветок с розовыми лепестками, шипами и капризной красотой.",
        imageSrc: portrait("rose"),
        accent: "ember",
        motif: "wing",
      },
    },
    {
      id: "king",
      name: "Король",
      role: "правитель без подданных",
      unlockedAt: ch(10),
      portrait: {
        description:
          "Крошечный старый король в огромной мантии и короне, абсурдное достоинство.",
        imageSrc: portrait("king"),
        accent: "gold",
        motif: "crown",
      },
    },
    {
      id: "vain",
      name: "Честолюбец",
      role: "слушатель аплодисментов",
      unlockedAt: ch(11),
      portrait: {
        description:
          "Тщеславный господин в шляпе, готовый кланяться пустым рукоплесканиям.",
        imageSrc: portrait("vain"),
        accent: "ochre",
        motif: "hat",
      },
    },
    {
      id: "drunkard",
      name: "Пьяница",
      role: "круг стыда",
      unlockedAt: ch(12),
      portrait: {
        description:
          "Печальный человек с покрасневшим лицом и пустой бутылкой, стыд в глазах.",
        imageSrc: portrait("drunkard"),
        accent: "blood",
        motif: "mask",
      },
    },
    {
      id: "businessman",
      name: "Деловой человек",
      role: "владелец звёзд на бумаге",
      unlockedAt: ch(13),
      portrait: {
        description:
          "Бледный бухгалтер в костюме над гроссбухом, считает звёзды как имущество.",
        imageSrc: portrait("businessman"),
        accent: "ink",
        motif: "spectacles",
      },
    },
    {
      id: "lamplighter",
      name: "Фонарщик",
      role: "верный служитель",
      unlockedAt: ch(14),
      portrait: {
        description:
          "Усталый молодой человек с шестом для фонаря, верность важнее смысла.",
        imageSrc: portrait("lamplighter"),
        accent: "ochre",
        motif: "quill",
      },
    },
    {
      id: "geographer",
      name: "Географ",
      role: "учёный без путешествий",
      unlockedAt: ch(15),
      portrait: {
        description:
          "Старый учёный в очках с толстой книгой, никогда не встающий из-за стола.",
        imageSrc: portrait("geographer"),
        accent: "mist",
        motif: "spectacles",
      },
    },
    {
      id: "snake",
      name: "Змея",
      role: "голос пустыни",
      unlockedAt: ch(17),
      portrait: {
        description:
          "Тонкая золотая змея пустыни, спокойные загадочные глаза, тихий риск возвращения.",
        imageSrc: portrait("snake"),
        accent: "gold",
        motif: "cloak",
      },
    },
    {
      id: "fox",
      name: "Лис",
      role: "учитель приручения",
      unlockedAt: ch(21),
      portrait: {
        description:
          "Рыжий лис с мягкими глазами, пшеничное поле за спиной, мудрая нежность.",
        imageSrc: portrait("fox"),
        accent: "ember",
        motif: "wing",
      },
    },
  ],
  relations: [
    {
      from: "pilot",
      to: "prince",
      relation: "встречает в пустыне",
      unlockedAt: ch(2),
    },
    {
      from: "prince",
      to: "rose",
      relation: "заботится о цветке",
      unlockedAt: ch(8),
    },
    {
      from: "prince",
      to: "king",
      relation: "гость астероида",
      unlockedAt: ch(10),
    },
    {
      from: "prince",
      to: "lamplighter",
      relation: "уважает верность",
      unlockedAt: ch(14),
    },
    {
      from: "prince",
      to: "snake",
      relation: "слышит о возвращении",
      unlockedAt: ch(17),
    },
    {
      from: "prince",
      to: "fox",
      relation: "приручает / приручён",
      unlockedAt: ch(21),
    },
    {
      from: "fox",
      to: "prince",
      relation: "учит узам",
      unlockedAt: ch(21),
    },
    {
      from: "pilot",
      to: "prince",
      relation: "ищет колодец вместе",
      unlockedAt: ch(24),
    },
  ],
  places: [
    {
      id: "desert",
      name: "Сахара",
      note: "Пески, где ломается мотор и начинается разговор.",
      unlockedAt: ch(2),
      layer: "sahara",
      map: { x: 22, y: 72 },
      imageSrc: placeImage("desert"),
    },
    {
      id: "b612",
      name: "Астероид Б-612",
      note: "Маленький дом принца: три вулкана, ростки баобабов и цветок, о котором нужно заботиться.",
      unlockedAt: ch(9),
      layer: "asteroids",
      map: { x: 12, y: 22 },
      imageSrc: placeImage("b612"),
    },
    {
      id: "king-asteroid",
      name: "Астероид короля",
      note: "Трон на крошечном шаре — власть без подданных.",
      unlockedAt: ch(10),
      layer: "asteroids",
      map: { x: 32, y: 18 },
      imageSrc: placeImage("king-asteroid"),
    },
    {
      id: "rose-garden",
      name: "Сад роз",
      note: "Множество похожих цветов заставляет принца задуматься о своей розе.",
      unlockedAt: ch(20),
      layer: "earth",
      map: { x: 48, y: 68 },
      imageSrc: placeImage("rose-garden"),
    },
    {
      id: "wheat-field",
      name: "Пшеничное поле",
      note: "Место, где лис учит приручению.",
      unlockedAt: ch(21),
      layer: "earth",
      map: { x: 68, y: 72 },
      imageSrc: placeImage("wheat-field"),
    },
    {
      id: "well",
      name: "Колодец",
      note: "Колодец, к которому лётчик и принц выходят к рассвету после ночного пути.",
      unlockedAt: ch(24),
      layer: "sahara",
      map: { x: 86, y: 78 },
      imageSrc: placeImage("well"),
    },
  ],
  timeline: [
    {
      id: "drawing",
      placeIds: [],
      characterIds: ["pilot"],
      label: "Рисунок удава и непонимание взрослых",
      axis: "memory",
      unlockedAt: ch(1),
    },
    {
      id: "crash",
      placeIds: ["desert"],
      characterIds: ["pilot","prince"],
      label: "После вынужденной посадки лётчик встречает принца в Сахаре",
      axis: "sahara",
      unlockedAt: ch(2),
    },
    { id: "small-planet", label: "Принц задаёт вопросы о самолёте и рассказывает о своём маленьком доме", axis: "sahara", placeIds: ["desert"], characterIds: ["pilot", "prince"], unlockedAt: ch(3) },
    {
      id: "b612-named",
      placeIds: ["b612"],
      characterIds: ["prince"],
      label: "Планета названа Б-612",
      axis: "asteroids",
      unlockedAt: ch(4),
    },
    { id: "baobabs", label: "Принц объясняет, почему нельзя откладывать прополку ростков", axis: "asteroids", placeIds: ["b612"], characterIds: ["prince"], unlockedAt: ch(5) },
    { id: "sunsets", label: "Принц вспоминает день, когда много раз смотрел на закат", axis: "asteroids", placeIds: ["b612"], characterIds: ["prince"], unlockedAt: ch(6) },
    { id: "flower-worry", label: "Спор о шипах заканчивается тревогой за цветок и утешением", axis: "sahara", placeIds: ["desert"], characterIds: ["pilot","prince"], unlockedAt: ch(7) },
    {
      id: "rose-story",
      placeIds: ["b612"],
      characterIds: ["prince","rose"],
      label: "Рассказ о появлении розы",
      axis: "asteroids",
      unlockedAt: ch(8),
    },
    { id: "farewell-rose", label: "Перед отъездом принц чистит вулканы и прощается с розой", axis: "asteroids", placeIds: ["b612"], characterIds: ["prince","rose"], unlockedAt: ch(9) },
    {
      id: "visit-king",
      placeIds: ["king-asteroid"],
      characterIds: ["prince","king"],
      label: "Визит к королю",
      axis: "asteroids",
      unlockedAt: ch(10),
    },
    { id: "visit-vain", label: "Честолюбец слышит в словах гостя лишь похвалу", axis: "asteroids", placeIds: [], characterIds: ["prince","vain"], unlockedAt: ch(11) },
    { id: "visit-drunkard", label: "Пьяница объясняет свой замкнутый круг стыда", axis: "asteroids", placeIds: [], characterIds: ["prince","drunkard"], unlockedAt: ch(12) },
    { id: "visit-businessman", label: "Деловой человек считает звёзды и объявляет их своей собственностью", axis: "asteroids", placeIds: [], characterIds: ["prince","businessman"], unlockedAt: ch(13) },
    {
      id: "visit-lamplighter",
      placeIds: [],
      characterIds: ["prince","lamplighter"],
      label: "Принц уважает труд фонарщика",
      axis: "asteroids",
      unlockedAt: ch(14),
    },
    { id: "visit-geographer", label: "Географ расспрашивает путешественника и объясняет недолговечность цветов", axis: "asteroids", placeIds: [], characterIds: ["prince","geographer"], unlockedAt: ch(15) },
    {
      id: "earth-arrival",
      placeIds: [],
      characterIds: [],
      label: "Рассказчик описывает масштаб Земли",
      axis: "earth",
      unlockedAt: ch(16),
    },
    {
      id: "snake-meet",
      placeIds: ["desert"],
      characterIds: ["prince","snake"],
      label: "Встреча со змеёй",
      axis: "sahara",
      unlockedAt: ch(17),
    },
    { id: "desert-flower", label: "Одинокий цветок рассказывает принцу, как редко видел людей", axis: "earth", placeIds: ["desert"], characterIds: ["prince"], unlockedAt: ch(18) },
    { id: "mountain-echo", label: "С горы принцу отвечает только эхо", axis: "earth", placeIds: [], characterIds: ["prince"], unlockedAt: ch(19) },
    {
      id: "garden-shock",
      placeIds: ["rose-garden"],
      characterIds: ["prince"],
      label: "Сад одинаковых роз",
      axis: "earth",
      unlockedAt: ch(20),
    },
    {
      id: "fox-tame",
      placeIds: ["wheat-field"],
      characterIds: ["prince","fox"],
      label: "Приручение лиса",
      axis: "earth",
      unlockedAt: ch(21),
    },
    { id: "switchman", label: "Стрелочник провожает поезда; принц замечает внимание детей к дороге", axis: "earth", placeIds: [], characterIds: ["prince"], unlockedAt: ch(22) },
    { id: "merchant", label: "Торговец предлагает экономить время с помощью пилюль от жажды", axis: "earth", placeIds: [], characterIds: ["prince"], unlockedAt: ch(23) },
    {
      id: "well-found",
      placeIds: ["well"],
      characterIds: ["pilot","prince"],
      label: "Колодец найден",
      axis: "sahara",
      unlockedAt: ch(24),
    },
    { id: "water-drawn", label: "Лётчик поднимает ведро, и принц пьёт воду после долгой дороги", axis: "sahara", placeIds: ["well"], characterIds: ["pilot","prince"], unlockedAt: ch(25) },
    {
      id: "return-path",
      placeIds: ["desert"],
      characterIds: ["pilot","prince","snake"],
      label: "Путь возвращения",
      axis: "sahara",
      unlockedAt: ch(26),
    },
    { id: "six-years", label: "Спустя шесть лет рассказчик возвращается мыслями к принцу и розе", axis: "memory", placeIds: [], characterIds: ["pilot"], unlockedAt: ch(27) },
  ],
  confusionNodes: [
    {
      id: "drawing-one",
      title: "Что изображено на рисунке №1 и почему взрослые видят шляпу?",
      summary:
        "Рассказчик вспоминает свой рисунок, сделанный в шесть лет: это удав, проглотивший слона. На рисунке №1 виден внешний силуэт удава с выпуклостью от слона внутри. Взрослые принимают этот силуэт за шляпу. На рисунке нет шляпы: это их ошибочное прочтение, а не ещё один предмет, проглоченный удавом.\n\nЧтобы объяснить рисунок, ребёнок делает рисунок №2, показывающий слона внутри удава. Взрослые всё равно советуют ему оставить рисование и заняться школьными предметами.\n\nСцену можно прочитать как столкновение детского воображения и привычки взрослых судить по знакомой внешней форме. Последнее — интерпретация; то, что нарисован удав со слоном, — факт сцены.",
      discussionQuestion:
        "Тебе знакомо чувство, когда в твоей идее замечают только привычную форму?",
      unlockedAt: ch(1),
    },
    ...littlePrinceTopics,
  ],
}
