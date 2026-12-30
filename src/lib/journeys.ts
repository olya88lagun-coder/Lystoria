import { isUnlocked } from "./bookmark"
import { validTravelMark } from "./travel-mark"
import { getWork } from "./works"
import type { Bookmark, WorkKind, WorkProgress } from "./types"

export type JourneyPlace = {
  id: string
  name: string
  country: string | null
  workId: string
  longitude: number
  latitude: number
  era: string
  eraOrder: number
  unlockedAt: Bookmark
  image: string
  note?: string
}

export const journeyPlaces: JourneyPlace[] = [
  {
    id: "moscow",
    name: "Москва",
    country: "Россия",
    workId: "master-and-margarita",
    longitude: 37.62,
    latitude: 55.75,
    era: "1930-е",
    eraOrder: 1930,
    unlockedAt: { kind: "chapter", index: 1, label: "Глава 1" },
    image: "/places/master-and-margarita/header.webp",
  },
  {
    id: "jerusalem",
    name: "Ершалаим",
    country: null,
    workId: "master-and-margarita",
    longitude: 35.23,
    latitude: 31.78,
    era: "Античность",
    eraOrder: 30,
    unlockedAt: { kind: "chapter", index: 2, label: "Глава 2" },
    image: "/brand/covers/master-and-margarita.webp",
    note: "Историческая Иудея · география романа",
  },
  {
    id: "pripyat",
    name: "Припять",
    country: "Украина",
    workId: "chernobyl",
    longitude: 30.06,
    latitude: 51.41,
    era: "1980-е",
    eraOrder: 1986,
    unlockedAt: { kind: "episode", season: 1, episode: 1, label: "S01E01" },
    image: "/covers/chernobyl.jpg",
  },
  {
    id: "sahara",
    name: "Сахара",
    country: null,
    workId: "little-prince",
    longitude: 3,
    latitude: 25,
    era: "XX век",
    eraOrder: 1940,
    unlockedAt: { kind: "chapter", index: 1, label: "Глава 1" },
    image: "/brand/covers/little-prince.webp",
    note: "Точное место в пустыне не названо. Точка на карте условна.",
  },
  {
    id: "beartown",
    name: "Бьорнстад",
    country: "Швеция",
    workId: "beartown",
    longitude: 16,
    latitude: 63,
    era: "Наше время",
    eraOrder: 2010,
    unlockedAt: { kind: "chapter", index: 1, label: "Глава 1" },
    image: "/covers/beartown.jpg",
    note: "Вымышленный город · положение на карте условное",
  },
  {
    id: "new-york",
    name: "Нью-Йорк",
    country: "США",
    workId: "friends",
    longitude: -74.01,
    latitude: 40.71,
    era: "1990-е",
    eraOrder: 1994,
    unlockedAt: { kind: "episode", season: 1, episode: 1, label: "S01E01" },
    image: "/atmospheres/friends.webp",
  },
  {
    id: "london",
    name: "Лондон",
    country: "Великобритания",
    workId: "harry-potter-film",
    longitude: -0.12,
    latitude: 51.51,
    era: "1990-е",
    eraOrder: 1991,
    unlockedAt: { kind: "timecode", seconds: 45 * 60, label: "45 мин" },
    image: "/places/harry-potter-film/diagon-alley.webp",
    note: "Косой переулок · скрытый закоулок за обычной улицей",
  },
  {
    id: "scottish-highlands",
    name: "Шотландское нагорье",
    country: "Великобритания",
    workId: "harry-potter-film",
    longitude: -4.8,
    latitude: 57.1,
    era: "1990-е",
    eraOrder: 1991,
    unlockedAt: { kind: "timecode", seconds: 65 * 60, label: "65 мин" },
    image: "/places/harry-potter-film/hogwarts.webp",
    note: "Хогвартс · вымышленный замок, положение на карте условное",
  },
  ...routes(),
]

// Geographic anchors only. An invented town without a known region stays in the passport.
function routes(): JourneyPlace[] {
  type Stop = [string, string, string | null, number, number, string, number, number, string?]
  const stops: Stop[] = [
    ["hero-of-our-time", "Пятигорск", "Россия", 43.06, 44.04, "XIX век", 1830, 6],
    ["war-and-peace", "Петербург", "Россия", 30.32, 59.94, "XIX век", 1805, 1],
    ["anna-karenina", "Москва", "Россия", 37.62, 55.75, "XIX век", 1870, 1],
    ["east-of-eden", "Долина Салинас", "США", -121.4, 36.4, "XIX–XX века", 1900, 1],
    ["crime-and-punishment", "Петербург", "Россия", 30.32, 59.94, "XIX век", 1860, 1],
    ["eugene-onegin", "Петербург", "Россия", 30.32, 59.94, "XIX век", 1820, 1],
    ["jane-eyre", "Англия", "Великобритания", -1.5, 52.9, "XIX век", 1840, 1, "Гейтсхед — вымышленная усадьба. На карте показана Англия."],
    ["nineteen-eighty-four", "Лондон", null, -0.12, 51.51, "1980-е", 1984, 1, "Лондон в вымышленной Океании."],
    ["harry-potter-book", "Суррей", "Великобритания", -0.42, 51.25, "1980-е", 1981, 1, "Литтл Уингинг — вымышленный город. Показано графство Суррей."],
    ["harry-potter-book", "Лондон", "Великобритания", -0.12, 51.51, "1990-е", 1991, 5],
    ["pride-and-prejudice", "Хартфордшир", "Великобритания", -0.2, 51.82, "Начало XIX века", 1810, 1],
    ["flowers-for-algernon", "Нью-Йорк", "США", -74.01, 40.71, "XX век", 1960, 1],
    ["the-prestige", "Лондон", "Великобритания", -0.12, 51.51, "Конец XIX века", 1890, 1],
    ["shutter-island", "Бостонская гавань", "США", -70.93, 42.32, "1950-е", 1954, 1, "Остров вымышлен. Показана гавань, в которой он находится по сюжету."],
    ["shawshank-redemption", "Штат Мэн", "США", -69, 45.4, "XX век", 1947, 1, "Шоушенк — вымышленная тюрьма."],
    ["dead-poets-society", "Вермонт", "США", -72.6, 44, "1950-е", 1959, 1, "Велтон — вымышленная школа."],
    ["true-detective", "Луизиана", "США", -91.9, 30.3, "1990-е", 1995, 1, "Первый сезон. Действие начинается на юге штата."],
    ["dark", "Германия", "Германия", 10.4, 51, "2010-е", 2019, 1, "Город Винден вымышлен. Показана страна действия."],
    ["sherlock", "Лондон", "Великобритания", -0.12, 51.51, "2010-е", 2010, 1],
  ]
  return stops.map(([workId, name, country, longitude, latitude, era, eraOrder, from, note]) => {
    const work = getWork(workId)!
    const unlockedAt: Bookmark = work.kind === "book" ? { kind: "chapter", index: from, label: `Глава ${from}` }
      : work.kind === "series" ? { kind: "episode", season: 1, episode: from, label: "Первая серия" }
      : { kind: "timecode", seconds: from, label: "Начало" }
    return { id: `${workId}-${from}`, name, country, workId, longitude, latitude, era, eraOrder,
      unlockedAt, image: (work.headerSrc || work.coverSrc)!, note }
  })
}

export function visitedJourneys(
  progress: Record<string, WorkProgress>,
  canAccess: (workId: string) => boolean,
  kind: WorkKind | "all" = "all"
): JourneyPlace[] {
  return journeyPlaces.filter((place) => {
    const bookmark = validTravelMark(place.workId, progress[place.workId])
    return (
      bookmark &&
      canAccess(place.workId) &&
      isUnlocked(place.unlockedAt, bookmark) &&
      (kind === "all" || getWork(place.workId)?.kind === kind)
    )
  })
}
