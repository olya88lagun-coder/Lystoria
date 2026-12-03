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
  layerLabels: {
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
      hint: "Роза с шипами, тщеславием и хрупкостью — и уход принца с Б-612.",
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
      hint: "Единственный, кого принц мог бы подружить: верность на бессмысленно быстрой планете.",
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
      hint: "Сад одинаковых роз: удар по exclusivity его единственной розы.",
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
      hint: "Поиск воды с лётчиком: колодец в пустыне и смех, который звучит как звезда.",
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
      role: "путешественник с Б-612",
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
      relation: "любит и уходит",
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
      unlockedAt: ch(1),
      layer: "sahara",
      map: { x: 28, y: 72 },
      imageSrc: placeImage("desert"),
    },
    {
      id: "b612",
      name: "Астероид Б-612",
      note: "Три вулкана, баобабы и одна роза.",
      unlockedAt: ch(4),
      layer: "asteroids",
      map: { x: 72, y: 22 },
      imageSrc: placeImage("b612"),
    },
    {
      id: "king-asteroid",
      name: "Астероид короля",
      note: "Трон на крошечном шаре — власть без подданных.",
      unlockedAt: ch(10),
      layer: "asteroids",
      map: { x: 58, y: 18 },
      imageSrc: placeImage("king-asteroid"),
    },
    {
      id: "rose-garden",
      name: "Сад роз",
      note: "Пять тысяч одинаковых роз — удар по exclusivity.",
      unlockedAt: ch(20),
      layer: "earth",
      map: { x: 42, y: 48 },
      imageSrc: placeImage("rose-garden"),
    },
    {
      id: "wheat-field",
      name: "Пшеничное поле",
      note: "Место, где лис учит приручению.",
      unlockedAt: ch(21),
      layer: "earth",
      map: { x: 55, y: 58 },
      imageSrc: placeImage("wheat-field"),
    },
    {
      id: "well",
      name: "Колодец",
      note: "Вода в пустыне, найденная трудом и дружбой.",
      unlockedAt: ch(24),
      layer: "sahara",
      map: { x: 36, y: 64 },
      imageSrc: placeImage("well"),
    },
  ],
  timeline: [
    {
      id: "drawing",
      label: "Рисунок удава и непонимание взрослых",
      axis: "память",
      unlockedAt: ch(1),
    },
    {
      id: "crash",
      label: "Посадка в Сахаре",
      axis: "сахара",
      unlockedAt: ch(2),
    },
    {
      id: "b612-named",
      label: "Планета названа Б-612",
      axis: "астероиды",
      unlockedAt: ch(4),
    },
    {
      id: "rose-story",
      label: "История розы и уход",
      axis: "астероиды",
      unlockedAt: ch(8),
    },
    {
      id: "visit-king",
      label: "Визит к королю",
      axis: "астероиды",
      unlockedAt: ch(10),
    },
    {
      id: "visit-lamplighter",
      label: "Фонарщик — единственный достойный дружбы",
      axis: "астероиды",
      unlockedAt: ch(14),
    },
    {
      id: "earth-arrival",
      label: "Прибытие на Землю",
      axis: "земля",
      unlockedAt: ch(16),
    },
    {
      id: "snake-meet",
      label: "Встреча со змеёй",
      axis: "сахара",
      unlockedAt: ch(17),
    },
    {
      id: "garden-shock",
      label: "Сад одинаковых роз",
      axis: "земля",
      unlockedAt: ch(20),
    },
    {
      id: "fox-tame",
      label: "Приручение лиса",
      axis: "земля",
      unlockedAt: ch(21),
    },
    {
      id: "well-found",
      label: "Колодец найден",
      axis: "сахара",
      unlockedAt: ch(24),
    },
    {
      id: "return-path",
      label: "Путь возвращения",
      axis: "сахара",
      unlockedAt: ch(26),
    },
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
    {
      id: "who-is-prince",
      title: "Кто такой Маленький принц?",
      summary: "Мальчик из пустыни — видение, гость или зеркало лётчика?",
      unlockedAt: ch(2),
    },
    {
      id: "why-adults",
      title: "Почему взрослые «странные»?",
      summary: "Цифры, шляпы и дела — что они не умеют видеть.",
      unlockedAt: ch(4),
    },
    {
      id: "why-leave-rose",
      title: "Зачем уходить от розы?",
      summary: "Любовь, обида и страх оказаться маленьким рядом с капризом.",
      unlockedAt: ch(8),
    },
    {
      id: "which-adult-worst",
      title: "Кто из взрослых хуже всех?",
      summary: "Король, честолюбец, пьяница, делец, географ — разные пустоты.",
      unlockedAt: ch(13),
    },
    {
      id: "why-lamplighter",
      title: "Почему фонарщик ближе остальных?",
      summary: "Верность без смысла — или смысл в самой верности?",
      unlockedAt: ch(14),
    },
    {
      id: "what-snake-offers",
      title: "Что предлагает змея?",
      summary:
        "Возвращение, опасность и цена тела, слишком тяжёлого для звёзд.",
      unlockedAt: ch(17),
    },
    {
      id: "what-is-tame",
      title: "Что значит «приручить»?",
      summary: "Узы, ответственность и единственность среди пяти тысяч роз.",
      unlockedAt: ch(21),
    },
    {
      id: "what-well-means",
      title: "Почему вода из колодца сладка?",
      summary: "Не только влага — труд, смех и звезда над пустыней.",
      unlockedAt: ch(24),
    },
  ],
}
