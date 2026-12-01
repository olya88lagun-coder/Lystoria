import type { Work } from "@/lib/types"

export const works: Work[] = [
  {
    id: "master-and-margarita",
    kind: "book",
    title: "Мастер и Маргарита",
    author: "Михаил Булгаков",
    year: 1967,
    country: "Россия",
    genre: "Мистический роман",
    coverTone: "from-[#1a1f3d] via-[#3d2a4a] to-[#c9a227]",
    coverSrc: "/covers/master-and-margarita.jpg",
    synopsis:
      "Москва 1930-х и роман о Понтии Пилате — два плана, один Воланд. Закрытый мир Эхо ведёт от Патриарших до варьете без спойлеров вперёд.",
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
      "Пять серий о ночи взрыва и цене правды. Закрытый мир Эхо ведёт по сериям: станция, Припять и власть — без спойлеров вперёд.",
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
    synopsis: "Короткие главы — удобно для ритуала, мир пока не курируется.",
    hasWorld: false,
  },
]

export function getWork(id: string): Work | undefined {
  return works.find((work) => work.id === id)
}