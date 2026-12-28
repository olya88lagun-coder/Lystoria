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

const CHERNOBYL_COMPANION_BY_EPISODE: {
  minEpisode: number
  prompts: string[]
}[] = [
  {
    minEpisode: 1,
    prompts: [
      "Почему Дятлов требует подать воду?",
      "Что знали о пожаре люди, ехавшие на вызов?",
      "Почему на мосту так спокойно?",
    ],
  },
  {
    minEpisode: 2,
    prompts: [
      "Что заметил Легасов в докладе?",
      "Почему Щербина спорит с Легасовым в вертолёте?",
      "Как Хомюк узнала об аварии в Минске?",
    ],
  },
  {
    minEpisode: 3,
    prompts: [
      "Зачем под станцией роют тоннель?",
      "Почему шахтёрам отказали в вентиляторах?",
      "Что удивило Хомюк в рассказе Топтунова?",
    ],
  },
  {
    minEpisode: 4,
    prompts: [
      "Почему на крышу отправили людей?",
      "Что случилось с немецким роботом?",
      "Почему Павлу так трудно выполнить приказ?",
    ],
  },
  {
    minEpisode: 5,
    prompts: [
      "Зачем Легасову красные и синие карточки?",
      "Что в сцене суда придумал сценарист?",
      "Почему в финале мы возвращаемся к магнитофону?",
    ],
  },
]

const BEARTOWN_COMPANION_BY_STAGE: { minChapter: number; prompts: string[] }[] =
  [
    {
      minChapter: 1,
      prompts: [
        "Почему Бакман начинает с этой сцены?",
        "Что мы знаем о людях в лесу?",
        "О чём автор пока умалчивает?",
      ],
    },
    {
      minChapter: 2,
      prompts: [
        "Почему город так ждёт полуфинала?",
        "Какие звуки слышны в первые минуты утра?",
        "Что значит для Маи гитара?",
      ],
    },
    {
      minChapter: 3,
      prompts: [
        "Как Кевин и Амат начинают свой день?",
        "Почему для Амата так важно стать профессионалом?",
        "Зачем городу хоккейная академия?",
      ],
    },
    {
      minChapter: 5,
      prompts: [
        "Что Лео хотел услышать от отца?",
        "Почему Мира любит дорогу на работу?",
        "Почему Амат приходит так рано?",
      ],
    },
    {
      minChapter: 8,
      prompts: [
        "Зачем Суне оставляет записку?",
        "На что Давид смотрит в записи матча?",
        "Чему Беньи научился за годы дружбы с Кевином?",
      ],
    },
    {
      minChapter: 13,
      prompts: [
        "Что Амат успел показать за одну тренировку?",
        "Почему Фатима испугалась разговора с Петером?",
        "Как Давид выбирает игроков?",
      ],
    },
    {
      minChapter: 16,
      prompts: [
        "Почему Фатима колеблется у свободного места?",
        "О чём Мира вспоминает на трибуне?",
        "Почему Петер редко заходит в «Шкуру»?",
      ],
    },
    {
      minChapter: 18,
      prompts: [
        "Зачем Амат мчится к воротам без шайбы?",
        "Почему Давид спорит с родителями?",
        "Как Рамона узнаёт о голе?",
      ],
    },
    {
      minChapter: 20,
      prompts: [
        "Почему Кевин снова выходит на лёд?",
        "Что изменилось для Амата после игры?",
        "Как чувствует себя Беньи рядом с Кевином?",
      ],
    },
    {
      minChapter: 22,
      prompts: [
        "Что знает читатель и что видел Амат?",
        "Почему Мая идёт в обход города?",
        "Что Беньи понял без слов?",
      ],
    },
    {
      minChapter: 27,
      prompts: [
        "Что Ана замечает при встрече с Маей?",
        "Что изменилось в дружбе Кевина и Беньи?",
        "Почему Мира боится расспрашивать дочь?",
      ],
    },
    {
      minChapter: 30,
      prompts: [
        "Как Мая решилась поговорить с родителями?",
        "Почему важна сцена с тремя девочками?",
        "Что замечает Мая в вопросах полицейских?",
      ],
    },
    {
      minChapter: 36,
      prompts: [
        "Почему Мая возвращается в школу?",
        "Как Беньи заговорил с командой в автобусе?",
        "Что происходит с болельщиками по дороге домой?",
      ],
    },
    {
      minChapter: 43,
      prompts: [
        "Почему Рамона пришла на собрание?",
        "Чем рискует Амат, входя в зал?",
        "Кому удалось поддержать Маю без слов?",
      ],
    },
    {
      minChapter: 48,
      prompts: [
        "Почему Амат выбрал именно такой подарок?",
        "Что Давид пытается сказать Беньи?",
        "Почему Мая хочет остаться в городе?",
      ],
    },
    {
      minChapter: 50,
      prompts: [
        "Как теперь читается первая глава?",
        "Почему Ана отвечает именно так?",
        "Зачем Бакман заканчивает роман занятием для малышей?",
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
  if (work.id === "east-of-eden" || work.id === "master-and-margarita" || work.id === "little-prince" || work.id === "crime-and-punishment" || work.id === "dead-souls" || work.id === "nineteen-eighty-four" || work.id === "jane-eyre" || work.id === "flowers-for-algernon" || work.id === "eugene-onegin") {
    const topics = getUnlockedWorld(work.id, bookmark).confusionNodes
    if (work.id === "master-and-margarita" && topics.length) {
      return topics.slice(-3).reverse().map(topic => topic.title)
    }
    return topics.length ? topics.slice(-3).map(topic => topic.title) : DEFAULT_COMPANION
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
  if (work.id === "master-and-margarita") return companionPrompts(work, bookmark)
  if (work.id === "east-of-eden" || work.id === "crime-and-punishment" || work.id === "dead-souls" || work.id === "nineteen-eighty-four" || work.id === "jane-eyre" || work.id === "flowers-for-algernon" || work.id === "eugene-onegin") return companionPrompts(work, bookmark)
  const unlocked = getUnlockedWorld(work.id, bookmark)
  if (unlocked.confusionNodes.length > 0) {
    return unlocked.confusionNodes.slice(-3).map((node) => node.title)
  }
  if (work.id === "chernobyl") {
    return [
      "Что взорвалось на станции?",
      "Кто принимает решения на станции?",
      "Что в этой серии стоит пересмотреть?",
    ]
  }
  if (work.id === "beartown") {
    return [
      "С чего начинается роман?",
      "Где находится Бьорнстад?",
      "Как читать эту книгу без спойлеров?",
    ]
  }
  if (work.id === "little-prince") return DEFAULT_CONFUSION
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
