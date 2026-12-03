import { isUnlocked } from "./bookmark"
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
    image: "/places/master-and-margarita/patriarch-ponds.jpg",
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
    image: "/covers/master-and-margarita.jpg",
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
    country: "Алжир",
    workId: "little-prince",
    longitude: 3,
    latitude: 25,
    era: "XX век",
    eraOrder: 1940,
    unlockedAt: { kind: "chapter", index: 1, label: "Глава 1" },
    image: "/covers/little-prince.jpg",
    note: "Условная точка: точное место в пустыне не названо",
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
    image: "/covers/friends.jpg",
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
]

export function visitedJourneys(
  progress: Record<string, WorkProgress>,
  canAccess: (workId: string) => boolean,
  kind: WorkKind | "all" = "all"
): JourneyPlace[] {
  return journeyPlaces.filter((place) => {
    const bookmark = progress[place.workId]?.bookmark
    return (
      bookmark &&
      canAccess(place.workId) &&
      isUnlocked(place.unlockedAt, bookmark) &&
      (kind === "all" || getWork(place.workId)?.kind === kind)
    )
  })
}
