import type { ClassicEducation } from "@/lib/classic-education"
import type { Bookmark, World } from "@/lib/types"

const chapter = (index: number): Bookmark => ({ kind: "chapter", index, label: `Глава ${index}` })
const source = (index: number) => ({ label: "Глава " + index + " · справочник по роману", url: "https://www.hp-lexicon.org/source/the-harry-potter-novels/ps/ps" + String(index).padStart(2, "0") + "/" })

const readings = [
  ["Странности на Тисовой улице", "Где привычный распорядок Дурслей впервые даёт трещину?"],
  ["Исчезнувшее стекло", "Сопоставьте, что Гарри замечает в зоопарке и как взрослые объясняют случившееся."],
  ["Письма без ответа", "Как меняется поведение Дурслей, когда они теряют контроль над письмами?"],
  ["Встреча с Хагридом", "Какие слова Хагрида меняют представление Гарри о его прошлом?"],
  ["Покупки в Косом переулке", "Какие детали показывают, что у волшебного мира есть свой повседневный порядок?"],
  ["Дорога в школу", "Что делает первая встреча с Роном такой непохожей на знакомство в магазине мантий?"],
  ["Распределение", "Что в решении Шляпы зависит от самого Гарри?"],
  ["Урок зельеварения", "Что можно заключить из поведения Снейпа на уроке? Где начинается догадка?"],
  ["Полёт и ночная вылазка", "Сравните решения Гарри на уроке полётов и после вызова Малфоя."],
  ["Хэллоуин", "Что меняется между тремя героями после столкновения с троллем?"],
  ["Первый матч", "Что именно Гермиона видит на трибуне? Какое объяснение она выбирает?"],
  ["Рождество и зеркало", "Почему Гарри и Рон видят в одном зеркале разное?"],
  ["Поиски Фламеля", "В какой момент разрозненные сведения складываются для друзей в объяснение?"],
  ["Дракон Хагрида", "В какой момент забота о Хагриде начинает конфликтовать с безопасностью?"],
  ["Ночь в Запретном лесу", "Разделите то, что Гарри увидел, услышал и предположил в лесу."],
  ["Испытания под люком", "Проследите, где героям помогают разные умения и где каждому приходится довериться другому."],
  ["Развязка тайны", "Вернитесь к матчу: какие детали сохранились, а какие приобрели другой смысл?"],
] as const

export const harryPotterBookWorld: World = {
  workId: "harry-potter-book",
  atmosphere: { imageSrc: "/places/harry-potter-book/header.webp", tint: "#252b3b", glow: "rgba(198, 151, 82, .18)" },
  layerLabels: { home: "За пределами школы", school: "Хогвартс" },
  chapterGuides: readings.map(([label, hint], i) => ({ index: i + 1, label: `Глава ${i + 1} · ${label}`, hint })),
  chapterIllustrations: [
    { index: 1, src: "privet-drive.webp", alt: "Тихая улица с одинаковыми домами", description: "На Тисовой улице Вернон замечает странности, которые не вписываются в его обычный день.", unlockedAt: chapter(1) },
    { index: 5, src: "diagon-alley.webp", alt: "Магазины в узком переулке", description: "Школьные покупки знакомят Гарри с повседневной жизнью волшебников.", unlockedAt: chapter(5) },
    { index: 6, src: "platform.webp", alt: "Паровоз на вокзале", description: "На Кингс-Кросс Гарри обращается за помощью к семье Уизли.", unlockedAt: chapter(6) },
    { index: 7, src: "great-hall.webp", alt: "Свечи над столами Большого зала", description: "Распределение впервые показывает Гарри, как устроена жизнь школьных факультетов.", unlockedAt: chapter(7) },
    { index: 12, src: "mirror.webp", alt: "Старинное зеркало в каменной комнате", description: "У зеркала Гарри и Рон видят, о чём каждый из них мечтает.", unlockedAt: chapter(12) },
    { index: 15, src: "forest.webp", alt: "Сумерки в густом лесу", description: "Ночное наказание выводит учеников за пределы знакомых школьных коридоров.", unlockedAt: chapter(15) },
  ],
  characters: [
    { id: "harry", name: "Гарри Поттер", role: "мальчик, которого Дурсли берут в дом", portrait: { imageSrc: "/portraits/harry-potter-book/harry.webp", description: "Растрёпанные чёрные волосы, зелёные глаза и круглые очки.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(1) },
    { id: "petunia", name: "Петуния Дурсль", role: "тётя Гарри, сестра его матери", portrait: { imageSrc: "/portraits/harry-potter-book/petunia.webp", description: "Тёмные волосы собраны в аккуратную причёску; строгий воротник и жемчуг.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(1) },
    { id: "hagrid", name: "Рубеус Хагрид", role: "привозит Гарри к дому Дурслей", portrait: { imageSrc: "/portraits/harry-potter-book/hagrid.webp", description: "Густые чёрные волосы и борода, тяжёлая куртка.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(1) },
    { id: "dumbledore", name: "Альбус Дамблдор", role: "волшебник, которого Макгонагалл ждёт на Тисовой улице", portrait: { imageSrc: "/portraits/harry-potter-book/dumbledore.webp", description: "Длинные серебристые волосы и очки-полумесяцы.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(1) },
    { id: "mcgonagall", name: "Минерва Макгонагалл", role: "профессор, наблюдающая за домом Дурслей", portrait: { imageSrc: "/portraits/harry-potter-book/mcgonagall.webp", description: "Тёмные волосы в пучке и квадратные очки.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(1) },
    { id: "draco", name: "Драко Малфой", role: "первокурсник, с которым Гарри встречается по дороге в школу", portrait: { imageSrc: "/portraits/harry-potter-book/draco.webp", description: "Светлые волосы, бледное лицо и высокомерно поднятый подбородок.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(6) },
    { id: "ron", name: "Рон Уизли", role: "попутчик Гарри в поезде", portrait: { imageSrc: "/portraits/harry-potter-book/ron.webp", description: "Рыжие волосы, веснушки и длинный нос.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(6) },
    { id: "hermione", name: "Гермиона Грейнджер", role: "первокурсница, знакомится с Гарри и Роном в поезде", portrait: { imageSrc: "/portraits/harry-potter-book/hermione.webp", description: "Пышные каштановые волосы и внимательный взгляд.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(6) },
    { id: "neville", name: "Невилл Долгопупс", role: "первокурсник, который ищет свою жабу", portrait: { imageSrc: "/portraits/harry-potter-book/neville.webp", description: "Круглолицый мальчик с испуганным взглядом и жабой в ладонях.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(6) },
    { id: "snape", name: "Северус Снейп", role: "преподаватель зельеварения", portrait: { imageSrc: "/portraits/harry-potter-book/snape.webp", description: "Длинные чёрные волосы, бледное лицо и строгая чёрная мантия.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(8) },
    { id: "quirrell", name: "Квиринус Квиррелл", role: "преподаватель защиты от тёмных искусств", portrait: { imageSrc: "/portraits/harry-potter-book/quirrell.webp", description: "Бледный профессор в чалме и слишком большом тюрбане.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(5) },
    { id: "dudley", name: "Дадли Дурсль", role: "двоюродный брат Гарри, привыкший быть главным в семье", portrait: { imageSrc: "/portraits/harry-potter-book/dudley.webp", description: "Светловолосый мальчик в школьном свитере; уверенная, недовольная гримаса.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(2) },
    { id: "vernon", name: "Вернон Дурсль", role: "дядя Гарри и отец Дадли", portrait: { imageSrc: "/portraits/harry-potter-book/vernon.webp", description: "Взрослый мужчина с густыми усами, строгим взглядом, костюмом и галстуком.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(2) },
    { id: "james", name: "Джеймс Поттер", role: "отец Гарри; его история постепенно проясняется", portrait: { imageSrc: "/portraits/harry-potter-book/james.webp", description: "Молодой темноволосый отец в очках и вязаном свитере.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(4) },
    { id: "lily", name: "Лили Поттер", role: "мать Гарри; её история постепенно проясняется", portrait: { imageSrc: "/portraits/harry-potter-book/lily.webp", description: "Молодая рыжеволосая женщина с мягкой улыбкой.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(4) },
    { id: "percy", name: "Перси Уизли", role: "старший брат Рона, староста школы", portrait: { imageSrc: "/portraits/harry-potter-book/percy.webp", description: "Старший школьник с аккуратной причёской и значком старосты.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(6) },
    { id: "fred", name: "Фред Уизли", role: "один из старших братьев Рона, близнец Джорджа", portrait: { imageSrc: "/portraits/harry-potter-book/fred.webp", description: "Рыжий веснушчатый близнец в бордовом свитере.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(6) },
    { id: "george", name: "Джордж Уизли", role: "один из старших братьев Рона, близнец Фреда", portrait: { imageSrc: "/portraits/harry-potter-book/george.webp", description: "Рыжий веснушчатый близнец в золотистом свитере.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(6) },
    { id: "ginny", name: "Джинни Уизли", role: "младшая сестра Рона", portrait: { imageSrc: "/portraits/harry-potter-book/ginny.webp", description: "Рыжая девочка с внимательным взглядом.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(6) },
    { id: "molly", name: "Молли Уизли", role: "мать Рона и его братьев и сестры", portrait: { imageSrc: "/portraits/harry-potter-book/molly.webp", description: "Рыжеволосая мать в тёплой бордовой накидке.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(6) },
    { id: "arthur", name: "Артур Уизли", role: "отец Рона и его братьев и сестры", portrait: { imageSrc: "/portraits/harry-potter-book/arthur.webp", description: "Рыжеволосый добродушный отец в очках.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(6) },
    { id: "ollivander", name: "Гаррик Олливандер", role: "мастер, который подбирает Гарри волшебную палочку", portrait: { imageSrc: "/portraits/harry-potter-book/ollivander.webp", description: "Пожилой мастер палочек с серебристыми волосами и добрым взглядом.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(5) },
    { id: "filch", name: "Аргус Филч", role: "смотритель Хогвартса", portrait: { imageSrc: "/portraits/harry-potter-book/filch.webp", description: "Сутулый смотритель с ключами, палкой и настороженным котом.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(7) },
    { id: "nick", name: "Почти Безголовый Ник", role: "призрак Гриффиндорской башни", portrait: { imageSrc: "/portraits/harry-potter-book/nearly-headless-nick.webp", description: "Полупрозрачный призрак-джентльмен в старинном воротнике и островерхой шляпе.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(7) },
    { id: "wood", name: "Оливер Вуд", role: "капитан гриффиндорской команды по квиддичу", portrait: { imageSrc: "/portraits/harry-potter-book/wood.webp", description: "Подросток-спортсмен с мётлой и тёмным тренировочным свитером.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(9) },
    { id: "seamus", name: "Шеймус Финниган", role: "однокурсник Гарри и его сосед по факультету", portrait: { imageSrc: "/portraits/harry-potter-book/seamus.webp", description: "Веснушчатый мальчик с растрёпанными каштановыми волосами.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(6) },
    { id: "dean", name: "Дин Томас", role: "однокурсник Гарри и его сосед по факультету", portrait: { imageSrc: "/portraits/harry-potter-book/dean.webp", description: "Темнокожий мальчик с короткими волосами и школьным галстуком.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(6) },
    { id: "firenze", name: "Флоренц", role: "кентавр, встреченный в Запретном лесу", portrait: { imageSrc: "/portraits/harry-potter-book/firenze.webp", description: "Кентавр с конским телом, длинными волосами и спокойным взглядом.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(15) },
    { id: "flamel", name: "Николас Фламель", role: "алхимик, чьё имя связано с тайной философского камня", portrait: { imageSrc: "/portraits/harry-potter-book/flamel.webp", description: "Пожилой алхимик с внимательным лицом и серебряными волосами.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(13) },
  ],
  relations: [
    { from: "petunia", to: "harry", relation: "тётя и племянник", unlockedAt: chapter(1) },
    { from: "hagrid", to: "harry", relation: "помогает Гарри впервые разобраться в его прошлом", unlockedAt: chapter(4) },
    { from: "harry", to: "draco", relation: "по-разному представляют, с кем стоит дружить", unlockedAt: chapter(6) },
    { from: "harry", to: "ron", relation: "сближаются в дороге", unlockedAt: chapter(6) },
    { from: "hermione", to: "ron", relation: "от споров к дружбе после Хэллоуина", unlockedAt: chapter(10) },
    { from: "harry", to: "hermione", relation: "объединяются после встречи с троллем", unlockedAt: chapter(10) },
  ],
  places: [
    { id: "privet-drive", name: "Тисовая улица", note: "Ряд похожих домов, где Дурсли стараются жить как все.", layer: "home", map: { x: 16, y: 73 }, imageSrc: "/places/harry-potter-book/privet-drive.webp", unlockedAt: chapter(1) },
    { id: "diagon-alley", name: "Косой переулок", note: "За неприметным входом прячутся магазины и банк волшебников.", layer: "home", map: { x: 29, y: 56 }, imageSrc: "/places/harry-potter-book/diagon-alley.webp", unlockedAt: chapter(5) },
    { id: "platform", name: "Платформа 9¾", note: "Школьный поезд отправляется с вокзала Кингс-Кросс.", layer: "home", map: { x: 46, y: 48 }, imageSrc: "/places/harry-potter-book/platform.webp", unlockedAt: chapter(6) },
    { id: "hogwarts", name: "Хогвартс", note: "Первокурсники видят замок с воды. Обратите внимание, как рассказчик постепенно приближает его к читателю.", layer: "school", map: { x: 70, y: 35 }, imageSrc: "/places/harry-potter-book/header.webp", unlockedAt: chapter(6) },
    { id: "great-hall", name: "Большой зал", note: "Место общего ужина и распределения по факультетам.", layer: "school", map: { x: 85, y: 52 }, imageSrc: "/places/harry-potter-book/great-hall.webp", unlockedAt: chapter(7) },
    { id: "forest", name: "Запретный лес", note: "Во время наказания ученики впервые идут в глубь леса.", layer: "school", map: { x: 78, y: 75 }, imageSrc: "/places/harry-potter-book/forest.webp", unlockedAt: chapter(15) },
  ],
  timeline: [
    { id: "doorstep", label: "Ночь у дома Дурслей", axis: "home", placeIds: ["privet-drive"], characterIds: ["harry", "hagrid", "mcgonagall", "dumbledore"], unlockedAt: chapter(1) },
    { id: "shopping", label: "Покупка школьных принадлежностей", axis: "home", placeIds: ["diagon-alley"], characterIds: ["harry", "hagrid"], unlockedAt: chapter(5) },
    { id: "crossing", label: "Из Лондона к замку", axis: "school", placeIds: ["platform", "hogwarts"], characterIds: ["harry", "ron"], unlockedAt: chapter(6) },
    { id: "sorting", label: "Распределение", axis: "school", placeIds: ["great-hall"], characterIds: ["harry"], unlockedAt: chapter(7) },
    { id: "halloween", label: "Хэллоуин и начало дружбы", axis: "school", characterIds: ["harry", "ron", "hermione"], unlockedAt: chapter(10) },
    { id: "mirror", label: "Встреча с зеркалом", axis: "school", characterIds: ["harry", "ron", "dumbledore"], unlockedAt: chapter(12) },
    { id: "forest", label: "Наказание в лесу", axis: "school", placeIds: ["forest"], unlockedAt: chapter(15) },
    { id: "trapdoor", label: "Испытания под люком", axis: "school", characterIds: ["harry", "ron", "hermione"], unlockedAt: chapter(16) },
  ],
  confusionNodes: [
    { id: "letters", title: "Почему письма действуют на Дурслей сильнее странностей в зоопарке?", summary: "Стекло исчезает один раз. Письма возвращаются и следуют за семьёй. Прочитайте сцену как борьбу за право рассказать Гарри, кто он.", unlockedAt: chapter(3) },
    { id: "hat", title: "Что Шляпа узнаёт о Гарри?", summary: "Она называет несколько качеств Гарри и принимает во внимание его просьбу. Сопоставьте собственное решение мальчика с тем, что он слышал о факультетах до распределения.", unlockedAt: chapter(7) },
    { id: "stands", title: "Что Гермиона действительно видит на матче?", summary: "Она замечает, что Снейп смотрит на Гарри и что-то произносит. Намерение профессора остаётся её догадкой. Запишите другое объяснение того же наблюдения.", unlockedAt: chapter(11) },
    { id: "mirror", title: "О чём говорит разница между отражениями Гарри и Рона?", summary: "Гарри видит родных, Рон — себя с признаками школьного успеха. Для одного важно оказаться рядом с семьёй, для другого — выделиться среди братьев.", unlockedAt: chapter(12) },
    { id: "potions", title: "Что добавляет загадка с зельями к испытаниям?", summary: "Гермиона выводит ответ из текста подсказки. Сравните эту сцену с шахматами Рона: кто на каком этапе принимает решение и каким знанием пользуется?", unlockedAt: chapter(16) },
    { id: "reread", title: "Что меняется при повторном чтении матча?", summary: "Рассказ Квиррелла переосмысляет увиденное на трибунах: Снейп пытался защитить Гарри. Перечитайте сцену и отметьте, какие детали можно было истолковать обоими способами.", unlockedAt: chapter(17) },
  ],
}

export const harryPotterBookEducation: ClassicEducation = {
  glossary: [
    { id: "muggle", term: "Магл", meaning: "Человек, не владеющий магией.", context: "Глава 4: Хагрид объясняет Гарри, как волшебники называют таких людей, как Дурсли.", source: source(4), unlockedAt: chapter(4) },
    { id: "galleon", term: "Галеон", meaning: "Золотая монета волшебников.", context: "Глава 5: Хагрид объясняет устройство денег после визита в Гринготтс.", source: source(5), unlockedAt: chapter(5) },
    { id: "house", term: "Факультет", meaning: "Школьное сообщество со своей гостиной, традициями и зачётом очков.", context: "Глава 7: церемония распределения.", source: source(7), unlockedAt: chapter(7) },
    { id: "seeker", term: "Ловец", meaning: "Игрок в квиддич, задача которого — поймать снитч.", context: "Глава 10: Оливер Вуд объясняет Гарри правила игры.", source: source(10), unlockedAt: chapter(10) },
    { id: "cloak", term: "Мантия-невидимка", meaning: "Мантия, скрывающая того, кто ею укрывается.", context: "Глава 12: Гарри получает её на Рождество и пробует ночью.", source: source(12), unlockedAt: chapter(12) },
    { id: "stone", term: "Философский камень", meaning: "В романе превращает металл в золото и позволяет приготовить эликсир жизни.", context: "Глава 13: друзья читают о Николя Фламеле.", source: source(13), unlockedAt: chapter(13) },
  ],
  creationStory: [], eraGuide: [], psychPortraits: [], essays: [], stanzaLesson: null,
  activities: [
    { id: "detail", kind: "notice", title: "Как странное становится заметным", prompt: "Найдите в первой главе одну привычную для Вернона деталь и одну странность. Чьими глазами вы их замечаете?", unlockedAt: chapter(1) },
    { id: "hypothesis", kind: "argue", title: "Свидетельство и догадка", prompt: "Выпишите два наблюдения с матча. Для каждого предложите два объяснения и отметьте, что позволило бы выбрать между ними.", unlockedAt: chapter(11) },
    { id: "mirror-compare", kind: "compare", title: "Два отражения", prompt: "Сопоставьте желания Гарри и Рона. Найдите в их разговоре в поезде деталь, которая помогает понять одно из отражений.", unlockedAt: chapter(12) },
  ],
  compositionStudio: {
    intro: "Выберите сцену, сформулируйте собственный тезис и проверьте его на деталях текста.",
    prompts: [
      { id: "choice", title: "Что решает просьба Гарри?", schoolQuestion: "Как распределение связывает принадлежность к группе и личный выбор?", scaffold: ["Сформулируйте тезис о выборе Гарри.", "Приведите две детали из разговора со Шляпой и дороги в школу.", "Рассмотрите возражение: Шляпа и без просьбы могла принять такое решение.", "Уточните вывод с учётом возражения."], unlockedAt: chapter(7) },
      { id: "trust", title: "Почему догадка кажется убедительной?", schoolQuestion: "Как роман направляет подозрения читателя до финала?", scaffold: ["Назовите приём, который делает догадку правдоподобной.", "Сопоставьте матч с объяснением в последней главе.", "Приведите деталь, которая не укладывается в ваш тезис.", "Сделайте вывод о том, как ограниченная точка зрения влияет на чтение."], unlockedAt: chapter(17) },
    ],
  },
  quiz: {
    id: "harry-book-facts", requiresFinished: true, title: "Вспомнить первый год", intro: "Четыре вопроса о деталях первой книги.",
    questions: [
      { id: "arrival", prompt: "Как первокурсники добираются до замка после поезда?", options: ["На школьных мётлах", "В лодках через озеро", "По подземному ходу"], correctIndex: 1, why: "Хагрид ведёт первокурсников к лодкам в конце главы 6." },
      { id: "ron", prompt: "Что Рон видит в зеркале?", options: ["Семью за праздничным столом", "Гарри с Кубком школы", "Себя старостой школы и капитаном команды"], correctIndex: 2, why: "В главе 12 отражение Рона связано со школьным признанием." },
      { id: "potions", prompt: "Кто разгадывает задачу с зельями под люком?", options: ["Гермиона", "Рон", "Гарри"], correctIndex: 0, why: "В главе 16 Гермиона решает логическую задачу, позволяющую Гарри идти дальше." },
      { id: "stone", prompt: "Откуда Гарри получает камень в последней главе?", options: ["Из шахматной фигуры", "Из кармана после взгляда в зеркало", "Из флакона с зельем"], correctIndex: 1, why: "Гарри хочет найти камень и не собирается им пользоваться. В зеркале он видит, как кладёт его в карман, и тут же ощущает его там." },
    ],
  },
}

