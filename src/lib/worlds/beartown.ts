import "server-only"
import { beartownQuiz } from "./beartown-quiz"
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
 * Book exemplar density: town / ice / club axes, spoiler-gated unlocks.
 */
export const beartownWorld: World = {
  workId: "beartown",
  atmosphere: {
    imageSrc: "/atmospheres/beartown.jpg",
    tint: "#1a2428",
    glow: "rgba(140, 170, 190, 0.12)",
  },
  silhouetteSrc: BEARTOWN_SILHOUETTE_SRC,
  placeFogSrc: "/atmospheres/beartown.jpg",
  understandingCheck: { unlockedAt: ch(24), questions: beartownQuiz },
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
      index: 4,
      label: "Глава 4. Давление",
      hint: "Спонсоры, бюджет и фразы, в которых нельзя проиграть ещё до матча.",
    },
    {
      index: 5,
      label: "Глава 5. Юниоры",
      hint: "Юниорская команда накануне важного: давление, талант и чужие ожидания.",
    },
    {
      index: 6,
      label: "Глава 6. Лёд",
      hint: "Тренировка как язык города. Кто достоин свитера — решает не только счёт.",
    },
    {
      index: 7,
      label: "Глава 7. Перед игрой",
      hint: "Нервы семей и тишина раздевалки. Победа уже назначена заранее — людьми вокруг.",
    },
    {
      index: 8,
      label: "Глава 8. Вечеринка",
      hint: "Праздник после матча. Город ещё не знает, что ночь разделит его надвое.",
    },
    {
      index: 9,
      label: "Глава 9. Утро после",
      hint: "Обычный день, который уже не обычный. Кто замечает трещину первым.",
    },
    {
      index: 10,
      label: "Глава 10. Слух",
      hint: "Слова бегут быстрее фактов. Бар, арена и кухни повторяют разные версии.",
    },
    {
      index: 12,
      label: "Глава 12. Трещина",
      hint: "Слухи и молчание. Дружба, вина и вопрос, кому можно верить.",
    },
    {
      index: 14,
      label: "Глава 14. Дом",
      hint: "Андерссоны внутри стены. Любовь семьи спорит с долгом перед клубом.",
    },
    {
      index: 16,
      label: "Глава 16. Состав",
      hint: "Место в команде как валюта. Амат и другие видят, как лёд выбирает своих.",
    },
    {
      index: 18,
      label: "Глава 18. Стороны",
      hint: "Угол выбирает стороны. Хоккей, семья и справедливость больше не совпадают.",
    },
    {
      index: 20,
      label: "Глава 20. Молчание",
      hint: "Те, кто мог говорить, выбирают тишину. Цена удобства становится явной.",
    },
    {
      index: 22,
      label: "Глава 22. Удар",
      hint: "Последствия выходят за пределы арены. Город больше не притворяется единым.",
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
      map: { x: 38, y: 22 },
      imageSrc: placeImage("rink"),
    },
    {
      id: "main-street",
      name: "Главная улица",
      note: "Магазины, сплетни и флаги клуба в каждом окне.",
      unlockedAt: ch(1),
      layer: "town",
      map: { x: 26, y: 68 },
      imageSrc: placeImage("main-street"),
    },
    {
      id: "andersson-house",
      name: "Дом Андерссонов",
      note: "Кухня, где хоккей и семья спорят шёпотом.",
      unlockedAt: ch(3),
      layer: "town",
      map: { x: 66, y: 76 },
      imageSrc: placeImage("andersson-house"),
    },
    {
      id: "club-office",
      name: "Кабинет клуба",
      note: "Бюджеты, спонсоры и фразы, в которых нельзя проиграть.",
      unlockedAt: ch(2),
      layer: "club",
      map: { x: 74, y: 44 },
      imageSrc: placeImage("club-office"),
    },
    {
      id: "bear-bar",
      name: "Бар «Медведь»",
      note: "После матча здесь говорят громче, чем на арене — и тише, чем дома.",
      unlockedAt: ch(8),
      layer: "town",
      map: { x: 45, y: 48 },
      imageSrc: placeImage("bear-bar"),
    },
    {
      id: "forest-road",
      name: "Дорога к лесу",
      note: "Тишина за городом — место, куда уносят то, о чём нельзя говорить на арене.",
      unlockedAt: ch(12),
      layer: "town",
      map: { x: 82, y: 28 },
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
      id: "family-tables",
      label: "Кухни Андерссонов и чужие ожидания",
      axis: "town",
      unlockedAt: ch(3),
    },
    {
      id: "sponsor-weight",
      label: "Спонсоры назначают цену сезона",
      axis: "club",
      unlockedAt: ch(4),
    },
    {
      id: "big-game",
      label: "Важный матч юниоров",
      axis: "ice",
      unlockedAt: ch(5),
    },
    {
      id: "locker-silence",
      label: "Тишина раздевалки перед игрой",
      axis: "ice",
      unlockedAt: ch(7),
    },
    {
      id: "after-party",
      label: "Ночь после игры",
      axis: "town",
      unlockedAt: ch(8),
    },
    {
      id: "morning-after",
      label: "Утро, которое уже не обычное",
      axis: "town",
      unlockedAt: ch(9),
    },
    {
      id: "rumor-runs",
      label: "Слух обгоняет факт",
      axis: "town",
      unlockedAt: ch(10),
    },
    {
      id: "fracture",
      label: "Трещина между дружбой и виной",
      axis: "club",
      unlockedAt: ch(12),
    },
    {
      id: "house-walls",
      label: "Дом Андерссонов держит удар",
      axis: "town",
      unlockedAt: ch(14),
    },
    {
      id: "roster-currency",
      label: "Место в составе как валюта",
      axis: "ice",
      unlockedAt: ch(16),
    },
    {
      id: "town-split",
      label: "Угол делится на стороны",
      axis: "town",
      unlockedAt: ch(18),
    },
    {
      id: "convenient-silence",
      label: "Молчание становится удобным",
      axis: "club",
      unlockedAt: ch(20),
    },
    {
      id: "price-paid",
      label: "Цена для говоривших и молчавших",
      axis: "town",
      unlockedAt: ch(24),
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
      id: "family-or-club",
      title: "Семья Андерссонов — дом или филиал клуба?",
      summary:
        "Петер несёт город, Кира — закон, дети — чужие ожидания. Важно не путать любовь семьи с долгом перед ареной.",
      unlockedAt: ch(3),
    },
    {
      id: "kevin-and-benji",
      title: "Кевин и Бенджамин — звезда и тень?",
      summary:
        "Дружба на льду выглядит простой. Не смешивайте талант Кевина с тем, что Бенджамин уже платит за лояльность.",
      unlockedAt: ch(5),
    },
    {
      id: "what-happened-night",
      title: "Что случилось той ночью?",
      summary:
        "После вечеринки появляются разные версии. Важно отделить сказанное прямо от того, что город додумал за героев.",
      unlockedAt: ch(12),
    },
    {
      id: "amat-place",
      title: "Чей это лёд — клуба или Амата?",
      summary:
        "Место в составе раздают как милость. Путаница в том, где заканчивается шанс и начинается политика свитера.",
      unlockedAt: ch(16),
    },
    {
      id: "who-to-believe",
      title: "Кому верить — звезде или свидетелю?",
      summary:
        "Любовь к клубу спорит с чувством справедливости. Путаница здесь не в фактах льда, а в том, чью боль город согласен слышать.",
      unlockedAt: ch(18),
    },
    {
      id: "silence-cost",
      title: "Сколько стоит удобное молчание?",
      summary:
        "К финалу молчание выглядит как мир. На деле это выбор: кого город защищает ценой чужой правды.",
      unlockedAt: ch(20),
    },
  ],
}
