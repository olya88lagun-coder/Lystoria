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
      "Почему Маргарита принимает предложение Азазелло?",
      "Чем её любовь отличается от страха Москвы?",
      "Какую цену Маргарита готова платить?",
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
      minChapter: 10,
      prompts: [
        "Чей слух громче факта в баре и на арене?",
        "Что меняется в доме Андерссонов после ночи?",
        "Где город уже выбирает сторону молча?",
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
    {
      minChapter: 18,
      prompts: [
        "Чью боль угол согласен слышать?",
        "Сколько стоит удобное молчание?",
        "Что останется от клуба, если убрать свитера?",
      ],
    },
  ]

const LITTLE_PRINCE_COMPANION_BY_STAGE: {
  minChapter: number
  prompts: string[]
}[] = [
  {
    minChapter: 1,
    prompts: [
      "Что взрослые не умеют видеть в вашем «рисунке»?",
      "Почему Сахара — хорошее место для разговора?",
      "Чем голос принца отличается от голоса взрослых?",
    ],
  },
  {
    minChapter: 8,
    prompts: [
      "Чем роза сильнее и слабее принца?",
      "Зачем уходить с собственной планеты?",
      "Какой взрослый на астероидах вам ближе — и почему неприятно?",
    ],
  },
  {
    minChapter: 14,
    prompts: [
      "Почему фонарщик единственный «мог бы быть другом»?",
      "Чем деловой человек пустее короля?",
      "Что географ теряет, не выходя из кабинета?",
    ],
  },
  {
    minChapter: 21,
    prompts: [
      "Что значит «приручить» на вашем языке?",
      "Как сад роз меняет любовь к одной розе?",
      "За кого вы уже в ответе — как лис учил принца?",
    ],
  },
  {
    minChapter: 24,
    prompts: [
      "Почему вода из колодца сладка трудом?",
      "Что змея обещает — и чего стоит бояться?",
      "Какую звезду вы унесёте после этой книги?",
    ],
  },
]

const FRIENDS_COMPANION_BY_STAGE: {
  season: number
  minEpisode: number
  prompts: string[]
}[] = [
  {
    season: 1,
    minEpisode: 1,
    prompts: [
      "Почему Рэйчел остаётся у Моники?",
      "Что Росс не говорит вслух в пилоте?",
      "Чем Central Perk держит эту шестёрку?",
    ],
  },
  {
    season: 1,
    minEpisode: 3,
    prompts: [
      "Кому вы больше верите в истории с воровством?",
      "Как квартира становится героем сериала?",
      "Где шутка Чендлера спасает, а где мешает?",
    ],
  },
  {
    season: 1,
    minEpisode: 6,
    prompts: [
      "Что Джоуи понимает лучше остальных?",
      "Какая неловкость здесь самая честная?",
      "С кем из шестерых вам ближе поспорить?",
    ],
  },
  {
    season: 1,
    minEpisode: 12,
    prompts: [
      "Где лояльность друзей сильнее романтики?",
      "Что Рэйчел уже выбрала — а что только примеряет?",
      "Какая сцена сезона пока главная для вас?",
    ],
  },
  {
    season: 1,
    minEpisode: 18,
    prompts: [
      "Кто блефует за покерным столом — и в жизни?",
      "Как больница меняет тон дружбы?",
      "Что вы ждёте от финала сезона без спойлеров вперёд?",
    ],
  },
  {
    season: 1,
    minEpisode: 24,
    prompts: [
      "Что меняет знание Рэйчел о чувствах Росса?",
      "Какой момент первого сезона вы унесёте дальше?",
      "С кем из шестерых спорить после финала?",
    ],
  },
  {
    season: 2,
    minEpisode: 1,
    prompts: [
      "Как круг встречает Джули — и что это говорит о Рэйчел?",
      "Где ревность друзей громче их заботы?",
      "Что Росс уже выбрал — а что только прячет?",
    ],
  },
  {
    season: 2,
    minEpisode: 7,
    prompts: [
      "Что меняет знание Росса о чувствах Рэйчел?",
      "Список плюсов и минусов — любовь или трусость?",
      "С кем из шестерых вам ближе поспорить во втором сезоне?",
    ],
  },
  {
    season: 2,
    minEpisode: 17,
    prompts: [
      "Ричард — зрелость Моники или её побег?",
      "Чем взрослый роман отличается от круга на диване?",
      "Где шутка Чендлера уже не спасает Эдди?",
    ],
  },
  {
    season: 3,
    minEpisode: 5,
    prompts: [
      "Что семья Фиби делает с кругом друзей?",
      "Где флэшбек объясняет сегодняшние шутки?",
      "Кто из шестерых взрослеет быстрее сюжета?",
    ],
  },
  {
    season: 3,
    minEpisode: 16,
    prompts: [
      "Где после разрыва кончается шутка?",
      "Чью сторону круг выбирает — и надо ли выбирать?",
      "Что больница и пляж делают с масками друзей?",
    ],
  },
  {
    season: 3,
    minEpisode: 22,
    prompts: [
      "Что пляж снимает с Росса и Рэйчел?",
      "Где помощь друзей становится слишком близкой?",
      "Какой момент разрыва вы унесёте без спойлеров дальше?",
    ],
  },
  {
    season: 4,
    minEpisode: 8,
    prompts: [
      "Кэти меняет Чендлера — или круг вокруг него?",
      "Где Джоуи оказывается между дружбой и ревностью?",
      "Что Рэйчел ищет в тихом Джошуа после шума разрыва?",
    ],
  },
  {
    season: 4,
    minEpisode: 12,
    prompts: [
      "Эмили — побег Росса или новый путь?",
      "Что Лондон делает с шутками круга?",
      "Какую правду о Рэйчел вы бы сказали Россу до алтаря — без спойлеров вперёд?",
    ],
  },
]

function friendsStageKey(season: number, episode: number) {
  return season * 100 + episode
}

const STONE_FILM_COMPANION_BY_STAGE: {
  minSeconds: number
  prompts: string[]
}[] = [
  {
    minSeconds: 10 * 60,
    prompts: [
      "Почему мальчика прячут на тихой улице?",
      "Что взрослые уже решили за него?",
      "Какой вопрос ты задал бы себе на его месте?",
    ],
  },
  {
    minSeconds: 30 * 60,
    prompts: [
      "Зачем Хагриду ключи и торт?",
      "Что меняется, когда письмо всё-таки доходит?",
      "Кому здесь можно верить с первой встречи?",
    ],
  },
  {
    minSeconds: 45 * 60,
    prompts: [
      "Что в Косом переулке кажется домом, а что — лавкой?",
      "Почему палочка выбирает сама?",
      "Какая покупка говорит о Гарри больше всего?",
    ],
  },
  {
    minSeconds: 60 * 60,
    prompts: [
      "Что поезд меняет в Гарри ещё до замка?",
      "Как Гермиона входит в разговор?",
      "Каким замок кажется с озера в первый раз?",
    ],
  },
  {
    minSeconds: 70 * 60,
    prompts: [
      "Что решает шляпа — и что остаётся самому ученику?",
      "Почему Большой зал встречает раньше уроков?",
      "Где здесь первое чувство «я на своём месте»?",
    ],
  },
]

export function companionPrompts(work: Work, bookmark: Bookmark): string[] {
  if (work.id === "harry-potter-film") {
    const seconds = bookmark.kind === "timecode" ? bookmark.seconds : 0
    const matched = [...STONE_FILM_COMPANION_BY_STAGE]
      .reverse()
      .find((row) => seconds >= row.minSeconds)
    return matched?.prompts ?? DEFAULT_COMPANION
  }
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
  if (work.id === "little-prince") {
    const chapter = bookmark.kind === "chapter" ? bookmark.index : 0
    const matched = [...LITTLE_PRINCE_COMPANION_BY_STAGE]
      .reverse()
      .find((row) => chapter >= row.minChapter)
    return matched?.prompts ?? DEFAULT_COMPANION
  }
  if (work.id === "friends") {
    if (bookmark.kind !== "episode") return DEFAULT_COMPANION
    const key = friendsStageKey(bookmark.season, bookmark.episode)
    const matched = [...FRIENDS_COMPANION_BY_STAGE]
      .reverse()
      .find((row) => key >= friendsStageKey(row.season, row.minEpisode))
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
  if (work.id === "little-prince") {
    return [
      "Кто такой Маленький принц?",
      "Что значит приручить?",
      "Что здесь ещё путается?",
    ]
  }
  if (work.id === "harry-potter-film") {
    return [
      "Почему письма не доходят?",
      "Кто такой Хагрид?",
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
