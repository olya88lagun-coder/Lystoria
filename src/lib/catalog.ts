import type { WorkKind } from "@/lib/types"
import { works } from "@/lib/works"
import { getStoryGuide } from "@/lib/story-guides"

/** Public catalog metadata only; never import private world payloads here. */
export type CatalogEntry = {
  id: string
  kind: WorkKind
  title: string
  author?: string
  year?: number
  blurb: string
  coverTone: string
  coverSrc?: string
  genre?: string
  mood?: string
  level: "card" | "guide" | "world"
  worldReadiness?: "ready" | "partial"
  materials: string[]
  coverage?: string
  /** Public illustrated companions may be free without belonging to closed-world grants. */
  freeMaterials?: boolean
  /** Live = available work of any depth; soon = not yet published. */
  status: "live" | "soon"
  /** Links into /work/[id] when live. */
  workId?: string
}

const SOON: CatalogEntry[] = [
  {
    id: "soon-got",
    kind: "series",
    title: "Игра престолов",
    author: "Д. Б. Уайсс, Д. Бениофф",
    year: 2011,
    blurb:
      "Многосезонный закрытый мир: дома, карты Вестероса и граница спойлера по SxxExx.",
    coverTone: "from-[#1a1410] via-[#3d2a1c] to-[#8a6a3a]",
    status: "soon",
    level: "world",
    materials: [],
  },
  {
    id: "soon-tbbt",
    kind: "series",
    title: "Теория большого взрыва",
    author: "Чак Лорри, Билл Приди",
    year: 2007,
    blurb:
      "Длинный ситком как следующий закрытый мир после «Друзей»: квартира, лаборатория и лёгкий тон без спойлеров сезонов вперёд.",
    coverTone: "from-[#102033] via-[#1e3a5c] to-[#c4a35a]",
    status: "soon",
    level: "world",
    materials: [],
  },
]

const publicDetails: Record<string, { blurb: string; mood: string; coverage?: string }> = {
  "hero-of-our-time": { blurb: "Сначала о Печорине рассказывает попутчик. Как изменится ваш взгляд, когда слово возьмёт сам герой?", mood: "Разобраться в смыслах", coverage: "Две части · 5 повестей · 25 остановок" },
  "war-and-peace": { blurb: "Анна Павловна успевает пригрозить гостю разрывом дружбы ещё до того, как с ним поздоровается. Кто здесь задаёт правила?", mood: "Понаблюдать за отношениями", coverage: "Четыре тома и эпилог · 361 глава" },
  "anna-karenina": { blurb: "Утро Стивы Облонского начинается с воспоминания о ссоре. Как меняется одна и та же сцена, если увидеть её глазами Долли?", mood: "Понаблюдать за отношениями", coverage: "Восемь частей · 239 глав" },
  "east-of-eden": { blurb: "Один сын дарит отцу складной нож, другой приносит щенка. Спустя годы братья всё ещё помнят, как отец принял эти подарки.", mood: "Разобраться в смыслах", coverage: "Четыре части, 55 глав · тест после последней главы" },
  "nineteen-eighty-four": { blurb: "Вчера по телекрану обещали одно, сегодня говорят другое. Вместе с Уинстоном ищите следы вчерашнего дня в газетах, вещах и разговорах.", mood: "Разобраться в смыслах", coverage: "Три части, 24 главы и приложение · 9 иллюстраций" },
  "crime-and-punishment": { blurb: "Пройдите по Петербургу Раскольникова, сопоставьте рассказы героев и отметьте, когда меняется ваше отношение к Родиону.", mood: "Разобраться в смыслах", coverage: "Шесть частей и эпилог · 41 глава" },
  "dead-souls": { blurb: "Проследите путь Чичикова по карте. Загляните в пять усадеб и сравните, как хозяева отвечают на одну и ту же просьбу.", mood: "Разобраться в смыслах", coverage: "Первый том, 11 глав · 24 сцены по мере чтения" },
  "the-prestige": { blurb: "Восстановить ход событий, сравнить его с порядком сцен в фильме и найти подсказки, которые Нолан оставил на виду.", mood: "Разобраться в смыслах", coverage: "Вводная часть до просмотра · полный разбор после фильма" },
  arrival: { blurb: "Полковник приносит Луизе Бэнкс запись незнакомой речи. Почему для перевода ей нужно увидеть того, кто говорит?", mood: "Разобраться в смыслах", coverage: "13 иллюстраций · 7 разборов и 6 вопросов после просмотра" },
  "dead-poets-society": { blurb: "Что слышат Нил и Тодд в одном и том же призыве Китинга ловить день? Проследите за двумя учениками от первого урока до финала.", mood: "Прожить сильные чувства", coverage: "12 иллюстраций · 7 разборов и 6 вопросов после просмотра" },
  "truman-show": { blurb: "Взглянуть на Сихэйвен глазами Трумана, прислушаться к разговорам с близкими и обсудить последние секунды эфира.", mood: "Разобраться в смыслах", coverage: "Вводная часть до просмотра · полный разбор после фильма" },
  "shawshank-redemption": { blurb: "Посмотреть на Шоушенк глазами Реда, сравнить судьбы друзей и вернуться к сценам на крыше и в библиотеке.", mood: "Прожить сильные чувства", coverage: "Вводная часть до просмотра · полный разбор после фильма" },
  "shutter-island": { blurb: "Пройти путь Тедди от парома до маяка, сопоставить показания и обсудить, почему зрители по-разному понимают финал.", mood: "Разобраться в смыслах", coverage: "Вводная часть до просмотра · полный разбор после фильма" },
  "pride-and-prejudice": { blurb: "На балу Элизабет слышит, как Дарси отзывается о ней. Сколько времени понадобится обоим, чтобы узнать друг друга получше?", mood: "Понаблюдать за отношениями", coverage: "Три тома · 61 глава · 5 иллюстраций" },
  "jane-eyre": { blurb: "За красной шторой у окна Джейн нашла место, где можно побыть одной. Как меняется её представление о доме от главы к главе?", mood: "Понаблюдать за отношениями", coverage: "38 глав · 8 иллюстрированных эпизодов" },
  "flowers-for-algernon": { blurb: "Чарли Гордон хочет научиться читать и писать лучше. Доктор просит его записывать всё, что он думает и помнит. Что Чарли решит рассказать о себе первым?", mood: "Прожить сильные чувства", coverage: "17 отчётов · 5 иллюстраций" },
  interstellar: { blurb: "Купер предлагает дочери сверить часы, когда вернётся. Проследите за семью моментами их разлуки и посмотрите, что каждый из них успел прожить.", mood: "Разобраться в смыслах", coverage: "8 портретов · 5 мест · 8 разборов и 6 вопросов после просмотра" },
  inception: { blurb: "Кто видит сон, кто рисует для него улицы и откуда берутся прохожие? После просмотра сравните три сна и проследите, как команда готовит пробуждение.", mood: "Разобраться в смыслах", coverage: "8 портретов · 5 мест · 9 разборов и 6 вопросов после полного просмотра" },
  "harry-potter-book": { blurb: "Гарри впервые получает письмо. Откуда отправителю известно, что мальчик спит в чулане под лестницей? Вместе с Гарри ищите ответы от Тисовой улицы до Хогвартса.", mood: "Погрузиться в другой мир", coverage: "Первая книга · 17 глав · 6 иллюстраций" },
  "harry-potter-film": { blurb: "Гарри впервые получает письмо. Дядя Вернон перехватывает его, и вскоре письма начинают сыпаться из камина.", mood: "Погрузиться в другой мир", coverage: "Первый фильм · 20 героев, 5 мест, 10 сцен и 6 вопросов после полного просмотра" },
  "master-and-margarita": { blurb: "Кто рассказывает историю Пилата? Проследите, как она переходит от одного рассказчика к другому.", mood: "Разобраться в смыслах", coverage: "Две части · 32 главы и эпилог" },
  stalker: { blurb: "За окном идёт поезд, и на столике начинает двигаться стакан. Запомните этот звук перед дорогой в Зону.", mood: "Разобраться в смыслах", coverage: "5 героев · 5 мест · 7 разборов и 6 вопросов после полного просмотра" },
  "eugene-onegin": { blurb: "Загляните в ложи петербургского театра, побывайте у Лариных и сравните два письма. К каждой сцене можно вернуться, перечитать строки Пушкина и обсудить их с лисом.", mood: "Разобраться в смыслах", coverage: "Восемь глав · 32 сцены" },
  chernobyl: { blurb: "Что было видно с улиц Припяти в ночь аварии? Сравните, что в эти часы знали жители города, пожарные и сотрудники станции.", mood: "Прожить сильные чувства", coverage: "Мини-сериал · 5 серий · материалы до серии · тест после финала" },
  severance: { blurb: "Один человек живёт двумя жизнями. Что знает о Марке его коллега, а что могла бы рассказать его сестра?", mood: "Разобраться в смыслах", coverage: "Сезоны 1–2 · 19 серий · тест после финала сезона" },
  "true-detective": { blurb: "Дороги Луизианы, заводские кварталы Калифорнии. Два расследования, в каждом из которых у полицейских есть что скрывать.", mood: "Разобраться в смыслах", coverage: "Сезоны 1–2 · 16 серий · два теста" },
  "little-prince": { blurb: "На рисунке шестилетнего мальчика все взрослые видят шляпу. А что увидите вы?", mood: "Разобраться в смыслах", coverage: "27 глав · 6 иллюстраций к главам" },
  beartown: { blurb: "Весь Бьорнстад ждёт субботнего матча. Каково здесь расти, если больше всего на свете любишь музыку?", mood: "Прожить сильные чувства", coverage: "50 глав" },
  friends: { blurb: "У Моники на кухне всегда найдётся лишняя чашка. Очень кстати для Рэйчел, которая только что сбежала со своей свадьбы.", mood: "Отдохнуть и улыбнуться", coverage: "Сезоны 1–4 · 97 серий" },
}

// Editorial approval applies to the edition or seasons described in coverage.
const readyWorldIds = new Set([
  "hero-of-our-time", "war-and-peace",
  "anna-karenina", "beartown", "crime-and-punishment", "dead-souls", "east-of-eden",
  "eugene-onegin", "flowers-for-algernon", "harry-potter-book", "jane-eyre", "little-prince",
  "master-and-margarita", "nineteen-eighty-four", "pride-and-prejudice",
  "arrival", "harry-potter-film", "inception", "interstellar", "dead-poets-society", "truman-show", "shawshank-redemption", "shutter-island", "stalker", "the-prestige",
  "chernobyl", "dark", "friends", "severance", "sherlock", "true-detective",
])

const freeMaterialIds = new Set([
  "hero-of-our-time", "war-and-peace",
  "arrival", "dark", "eugene-onegin", "flowers-for-algernon", "harry-potter-film",
  "inception", "interstellar", "jane-eyre", "sherlock", "dead-poets-society", "truman-show", "shawshank-redemption", "shutter-island", "stalker",
])

export function catalogReadinessLabel(entry: CatalogEntry): string {
  if (entry.status === "soon") return "Планируем"
  if (entry.worldReadiness === "ready") return "Мир создан"
  if (entry.level === "world") return "Мир частично готов"
  return entry.level === "guide" ? "Пока путеводитель" : "Мир пока не создан"
}

/** Every published work is discoverable, independently of its illustrated depth. */
export function catalogEntries(): CatalogEntry[] {
  const live = works
    .map(
      (work): CatalogEntry => ({
        id: `live-${work.id}`,
        kind: work.kind,
        title: work.title,
        author: work.author,
        year: work.year,
        blurb: publicDetails[work.id]?.blurb ?? work.synopsis ?? "Сохраните закладку и свои впечатления об истории.",
        genre: work.genre,
        mood: publicDetails[work.id]?.mood ?? getStoryGuide(work.id)?.mood,
        coverage: publicDetails[work.id]?.coverage ?? getStoryGuide(work.id)?.coverage,
        level: work.hasWorld || readyWorldIds.has(work.id) ? "world" : getStoryGuide(work.id) ? "guide" : "card",
        worldReadiness: readyWorldIds.has(work.id) ? "ready" : work.hasWorld ? "partial" : undefined,
        freeMaterials: freeMaterialIds.has(work.id),
        materials: work.id === "hero-of-our-time" || work.id === "war-and-peace"
          ? ["Рисованный мир", "Герои и связи", "Карта и события", "Разбор сцен", "Словарь", "К уроку", "Проверка понимания", "Личные заметки"]
          : work.id === "friends" ? ["Сцены первых четырёх сезонов", "Герои и связи", "Места и события", "Вопросы после каждого сезона", "Личные заметки"] : work.id === "east-of-eden" ? ["Рисованный мир", "Герои и связи", "Места и события", "Разбор сцен", "Проверка понимания", "Личные заметки"] : work.id === "true-detective" ? ["Идея и создание", "Рисованный мир", "Герои и связи", "Карта расследования", "Улики и события", "Разбор сцен", "Проверка понимания", "Личные заметки"] : work.id === "severance" ? ["Идея и создание", "Рисованный мир", "Герои и связи", "Этаж · снаружи · компания", "Разбор сцен", "Проверка понимания", "Личные заметки"] : work.id === "chernobyl" ? ["Идея и создание", "Рисованный мир", "Герои и связи", "АЭС · Припять · власть", "Разбор сцен", "Проверка понимания", "Личные заметки"] : work.id === "interstellar" ? ["Рисованный мир", "Герои и связи", "Время и события", "Разбор сцен", "Проверка понимания", "Личные заметки"] : work.id === "harry-potter-film" ? ["Рисованный мир", "Герои и связи", "Места и события", "Разбор сцен", "Проверка понимания", "Личные заметки"] : work.id === "inception" ? ["Рисованный мир", "Герои и связи", "Уровни сна и события", "Разбор сцен", "Проверка понимания", "Личные заметки"] : work.id === "the-prestige" || work.id === "arrival" || work.id === "dead-poets-society" || work.id === "truman-show" || work.id === "shawshank-redemption" || work.id === "shutter-island" ? ["Рисованный мир", "Герои и связи", "Две линии событий", "Разбор сцен", "Проверка понимания", "Личные заметки"] : work.id === "stalker" ? ["Рисованный мир", "Герои и связи", "Путь по Зоне", "Разбор сцен", "Проверка понимания", "Личные заметки"] : work.id === "eugene-onegin" ? ["Герои и связи", "Карта и галерея", "Словарь и разбор строфы", "Мастерская сочинения", "Проверка понимания", "Личные заметки"] : work.id === "pride-and-prejudice" || work.id === "jane-eyre" || work.id === "flowers-for-algernon" || work.id === "nineteen-eighty-four" || work.id === "crime-and-punishment" ? ["Рисованный мир", "Герои и связи", "Места и события", "Разбор сцен", "Проверка понимания", "Личные заметки"] : work.hasWorld
          ? ["Рисованный мир", "Герои и связи", "Места и время", "Пояснения"]
          : work.id === "dark" || work.id === "sherlock" ? ["Сцены по сериям", "Герои и связи", "Места и события", "Вопросы после сезона", "Личные заметки"] : getStoryGuide(work.id) ? ["Герои завязки", "Темы и вопросы", "Закладка", "Личные заметки"] : ["Закладка", "Личные заметки"],
        coverTone: work.coverTone ?? "from-[#1a3328] to-[#10241c]",
        coverSrc: work.coverSrc,
        status: "live",
        workId: work.id,
      })
    )

  return [...live, ...SOON]
}

export function liveClosedWorldIds(): string[] {
  return works.filter((w) => w.hasWorld).map((w) => w.id)
}
