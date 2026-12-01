import type { Bookmark, World } from "@/lib/types"

const ch = (index: number, label = `Глава ${index}`): Bookmark => ({
  kind: "chapter",
  index,
  label,
})

const portrait = (id: string) => `/portraits/beartown/${id}.jpg` as const
const placeImage = (id: string) => `/places/beartown/${id}.jpg` as const

export const BEARTOWN_SILHOUETTE_SRC = "/portraits/beartown/silhouette.jpg"

/**
 * Фредрик Бакман — «Медвежий угол» (Beartown).
 * Light closed-world v1: town / ice / club axes, spoiler-gated unlocks.
 */
export const beartownWorld: World = {
  workId: "beartown",
  atmosphere: {
    imageSrc: "/atmospheres/beartown.jpg",
    tint: "#1a2428",
    glow: "rgba(140, 170, 190, 0.12)",
  },
  silhouetteSrc: BEARTOWN_SILHOUETTE_SRC,
  layerLabels: {
    town: "Город",
    ice: "Лёд",
    club: "Клуб",
  },
  chapterGuides: [
    {
      index: 1,
      label: "Глава 1. Медвежий угол",
      hint: "Маленький хоккейный город зимой: работа, лёд и надежда, которая держит всех.",
    },
    {
      index: 2,
      label: "Глава 2. Клуб",
      hint: "Хоккейный клуб — сердце и политика угла. Победа здесь значит больше, чем игра.",
    },
    {
      index: 3,
      label: "Глава 3. Семьи",
      hint: "Домашние кухни и тихие разговоры: кто за кого болеет — и чего боится.",
    },
    {
      index: 5,
      label: "Глава 5. Юниоры",
      hint: "Юниорская команда накануне важного: давление, талант и чужие ожидания.",
    },
    {
      index: 8,
      label: "Глава 8. Вечеринка",
      hint: "Праздник после матча. Город ещё не знает, что ночь разделит его надвое.",
    },
    {
      index: 12,
      label: "Глава 12. Трещина",
      hint: "Слухи и молчание. Дружба, вина и вопрос, кому можно верить.",
    },
    {
      index: 18,
      label: "Глава 18. Стороны",
      hint: "Угол выбирает стороны. Хоккей, семья и справедливость больше не совпадают.",
    },
    {
      index: 24,
      label: "Глава 24. Цена",
      hint: "Последствия для тех, кто говорил, и для тех, кто молчал.",
    },
  ],
  characters: [
    {
      id: "maya",
      name: "Майя Андерссон",
      role: "дочь тренера",
      unlockedAt: ch(1),
      portrait: {
        description: "Подросток, тёмные волосы, внимательный взгляд, гитара рядом.",
        imageSrc: portrait("maya"),
        accent: "mist",
        motif: "quill",
      },
    },
    {
      id: "peter",
      name: "Петер Андерссон",
      role: "генменеджер клуба",
      unlockedAt: ch(1),
      portrait: {
        description: "Бывший игрок, усталые глаза, куртка клуба, привычка нести город.",
        imageSrc: portrait("peter"),
        accent: "ink",
        motif: "hat",
      },
    },
    {
      id: "kira",
      name: "Кира Андерссон",
      role: "юрист, мать",
      unlockedAt: ch(3),
      portrait: {
        description: "Собранная женщина, острый ум, пальто поверх усталости.",
        imageSrc: portrait("kira"),
        accent: "ochre",
        motif: "spectacles",
      },
    },
    {
      id: "kevin",
      name: "Кевин Эрдэл",
      role: "звезда юниоров",
      unlockedAt: ch(5),
      portrait: {
        description: "Юный хоккеист, уверенная улыбка, номер на свитере, давление славы.",
        imageSrc: portrait("kevin"),
        accent: "gold",
        motif: "crown",
      },
    },
    {
      id: "benji",
      name: "Бенджамин Овзич",
      role: "лучший друг Кевина",
      unlockedAt: ch(5),
      portrait: {
        description:
          "Красивый юный хоккеист: спокойная полуулыбка, тёмные волосы, ясные глаза, преданность сильнее правил.",
        imageSrc: portrait("benji"),
        accent: "ember",
        motif: "mask",
      },
    },
    {
      id: "leo",
      name: "Лео Андерссон",
      role: "младший брат Майи",
      unlockedAt: ch(3),
      portrait: {
        description: "Мальчик с мягким взглядом, шапка, младший в семье тренера.",
        imageSrc: portrait("leo"),
        accent: "mist",
        motif: "quill",
      },
    },
    {
      id: "ana",
      name: "Ана",
      role: "лучшая подруга Майи",
      unlockedAt: ch(3),
      portrait: {
        description:
          "Подруга с веснушками и открытым лицом, коса, зимний свитер, смелость рядом с лесом.",
        imageSrc: portrait("ana"),
        accent: "ember",
        motif: "wing",
      },
    },
    {
      id: "amsa",
      name: "Амат",
      role: "юный игрок с окраины",
      unlockedAt: ch(8),
      portrait: {
        description: "Худой подросток, быстрые ноги, голод доказать себя на льду.",
        imageSrc: portrait("amat"),
        accent: "mist",
        motif: "wing",
      },
    },
    {
      id: "sune",
      name: "Суне",
      role: "старый тренер",
      unlockedAt: ch(2),
      portrait: {
        description: "Седой наставник в шапке, усталые добрые глаза у борта.",
        imageSrc: portrait("sune"),
        accent: "ink",
        motif: "hat",
      },
    },
    {
      id: "david",
      name: "Дэвид",
      role: "тренер юниоров",
      unlockedAt: ch(5),
      portrait: {
        description: "Жёсткий тренер у борта, короткий взгляд, куртка клуба, жажда победы.",
        imageSrc: portrait("david"),
        accent: "blood",
        motif: "crown",
      },
    },
    {
      id: "ramona",
      name: "Рамона",
      role: "хозяйка бара",
      unlockedAt: ch(8),
      portrait: {
        description: "Острый взгляд за стойкой, короткие волосы, голос города после матча.",
        imageSrc: portrait("ramona"),
        accent: "ochre",
        motif: "spectacles",
      },
    },
    {
      id: "fatima",
      name: "Фатима",
      role: "мать Амата",
      unlockedAt: ch(8),
      portrait: {
        description: "Тёплая решительная женщина, платок, тихая сила на окраине.",
        imageSrc: portrait("fatima"),
        accent: "gold",
        motif: "wing",
      },
    },
  ],
  relations: [
    {
      from: "peter",
      to: "maya",
      relation: "отец и дочь",
      unlockedAt: ch(1),
    },
    {
      from: "kira",
      to: "peter",
      relation: "семья под давлением клуба",
      unlockedAt: ch(3),
    },
    {
      from: "leo",
      to: "maya",
      relation: "брат и сестра",
      unlockedAt: ch(3),
    },
    {
      from: "ana",
      to: "maya",
      relation: "лучшие подруги",
      unlockedAt: ch(3),
    },
    {
      from: "sune",
      to: "peter",
      relation: "тренер и менеджер",
      unlockedAt: ch(2),
    },
    {
      from: "david",
      to: "kevin",
      relation: "тренер и звезда",
      unlockedAt: ch(5),
    },
    {
      from: "kevin",
      to: "benji",
      relation: "дружба на льду и вне",
      unlockedAt: ch(5),
    },
    {
      from: "kevin",
      to: "maya",
      relation: "ночь, которая всё меняет",
      unlockedAt: ch(12),
    },
    {
      from: "amsa",
      to: "kevin",
      relation: "место в составе",
      unlockedAt: ch(8),
    },
    {
      from: "david",
      to: "amsa",
      relation: "шанс в составе",
      unlockedAt: ch(8),
    },
    {
      from: "fatima",
      to: "amsa",
      relation: "мать и сын",
      unlockedAt: ch(8),
    },
    {
      from: "ramona",
      to: "benji",
      relation: "бар как убежище",
      unlockedAt: ch(8),
    },
  ],
  places: [
    {
      id: "rink",
      name: "Ледовая арена",
      note: "Храм города: крики, шайба и чужие надежды на плечах юниоров.",
      unlockedAt: ch(1),
      layer: "ice",
      map: { x: 48, y: 36 },
      imageSrc: placeImage("rink"),
    },
    {
      id: "main-street",
      name: "Главная улица",
      note: "Магазины, сплетни и флаги клуба в каждом окне.",
      unlockedAt: ch(1),
      layer: "town",
      map: { x: 28, y: 55 },
      imageSrc: placeImage("main-street"),
    },
    {
      id: "andersson-house",
      name: "Дом Андерссонов",
      note: "Кухня, где хоккей и семья спорят шёпотом.",
      unlockedAt: ch(3),
      layer: "town",
      map: { x: 62, y: 58 },
      imageSrc: placeImage("andersson-house"),
    },
    {
      id: "club-office",
      name: "Кабинет клуба",
      note: "Бюджеты, спонсоры и фразы, в которых нельзя проиграть.",
      unlockedAt: ch(2),
      layer: "club",
      map: { x: 40, y: 72 },
      imageSrc: placeImage("club-office"),
    },
    {
      id: "bear-bar",
      name: "Бар «Медведь»",
      note: "После матча здесь говорят громче, чем на арене — и тише, чем дома.",
      unlockedAt: ch(8),
      layer: "town",
      map: { x: 52, y: 70 },
      imageSrc: placeImage("bear-bar"),
    },
    {
      id: "forest-road",
      name: "Дорога к лесу",
      note: "Тишина за городом — место, куда уносят то, о чём нельзя говорить на арене.",
      unlockedAt: ch(12),
      layer: "town",
      map: { x: 78, y: 40 },
      imageSrc: placeImage("forest-road"),
    },
  ],
  timeline: [
    {
      id: "winter-hope",
      label: "Город живёт юниорским сезоном",
      axis: "town",
      unlockedAt: ch(1),
    },
    {
      id: "club-pressure",
      label: "Клуб требует победы",
      axis: "club",
      unlockedAt: ch(2),
    },
    {
      id: "big-game",
      label: "Важный матч юниоров",
      axis: "ice",
      unlockedAt: ch(5),
    },
    {
      id: "after-party",
      label: "Ночь после игры",
      axis: "town",
      unlockedAt: ch(8),
    },
    {
      id: "town-split",
      label: "Угол делится на стороны",
      axis: "town",
      unlockedAt: ch(18),
    },
  ],
  confusionNodes: [
    {
      id: "why-hockey",
      title: "Почему хоккей держит весь город?",
      summary:
        "В Медвежьем углу победа на льду — работа, гордость и страх остаться ничем. Клуб звучит громче отдельных людей.",
      unlockedAt: ch(2),
    },
    {
      id: "what-happened-night",
      title: "Что случилось той ночью?",
      summary:
        "После вечеринки появляются разные версии. Важно отделить сказанное прямо от того, что город додумал за героев.",
      unlockedAt: ch(12),
    },
    {
      id: "who-to-believe",
      title: "Кому верить — звезде или свидетелю?",
      summary:
        "Любовь к клубу спорит с чувством справедливости. Путаница здесь не в фактах льда, а в том, чью боль город согласен слышать.",
      unlockedAt: ch(18),
    },
  ],
}
