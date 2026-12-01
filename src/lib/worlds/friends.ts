import type { Bookmark, World } from "@/lib/types"

const ep = (
  episode: number,
  label = `S01E${String(episode).padStart(2, "0")}`
): Bookmark => ({
  kind: "episode",
  season: 1,
  episode,
  label,
})

const portrait = (id: string) => `/portraits/friends/${id}.jpg` as const
const placeImage = (id: string) => `/places/friends/${id}.jpg` as const

export const FRIENDS_SILHOUETTE_SRC = "/portraits/friends/silhouette.jpg"

/**
 * «Друзья» (Friends) — sitcom closed-world v1.
 * Season 1 grid as template for later multi-season unlocks.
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
  episodeGuides: [
    {
      season: 1,
      episode: 1,
      label: "S01E01. Пилот",
      hint: "Рэйчел сбегает со свадьбы. Шестеро в Central Perk — и новый порядок в жизни Моники.",
    },
    {
      season: 1,
      episode: 2,
      label: "S01E02. Точка на Россе",
      hint: "Росс учится быть «в точке». Друзья разбирают расставания и странные привычки.",
    },
    {
      season: 1,
      episode: 3,
      label: "S01E03. Воровка",
      hint: "Квартира Моники и Рэйчел под подозрением. Доверие спорит с паранойей.",
    },
    {
      season: 1,
      episode: 4,
      label: "S01E04. Матч / вечеринка",
      hint: "Парни у телевизора, девушки на вечеринке — две орбиты одной дружбы.",
    },
    {
      season: 1,
      episode: 5,
      label: "S01E05. Кнопка и восточный массаж",
      hint: "Фиби получает шанс на работе мечты; Росс ищет способ сказать о чувствах.",
    },
    {
      season: 1,
      episode: 6,
      label: "S01E06. Задница",
      hint: "Чandler и шутки про уязвимость. Дружба как место, где можно быть неловким.",
    },
    {
      season: 1,
      episode: 7,
      label: "S01E07. Черный пуловер",
      hint: "Стирка, путаница одежды и вопрос, кто кому на самом деле нравится.",
    },
    {
      season: 1,
      episode: 8,
      label: "S01E08. Бабушка",
      hint: "Семейные визиты и секреты прошлого — друзья узнают друг друга глубже.",
    },
    {
      season: 1,
      episode: 9,
      label: "S01E09. Фальшивые вечеринки",
      hint: "Две вечеринки в одну ночь. Кто кого зовёт — и кого забывают.",
    },
    {
      season: 1,
      episode: 10,
      label: "S01E10. Обезьянка",
      hint: "Росс приносит домой неожиданного соседа. Квартира снова становится сценой.",
    },
    {
      season: 1,
      episode: 11,
      label: "S01E11. Госпожа Ковальски",
      hint: "Соседка снизу и правила дома. Дружба учится жить рядом с чужими границами.",
    },
    {
      season: 1,
      episode: 12,
      label: "S01E12. Десять песо",
      hint: "Джоуи между работой и друзьями. Деньги и лояльность спорят за один вечер.",
    },
  ],
  characters: [
    {
      id: "rachel",
      name: "Рэйчел Грин",
      role: "сбежавшая невеста",
      unlockedAt: ep(1),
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
      unlockedAt: ep(1),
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
      unlockedAt: ep(1),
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
      unlockedAt: ep(1),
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
      unlockedAt: ep(1),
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
      unlockedAt: ep(1),
      portrait: {
        description: "Кудри, нервная нежность, музейный бейдж где-то рядом.",
        imageSrc: portrait("ross"),
        accent: "blood",
        motif: "crown",
      },
    },
  ],
  relations: [
    {
      from: "monica",
      to: "rachel",
      relation: "соседки и старые подруги",
      unlockedAt: ep(1),
    },
    {
      from: "ross",
      to: "rachel",
      relation: "школьное чувство",
      unlockedAt: ep(1),
    },
    {
      from: "monica",
      to: "ross",
      relation: "брат и сестра",
      unlockedAt: ep(1),
    },
    {
      from: "chandler",
      to: "joey",
      relation: "соседи и лучшие друзья",
      unlockedAt: ep(1),
    },
    {
      from: "phoebe",
      to: "monica",
      relation: "подруги по кругу",
      unlockedAt: ep(1),
    },
  ],
  places: [
    {
      id: "central-perk",
      name: "Central Perk",
      note: "Оранжевый диван, кофе и разговоры, с которых начинается день.",
      unlockedAt: ep(1),
      layer: "coffee",
      map: { x: 42, y: 40 },
      imageSrc: placeImage("central-perk"),
    },
    {
      id: "monica-apt",
      name: "Квартира Моники",
      note: "Фиолетовые стены, чистота как спорт, стол для всей компании.",
      unlockedAt: ep(1),
      layer: "home",
      map: { x: 68, y: 48 },
    },
    {
      id: "guys-apt",
      name: "Квартира Джоуи и Чендлера",
      note: "Напротив, через коридор: футбол, кресла и чужие секреты.",
      unlockedAt: ep(1),
      layer: "home",
      map: { x: 78, y: 62 },
    },
    {
      id: "museum",
      name: "Музей / работа Росса",
      note: "Кости, лекции и место, где Росс пытается выглядеть взрослым.",
      unlockedAt: ep(2),
      layer: "work",
      map: { x: 28, y: 70 },
    },
    {
      id: "balcony",
      name: "Коридор и лестница",
      note: "Стук в дверь, соседские визиты, новости раньше, чем кофе остынет.",
      unlockedAt: ep(3),
      layer: "home",
      map: { x: 55, y: 30 },
    },
  ],
  timeline: [
    {
      id: "rachel-arrives",
      label: "Рэйчел появляется в Central Perk",
      axis: "coffee",
      unlockedAt: ep(1),
    },
    {
      id: "roommates",
      label: "Рэйчел остаётся у Моники",
      axis: "home",
      unlockedAt: ep(1),
    },
    {
      id: "ross-feelings",
      label: "Росс снова рядом с Рэйчел",
      axis: "coffee",
      unlockedAt: ep(2),
    },
    {
      id: "trust-test",
      label: "Квартира под подозрением",
      axis: "home",
      unlockedAt: ep(3),
    },
  ],
  confusionNodes: [
    {
      id: "who-likes-whom",
      title: "Кто кому нравится в пилоте?",
      summary:
        "Росс смотрит на Рэйчел иначе, чем остальные. Важно не путать дружеский круг с тем, что уже сказано вслух.",
      unlockedAt: ep(1),
    },
    {
      id: "rachel-job",
      title: "Почему Рэйчел вдруг «одна из них»?",
      summary:
        "Она сбежала от свадьбы и старой жизни. Друзья дают диван и правила нового быта — без гарантий, что ей легко.",
      unlockedAt: ep(1),
    },
    {
      id: "chandler-jokes",
      title: "Чендлер шутит — или прячется?",
      summary:
        "Сарказм держит дистанцию. В ранних сериях шутка часто важнее признания, и это легко принять за лёгкость.",
      unlockedAt: ep(6),
    },
  ],
}
