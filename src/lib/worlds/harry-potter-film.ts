import type { Bookmark, World } from "@/lib/types"

const at = (minutes: number, label: string): Bookmark => ({
  kind: "timecode",
  seconds: minutes * 60,
  label,
})

const portrait = (id: string) =>
  `/portraits/harry-potter-film/${id}.webp` as const
const placeImage = (id: string) =>
  `/places/harry-potter-film/${id}.webp` as const

/**
 * Film world for «Гарри Поттер и философский камень» (2001).
 * Free personal-beta: portraits and places unlock by timecode.
 * Cast portraits share one painterly oil/gouache style (Ron as style anchor).
 */
export const harryPotterFilmWorld: World = {
  workId: "harry-potter-film",
  atmosphere: {
    imageSrc: placeImage("header"),
    tint: "#10241c",
    glow: "rgba(184, 116, 62, 0.18)",
  },
  placeFogSrc: placeImage("header"),
  layerLabels: {
    london: "Лондон",
    hogwarts: "Хогвартс",
  },
  characters: [
    {
      id: "dumbledore",
      name: "Альбус Дамблдор",
      role: "директор",
      unlockedAt: at(5, "5 мин"),
      portrait: {
        description:
          "Старец с длинной серебристой бородой, полулунными очками и добрыми глазами. Глубокие фиолетовые мантии с тёплым золотым кантом.",
        imageSrc: portrait("dumbledore"),
        accent: "gold",
        motif: "spectacles",
      },
    },
    {
      id: "mcgonagall",
      name: "Минерва Макгонагалл",
      role: "заместитель директора",
      unlockedAt: at(5, "5 мин"),
      portrait: {
        description:
          "Строгая женщина с волосами в пучке, квадратными очками и изумрудно-зелёными мантиями с намёком на шотландскую клетку.",
        imageSrc: portrait("mcgonagall"),
        accent: "ink",
        motif: "hat",
      },
    },
    {
      id: "harry",
      name: "Гарри Поттер",
      role: "первокурсник",
      unlockedAt: at(10, "10 мин"),
      portrait: {
        description:
          "Мальчик с растрёпанными чёрными волосами, круглыми очками и тонким шрамом-молнией. Чёрная мантия, серый свитер и бордово-золотой галстук.",
        imageSrc: portrait("harry"),
        accent: "gold",
        motif: "spectacles",
      },
    },
    {
      id: "hagrid",
      name: "Рубеус Хагрид",
      role: "хранитель ключей",
      unlockedAt: at(30, "30 мин"),
      portrait: {
        description:
          "Очень широкий добрый человек с длинными тёмными волосами, густой бородой и потёртым пальто.",
        imageSrc: portrait("hagrid"),
        accent: "ember",
        motif: "cloak",
      },
    },
    {
      id: "quirrell",
      name: "Квиринус Квиррелл",
      role: "преподаватель",
      unlockedAt: at(45, "45 мин"),
      portrait: {
        description:
          "Худой тревожный мужчина в лиловом тюрбане и учёных мантиях приглушённых сливовых тонов.",
        imageSrc: portrait("quirrell"),
        accent: "mist",
        motif: "hat",
      },
    },
    {
      id: "draco",
      name: "Драко Малфой",
      role: "первокурсник",
      unlockedAt: at(50, "50 мин"),
      portrait: {
        description:
          "Бледный мальчик с платиновыми волосами, холодной улыбкой и зелёно-серебряным галстуком поверх школьной мантии.",
        imageSrc: portrait("draco"),
        accent: "mist",
        motif: "crown",
      },
    },
    {
      id: "ron",
      name: "Рон Уизли",
      role: "первокурсник",
      unlockedAt: at(55, "55 мин"),
      portrait: {
        description:
          "Рыжеволосый мальчик в школьной мантии, бордово-золотом галстуке и с открытым дружелюбным лицом.",
        imageSrc: portrait("ron"),
        accent: "ember",
        motif: "quill",
      },
    },
    {
      id: "neville",
      name: "Невилл Долгопупс",
      role: "первокурсник",
      unlockedAt: at(58, "58 мин"),
      portrait: {
        description:
          "Круглолицый мягкий мальчик со светло-каштановыми волосами; держит маленький горшок с ростком у нижнего края кадра.",
        imageSrc: portrait("neville"),
        accent: "ochre",
        motif: "quill",
      },
    },
    {
      id: "hermione",
      name: "Гермиона Грейнджер",
      role: "первокурсница",
      unlockedAt: at(60, "60 мин"),
      portrait: {
        description:
          "Девочка с пышными каштановыми волосами, веснушками и потёртой книгой у груди. Та же школьная форма, что у Гарри.",
        imageSrc: portrait("hermione"),
        accent: "ochre",
        motif: "quill",
      },
    },
    {
      id: "snape",
      name: "Северус Снейп",
      role: "преподаватель",
      unlockedAt: at(75, "75 мин"),
      portrait: {
        description:
          "Бледный взрослый с длинными чёрными волосами, крючковатым носом и чёрными мантиями с высоким воротом.",
        imageSrc: portrait("snape"),
        accent: "blood",
        motif: "cloak",
      },
    },
  ],
  relations: [
    {
      from: "dumbledore",
      to: "mcgonagall",
      relation: "оставляют мальчика на пороге",
      unlockedAt: at(5, "5 мин"),
    },
    {
      from: "hagrid",
      to: "harry",
      relation: "приносит письмо и ведёт в мир",
      unlockedAt: at(30, "30 мин"),
    },
    {
      from: "quirrell",
      to: "harry",
      relation: "встреча в лавке Косого переулка",
      unlockedAt: at(45, "45 мин"),
    },
    {
      from: "draco",
      to: "harry",
      relation: "предлагает «правильную» компанию",
      unlockedAt: at(50, "50 мин"),
    },
    {
      from: "ron",
      to: "harry",
      relation: "друг с поезда",
      unlockedAt: at(55, "55 мин"),
    },
    {
      from: "neville",
      to: "harry",
      relation: "однокурсник с робким началом",
      unlockedAt: at(58, "58 мин"),
    },
    {
      from: "hermione",
      to: "harry",
      relation: "попутчица в Хогвартс",
      unlockedAt: at(60, "60 мин"),
    },
    {
      from: "snape",
      to: "harry",
      relation: "первый строгий взгляд за пиршественным столом",
      unlockedAt: at(75, "75 мин"),
    },
  ],
  places: [
    {
      id: "diagon-alley",
      name: "Косой переулок",
      note: "Кривая мостовая между лавками: книги, весы и медные фонари.",
      unlockedAt: at(45, "45 мин"),
      layer: "london",
      map: { x: 28, y: 46 },
      imageSrc: placeImage("diagon-alley"),
    },
    {
      id: "hogwarts",
      name: "Хогвартс",
      note: "Замок на скале над озером, каким его видно в первый приезд.",
      unlockedAt: at(65, "65 мин"),
      layer: "hogwarts",
      map: { x: 62, y: 34 },
      imageSrc: placeImage("hogwarts"),
    },
    {
      id: "great-hall",
      name: "Большой зал",
      note: "Каменный зал, свечи и звёздный потолок первого пира.",
      unlockedAt: at(70, "70 мин"),
      layer: "hogwarts",
      map: { x: 74, y: 62 },
      imageSrc: placeImage("great-hall"),
    },
  ],
  timeline: [
    {
      id: "privet-drive",
      label: "Дом Дурслей",
      axis: "london",
      unlockedAt: at(10, "10 мин"),
    },
    {
      id: "hagrid-arrives",
      label: "Хагрид находит Гарри",
      axis: "london",
      unlockedAt: at(30, "30 мин"),
    },
    {
      id: "first-wand",
      label: "Косой переулок",
      axis: "london",
      unlockedAt: at(45, "45 мин"),
    },
    {
      id: "first-sight",
      label: "Первый вид замка с озера",
      axis: "hogwarts",
      unlockedAt: at(65, "65 мин"),
    },
    {
      id: "sorting",
      label: "Распределение в Большом зале",
      axis: "hogwarts",
      unlockedAt: at(70, "70 мин"),
    },
  ],
  confusionNodes: [
    {
      id: "why-hidden",
      title: "Почему мальчика прячут у родственников?",
      summary:
        "Фильм начинается с тихой улицы и странной ночи. Кто он и почему его прячут, пока сказано намёками.",
      discussionQuestion: "Что страшнее: неизвестность или слишком тихий дом?",
      unlockedAt: at(10, "10 мин"),
    },
    {
      id: "who-is-hagrid",
      title: "Кто такой Хагрид и зачем он пришёл?",
      summary:
        "Он приносит торт, письмо и ключи. Для Гарри это первый взрослый, который говорит с ним как с человеком.",
      discussionQuestion: "Почему доверие начинается с торта и имени, а не с объяснений?",
      unlockedAt: at(30, "30 мин"),
    },
    {
      id: "why-the-wand",
      title: "Почему палочка выбирает сама?",
      summary:
        "В Косом переулке палочка не просто покупается: она откликается. Сцена фиксирует выбор, но не объясняет всю его цену.",
      discussionQuestion: "Что меняется, если вещь выбирает тебя, а не наоборот?",
      unlockedAt: at(45, "45 мин"),
    },
    {
      id: "what-the-hat-asks",
      title: "Что решает шляпа, если ученик ещё не знает себя?",
      summary:
        "В Большом зале шляпа распределяет по домам. Для Гарри это первый момент, где школа спрашивает его, а не родственников.",
      discussionQuestion: "Где ты узнал бы себя: в чужом решении или в собственном?",
      unlockedAt: at(70, "70 мин"),
    },
  ],
}
