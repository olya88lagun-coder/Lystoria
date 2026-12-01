import { isUnlocked } from "@/lib/bookmark"
import type { Bookmark, Work } from "@/lib/types"
import { getWork, works } from "@/lib/works"

export type RitualMotif = {
  id: string
  workId: string
  word: string
  prompt: string
  unlockedAt: Bookmark
}

/** Curated mind-ritual motifs — only surface when unlocked by bookmark. */
export const RITUAL_MOTIFS: RitualMotif[] = [
  {
    id: "mim-pond",
    workId: "master-and-margarita",
    word: "Неизвестный",
    prompt: "Кого вы ещё не назвали вслух — и почему избегаете имени?",
    unlockedAt: { kind: "chapter", index: 1, label: "Глава 1" },
  },
  {
    id: "mim-pilate",
    workId: "master-and-margarita",
    word: "Совесть",
    prompt: "Где в уже прочитанном совесть звучит громче власти?",
    unlockedAt: { kind: "chapter", index: 2, label: "Глава 2" },
  },
  {
    id: "mim-apartment",
    workId: "master-and-margarita",
    word: "Квартира",
    prompt: "Какой бытовой предмет в Москве внезапно стал страшным?",
    unlockedAt: { kind: "chapter", index: 7, label: "Глава 7" },
  },
  {
    id: "mim-variety",
    workId: "master-and-margarita",
    word: "Разоблачение",
    prompt: "Что сеанс разоблачил в зрителях — не в фокуснике?",
    unlockedAt: { kind: "chapter", index: 12, label: "Глава 12" },
  },
  {
    id: "mim-master",
    workId: "master-and-margarita",
    word: "Рукопись",
    prompt: "Какую строку вы бы спасли из огня — и зачем?",
    unlockedAt: { kind: "chapter", index: 13, label: "Глава 13" },
  },
  {
    id: "ch-night",
    workId: "chernobyl",
    word: "Зарево",
    prompt: "Что вы увидели бы с моста — красоту или предупреждение?",
    unlockedAt: {
      kind: "episode",
      season: 1,
      episode: 1,
      label: "S01E01",
    },
  },
  {
    id: "ch-graphite",
    workId: "chernobyl",
    word: "Графит",
    prompt: "Какое одно слово сегодня нельзя произнести вслух — и кому?",
    unlockedAt: {
      kind: "episode",
      season: 1,
      episode: 2,
      label: "S01E02",
    },
  },
  {
    id: "ch-earth",
    workId: "chernobyl",
    word: "Земля",
    prompt: "Что вы готовы отдать земле, чтобы сдержать то, чего не видно?",
    unlockedAt: {
      kind: "episode",
      season: 1,
      episode: 3,
      label: "S01E03",
    },
  },
  {
    id: "ch-dose",
    workId: "chernobyl",
    word: "Доза",
    prompt: "Где героизм кончается и начинается единица измерения?",
    unlockedAt: {
      kind: "episode",
      season: 1,
      episode: 4,
      label: "S01E04",
    },
  },
  {
    id: "ch-truth",
    workId: "chernobyl",
    word: "Правда",
    prompt: "Кому вы бы доложили правду первой — учёному или власти?",
    unlockedAt: {
      kind: "episode",
      season: 1,
      episode: 5,
      label: "S01E05",
    },
  },
  {
    id: "bt-ice",
    workId: "beartown",
    word: "Лёд",
    prompt: "Что для вас страшнее в Медвежьем углу — проиграть матч или потерять лицо города?",
    unlockedAt: { kind: "chapter", index: 1, label: "Глава 1" },
  },
  {
    id: "bt-family",
    workId: "beartown",
    word: "Кухня",
    prompt: "Что в доме Андерссонов звучит громче хоккея — любовь или долг?",
    unlockedAt: { kind: "chapter", index: 3, label: "Глава 3" },
  },
  {
    id: "bt-club",
    workId: "beartown",
    word: "Клуб",
    prompt: "Чью боль город слышит громче — звезды или человека без свитера?",
    unlockedAt: { kind: "chapter", index: 12, label: "Глава 12" },
  },
  {
    id: "bt-silence",
    workId: "beartown",
    word: "Молчание",
    prompt: "Какое молчание в углу для вас удобное — и чья это цена?",
    unlockedAt: { kind: "chapter", index: 20, label: "Глава 20" },
  },
  {
    id: "lp-sheep",
    workId: "little-prince",
    word: "Барашек",
    prompt: "Какой рисунок взрослые в вашей жизни назвали бы «шляпой»?",
    unlockedAt: { kind: "chapter", index: 1, label: "Глава 1" },
  },
  {
    id: "lp-rose",
    workId: "little-prince",
    word: "Роза",
    prompt: "Чем ваша единственная роза отличается от пяти тысяч одинаковых?",
    unlockedAt: { kind: "chapter", index: 8, label: "Глава 8" },
  },
  {
    id: "lp-fox",
    workId: "little-prince",
    word: "Приручить",
    prompt: "За кого вы уже в ответе — и замечаете ли это каждый день?",
    unlockedAt: { kind: "chapter", index: 21, label: "Глава 21" },
  },
  {
    id: "lp-well",
    workId: "little-prince",
    word: "Колодец",
    prompt: "Какая вода в вашей жизни сладка только потому, что её искали вместе?",
    unlockedAt: { kind: "chapter", index: 24, label: "Глава 24" },
  },
  {
    id: "fr-sofa",
    workId: "friends",
    word: "Диван",
    prompt: "С кем из шестерых вы бы сели на оранжевый диван первым — и о чём спросили?",
    unlockedAt: {
      kind: "episode",
      season: 1,
      episode: 1,
      label: "S01E01",
    },
  },
  {
    id: "fr-joke",
    workId: "friends",
    word: "Шутка",
    prompt: "Какая шутка Чендлера сегодня прячет правду, а какая — лечит?",
    unlockedAt: {
      kind: "episode",
      season: 1,
      episode: 6,
      label: "S01E06",
    },
  },
  {
    id: "fr-list",
    workId: "friends",
    word: "Список",
    prompt: "Что бы вы написали в списке плюсов и минусов о человеке, которого любите?",
    unlockedAt: {
      kind: "episode",
      season: 2,
      episode: 8,
      label: "S02E08",
    },
  },
  {
    id: "fr-beach",
    workId: "friends",
    word: "Пляж",
    prompt: "Какую правду легче сказать у моря, чем в Central Perk?",
    unlockedAt: {
      kind: "episode",
      season: 3,
      episode: 22,
      label: "S03E22",
    },
  },
]

function daySeed(date = new Date()): number {
  const key = date.toISOString().slice(0, 10)
  let hash = 0
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0
  }
  return hash
}

export function unlockedMotifs(
  bookmarks: Record<string, Bookmark>
): RitualMotif[] {
  return RITUAL_MOTIFS.filter((motif) => {
    const work = getWork(motif.workId)
    if (!work?.hasWorld) return false
    const bookmark = bookmarks[motif.workId]
    if (!bookmark) return false
    return isUnlocked(motif.unlockedAt, bookmark)
  })
}

export function ritualForToday(
  bookmarks: Record<string, Bookmark>,
  date = new Date()
): { motif: RitualMotif; work: Work } | null {
  const open = unlockedMotifs(bookmarks)
  if (open.length === 0) return null
  const motif = open[daySeed(date) % open.length]!
  const work = getWork(motif.workId)
  if (!work) return null
  return { motif, work }
}

export function closedWorldWorks(): Work[] {
  return works.filter((work) => work.hasWorld)
}
