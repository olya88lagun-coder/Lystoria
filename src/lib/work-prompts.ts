import "server-only"

import type { Bookmark, Work } from "@/lib/types"
import { getUnlockedWorld } from "@/lib/worlds"

export const DEFAULT_COMPANION = [
  "Почему герой поступает именно так?",
  "Задай 3 вопроса по этому месту",
  "Какая мысль здесь главная?",
  "С кем из героев мне поспорить?",
]

const DEFAULT_CONFUSION = [
  "Что здесь кажется странным?",
  "Разложи сцену по шагам",
  "Кого я могу путать в этой сцене?",
  "Что мне проверить самому?",
]

const MIM_COMPANION_BY_STAGE: { minChapter: number; prompts: string[] }[] = [
  {
    minChapter: 1,
    prompts: [
      "Кто такой Воланд на этом этапе?",
      "Почему Берлиоз так уверен в себе?",
      "Что странного в разговоре у пруда?",
    ],
  },
  {
    minChapter: 2,
    prompts: [
      "Как Москва связана с линией Пилата?",
      "Почему Пилат мучается после допроса?",
      "Чем Иешуа пугает власть?",
    ],
  },
  {
    minChapter: 7,
    prompts: [
      "Что не так с квартирой №50?",
      "Зачем Воланду свита?",
      "Почему Москва боится бытовых чудес?",
    ],
  },
  {
    minChapter: 12,
    prompts: [
      "Что разоблачает сеанс в варьете?",
      "Зачем Воланду сцена перед залом?",
      "Какую жадность показывает публика?",
    ],
  },
  {
    minChapter: 13,
    prompts: [
      "Кто такой Мастер на этом этапе?",
      "Как роман Мастера рифмуется с Пилатом?",
      "Почему рукопись важнее славы?",
    ],
  },
  {
    minChapter: 19,
    prompts: [
      "Почему Маргарита принимает знак?",
      "Чем её любовь отличается от страха Москвы?",
      "Какую цену она уже готова платить?",
    ],
  },
]

const CHERNOBYL_COMPANION_BY_EPISODE: {
  minEpisode: number
  prompts: string[]
}[] = [
  {
    minEpisode: 1,
    prompts: [
      "Что произошло в пультовой этой ночью?",
      "Почему пожарные идут на крышу?",
      "Что видят жители с моста?",
    ],
  },
  {
    minEpisode: 2,
    prompts: [
      "Зачем Легасов рядом со Щербиной?",
      "Почему слово «графит» так важно?",
      "Чем Хомюк отличается от кабинетов?",
    ],
  },
  {
    minEpisode: 3,
    prompts: [
      "Зачем шахтёры под реактором?",
      "Какую цену называют «сдерживанием»?",
      "Где здесь героизм, а где приказ?",
    ],
  },
  {
    minEpisode: 4,
    prompts: [
      "Что стоит секунда на крыше?",
      "Почему роботы не справляются?",
      "Как зачистка ломает человека?",
    ],
  },
  {
    minEpisode: 5,
    prompts: [
      "Кто виноват по суду — и шире?",
      "Что Легасов хочет сказать системе?",
      "Чем заканчивается память об аварии?",
    ],
  },
]

const BEARTOWN_COMPANION_BY_STAGE: { minChapter: number; prompts: string[] }[] =
  [
    {
      minChapter: 1,
      prompts: [
        "Почему этот город так держится за хоккей?",
        "Что слышно в доме Андерссонов?",
        "Какое чувство от арены сильнее — гордость или страх?",
      ],
    },
    {
      minChapter: 5,
      prompts: [
        "Чем Кевин отличается от Амата?",
        "Что дружба Бенджамина уже говорит о клубе?",
        "Где здесь давление взрослых?",
      ],
    },
    {
      minChapter: 12,
      prompts: [
        "Кому в городе легче поверить — и почему?",
        "Что ломается в дружбе после той ночи?",
        "Где хоккей мешает слышать человека?",
      ],
    },
  ]

const FRIENDS_COMPANION_BY_EPISODE: {
  minEpisode: number
  prompts: string[]
}[] = [
  {
    minEpisode: 1,
    prompts: [
      "Почему Рэйчел остаётся у Моники?",
      "Что Росс не говорит вслух в пилоте?",
      "Чем Central Perk держит эту шестёрку?",
    ],
  },
  {
    minEpisode: 3,
    prompts: [
      "Кому вы больше верите в истории с воровством?",
      "Как квартира становится героем сериала?",
      "Где шутка Чендлера спасает, а где мешает?",
    ],
  },
  {
    minEpisode: 6,
    prompts: [
      "Что Джоуи понимает лучше остальных?",
      "Какая неловкость здесь самая честная?",
      "С кем из шестерых вам ближе поспорить?",
    ],
  },
  {
    minEpisode: 12,
    prompts: [
      "Где лояльность друзей сильнее романтики?",
      "Что Рэйчел уже выбрала — а что только примеряет?",
      "Какая сцена сезона пока главная для вас?",
    ],
  },
  {
    minEpisode: 18,
    prompts: [
      "Кто блефует за покерным столом — и в жизни?",
      "Как больница меняет тон дружбы?",
      "Что вы ждёте от финала сезона без спойлеров вперёд?",
    ],
  },
  {
    minEpisode: 24,
    prompts: [
      "Что меняет знание Рэйчел о чувствах Росса?",
      "Какой момент первого сезона вы унесёте дальше?",
      "С кем из шестерых спорить после финала?",
    ],
  },
]

export function companionPrompts(work: Work, bookmark: Bookmark): string[] {
  if (work.id === "master-and-margarita") {
    const chapter = bookmark.kind === "chapter" ? bookmark.index : 0
    const matched = [...MIM_COMPANION_BY_STAGE]
      .reverse()
      .find((row) => chapter >= row.minChapter)
    return matched?.prompts ?? DEFAULT_COMPANION
  }
  if (work.id === "chernobyl") {
    const episode = bookmark.kind === "episode" ? bookmark.episode : 0
    const matched = [...CHERNOBYL_COMPANION_BY_EPISODE]
      .reverse()
      .find((row) => episode >= row.minEpisode)
    return matched?.prompts ?? DEFAULT_COMPANION
  }
  if (work.id === "beartown") {
    const chapter = bookmark.kind === "chapter" ? bookmark.index : 0
    const matched = [...BEARTOWN_COMPANION_BY_STAGE]
      .reverse()
      .find((row) => chapter >= row.minChapter)
    return matched?.prompts ?? DEFAULT_COMPANION
  }
  if (work.id === "friends") {
    const episode = bookmark.kind === "episode" ? bookmark.episode : 0
    const matched = [...FRIENDS_COMPANION_BY_EPISODE]
      .reverse()
      .find((row) => episode >= row.minEpisode)
    return matched?.prompts ?? DEFAULT_COMPANION
  }
  return DEFAULT_COMPANION
}

export function confusionPrompts(work: Work, bookmark: Bookmark): string[] {
  const unlocked = getUnlockedWorld(work.id, bookmark)
  if (unlocked.confusionNodes.length > 0) {
    return unlocked.confusionNodes.slice(-3).map((node) => node.title)
  }
  if (work.id === "master-and-margarita") {
    return [
      "Кто такой Воланд?",
      "Как связаны два сюжета?",
      "Что здесь ещё путается?",
    ]
  }
  if (work.id === "chernobyl") {
    return [
      "Что взорвалось на станции?",
      "Где наука, а где власть?",
      "Что здесь ещё путается?",
    ]
  }
  if (work.id === "beartown") {
    return [
      "Почему хоккей держит весь город?",
      "Кому здесь можно верить?",
      "Что здесь ещё путается?",
    ]
  }
  if (work.id === "friends") {
    return [
      "Кто кому нравится в пилоте?",
      "Почему Рэйчел «одна из них»?",
      "Что здесь ещё путается?",
    ]
  }
  return DEFAULT_CONFUSION
}
