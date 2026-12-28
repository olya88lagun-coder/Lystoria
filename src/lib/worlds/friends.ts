import type { Bookmark, World } from "@/lib/types"
import { friendsQuizzes } from "@/lib/friends-quiz"
import { friendsEpisodeGuides, friendsScenes, FRIENDS_EPISODE_COUNTS } from "@/lib/worlds/friends-episodes"

const ep = (season: number, episode: number): Bookmark => ({
  kind: "episode",
  season,
  episode,
  label: `S${String(season).padStart(2, "0")}E${String(episode).padStart(2, "0")}`,
})

const portrait = (id: string) => `/portraits/friends/${id}.jpg` as const
const placeImage = (id: string) => `/places/friends/${id}.jpg` as const

export const FRIENDS_SILHOUETTE_SRC = "/portraits/friends/silhouette.jpg"

/**
 * «Друзья» (Friends) — sitcom closed-world.
 * Multi-season grid S01–S04 as the long-series bookmark template,
 * with recurring faces drawn ahead for later seasons.
 */
export const friendsWorld: World = {
  workId: "friends",
  atmosphere: {
    imageSrc: "/atmospheres/friends.jpg",
    tint: "#1c1824",
    glow: "rgba(212, 160, 90, 0.12)",
  },
  silhouetteSrc: FRIENDS_SILHOUETTE_SRC,
  layerLabels: {
    coffee: "Кофейня",
    home: "Квартиры",
    work: "Работа",
    city: "За порогом",
  },
  episodeGuides: friendsEpisodeGuides,
  characters: [
    {
      id: "rachel", name: "Рэйчел Грин",
      role: "В кофейню она вбегает в свадебном платье. Из всех людей в Нью-Йорке Рэйчел сейчас нужна Моника, которую она даже не пригласила на свадьбу.",
      unlockedAt: ep(1, 1), seasons: [1, 2, 3, 4],
      portrait: {
        description: "Каштановые волосы рассыпались по плечам. Рэйчел смотрит куда-то в сторону.",
        imageSrc: portrait("rachel"),
        accent: "gold", motif: "cloak",
      },
    },
    {
      id: "monica", name: "Моника Геллер",
      role: "Повар и хозяйка квартиры, в которую друзья заходят без стука. Когда на пороге появляется школьная подруга, Моника сперва задаёт пару неудобных вопросов, а потом освобождает для неё комнату.",
      unlockedAt: ep(1, 1), seasons: [1, 2, 3, 4],
      portrait: {
        description: "Моника в тёмной майке, с короткими вьющимися волосами.",
        imageSrc: portrait("monica"),
        accent: "ochre", motif: "hat",
      },
    },
    {
      id: "phoebe", name: "Фиби Буффе",
      role: "Массажистка, певица и автор песен. Пока остальные подыскивают подходящие слова, Фиби обычно уже сказала вслух то, о чём никто не решался спросить.",
      unlockedAt: ep(1, 1), seasons: [1, 2, 3, 4],
      portrait: {
        description: "Светлые кудри, длинные серьги и тонкие бусы.",
        imageSrc: portrait("phoebe"),
        accent: "mist", motif: "quill",
      },
    },
    {
      id: "joey", name: "Джоуи Триббиани",
      role: "Актёр, сосед Чендлера. За завтраком у Моники он с одинаковым вниманием выслушает историю неудачного свидания и выяснит, что осталось на сковородке.",
      unlockedAt: ep(1, 1), seasons: [1, 2, 3, 4],
      portrait: {
        description: "Джоуи в кожаной куртке улыбается, чуть склонив голову.",
        imageSrc: portrait("joey"),
        accent: "ember", motif: "mask",
      },
    },
    {
      id: "chandler", name: "Чендлер Бинг",
      role: "Живёт напротив Моники вместе с Джоуи. В любой неловкой ситуации у Чендлера найдётся шутка. Особенно если неловкую ситуацию устроил он сам.",
      unlockedAt: ep(1, 1), seasons: [1, 2, 3, 4],
      portrait: {
        description: "Короткая стрижка, тёмная рубашка и едва заметная улыбка.",
        imageSrc: portrait("chandler"),
        accent: "ink", motif: "spectacles",
      },
    },
    {
      id: "ross", name: "Росс Геллер",
      role: "Старший брат Моники, палеонтолог. Брак Росса только что распался. И тут в дверях кофейни появляется девушка, в которую он был влюблён ещё в школе.",
      unlockedAt: ep(1, 1), seasons: [1, 2, 3, 4],
      portrait: {
        description: "У Росса густые тёмные волосы и чуть приподнятые брови.",
        imageSrc: portrait("ross"),
        accent: "blood", motif: "crown",
      },
    },
    {
      id: "gunther", name: "Гантер",
      role: "Работает в Central Perk. Пока за столиком меняются собеседники, Гантер остаётся за стойкой. Попробуйте хоть раз проследить за его взглядом.",
      unlockedAt: ep(1, 2), seasons: [1, 2, 3, 4],
      portrait: {
        description: "Светлые волосы, тёмная водолазка и серьёзный взгляд.",
        imageSrc: portrait("gunther"),
        accent: "mist", motif: "spectacles",
      },
    },
    {
      id: "carol", name: "Кэрол Уиллик",
      role: "Бывшая жена Росса. Она живёт со Сьюзен и ждёт ребёнка. Им троим предстоит решить, как растить его вместе.",
      unlockedAt: ep(1, 2), seasons: [1, 2, 3, 4],
      portrait: {
        description: "Кэрол в розовом свитере, волосы до плеч.",
        imageSrc: portrait("carol"),
        accent: "gold", motif: "wing",
      },
    },
    {
      id: "janice", name: "Дженис",
      role: "Чендлер собирается с ней порвать. Дженис тем временем выбирает ему подарок. Её смех друзья узнают, даже не оборачиваясь.",
      unlockedAt: ep(1, 5), seasons: [1, 2, 3, 4],
      portrait: {
        description: "Тёмные кудри, крупные серьги и широкая улыбка.",
        imageSrc: portrait("janice"),
        accent: "ember", motif: "mask",
      },
    },
    {
      id: "david", name: "Дэвид",
      role: "Физик. Фиби знакомится с ним во время выступления в кофейне, когда просит его наконец перестать разговаривать.",
      unlockedAt: ep(1, 10), seasons: [1],
      portrait: {
        description: "Дэвид в очках и коричневом пиджаке.",
        imageSrc: portrait("david"),
        accent: "mist", motif: "spectacles",
      },
    },
    {
      id: "estelle", name: "Эстель Леонард",
      role: "Агент Джоуи. Первое же её предложение даёт ему шанс попасть в фильм с Аль Пачино. Подробности роли лучше выяснить заранее.",
      unlockedAt: ep(1, 6), seasons: [1, 2, 3, 4],
      portrait: {
        description: "Пышная причёска, очки и несколько ниток бус.",
        imageSrc: portrait("estelle"),
        accent: "ochre", motif: "hat",
      },
    },
    {
      id: "julie", name: "Джули",
      role: "Коллега Росса. Они знакомы ещё со студенческих лет и снова встретились в Китае. В Нью-Йорке Джули предстоит познакомиться со всей компанией сразу.",
      unlockedAt: ep(2, 1), seasons: [2],
      portrait: {
        description: "У Джули прямые тёмные волосы и чёлка.",
        imageSrc: portrait("julie"),
        accent: "gold", motif: "wing",
      },
    },
    {
      id: "richard", name: "Ричард Бёрк",
      role: "Офтальмолог, давний друг родителей Моники. Он помнит её ещё ребёнком. Тем неожиданнее для обоих эта встреча на вечеринке, где Моника отвечает за угощение.",
      unlockedAt: ep(2, 15), seasons: [2, 3],
      portrait: {
        description: "Густые усы и седина на висках. На Ричарде тёмный пиджак.",
        imageSrc: portrait("richard"),
        accent: "ochre", motif: "hat",
      },
    },
    {
      id: "eddie", name: "Эдди Менуэк",
      role: "Новый сосед Чендлера. Готовит завтрак и охотно рассказывает о себе. У Чендлера пока нет причин скучать по прежнему соседу. Во всяком случае, так он говорит.",
      unlockedAt: ep(2, 17), seasons: [2],
      portrait: {
        description: "Тёмные волосы, клетчатая рубашка и лукавая улыбка.",
        imageSrc: portrait("eddie"),
        accent: "ember", motif: "mask",
      },
    },
    {
      id: "frank-jr", name: "Фрэнк Буффе-младший",
      role: "Фиби едет знакомиться с отцом и находит брата. У Фрэнка с ней общий отец, а всё остальное им ещё предстоит узнать друг о друге.",
      unlockedAt: ep(2, 21), seasons: [2, 3, 4],
      portrait: {
        description: "Светлые взъерошенные волосы и распахнутый ворот рубашки.",
        imageSrc: portrait("frank-jr"),
        accent: "mist", motif: "quill",
      },
    },
    {
      id: "pete", name: "Пит Беккер",
      role: "Разбогател на компьютерных программах. Однажды зашёл в закусочную, где работает Моника, и оставил ей на чай целое состояние.",
      unlockedAt: ep(3, 18), seasons: [3],
      portrait: {
        description: "Пит в пёстром свитере улыбается, слегка наклонив голову.",
        imageSrc: portrait("pete"),
        accent: "gold", motif: "crown",
      },
    },
    {
      id: "kathy", name: "Кэти",
      role: "Актриса. В ожидании Джоуи она знакомится с его соседом и с ходу подхватывает шутку Чендлера.",
      unlockedAt: ep(4, 5), seasons: [4],
      portrait: {
        description: "Тёмная водолазка, каштановые волосы и внимательный взгляд.",
        imageSrc: portrait("kathy"),
        accent: "ink", motif: "mask",
      },
    },
    {
      id: "joshua", name: "Джошуа",
      role: "Покупатель, которому Рэйчел помогает заново собрать гардероб. У него есть повод чаще заходить в магазин, у неё — ждать следующей примерки.",
      unlockedAt: ep(4, 13), seasons: [4],
      portrait: {
        description: "Джошуа в тёмном пальто и светлой рубашке.",
        imageSrc: portrait("joshua"),
        accent: "mist", motif: "spectacles",
      },
    },
    {
      id: "emily", name: "Эмили Уолтем",
      role: "Приехала в Нью-Йорк из Англии. В первый же вечер её планы меняются, и в оперу она отправляется с незнакомым ей Россом.",
      unlockedAt: ep(4, 14), seasons: [4],
      portrait: {
        description: "У Эмили короткая стрижка. Поверх светлой блузки надет тёмный жакет.",
        imageSrc: portrait("emily"),
        accent: "blood", motif: "crown",
      },
    },
    {
      id: "mona", name: "Мона",
      role: "Знакомится с Россом на свадьбе Моники и Чендлера.",
      unlockedAt: ep(8, 1), seasons: [8],
      portrait: {
        description: "У Моны светлые волосы и открытая улыбка.",
        imageSrc: portrait("mona"),
        accent: "gold", motif: "wing",
      },
    },
    {
      id: "mike", name: "Майк Хэнниган",
      role: "Пианист, которого Джоуи неожиданно приглашает на двойное свидание.",
      unlockedAt: ep(9, 3), seasons: [9],
      portrait: {
        description: "Майк в светлой рубашке улыбается.",
        imageSrc: portrait("mike"),
        accent: "ochre", motif: "quill",
      },
    },
    {
      id: "charlie", name: "Чарли Уилер",
      role: "Палеонтолог, новая коллега Росса.",
      unlockedAt: ep(9, 20), seasons: [9],
      portrait: {
        description: "У Чарли длинные тёмные волосы. Под жакетом виден белый воротник.",
        imageSrc: portrait("charlie"),
        accent: "ink", motif: "spectacles",
      },
    },
  ],
  relations: [
    { from: "monica", to: "rachel", relation: "Школьные подруги снова под одной крышей", unlockedAt: ep(1, 1) },
    { from: "ross", to: "rachel", relation: "Росс набирается смелости пригласить Рэйчел на свидание", unlockedAt: ep(1, 1) },
    { from: "monica", to: "ross", relation: "Моника — младшая сестра Росса", unlockedAt: ep(1, 1) },
    { from: "chandler", to: "joey", relation: "Снимают квартиру напротив Моники", unlockedAt: ep(1, 1) },
    { from: "phoebe", to: "monica", relation: "Подруги, которые всегда скажут друг другу правду", unlockedAt: ep(1, 1) },
    { from: "ross", to: "carol", relation: "После развода готовятся стать родителями", unlockedAt: ep(1, 2) },
    { from: "chandler", to: "janice", relation: "Чендлер репетирует прощальную речь", unlockedAt: ep(1, 5) },
    { from: "joey", to: "estelle", relation: "Эстель ищет роли для Джоуи", unlockedAt: ep(1, 6) },
    { from: "phoebe", to: "david", relation: "Знакомство у сцены и скорое прощание", unlockedAt: ep(1, 10) },
    { from: "ross", to: "julie", relation: "Вместе возвращаются из Китая", unlockedAt: ep(2, 1) },
    { from: "rachel", to: "ross", relation: "Признание на автоответчике", unlockedAt: ep(2, 7) },
    { from: "monica", to: "richard", relation: "Первое свидание после долгого знакомства", unlockedAt: ep(2, 15) },
    { from: "chandler", to: "eddie", relation: "Делят квартиру после отъезда Джоуи", unlockedAt: ep(2, 17) },
    { from: "phoebe", to: "frank-jr", relation: "Брат и сестра впервые встречаются", unlockedAt: ep(2, 21) },
    { from: "gunther", to: "rachel", relation: "Рэйчел сообщает Гантеру, что уходит из кофейни", unlockedAt: ep(3, 10) },
    { from: "monica", to: "pete", relation: "Пит пытается пригласить Монику на свидание", unlockedAt: ep(3, 18) },
    { from: "joey", to: "kathy", relation: "Встречаются, пока Джоуи ещё не догадывается о чувствах друга", unlockedAt: ep(4, 5) },
    { from: "chandler", to: "kathy", relation: "Целуются в отсутствие Джоуи", unlockedAt: ep(4, 7) },
    { from: "rachel", to: "joshua", relation: "Знакомятся на примерке", unlockedAt: ep(4, 13) },
    { from: "ross", to: "emily", relation: "Впервые идут вместе в оперу", unlockedAt: ep(4, 14) },
    { from: "emily", to: "ross", relation: "Решают пожениться", unlockedAt: ep(4, 19) },
    { from: "monica", to: "chandler", relation: "Просыпаются вместе в Лондоне", unlockedAt: ep(4, 24) },
    { from: "phoebe", to: "mike", relation: "Знакомятся на двойном свидании", unlockedAt: ep(9, 3) },
  ],
  places: [
    {
      id: "central-perk", name: "Central Perk",
      note: "В кофейне у окна стоит оранжевый диван. Стоит кому-нибудь из шестерых занять на нём место, как рано или поздно здесь соберутся остальные.",
      unlockedAt: ep(1, 1), seasons: [1, 2, 3, 4],
      layer: "coffee", map: { x: 29, y: 67 }, imageSrc: placeImage("central-perk"),
    },
    {
      id: "monica-apt", name: "Квартира Моники",
      note: "Фиолетовые стены, жёлтая рамка вокруг дверного глазка и кухня, на которой к завтраку почти всегда оказывается больше людей, чем ночевало в квартире.",
      unlockedAt: ep(1, 1), seasons: [1, 2, 3, 4],
      layer: "home", map: { x: 29, y: 24 }, imageSrc: placeImage("monica-apt"),
    },
    {
      id: "guys-apt", name: "Квартира Джоуи и Чендлера",
      note: "До кухни Моники отсюда несколько шагов по коридору. Джоуи и Чендлер проделывают этот путь так часто, что порой забывают постучать.",
      unlockedAt: ep(1, 1), seasons: [1, 2, 3, 4],
      layer: "home", map: { x: 72, y: 24 }, imageSrc: placeImage("guys-apt"),
    },
    {
      id: "museum", name: "Музей",
      note: "Здесь Росс целыми днями занят далёким прошлым. Сюда же Кэрол приходит с новостью, которая разом меняет все его планы на будущее.",
      unlockedAt: ep(1, 2), seasons: [1, 2, 3, 4],
      layer: "work", map: { x: 82, y: 70 }, imageSrc: placeImage("museum"),
    },
    {
      id: "balcony", name: "Коридор между квартирами",
      note: "Две двери друг напротив друга. Чтобы узнать последние новости, иногда достаточно приоткрыть свою.",
      unlockedAt: ep(1, 1), seasons: [1, 2, 3, 4],
      layer: "home", map: { x: 50, y: 24 }, imageSrc: placeImage("balcony"),
    },
    {
      id: "bloomingdales", name: "Универмаг Bloomingdale’s",
      note: "Моника и Джули выбирают здесь одежду. Дома Монике предстоит решить, как рассказать об этих покупках Рэйчел.",
      unlockedAt: ep(2, 2), seasons: [2, 3, 4],
      layer: "work", map: { x: 65, y: 68 }, imageSrc: placeImage("bloomingdales"),
    },
    {
      id: "coffee-counter", name: "Стойка кофейни",
      note: "Отсюда хорошо видно, кто пришёл, кто кого ждёт и чей кофе давно остыл.",
      unlockedAt: ep(1, 1), seasons: [1, 2, 3, 4],
      layer: "coffee", map: { x: 13, y: 66 }, imageSrc: placeImage("coffee-counter"),
    },
    {
      id: "beach-house", name: "Дом у моря",
      note: "Море видно из окна. А чтобы почувствовать песок под ногами, друзьям достаточно зайти в гостиную.",
      unlockedAt: ep(3, 25), seasons: [3, 4],
      layer: "home", map: { x: 51, y: 85 }, imageSrc: placeImage("beach-house"),
    },
  ],
  timeline: friendsScenes.map(({ id, label, axis, season, episode, characterIds, placeIds }) => ({
    id, label, axis, unlockedAt: ep(season, episode), characterIds, placeIds,
  })),
  confusionNodes: friendsScenes.map(({ topic, title, summary, discussionQuestion, season, episode, characterIds }) => ({
    id: topic, title, summary, discussionQuestion, imageSrc: portrait(characterIds[0]!),
    unlockedAt: ep(season, episode),
  })),
  understandingChecks: friendsQuizzes.map(({ season, questions }) => ({
    season, questions, unlockedAt: ep(season, FRIENDS_EPISODE_COUNTS[season]),
  })),
}
