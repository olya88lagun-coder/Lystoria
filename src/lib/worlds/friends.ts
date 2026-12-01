import type { Bookmark, World } from "@/lib/types"
import { friendsEpisodeGuides } from "@/lib/worlds/friends-episodes"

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
  },
  episodeGuides: friendsEpisodeGuides,
  characters: [
    {
      id: "rachel",
      name: "Рэйчел Грин",
      role: "сбежавшая невеста",
      unlockedAt: ep(1, 1),
      portrait: {
        description: "Молодая женщина, уложенные волосы 90-х, растерянная решимость.",
        imageSrc: portrait("rachel"),
        accent: "gold",
        motif: "cloak",
      },
    },
    {
      id: "monica",
      name: "Моника Геллер",
      role: "шеф-хозяйка квартиры",
      unlockedAt: ep(1, 1),
      portrait: {
        description: "Спортивная, собранная, контрольный блеск в глазах, фартук недалеко.",
        imageSrc: portrait("monica"),
        accent: "ochre",
        motif: "hat",
      },
    },
    {
      id: "phoebe",
      name: "Фиби Буффе",
      role: "массажистка и певица",
      unlockedAt: ep(1, 1),
      portrait: {
        description: "Светлые кудри, лёгкая странность, гитара и добрый хаос.",
        imageSrc: portrait("phoebe"),
        accent: "mist",
        motif: "quill",
      },
    },
    {
      id: "joey",
      name: "Джоуи Триббиани",
      role: "актёр",
      unlockedAt: ep(1, 1),
      portrait: {
        description: "Уверенная улыбка, кожаная куртка, аппетит к жизни и ролям.",
        imageSrc: portrait("joey"),
        accent: "ember",
        motif: "mask",
      },
    },
    {
      id: "chandler",
      name: "Чендлер Бинг",
      role: "друг с сарказмом",
      unlockedAt: ep(1, 1),
      portrait: {
        description: "Саркастичный взгляд, офисный свитер, шутка как щит.",
        imageSrc: portrait("chandler"),
        accent: "ink",
        motif: "spectacles",
      },
    },
    {
      id: "ross",
      name: "Росс Геллер",
      role: "палеонтолог, брат Моники",
      unlockedAt: ep(1, 1),
      portrait: {
        description: "Кудри, нервная нежность, музейный бейдж где-то рядом.",
        imageSrc: portrait("ross"),
        accent: "blood",
        motif: "crown",
      },
    },
    {
      id: "gunther",
      name: "Гантер",
      role: "бариста Central Perk",
      unlockedAt: ep(1, 4),
      portrait: {
        description:
          "Ослепительный перекисный блонд, бледное узкое лицо, чёрная водолазка за стойкой Central Perk.",
        imageSrc: portrait("gunther"),
        accent: "mist",
        motif: "spectacles",
      },
    },
    {
      id: "carol",
      name: "Кэрол",
      role: "бывшая жена Росса",
      unlockedAt: ep(1, 2),
      portrait: {
        description: "Спокойная блондинка, мягкий взгляд, материнская ясность без драмы круга.",
        imageSrc: portrait("carol"),
        accent: "gold",
        motif: "wing",
      },
    },
    {
      id: "janice",
      name: "Дженис",
      role: "громкая бывшая Чендлера",
      unlockedAt: ep(1, 14),
      portrait: {
        description:
          "Объёмные тёмные кудри, яркий макияж 90-х, громкий смех и «Oh. My. God».",
        imageSrc: portrait("janice"),
        accent: "ember",
        motif: "mask",
      },
    },
    {
      id: "david",
      name: "Дэвид",
      role: "учёный, роман Фиби",
      unlockedAt: ep(1, 15),
      portrait: {
        description:
          "Средиземноморские черты, тёмные волосы, робкая улыбка учёного и билет в Минск.",
        imageSrc: portrait("david"),
        accent: "mist",
        motif: "spectacles",
      },
    },
    {
      id: "estelle",
      name: "Эстель",
      role: "агент Джоуи",
      unlockedAt: ep(1, 6),
      portrait: {
        description:
          "Пожилая агентша с огромным буфантом, тяжёлым макияжем и золотыми цепями.",
        imageSrc: portrait("estelle"),
        accent: "ochre",
        motif: "hat",
      },
    },
    {
      id: "julie",
      name: "Джули",
      role: "подруга Росса",
      unlockedAt: ep(2, 1),
      portrait: {
        description:
          "Азиатско-американская женщина, тёмные прямые волосы 90-х, тёплая уверенная улыбка.",
        imageSrc: portrait("julie"),
        accent: "gold",
        motif: "wing",
      },
    },
    {
      id: "richard",
      name: "Ричард Бёрк",
      role: "взрослый роман Моники",
      unlockedAt: ep(2, 15),
      portrait: {
        description:
          "Густые тёмные волосы с сединой, классические усы, мягкая взрослая уверенность.",
        imageSrc: portrait("richard"),
        accent: "ochre",
        motif: "hat",
      },
    },
    {
      id: "eddie",
      name: "Эдди",
      role: "странный сосед Чендлера",
      unlockedAt: ep(2, 15),
      portrait: {
        description: "Нервная улыбка, слишком близкий взгляд, соседство без границ.",
        imageSrc: portrait("eddie"),
        accent: "ember",
        motif: "mask",
      },
    },
    {
      id: "frank-jr",
      name: "Фрэнк-младший",
      role: "брат Фиби",
      unlockedAt: ep(3, 5),
      portrait: {
        description: "Юная энергия, растрёпанные волосы, семья, которую Фиби не выбирала.",
        imageSrc: portrait("frank-jr"),
        accent: "mist",
        motif: "quill",
      },
    },
    {
      id: "pete",
      name: "Пит Беккер",
      role: "богатый ухажёр Моники",
      unlockedAt: ep(3, 18),
      portrait: {
        description:
          "Плотный тех-миллионер, круглое лицо, жадный до побед оптимизм, не модельная худоба.",
        imageSrc: portrait("pete"),
        accent: "gold",
        motif: "crown",
      },
    },
    {
      id: "kathy",
      name: "Кэти",
      role: "актриса, роман Чендлера",
      unlockedAt: ep(4, 8),
      portrait: {
        description: "Тёмные волосы, творческий взгляд, чёрная водолазка, downtown-энергия.",
        imageSrc: portrait("kathy"),
        accent: "ink",
        motif: "mask",
      },
    },
    {
      id: "joshua",
      name: "Джошуа",
      role: "тихий покупатель Рэйчел",
      unlockedAt: ep(4, 10),
      portrait: {
        description: "Сдержанная улыбка, аккуратные волосы, пальто, тихий роман магазина.",
        imageSrc: portrait("joshua"),
        accent: "mist",
        motif: "spectacles",
      },
    },
    {
      id: "emily",
      name: "Эмили",
      role: "невеста Росса",
      unlockedAt: ep(4, 12),
      portrait: {
        description: "Британская собранность, тёмные волосы, вежливая сталь в улыбке.",
        imageSrc: portrait("emily"),
        accent: "blood",
        motif: "crown",
      },
    },
    {
      id: "mona",
      name: "Мона",
      role: "позже — подруга Росса",
      unlockedAt: ep(8, 1),
      portrait: {
        description: "Светлая чёлка, открытая улыбка, кардиган, поздние сезоны без спешки.",
        imageSrc: portrait("mona"),
        accent: "gold",
        motif: "wing",
      },
    },
    {
      id: "mike",
      name: "Майк Хэнниган",
      role: "позже — партнёр Фиби",
      unlockedAt: ep(9, 1),
      portrait: {
        description: "Добрая улыбка, короткостриженные волосы, пианино где-то рядом.",
        imageSrc: portrait("mike"),
        accent: "ochre",
        motif: "quill",
      },
    },
    {
      id: "charlie",
      name: "Чарли",
      role: "позже — палеонтолог",
      unlockedAt: ep(9, 6),
      portrait: {
        description:
          "Афроамериканка-палеонтолог, длинные тёмные волосы, умный уверенный взгляд.",
        imageSrc: portrait("charlie"),
        accent: "ink",
        motif: "spectacles",
      },
    },
  ],
  relations: [
    {
      from: "monica",
      to: "rachel",
      relation: "соседки и старые подруги",
      unlockedAt: ep(1, 1),
    },
    {
      from: "ross",
      to: "rachel",
      relation: "школьное чувство",
      unlockedAt: ep(1, 1),
    },
    {
      from: "monica",
      to: "ross",
      relation: "брат и сестра",
      unlockedAt: ep(1, 1),
    },
    {
      from: "chandler",
      to: "joey",
      relation: "соседи и лучшие друзья",
      unlockedAt: ep(1, 1),
    },
    {
      from: "phoebe",
      to: "monica",
      relation: "подруги по кругу",
      unlockedAt: ep(1, 1),
    },
    {
      from: "gunther",
      to: "rachel",
      relation: "молчаливая влюблённость за стойкой",
      unlockedAt: ep(1, 4),
    },
    {
      from: "ross",
      to: "julie",
      relation: "новый роман после паузы",
      unlockedAt: ep(2, 1),
    },
    {
      from: "rachel",
      to: "ross",
      relation: "чувство, которое Росс узнаёт слишком поздно",
      unlockedAt: ep(2, 7),
    },
    {
      from: "monica",
      to: "richard",
      relation: "взрослые отношения",
      unlockedAt: ep(2, 15),
    },
    {
      from: "chandler",
      to: "eddie",
      relation: "соседство на грани",
      unlockedAt: ep(2, 15),
    },
    {
      from: "phoebe",
      to: "frank-jr",
      relation: "сестра и брат",
      unlockedAt: ep(3, 5),
    },
    {
      from: "joey",
      to: "rachel",
      relation: "дружба после чужого разрыва",
      unlockedAt: ep(3, 16),
    },
    {
      from: "ross",
      to: "carol",
      relation: "бывшие, связанные ребёнком",
      unlockedAt: ep(1, 2),
    },
    {
      from: "chandler",
      to: "janice",
      relation: "громкий бывший роман",
      unlockedAt: ep(1, 14),
    },
    {
      from: "phoebe",
      to: "david",
      relation: "нежность с билетом далеко",
      unlockedAt: ep(1, 15),
    },
    {
      from: "joey",
      to: "estelle",
      relation: "актёр и агент",
      unlockedAt: ep(1, 6),
    },
    {
      from: "monica",
      to: "pete",
      relation: "роман с победителем",
      unlockedAt: ep(3, 18),
    },
    {
      from: "chandler",
      to: "kathy",
      relation: "новый треугольник чувств",
      unlockedAt: ep(4, 8),
    },
    {
      from: "rachel",
      to: "joshua",
      relation: "тихий роман после разрыва",
      unlockedAt: ep(4, 10),
    },
    {
      from: "ross",
      to: "emily",
      relation: "лондонская помолвка",
      unlockedAt: ep(4, 12),
    },
    {
      from: "phoebe",
      to: "mike",
      relation: "позже — партнёрство",
      unlockedAt: ep(9, 1),
    },
  ],
  places: [
    {
      id: "central-perk",
      name: "Central Perk",
      note: "Оранжевый диван, кофе и разговоры, с которых начинается день.",
      unlockedAt: ep(1, 1),
      layer: "coffee",
      map: { x: 42, y: 40 },
      imageSrc: placeImage("central-perk"),
    },
    {
      id: "monica-apt",
      name: "Квартира Моники",
      note: "Фиолетовые стены, чистота как спорт, стол для всей компании.",
      unlockedAt: ep(1, 1),
      layer: "home",
      map: { x: 68, y: 48 },
      imageSrc: placeImage("monica-apt"),
    },
    {
      id: "guys-apt",
      name: "Квартира Джоуи и Чендлера",
      note: "Напротив, через коридор: футбол, кресла и чужие секреты.",
      unlockedAt: ep(1, 1),
      layer: "home",
      map: { x: 78, y: 62 },
      imageSrc: placeImage("guys-apt"),
    },
    {
      id: "museum",
      name: "Музей / работа Росса",
      note: "Кости, лекции и место, где Росс пытается выглядеть взрослым.",
      unlockedAt: ep(1, 2),
      layer: "work",
      map: { x: 28, y: 70 },
      imageSrc: placeImage("museum"),
    },
    {
      id: "balcony",
      name: "Коридор и лестница",
      note: "Стук в дверь, соседские визиты, новости раньше, чем кофе остынет.",
      unlockedAt: ep(1, 3),
      layer: "home",
      map: { x: 55, y: 30 },
      imageSrc: placeImage("balcony"),
    },
    {
      id: "bloomingdales",
      name: "Bloomingdale's",
      note: "Работа Рэйчел: витрины, смены и вкус независимости.",
      unlockedAt: ep(1, 20),
      layer: "work",
      map: { x: 22, y: 42 },
      imageSrc: placeImage("bloomingdales"),
    },
    {
      id: "coffee-counter",
      name: "Стойка Central Perk",
      note: "Гантер слышит всё. Кофе здесь важнее, чем кажется.",
      unlockedAt: ep(2, 1),
      layer: "coffee",
      map: { x: 36, y: 52 },
      imageSrc: placeImage("coffee-counter"),
    },
    {
      id: "beach-house",
      name: "Дом у пляжа",
      note: "Песок, бывшие и разговоры, которые в городе откладывали.",
      unlockedAt: ep(3, 22),
      layer: "home",
      map: { x: 84, y: 28 },
      imageSrc: placeImage("beach-house"),
    },
  ],
  timeline: [
    {
      id: "rachel-arrives",
      label: "Рэйчел появляется в Central Perk",
      axis: "coffee",
      unlockedAt: ep(1, 1),
    },
    {
      id: "roommates",
      label: "Рэйчел остаётся у Моники",
      axis: "home",
      unlockedAt: ep(1, 1),
    },
    {
      id: "ross-feelings",
      label: "Росс снова рядом с Рэйчел",
      axis: "coffee",
      unlockedAt: ep(1, 2),
    },
    {
      id: "trust-test",
      label: "Квартира под подозрением",
      axis: "home",
      unlockedAt: ep(1, 3),
    },
    {
      id: "blackout",
      label: "Блэкаут и признания в темноте",
      axis: "home",
      unlockedAt: ep(1, 7),
    },
    {
      id: "marcel",
      label: "Марсель входит в квартиру Росса",
      axis: "home",
      unlockedAt: ep(1, 10),
    },
    {
      id: "valentine",
      label: "День святого Валентина у шестерых",
      axis: "coffee",
      unlockedAt: ep(1, 14),
    },
    {
      id: "poker-night",
      label: "Покер на кухне Моники",
      axis: "home",
      unlockedAt: ep(1, 18),
    },
    {
      id: "birth",
      label: "Роды Кэрол — друзья в больнице",
      axis: "work",
      unlockedAt: ep(1, 23),
    },
    {
      id: "rachel-finds-out",
      label: "Рэйчел узнаёт о чувствах Росса",
      axis: "coffee",
      unlockedAt: ep(1, 24),
    },
    {
      id: "julie-arrives",
      label: "Росс возвращается с Джули",
      axis: "coffee",
      unlockedAt: ep(2, 1),
    },
    {
      id: "ross-learns",
      label: "Росс узнаёт о чувствах Рэйчел",
      axis: "home",
      unlockedAt: ep(2, 7),
    },
    {
      id: "eddie-moves-in",
      label: "Эдди переезжает к Чендлеру",
      axis: "home",
      unlockedAt: ep(2, 15),
    },
    {
      id: "richard-era",
      label: "Моника и Ричард — взрослый роман",
      axis: "home",
      unlockedAt: ep(2, 17),
    },
    {
      id: "s02-finale",
      label: "Свадьба Барри и выбор Рэйчел",
      axis: "work",
      unlockedAt: ep(2, 24),
    },
    {
      id: "flashback-circle",
      label: "Флэшбек: как сложился круг",
      axis: "coffee",
      unlockedAt: ep(3, 6),
    },
    {
      id: "thanksgiving-football",
      label: "Футбол в День благодарения",
      axis: "home",
      unlockedAt: ep(3, 9),
    },
    {
      id: "beach-trip",
      label: "Поездка на пляж",
      axis: "home",
      unlockedAt: ep(3, 22),
    },
    {
      id: "jellyfish",
      label: "Медуза и слишком близкая помощь",
      axis: "home",
      unlockedAt: ep(3, 23),
    },
    {
      id: "kathy-arrives",
      label: "Кэти входит в орбиту Чендлера",
      axis: "home",
      unlockedAt: ep(4, 8),
    },
    {
      id: "joshua-store",
      label: "Рэйчел встречает Джошуа в магазине",
      axis: "work",
      unlockedAt: ep(4, 10),
    },
    {
      id: "london-emily",
      label: "Лондон и Эмили рядом с Россом",
      axis: "work",
      unlockedAt: ep(4, 12),
    },
  ],
  confusionNodes: [
    {
      id: "who-likes-whom",
      title: "Кто кому нравится в пилоте?",
      summary:
        "Росс смотрит на Рэйчел иначе, чем остальные. Важно не путать дружеский круг с тем, что уже сказано вслух.",
      unlockedAt: ep(1, 1),
    },
    {
      id: "rachel-job",
      title: "Почему Рэйчел вдруг «одна из них»?",
      summary:
        "Она сбежала от свадьбы и старой жизни. Друзья дают диван и правила нового быта — без гарантий, что ей легко.",
      unlockedAt: ep(1, 1),
    },
    {
      id: "chandler-jokes",
      title: "Чендлер шутит — или прячется?",
      summary:
        "Сарказм держит дистанцию. В ранних сериях шутка часто важнее признания, и это легко принять за лёгкость.",
      unlockedAt: ep(1, 6),
    },
    {
      id: "paolo-or-ross",
      title: "Паоло, Росс или свобода Рэйчел?",
      summary:
        "К середине сезона Рэйчел примеряет разные роли. Не смешивайте ревность друзей с тем, что она уже выбрала вслух.",
      unlockedAt: ep(1, 12),
    },
    {
      id: "season-finale-feelings",
      title: "Что именно «узнаёт» Рэйчел в финале S01?",
      summary:
        "Чувства Росса становятся явными. Важно отделить факт признания от того, как Рэйчел на него ответит — ответ ещё впереди.",
      unlockedAt: ep(1, 24),
    },
    {
      id: "ross-and-julie",
      title: "Джули — пауза или новый путь Росса?",
      summary:
        "Росс возвращается с кем-то новым. Не путайте ревность круга с тем, что Росс уже выбрал на экране.",
      unlockedAt: ep(2, 1),
    },
    {
      id: "ross-finds-out",
      title: "Что меняет знание Росса во втором сезоне?",
      summary:
        "Росс узнаёт о чувствах Рэйчел. Это знание — не финал, а развилка; ответ Рэйчел и список Росса ещё впереди по закладке.",
      unlockedAt: ep(2, 7),
    },
    {
      id: "richard-age",
      title: "Ричард — зрелость или побег Моники?",
      summary:
        "Взрослый роман выглядит спокойнее круга. Важно отделить заботу от страха Моники остаться «той, кого не выбирают».",
      unlockedAt: ep(2, 17),
    },
    {
      id: "break-and-beach",
      title: "Где кончается шутка после разрыва?",
      summary:
        "К третьему сезону боль Росса и Рэйчел уже не маскируется покером. На пляже легче сказать правду — и легче ошибиться.",
      unlockedAt: ep(3, 22),
    },
    {
      id: "kathy-triangle",
      title: "Кэти — свобода Чендлера или новая путаница?",
      summary:
        "Четвёртый сезон добавляет Кэти в орбиту парней. Не смешивайте дружбу Джоуи с тем, что Чендлер уже чувствует вслух.",
      unlockedAt: ep(4, 8),
    },
    {
      id: "emily-london",
      title: "Эмили — побег Росса или новый путь?",
      summary:
        "Лондон и Эмили выглядят как чистый старт. Важно отделить свадебный сюжет от того, что круг ещё не сказал о Рэйчел.",
      unlockedAt: ep(4, 12),
    },
  ],
}
