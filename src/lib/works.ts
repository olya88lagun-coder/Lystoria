import type { Work } from "@/lib/types"

export const works: Work[] = [
  {
    id: "harry-potter-film",
    durationMinutes: 152,
    kind: "film",
    title: "Гарри Поттер и философский камень",
    author: "Крис Коламбус",
    year: 2001,
    country: "Великобритания / США",
    genre: "Фэнтези",
    coverTone: "from-[#172f2a] via-[#344d40] to-[#b39156]",
    coverSrc: "/brand/covers/harry-potter-film.webp",
    headerSrc: "/places/harry-potter-film/header.webp",
    synopsis:
      "Первый фильм: знакомство с Хогвартсом, дружба и выбор. Закрытый мир Листории ведёт по минутам фильма — портреты, Косой переулок и замок без спойлеров вперёд.",
    hasWorld: true,
  },
  {
    id: "master-and-margarita",
    kind: "book",
    title: "Мастер и Маргарита",
    author: "Михаил Булгаков",
    year: 1967,
    country: "Россия",
    genre: "Мистический роман",
    coverTone: "from-[#1a1f3d] via-[#3d2a4a] to-[#c9a227]",
    coverSrc: "/brand/covers/master-and-margarita.webp",
    headerSrc: "/places/master-and-margarita/header.webp",
    synopsis:
      "Москва 1930-х и роман о Понтии Пилате — два плана, один Воланд. Закрытый мир Листории ведёт от Патриарших до варьете без спойлеров вперёд.",
    hasWorld: true,
  },
  {
    id: "stalker",
    kind: "film",
    title: "Сталкер",
    author: "Андрей Тарковский",
    year: 1979,
    country: "СССР",
    genre: "Научная фантастика",
    coverTone: "from-[#2c2416] via-[#4a5c3a] to-[#8b7355]",
    synopsis: "Трое идут в Зону. Тонкий слой на полке — мир без курируемого атласа.",
    hasWorld: false,
  },
  {
    id: "chernobyl",
    kind: "series",
    title: "Чернобыль",
    author: "Крейг Мейзин",
    year: 2019,
    country: "США / Великобритания",
    genre: "Историческая драма",
    coverTone: "from-[#1c2a33] via-[#3d4f5c] to-[#9aa5ad]",
    coverSrc: "/covers/chernobyl.jpg",
    synopsis:
      "Пять серий о ночи взрыва и цене правды. Закрытый мир Листории ведёт по сериям: станция, Припять и власть — без спойлеров вперёд.",
    hasWorld: true,
  },
  {
    id: "little-prince",
    kind: "book",
    title: "Маленький принц",
    author: "Антуан де Сент-Экзюпери",
    year: 1943,
    country: "Франция",
    genre: "Философская сказка",
    coverTone: "from-[#1a2a4a] via-[#3d5a80] to-[#f2c14e]",
    coverSrc: "/brand/covers/little-prince.webp",
    synopsis:
      "Сахара, Б-612 и узы приручения. Закрытый мир Листории ведёт по главам: астероиды, лис и колодец — без спойлеров вперёд.",
    hasWorld: true,
  },
  {
    id: "beartown",
    kind: "book",
    title: "Медвежий угол",
    author: "Фредрик Бакман",
    year: 2016,
    country: "Швеция",
    genre: "Драма",
    coverTone: "from-[#142028] via-[#2a3d48] to-[#8fa3ad]",
    coverSrc: "/covers/beartown.jpg",
    synopsis:
      "Хоккейный городок зимой: лёд, клуб и цена победы. Закрытый мир Листории ведёт по главам — город, арена и семьи без спойлеров вперёд.",
    hasWorld: true,
  },
  {
    id: "friends",
    kind: "series",
    title: "Друзья",
    author: "Марта Кауффман, Дэвид Крейн",
    year: 1994,
    country: "США",
    genre: "Ситком",
    coverTone: "from-[#1c1520] via-[#3a2a45] to-[#d4a05a]",
    coverSrc: "/brand/covers/friends.webp",
    synopsis:
      "Шестеро в Нью-Йорке и оранжевый диван. Закрытый мир сезонов 1–4: Central Perk, квартиры, Эмили/Кэти и закладка SxxExx без спойлеров вперёд.",
    hasWorld: true,
  },
]

export function getWork(id: string): Work | undefined {
  return works.find((work) => work.id === id)
}
