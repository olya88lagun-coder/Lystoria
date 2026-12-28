/** Spoiler-light About copy for HBO True Detective, seasons 1–2 (anthology). */

const seasonOneCredits = {
  years: "2014",
  creator: "Ник Пиццолатто",
  cast: [
    { actor: "Мэттью Макконахи", role: "Раст Коул" },
    { actor: "Вуди Харрельсон", role: "Марти Харт" },
    { actor: "Мишель Монаган", role: "Мэгги Харт" },
    { actor: "Майкл Поттс", role: "Мэйнард Гилбо" },
    { actor: "Тори Киттлз", role: "Томас Папания" },
  ],
} as const

const seasonTwoCredits = {
  years: "2015",
  creator: "Ник Пиццолатто",
  cast: [
    { actor: "Колин Фаррелл", role: "Рэй Велкоро" },
    { actor: "Рэйчел МакАдамс", role: "Ани Беззеридес" },
    { actor: "Тейлор Китч", role: "Пол Вудро" },
    { actor: "Винс Вон", role: "Фрэнк Семион" },
    { actor: "Келли Райлли", role: "Джордан Семион" },
  ],
} as const

export const trueDetectiveAbout = {
  eyebrow: "Луизиана и Калифорния",
  title: "Два дела, два способа рассказать о преступлении",
  lead:
    "На юге Луизианы двоих бывших напарников просят вспомнить один январский день. В Калифорнии трое полицейских впервые встречаются на обочине шоссе. С какой из этих встреч начать, решать вам. У каждого сезона свои герои и своя развязка.",
  still: {
    imageSrc: "/atmospheres/true-detective-s1-hero.jpg",
    caption: "Раст Коул и Марти Харт",
    alt: "Двое детективов у дороги в Луизиане",
  },
  idea: {
    title: "Кому верить",
    body: "Рассказчик запнулся, отвёл глаза, пропустил один вечер. В полицейском отчёте от этой паузы не останется и следа. В «Настоящем детективе» иногда именно с неё и начинается самое интересное.",
  },
  makingOf: {
    title: "По обе стороны камеры",
    body: "Создатель антологии — сценарист Ник Пиццолатто. Для первого сезона он выбрал знакомые с детства места в Луизиане. Для второго придумал целый город на окраине Лос-Анджелеса.",
    facts: [
      { title: "Один режиссёр", body: "Все восемь серий о Коуле и Харте поставил Кэри Фукунага. В четвёртой серии есть почти шестиминутная сцена, снятая одним кадром. Камера поспевает за Растом даже там, где ему приходится перелезать через забор." },
      { title: "Настоящая мэрия вымышленного города", body: "Прототипом Винчи стал промышленный город Вернон. В сериале можно увидеть и здание его мэрии. Присмотритесь, как мало вокруг жилых домов." },
    ],
  },
  watchFor: [
    { title: "Паузы в разговоре", body: "Когда один из напарников начинает говорить о прошлом, запомните, на каком слове мы переносимся из комнаты для допросов в 1995 год." },
    { title: "Дороги с высоты", body: "Во втором сезоне камера то и дело взмывает над развязками. Сверху так легко проследить путь от одного съезда до другого. Внизу каждый из героев видит лишь небольшой отрезок дороги." },
  ],
  seasons: [
    {
      season: 1,
      title: "Сезон 1",
      lead:
        "В 2012 году Раст Коул и Марти Харт дают показания в одной комнате, но в разное время. Между днём, о котором их спрашивают, и этим разговором прошло семнадцать лет. Много ли в их воспоминаниях совпадёт?",
      still: {
        imageSrc: "/atmospheres/true-detective-s1-hero.jpg",
        caption: "Сезон 1 · Раст и Марти",
        alt: "Раст в тёмной рубашке и Марти в светлой куртке на обочине",
      },
      images: [
        {
          imageSrc: "/places/true-detective/s1-coast.jpg",
          alt: "Болотный берег и низкое небо Луизианы",
          caption: "Побережье",
        },
        {
          imageSrc: "/places/true-detective/s1-case.jpg",
          alt: "Стопка папок под настольной лампой",
          caption: "Дело",
        },
        {
          imageSrc: "/places/true-detective/s1-time.jpg",
          alt: "Одинокий фонарь на ночной дороге под сводом деревьев",
          caption: "Время рассказа",
        },
      ],
      credits: seasonOneCredits,
    },
    {
      season: 2,
      title: "Сезон 2",
      lead:
        "В Винчи пропал городской управляющий. Больше всех его ждёт Фрэнк Семион, который вложил состояние в землю вдоль будущей железной дороги. У полиции свои причины искать чиновника.",
      still: {
        imageSrc: "/atmospheres/true-detective-s2-hero.jpg",
        caption: "Сезон 2 · Рэй, Ани и Пол",
        alt: "Рэй, Ани и Пол на фоне ночных огней промышленных кварталов",
      },
      images: [
        {
          imageSrc: "/places/true-detective/s2-city.jpg",
          alt: "Промышленный городской горизонт в смоге",
          caption: "Город",
        },
        {
          imageSrc: "/places/true-detective/s2-corridor.jpg",
          alt: "Длинный служебный коридор с холодным светом",
          caption: "Коридоры власти",
        },
        {
          imageSrc: "/places/true-detective/s2-land.jpg",
          alt: "Сухая равнина у подножия гор",
          caption: "Земельная сделка",
        },
      ],
      credits: seasonTwoCredits,
    },
  ],
  atmosphere: [
    {
      imageSrc: "/atmospheres/true-detective-s1-hero.jpg",
      alt: "Раст и Марти у болотной дороги · сезон 1",
    },
    {
      imageSrc: "/atmospheres/true-detective-s2-hero.jpg",
      alt: "Рэй, Ани и Пол в ночном Винчи · сезон 2",
    },
  ],
} as const

export const trueDetectiveSources = [
  { label: "Серии первого сезона на KION", url: "https://kion.ru/serial/nastoyaschij-detektiv/sezon-1" },
  { label: "Серии второго сезона на KION", url: "https://kion.ru/serial/nastoyaschij-detektiv/sezon-2" },
  { label: "Кэри Фукунага о съёмках четвёртой серии · The Guardian", url: "https://www.theguardian.com/tv-and-radio/tvandradioblog/2014/mar/17/true-detective-cary-fukunaga-tracking-shot" },
  { label: "Как Вернон стал Винчи · Los Angeles Times", url: "https://www.latimes.com/entertainment/tv/la-et-st-0704-true-detective-essay-20150704-story.html" },
  {
    label: "True Detective · HBO",
    url: "https://www.hbo.com/true-detective",
  },
  {
    label: "Сезон 1 · HBO",
    url: "https://www.hbo.com/true-detective/season-1",
  },
  {
    label: "Сезон 2 · HBO",
    url: "https://www.hbo.com/true-detective/season-2",
  },
] as const
