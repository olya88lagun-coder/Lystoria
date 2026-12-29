import "server-only"
import { harryPotterBookQuiz } from "./harry-potter-book-quiz"
import type { ClassicEducation } from "@/lib/classic-education"
import type { LiteraryStudy, StudySource } from "@/lib/literary-study"
import type { Bookmark, Character, World } from "@/lib/types"

const chapter = (index: number): Bookmark => ({ kind: "chapter", index, label: `Глава ${index}` })
const source = (index: number): StudySource => ({
  label: "Глава " + index + " · справочник по роману",
  url: "https://www.hp-lexicon.org/source/the-harry-potter-novels/ps/ps" + String(index) + "/",
})

// Both the cast and the companion receive the version for this bookmark.
export function potterCharacterAt(person: Character, bookmark: Bookmark): Character {
  if (!person.name || bookmark.kind !== "chapter") return person
  if (person.id === "quirrell" && person.portrait && bookmark.index >= 5 && bookmark.index < 7) {
    return {
      ...person,
      portrait: {
        ...person.portrait,
        imageSrc: "/portraits/harry-potter-book/quirrell-pub.webp",
        description: "Бледный молодой человек с тревожным взглядом. В пабе он заметно нервничает.",
      },
    }
  }
  if (person.id === "harry" && bookmark.index >= 4) {
    return {
      ...person,
      role: bookmark.index < 7
        ? "В день своего одиннадцатилетия Гарри узнаёт, что зачислен в школу волшебства. Почему там о нём уже столько знают?"
        : "Первокурсник Гриффиндора. Гарри всё ещё привыкает к тому, что незнакомые люди узнают его по шраму.",
    }
  }
  return person
}

const readings = [
  ["Странности на Тисовой улице", "Как Вернон объясняет себе кошку с картой? А что заставляет его всё-таки заговорить с женой о Поттерах?"],
  ["Исчезнувшее стекло", "Гарри спрашивает удава, как ему жилось в Бразилии. Почему в ответ удав указывает на табличку у стекла?"],
  ["Письма без ответа", "Гарри переезжает из чулана в спальню. Как меняется адрес на следующем конверте?"],
  ["Встреча с Хагридом", "Хагрид удивлён не меньше Гарри. Что, по его мнению, мальчик уже должен был знать?"],
  ["Покупки в Косом переулке", "Олливандер помнит каждую проданную палочку. Почему его так заинтересовала та, что подошла Гарри?"],
  ["Дорога в школу", "Почему Гарри так хочется угостить Рона? Вспомните, с кем ему до сих пор приходилось делить еду."],
  ["Распределение", "Пока все ждут решения Шляпы, Гарри повторяет про себя одну просьбу. Откуда у него такое мнение о Слизерине?"],
  ["Урок зельеварения", "У Хагрида Гарри находит газетную вырезку о попытке ограбить банк. Что ему напоминает дата происшествия?"],
  ["Полёт и ночная вылазка", "Гарри садится на метлу вопреки запрету, а ночью идёт на дуэль. В какой из этих двух затей ему удалось перехитрить Малфоя?"],
  ["Хэллоуин", "На уроке Рон сердится, когда Гермиона поправляет его произношение. В какой момент её совет спасает им жизнь?"],
  ["Первый матч", "Гермиона следит за трибунами в бинокль. Какие движения Снейпа она замечает, пока Гарри пытается удержаться на метле?"],
  ["Рождество и зеркало", "Гарри спешит показать Рону свою семью. Почему Рон не замечает в зеркале ни одного из Поттеров?"],
  ["Поиски Фламеля", "В библиотеке друзья ищут имя, которое Гарри уже встречал. Какую роль в поисках сыграла шоколадная лягушка?"],
  ["Дракон Хагрида", "Кто договаривается о перевозке Норберта, а кто несёт его на башню? Почему друзьям приходится разделиться?"],
  ["Ночь в Запретном лесу", "По лесу тянется серебристый след. Что Гарри узнаёт от Флоренца о цене спасения с помощью крови единорога?"],
  ["Испытания под люком", "После погони за ключом друзья попадают на шахматную доску. У огня остаются двое. Как они решают, кому идти дальше?"],
  ["Развязка тайны", "Что происходило на трибунах, пока Гермиона пробиралась к Снейпу? Вспомните, кого она задела по дороге."],
] as const

export const harryPotterBookWorld: World = {
  workId: "harry-potter-book",
  atmosphere: { imageSrc: "/places/harry-potter-book/header.webp", tint: "#252b3b", glow: "rgba(198, 151, 82, .18)" },
  understandingCheck: { unlockedAt: chapter(17), questions: harryPotterBookQuiz },
  layerLabels: { home: "За пределами школы", school: "Хогвартс" },
  chapterGuides: readings.map(([label, hint], i) => ({ index: i + 1, label: `Глава ${i + 1} · ${label}`, hint })),
  chapterIllustrations: [
    { index: 1, src: "privet-drive.webp", alt: "Тихая улица с одинаковыми домами", description: "Дамблдор достаёт из кармана прибор, похожий на зажигалку. С каждым щелчком на улице становится темнее.", unlockedAt: chapter(1) },
    { index: 5, src: "diagon-alley.webp", alt: "Магазины в узком переулке", description: "Вчера Гарри не знал, где купить котёл. Сегодня перед ним целая витрина котлов на любой вкус.", unlockedAt: chapter(5) },
    { index: 6, src: "platform.webp", alt: "Паровоз на вокзале", description: "За барьером между платформами девять и десять стоит алый поезд. Гарри ещё предстоит найти свободное место.", unlockedAt: chapter(6) },
    { index: 7, src: "great-hall.webp", alt: "Свечи над столами Большого зала", description: "Над столами парят свечи. Гарри смотрит ещё выше и видит звёзды. Гермиона уже знает, как они там оказались.", unlockedAt: chapter(7) },
    { index: 12, src: "mirror.webp", alt: "Старинное зеркало в каменной комнате", description: "Гарри узнаёт в отражении матери собственные глаза. А Рон видит себя старше, с двумя кубками в руках.", unlockedAt: chapter(12) },
    { index: 15, src: "forest.webp", alt: "Сумерки в густом лесу", description: "На земле видны серебристые пятна. Кто-то ранил единорога.", unlockedAt: chapter(15) },
  ],
  characters: [
    { id: "harry", name: "Гарри Поттер", role: "На Тисовую улицу Гарри попадает совсем маленьким. Пока он спит на пороге, по всей стране волшебники поднимают за него бокалы.", portrait: { imageSrc: "/portraits/harry-potter-book/harry.webp", description: "Так выглядит Гарри в школьные годы. Из-под чёрной чёлки видны круглые очки и зелёные глаза.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(1) },
    { id: "petunia", name: "Петуния Дурсль", role: "Тётя Гарри. Даже дома Петуния старается не упоминать свою сестру Лили.", portrait: { imageSrc: "/portraits/harry-potter-book/petunia.webp", description: "Светлые волосы уложены волнами. Нитка жемчуга подчёркивает длинную шею.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(1) },
    { id: "hagrid", name: "Рубеус Хагрид", role: "Привозит спящего Гарри на летающем мотоцикле. У самой двери не выдерживает и разражается плачем.", portrait: { imageSrc: "/portraits/harry-potter-book/hagrid.webp", description: "Из-под густых чёрных волос и окладистой бороды едва видно лицо.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(1) },
    { id: "dumbledore", name: "Альбус Дамблдор", role: "Оставляет Дурслям письмо. Уверен, что вдали от собственной славы Гарри будет легче расти.", portrait: { imageSrc: "/portraits/harry-potter-book/dumbledore.webp", description: "Серебристая борода спускается на лиловую мантию. Профессор смотрит поверх очков.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(1) },
    { id: "mcgonagall", name: "Минерва Макгонагалл", role: "Весь день наблюдает за Дурслями в облике кошки. Сомневается, что Гарри стоит оставлять именно здесь.", portrait: { imageSrc: "/portraits/harry-potter-book/mcgonagall.webp", description: "Тёмные волосы собраны в тугой пучок. На плечах зелёная мантия.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(1) },
    { id: "draco", name: "Драко Малфой", role: "Тот самый мальчик из магазина мантий. В поезде предлагает Гарри свою дружбу и тут же задевает Рона.", portrait: { imageSrc: "/portraits/harry-potter-book/draco.webp", description: "Бледное лицо, светлые волосы и чуть вздёрнутый подбородок.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(6) },
    { id: "ron", name: "Рон Уизли", role: "Попутчик Гарри. Едет в Хогвартс вслед за пятью братьями и боится, что ему нечем будет отличиться.", portrait: { imageSrc: "/portraits/harry-potter-book/ron.webp", description: "Под рыжей чёлкой видны веснушки. На Роне бордовый свитер.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(6) },
    { id: "hermione", name: "Гермиона Грейнджер", role: "Ищет вместе с Невиллом его жабу. Уже прочла школьные учебники и несколько книг, в которых упоминается Гарри.", portrait: { imageSrc: "/portraits/harry-potter-book/hermione.webp", description: "Девочка с копной каштановых волос прижимает к себе книгу.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(6) },
    { id: "neville", name: "Невилл Долгопупс", role: "В поезде теряет жабу и обходит купе в поисках пропажи.", portrait: { imageSrc: "/portraits/harry-potter-book/neville.webp", description: "Круглолицый мальчик бережно держит жабу в обеих ладонях.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(6) },
    { id: "snape", name: "Северус Снейп", role: "Преподаёт зельеварение. На первом же уроке засыпает Гарри вопросами, хотя руку тянет Гермиона.", portrait: { imageSrc: "/portraits/harry-potter-book/snape.webp", description: "Прямые чёрные пряди обрамляют лицо с крупным крючковатым носом.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(8) },
    { id: "quirrell", name: "Профессор Квиррелл", role: "В «Дырявом котле» Хагрид знакомит Гарри с его будущим преподавателем защиты от тёмных искусств.", portrait: { imageSrc: "/portraits/harry-potter-book/quirrell.webp", description: "В Большом зале Гарри замечает на голове профессора огромный лиловый тюрбан.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(5) },
    { id: "dudley", name: "Дадли Дурсль", role: "Сын Петунии и Вернона. Макгонагалл успела понаблюдать за ним и совсем не рада тому, что Гарри будет расти рядом с ним.", portrait: { imageSrc: "/portraits/harry-potter-book/dudley.webp", description: "Светловолосый мальчик надул щёки и задрал подбородок.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(1) },
    { id: "vernon", name: "Вернон Дурсль", role: "Дядя Гарри. Руководит фирмой, которая выпускает дрели. Однажды по дороге на работу замечает кошку с картой.", portrait: { imageSrc: "/portraits/harry-potter-book/vernon.webp", description: "Усы, тяжёлый подбородок и туго затянутый галстук. Шеи почти не видно.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(1) },
    { id: "james", name: "Джеймс Поттер", role: "Отец Гарри. Именно от Хагрида мальчик впервые слышит правду о гибели родителей.", portrait: { imageSrc: "/portraits/harry-potter-book/james.webp", description: "Молодой человек с непослушными тёмными волосами улыбается из-за круглых очков.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(4) },
    { id: "lily", name: "Лили Поттер", role: "Мать Гарри и сестра Петунии. Пока Хагрид рассказывает о Лили, тётя впервые при Гарри говорит о её школьных годах.", portrait: { imageSrc: "/portraits/harry-potter-book/lily.webp", description: "Рыжеволосая женщина с мягкой улыбкой. Так художник представляет себе Лили.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(4) },
    { id: "percy", name: "Перси Уизли", role: "Один из старших братьев Рона, староста Гриффиндора. Близнецы уже устали слушать о его назначении.", portrait: { imageSrc: "/portraits/harry-potter-book/percy.webp", description: "Рыжеволосый юноша в школьной мантии и полосатом галстуке.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(6) },
    { id: "fred", name: "Фред Уизли", role: "Один из близнецов Уизли. Перед уходом на платформу убеждает маму, что она опять их перепутала.", portrait: { imageSrc: "/portraits/harry-potter-book/fred.webp", description: "Широкая улыбка, рыжие вихры и бордовый свитер.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(6) },
    { id: "george", name: "Джордж Уизли", role: "Брат-близнец Фреда. Вместе с ним помогает Гарри поднять тяжёлый сундук в поезд.", portrait: { imageSrc: "/portraits/harry-potter-book/george.webp", description: "Близнец в золотистом свитере чуть склонил голову и лукаво улыбается.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(6) },
    { id: "ginny", name: "Джинни Уизли", role: "Младшая сестра Рона. Бежит за поездом по платформе, пока хватает сил.", portrait: { imageSrc: "/portraits/harry-potter-book/ginny.webp", description: "Рыжая девочка в зелёной кофте с крупными пуговицами.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(6) },
    { id: "molly", name: "Молли Уизли", role: "Мама Рона. Замечает растерянность Гарри на вокзале и объясняет ему, как пройти на платформу.", portrait: { imageSrc: "/portraits/harry-potter-book/molly.webp", description: "Рыжие волосы убраны назад, на плечах тёплая шаль.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(6) },
    { id: "arthur", name: "Артур Уизли", role: "Отец Рона. По дороге в школу Рон рассказывает Гарри о своей большой семье.", portrait: { imageSrc: "/portraits/harry-potter-book/arthur.webp", description: "Из-за круглых очков смотрят добрые глаза. Рыжие волосы на макушке поредели.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(6) },
    { id: "ollivander", name: "Мистер Олливандер", role: "Мастер волшебных палочек. Помнит, какие палочки купили родители Гарри.", portrait: { imageSrc: "/portraits/harry-potter-book/ollivander.webp", description: "Седой мастер со светлыми проницательными глазами.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(5) },
    { id: "filch", name: "Аргус Филч", role: "Смотритель школы. Через Дамблдора напоминает ученикам о запретах.", portrait: { imageSrc: "/portraits/harry-potter-book/filch.webp", description: "У пояса связка ключей, рядом выглядывает кошка миссис Норрис.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(7) },
    { id: "nick", name: "Почти Безголовый Ник", role: "Привидение Гриффиндора. За праздничным столом показывает первокурсникам, откуда взялось его прозвище.", portrait: { imageSrc: "/portraits/harry-potter-book/nearly-headless-nick.webp", description: "Сквозь голубоватую фигуру в пышном воротнике просвечивает фон.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(7) },
    { id: "wood", name: "Оливер Вуд", role: "Капитан команды Гриффиндора. Макгонагалл забирает его с урока, чтобы познакомить с новым ловцом.", portrait: { imageSrc: "/portraits/harry-potter-book/wood.webp", description: "Улыбающийся школьник держит метлу за древко.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(9) },
    { id: "seamus", name: "Шеймус Финниган", role: "Первокурсник Гриффиндора. За ужином рассказывает, как отец узнал, что женился на ведьме.", portrait: { imageSrc: "/portraits/harry-potter-book/seamus.webp", description: "Мальчик с растрёпанной чёлкой чуть запрокинул голову и улыбается.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(7) },
    { id: "dean", name: "Дин Томас", role: "Один из пяти мальчиков, которые делят спальню первокурсников Гриффиндора.", portrait: { imageSrc: "/portraits/harry-potter-book/dean.webp", description: "Темнокожий мальчик в школьной форме задумчиво подпирает подбородок.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(7) },
    { id: "firenze", name: "Флоренц", role: "Кентавр, который выручает Гарри на лесной поляне и позволяет ему сесть к себе на спину.", portrait: { imageSrc: "/portraits/harry-potter-book/firenze.webp", description: "Очень светлые волосы, голубые глаза и золотистая лошадиная спина.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(15) },
    { id: "flamel", name: "Николас Фламель", role: "Алхимик, о котором друзья читают в старой книге Гермионы. Лично с ним они не встречаются.", portrait: { imageSrc: "/portraits/harry-potter-book/flamel.webp", description: "На рисунке алхимик седой, в очках. В книге друзья узнают его возраст, а представить его внешность читатель может сам.", accent: "ink", motif: "cloak" }, unlockedAt: chapter(13) },
  ],
  relations: [
    { from: "petunia", to: "harry", relation: "Петунии предстоит растить сына сестры, о которой она избегает говорить.", unlockedAt: chapter(1) },
    { from: "hagrid", to: "harry", relation: "В день рождения Гарри Хагрид рассказывает ему о родителях и вручает письмо из школы.", unlockedAt: chapter(4) },
    { from: "harry", to: "draco", relation: "Гарри отказывается пожать Малфою руку после его насмешки над Роном.", unlockedAt: chapter(6) },
    { from: "harry", to: "ron", relation: "Гарри покупает сладости на двоих, а Рон объясняет ему, зачем собирают карточки из шоколадных лягушек.", unlockedAt: chapter(6) },
    { from: "hermione", to: "ron", relation: "Днём Рон доводит Гермиону до слёз, а вечером спасает её заклинанием, которому она его научила.", unlockedAt: chapter(10) },
    { from: "harry", to: "hermione", relation: "Гарри бросается на тролля, а потом Гермиона берёт на себя вину за то, что все трое оказались в опасности.", unlockedAt: chapter(10) },
    { from: "mcgonagall", to: "dumbledore", relation: "Макгонагалл описывает день Дурслей, надеясь, что Дамблдор передумает оставлять у них ребёнка.", unlockedAt: chapter(1) },
    { from: "vernon", to: "harry", relation: "Вернон переселяет Гарри в спальню, когда на конверте видит точный адрес чулана.", unlockedAt: chapter(3) },
    { from: "harry", to: "neville", relation: "Гарри взлетает без разрешения, чтобы отобрать у Малфоя напоминалку Невилла.", unlockedAt: chapter(9) },
    { from: "mcgonagall", to: "wood", relation: "Макгонагалл первой замечает талант Гарри и находит для капитана команды ловца.", unlockedAt: chapter(9) },
    { from: "harry", to: "ron", relation: "Гарри зовёт Рона посмотреть на своих родителей. Только у зеркала друзья понимают, что видят разное.", unlockedAt: chapter(12) },
    { from: "firenze", to: "harry", relation: "Флоренц спасает Гарри, хотя другие кентавры осуждают его за вмешательство.", unlockedAt: chapter(15) },
    { from: "snape", to: "harry", relation: "Квиррелл объясняет Гарри, что на трибунах Снейп произносил контрзаклятие.", unlockedAt: chapter(17) },
  ],
  places: [
    { id: "privet-drive", name: "Тисовая улица", note: "У дома номер четыре целый день сидит полосатая кошка. Кажется, её интересует именно семья Дурслей.", layer: "home", map: { x: 14, y: 82 }, imageSrc: "/places/harry-potter-book/privet-drive.webp", unlockedAt: chapter(1) },
    { id: "diagon-alley", name: "Косой переулок", note: "Хагрид отсчитывает кирпичи в стене за пабом и стучит зонтиком. В стене открывается арка, а за ней целая торговая улица.", layer: "home", map: { x: 82, y: 68 }, imageSrc: "/places/harry-potter-book/diagon-alley.webp", unlockedAt: chapter(5) },
    { id: "platform", name: "Платформа 9¾", note: "Гарри нужно пройти прямо сквозь барьер на вокзале Кингс-Кросс. Первым на глазах у Гарри через барьер проходит Перси.", layer: "home", map: { x: 52, y: 67 }, imageSrc: "/places/harry-potter-book/platform.webp", unlockedAt: chapter(6) },
    { id: "hogwarts", name: "Хогвартс", note: "За поворотом тропы открывается озеро, а на высокой скале над ним светятся окна замка. Последний отрезок пути первокурсники плывут в лодках.", layer: "school", map: { x: 69, y: 13 }, imageSrc: "/places/harry-potter-book/header.webp", unlockedAt: chapter(6) },
    { id: "great-hall", name: "Большой зал", note: "Перед четырьмя длинными столами ставят табурет. На нём лежит старая шляпа, и весь зал ждёт, когда она запоёт.", layer: "school", map: { x: 78, y: 15 }, imageSrc: "/places/harry-potter-book/great-hall.webp", unlockedAt: chapter(7) },
    { id: "forest", name: "Запретный лес", note: "Хагрид ведёт школьников по следу раненого единорога. Здесь даже кентавры расходятся во мнениях о том, когда человеку нужна помощь.", layer: "school", map: { x: 92, y: 12 }, imageSrc: "/places/harry-potter-book/forest.webp", unlockedAt: chapter(15) },
  ],
  timeline: [
    { id: "doorstep", label: "Ночью у дома номер четыре оставляют ребёнка и письмо", axis: "home", placeIds: ["privet-drive"], characterIds: ["harry","hagrid","mcgonagall","dumbledore"], unlockedAt: chapter(1) },
    { id: "glass", label: "В террариуме исчезает стекло", axis: "home", placeIds: [], characterIds: ["harry","dudley","vernon","petunia"], unlockedAt: chapter(2) },
    { id: "post", label: "Письма находят Гарри даже после переезда из чулана", axis: "home", placeIds: ["privet-drive"], characterIds: ["harry","vernon"], unlockedAt: chapter(3) },
    { id: "birthday", label: "Хагрид приносит имениннику торт и письмо из школы", axis: "home", placeIds: [], characterIds: ["harry","hagrid","petunia","vernon"], unlockedAt: chapter(4) },
    { id: "shopping", label: "В лавке Олливандера палочка выбирает Гарри", axis: "home", placeIds: ["diagon-alley"], characterIds: ["harry","hagrid","ollivander"], unlockedAt: chapter(5) },
    { id: "crossing", label: "Через барьер к поезду, через озеро к замку", axis: "school", placeIds: ["platform","hogwarts"], characterIds: ["harry","ron","hermione","molly","neville"], unlockedAt: chapter(6) },
    { id: "sorting", label: "Шляпа отправляет Гарри в Гриффиндор", axis: "school", placeIds: ["great-hall"], characterIds: ["harry","ron","hermione","mcgonagall","neville"], unlockedAt: chapter(7) },
    { id: "lesson", label: "На уроке Снейпа Гриффиндор теряет два очка", axis: "school", placeIds: ["hogwarts"], characterIds: ["harry","snape","neville"], unlockedAt: chapter(8) },
    { id: "flight", label: "Погоня за напоминалкой приводит Гарри в команду", axis: "school", placeIds: ["hogwarts"], characterIds: ["harry","draco","neville","mcgonagall","wood"], unlockedAt: chapter(9) },
    { id: "halloween", label: "После встречи с троллем Гермиона выгораживает мальчиков", axis: "school", placeIds: ["hogwarts"], characterIds: ["harry","ron","hermione"], unlockedAt: chapter(10) },
    { id: "match", label: "В первом матче Гарри едва удерживается на метле", axis: "school", placeIds: ["hogwarts"], characterIds: ["harry","ron","hermione","snape"], unlockedAt: chapter(11) },
    { id: "mirror", label: "В зеркале Гарри впервые видит свою семью", axis: "school", placeIds: ["hogwarts"], characterIds: ["harry","ron","dumbledore","james","lily"], unlockedAt: chapter(12) },
    { id: "card", label: "Карточка Дамблдора помогает найти след Фламеля", axis: "school", placeIds: ["hogwarts"], characterIds: ["harry","hermione","ron","flamel"], unlockedAt: chapter(13) },
    { id: "dragon", label: "Гарри и Гермиона передают дракончика друзьям Чарли", axis: "school", placeIds: ["hogwarts"], characterIds: ["harry","hermione","hagrid"], unlockedAt: chapter(14) },
    { id: "forest", label: "Флоренц уносит Гарри с поляны", axis: "school", placeIds: ["forest"], characterIds: ["harry","firenze","draco"], unlockedAt: chapter(15) },
    { id: "trapdoor", label: "Друзья спускаются под люк", axis: "school", placeIds: ["hogwarts"], characterIds: ["harry","ron","hermione"], unlockedAt: chapter(16) },
    { id: "cup", label: "Последние очки Невилла решают судьбу Кубка школы", axis: "school", placeIds: ["great-hall"], characterIds: ["harry","ron","hermione","neville","dumbledore"], unlockedAt: chapter(17) },
  ],
  confusionNodes: [
    { id: "cat", title: "Чего боится Вернон Дурсль?", summary: "Вернон замечает кошку, сов и людей в мантиях. Но больше всего его тревожит знакомая фамилия в чужом разговоре. Что для него страшнее — столкнуться с чудом или признаться в родстве с Поттерами?", unlockedAt: chapter(1) },
    { id: "letters", title: "Почему письма действуют на Дурслей сильнее странностей в зоопарке?", summary: "На первом конверте указан чулан под лестницей. Стоит Вернону переселить Гарри, как меняется и адрес. Что именно о доме номер четыре уже известно отправителю?", unlockedAt: chapter(3) },
    { id: "train", title: "Почему Гарри так легко подружиться с Роном?", summary: "Ещё утром Гарри не знал, как выйти на платформу. Уже в поезде он может сам кого-то угостить и спросить обо всём, что кажется непонятным. Что взамен предлагает Рон?", unlockedAt: chapter(6) },
    { id: "hat", title: "Что Шляпа узнаёт о Гарри?", summary: "Шляпа успевает заметить в Гарри и смелость, и желание проявить себя. Почему из всех возможных ответов он думает именно о том, куда не хочет попасть?", unlockedAt: chapter(7) },
    { id: "troll", title: "Зачем Гермиона выдумывает историю про тролля?", summary: "Мальчики пришли предупредить Гермиону, и она могла бы объяснить, почему плакала в туалете. Вместо этого Гермиона берёт вину на себя. Какой риск она разделила с друзьями?", unlockedAt: chapter(10) },
    { id: "stands", title: "Что Гермиона действительно видит на матче?", summary: "Снейп не отрывает глаз от Гарри. Его губы шевелятся. Гермиона сразу решает, что делать. Какой вопрос вы задали бы ей перед этим?", unlockedAt: chapter(11) },
    { id: "mirror", title: "О чём говорит разница между отражениями Гарри и Рона?", summary: "В зеркале Гарри окружён родными. Рон, выросший среди братьев и сестры, впервые видит в центре внимания одного себя.", unlockedAt: chapter(12) },
    { id: "unicorn", title: "Почему Флоренц спорит с другими кентаврами?", summary: "Бейн упрекает Флоренца за то, что тот позволил человеку ехать верхом. Флоренц отвечает, что на поляне был ребёнок. Какие обязанности каждый из них считает главными?", unlockedAt: chapter(15) },
    { id: "potions", title: "Что добавляет загадка с зельями к испытаниям?", summary: "Перед Гермионой семь бутылочек. За спиной горит лиловое пламя, впереди чёрное. Ответов нужно два, ведь друзьям предстоит идти в разные стороны.", unlockedAt: chapter(16) },
    { id: "reread", title: "Что меняется при повторном чтении матча?", summary: "Пока Гермиона спешила поджечь мантию Снейпа, она сбила с ног Квиррелла. Теперь ясно, почему её план помог Гарри, хотя она ошиблась в выборе противника.", unlockedAt: chapter(17) },
  ],
}

export const harryPotterBookStudy: LiteraryStudy = {
  parallels: [
    {
      id: "two-explanations",
      title: "Наблюдение и догадка",
      question: "Почему Гермиона уверена, что знает, кто заколдовал метлу?",
      unlockedAt: chapter(17),
      a: {
        chapter: 11,
        label: "Матч",
        observation: "В бинокль Гермиона видит, что Снейп смотрит на Гарри и без остановки что-то бормочет.",
        source: source(11),
      },
      b: {
        chapter: 17,
        label: "Объяснение Квиррелла",
        observation: "Квиррелл признаётся, что хотел сбросить Гарри с метлы. Снейп пытался защитить Гарри и для этого произносил контрзаклятие.",
        source: source(17),
      },
    },
    {
      id: "two-mirrors",
      title: "Два отражения",
      question: "Кого каждому из друзей хочется увидеть рядом с собой?",
      unlockedAt: chapter(12),
      a: {
        chapter: 12,
        label: "Гарри у зеркала",
        observation: "За спиной Гарри стоят родители. Мама улыбается и плачет, а папа обнимает её за плечи.",
        source: source(12),
      },
      b: {
        chapter: 12,
        label: "Рон у зеркала",
        observation: "Рон видит только себя. Он стал старостой школы и капитаном команды, а в руках держит два кубка.",
        source: source(12),
      },
    },
  ],
  scenes: [
    {
      id: "letters-scene",
      title: "Письма",
      chapter: 3,
      unlockedAt: chapter(3),
      observation: "После каждого переезда на конверте появляется новый адрес, вплоть до номера комнаты в гостинице.",
      interpretation: "Для Гарри это первое в жизни письмо. Почему даже страшно рассерженный Вернон не может отучить его ждать почту?",
      interpretationChapter: 3,
      source: source(3),
    },
    {
      id: "sorting-scene",
      title: "Распределение",
      chapter: 7,
      unlockedAt: chapter(7),
      observation: "Шляпа рассказывает Гарри, чего он мог бы добиться в Слизерине. Гарри повторяет свою просьбу.",
      interpretation: "Возможно, важнее всего здесь готовность Гарри отказаться от заманчивого обещания. Что он уже знает о Слизерине?",
      interpretationChapter: 7,
      source: source(7),
    },
    {
      id: "mirror-scene",
      title: "Зеркало",
      chapter: 12,
      unlockedAt: chapter(12),
      observation: "Гарри подводит Рона к зеркалу. Один видит целую толпу, другой любуется собой в одиночестве.",
      interpretation: "Вспомните семейные фотографии в гостиной Дурслей и разговор в купе о братьях Рона. Чьё отсутствие заметнее на каждом из этих семейных портретов?",
      interpretationChapter: 12,
      source: source(12),
    },
    {
      id: "trapdoor-scene",
      title: "Под люком",
      chapter: 16,
      unlockedAt: chapter(16),
      observation: "Гарри ловит ключ, Рон ведёт шахматную партию, Гермиона находит две нужные бутылочки.",
      interpretation: "С каждой новой задачей кому-то приходится остаться позади. Что труднее для Гарри — довериться решению друга или продолжить путь без него?",
      interpretationChapter: 16,
      source: source(16),
    },
    {
      id: "reread-scene",
      title: "Повторное чтение матча",
      chapter: 17,
      unlockedAt: chapter(17),
      observation: "Квиррелл признаётся, что колдовал на трибуне. Заклятие прервалось, когда Гермиона налетела на него.",
      interpretation: "При первом чтении легко пропустить столкновение. Мы так же торопимся добраться до Снейпа, как сама Гермиона.",
      interpretationChapter: 17,
      source: source(17),
    },
  ],
  debates: [
    {
      id: "hat-choice",
      question: "Попал бы Гарри в Гриффиндор, если бы промолчал?",
      unlockedAt: chapter(7),
      positions: [
        {
          label: "Смелости достаточно",
          argument: "Шляпа сразу замечает смелость Гарри. Возможно, ей хватило бы этого, чтобы отправить его в Гриффиндор.",
        },
        {
          label: "Просьба меняет исход",
          argument: "Шляпа успевает предложить Слизерин и лишь после повторного отказа называет Гриффиндор.",
        },
      ],
      prompt: "Какие слова Шляпы вы бы привели в поддержку каждой версии?",
      source: source(7),
    },
    {
      id: "suspicion",
      question: "Можно ли было разгадать тайну уже на первом матче?",
      unlockedAt: chapter(17),
      positions: [
        {
          label: "Все смотрели на Снейпа",
          argument: "У Снейпа ранена нога. Он явно недолюбливает Гарри и что-то шепчет, пока тот висит на метле. Подозрения друзей легко разделить.",
        },
        {
          label: "Подсказка была на виду",
          argument: "Ещё до того, как загорелась мантия Снейпа, Гермиона опрокинула Квиррелла. Почему рассказчик вообще упомянул об этом?",
        },
      ],
      prompt: "Найдите место, где вы впервые заподозрили одного из профессоров. Как оно читается теперь?",
      source: source(17),
    },
  ],
}

const words: [string, string, string, number, string][] = [
  ["muggle", "Магл", "Человек, не владеющий магией.", 4, "Хагрид объясняет Гарри, как волшебники называют таких людей, как Дурсли."],
  ["galleon", "Галеон", "Золотая монета волшебников.", 5, "В хранилище Гарри Хагрид объясняет, что в галеоне семнадцать сиклей."],
  ["diagon", "Косой переулок", "Улица магазинов и банка за неприметным входом.", 5, "Гарри приходит сюда за всем, что указано в школьном списке."],
  ["platform", "Платформа 9¾", "Место отправления школьного поезда с вокзала Кингс-Кросс.", 6, "Чтобы попасть на платформу, Гарри разгоняет тележку и бежит прямо на барьер."],
  ["house", "Факультет", "Школьное сообщество со своей гостиной, традициями и зачётом очков.", 7, "В Большом зале у каждого факультета свой стол."],
  ["sorting", "Распределяющая шляпа", "Шляпа, которая называет качества ученика и определяет факультет.", 7, "Учитывает и черты, и просьбу Гарри."],
  ["seeker", "Ловец", "Игрок в квиддич, задача которого — поймать снитч.", 10, "Оливер Вуд объясняет Гарри правила игры."],
  ["cloak", "Мантия-невидимка", "Под этой тканью человек становится невидимым.", 12, "Гарри получает её на Рождество и пробует ночью."],
  ["mirror", "Зеркало Еиналеж", "Зеркало, показывающее глубочайшее желание смотрящего.", 12, "Гарри видит родных, Рон — себя с двумя кубками."],
  ["stone", "Философский камень", "В романе превращает металл в золото и позволяет приготовить эликсир жизни.", 13, "Друзья читают о Николасе Фламеле."],
  ["forest", "Запретный лес", "Лес у замка, куда ученикам запрещено ходить самостоятельно.", 15, "В наказание за ночные вылазки четверо учеников отправляются туда вместе с Хагридом."],
  ["potions", "Зелья", "В комнате между двумя стенами огня стоят семь бутылочек с разным содержимым.", 16, "Гермиона сопоставляет подсказки со взаимным расположением бутылочек."],
]

export const harryPotterBookEducation: ClassicEducation = {
  study: harryPotterBookStudy,
  glossary: words.map(([id, term, meaning, index, context]) => ({
    id,
    term,
    meaning,
    context: `Глава ${index}. ${context}`,
    unlockedAt: chapter(index),
    source: source(index),
  })),
  creationStory: [
    {
      id: "edition",
      title: "Первая книга о Гарри",
      body: "Первую книгу о Гарри Поттере выпустило британское издательство Bloomsbury в 1997 году. В ней 17 глав. В Листории у романа и его экранизации отдельные закладки.",
      unlockedAt: chapter(1),
      source: { label: "О книгах на официальном сайте Harry Potter", url: "https://www.harrypotter.com/discover/books" },
    },
  ],
  eraGuide: [
    {
      id: "ordinary",
      title: "Странное в привычном",
      body: "Вернон замечает кошку с картой, а потом убеждает себя, что ему показалось. Посчитайте, сколько раз за день ему приходится искать подобные объяснения.",
      unlockedAt: chapter(1),
      source: source(1),
    },
    {
      id: "school",
      title: "Школа и выбор",
      body: "Старшекурсники знают, что ждёт новичков в Большом зале. Гарри и Рон успевают вообразить куда более страшную проверку. Кто подогрел их тревогу?",
      unlockedAt: chapter(7),
      source: source(7),
    },
    {
      id: "suspicion",
      title: "Подозрение",
      body: "Пока Гарри пытается удержаться на метле, мы следим за происходящим глазами его друзей. Кого из зрителей Гермиона ищет в бинокль?",
      unlockedAt: chapter(11),
      source: source(11),
    },
    {
      id: "reread-era",
      title: "Повторное чтение",
      body: "Прочтите эпизод на трибунах ещё раз. На этот раз следите за Квирреллом с момента, когда Гермиона встаёт с места.",
      unlockedAt: chapter(17),
      source: source(17),
    },
  ],
  psychPortraits: [],
  essays: [],
  stanzaLesson: null,
  activities: [
    {
      id: "detail",
      kind: "notice",
      title: "Как странное становится заметным",
      prompt: "Запишите одну из странностей по дороге на работу так, как Вернон рассказал бы о ней жене. О чём он предпочёл бы умолчать?",
      unlockedAt: chapter(1),
    },
    {
      id: "hypothesis",
      kind: "argue",
      title: "Свидетельство и догадка",
      prompt: "Опишите трибуну так, словно смотрите в бинокль. Что пришлось убрать из рассказа Гермионы?",
      unlockedAt: chapter(11),
    },
    {
      id: "mirror-compare",
      kind: "compare",
      title: "Два отражения",
      prompt: "Вспомните разговор в поезде о братьях Рона. Какая деталь помогает понять его отражение?",
      unlockedAt: chapter(12),
    },
    {
      id: "reread-task",
      kind: "form",
      title: "Перечитать матч",
      prompt: "Восстановите путь Гермионы по трибуне. В какой момент она на самом деле помогла Гарри?",
      unlockedAt: chapter(17),
    },
  ],
  compositionStudio: {
    intro: "Выберите эпизод и сформулируйте мысль, с которой можно поспорить. Какие две детали помогут вам её защитить?",
    prompts: [
      {
        id: "choice",
        title: "Что решает просьба Гарри?",
        schoolQuestion: "Как Гарри участвует в выборе факультета?",
        scaffold: [
          "Сформулируйте тезис о выборе Гарри.",
          "Приведите две детали из разговора со Шляпой и дороги в школу.",
          "Подумайте, могла ли Шляпа решить так же без просьбы.",
          "Уточните вывод с учётом возражения.",
        ],
        unlockedAt: chapter(7),
      },
      {
        id: "friendship",
        title: "Дружба после тролля",
        schoolQuestion: "Почему дружба троих начинается именно на Хэллоуин?",
        scaffold: [
          "Вспомните, из-за чего Гермиона пропускает праздничный ужин.",
          "Вспомните, кто первым заметил отсутствие Гермионы и почему за ней пошли вдвоём.",
          "Объясните, зачем Гермиона обманывает преподавателей.",
          "Сформулируйте вывод о начале дружбы.",
        ],
        unlockedAt: chapter(10),
      },
      {
        id: "skills",
        title: "Ключ, шахматы и зелья",
        schoolQuestion: "В какой момент каждому из друзей приходится уступить другому право решать?",
        scaffold: [
          "Назовите умение Рона и умение Гермионы.",
          "Покажите, где каждому приходится довериться другому.",
          "Разберите решение Рона пожертвовать своей фигурой.",
          "Объясните, почему через чёрное пламя идёт Гарри.",
        ],
        unlockedAt: chapter(16),
      },
      {
        id: "trust",
        title: "Почему догадка кажется убедительной?",
        schoolQuestion: "Почему мы так долго разделяем подозрения Гарри?",
        scaffold: [
          "Назовите приём, который делает догадку правдоподобной.",
          "Сопоставьте матч с объяснением в последней главе.",
          "Приведите деталь, которая не укладывается в ваш тезис.",
          "Сделайте вывод о том, как ограниченная точка зрения влияет на чтение.",
        ],
        unlockedAt: chapter(17),
      },
    ],
  },
  quiz: {
    id: "harry-book-facts",
    requiresFinished: true,
    title: "Вспомнить первый год",
    intro: "Восемь вопросов о первом учебном годе. После каждого ответа можно свериться с эпизодом из книги.",
    questions: [
      {
        id: "arrival",
        prompt: "Как первокурсники добираются от берега до замка?",
        options: ["На мётлах", "На лодках", "В каретах"],
        correctIndex: 1,
        why: "Хагрид рассаживает ребят по лодкам, не больше четырёх в каждую. Ни мётлы, ни кареты для переправы не нужны.",
      },
      {
        id: "ron",
        prompt: "Кем видит себя Рон в зеркале?",
        options: ["Игроком сборной Англии", "Учителем полётов", "Старостой школы и капитаном команды"],
        correctIndex: 2,
        why: "У Рона значок старосты и два кубка. Он всё ещё ученик, но уже сумел отличиться и в школе, и на поле.",
      },
      {
        id: "potions",
        prompt: "Кто решает задачу с семью бутылочками?",
        options: ["Гермиона", "Рон", "Гарри"],
        correctIndex: 0,
        why: "Рон остался у шахматной доски. Гермиона вычисляет, какое зелье позволит Гарри пройти вперёд, а ей самой вернуться.",
      },
      {
        id: "stone",
        prompt: "Где оказывается камень, когда Гарри смотрит в зеркало?",
        options: ["В раме зеркала", "В кармане Гарри", "В руке Квиррелла"],
        correctIndex: 1,
        why: "Отражение прячет камень в карман, и Гарри чувствует его тяжесть. Квиррелл так и не смог получить камень от зеркала.",
      },
      {
        id: "letters-q",
        prompt: "Что написано на первом конверте рядом с адресом Гарри?",
        options: ["Чулан под лестницей", "Самая маленькая спальня", "Комната номер 17"],
        correctIndex: 0,
        why: "Сначала Гарри живёт в чулане. Спальня появляется на конверте после переселения, а номер комнаты — когда семья уезжает в гостиницу.",
      },
      {
        id: "boats",
        prompt: "Что Гарри и Гермиона забывают на башне после отправки Норберта?",
        options: ["Ящик для дракона", "Письмо Чарли", "Мантию-невидимку"],
        correctIndex: 2,
        why: "Друзья Чарли забирают ящик с драконом. Письмо раньше попало к Малфою вместе с книгой. Без мантии ребят замечает Филч.",
      },
      {
        id: "snitch",
        prompt: "Как Гарри поймал снитч в первом матче?",
        options: ["Зажал в ладони", "Едва не проглотил", "Поймал рукавом"],
        correctIndex: 1,
        why: "Гарри падает на поле и выплёвывает золотой мячик на ладонь. Снитч попал ему в рот.",
      },
      {
        id: "quirrell",
        prompt: "Чьи очки в конце пира вывели Гриффиндор вперёд?",
        options: ["Гарри", "Гермионы", "Невилла"],
        correctIndex: 2,
        why: "После наград Гермионе, Рону и Гарри у двух факультетов поровну очков. Ещё десять Невилл получает за смелость возразить друзьям.",
      },
    ],
  },
}

