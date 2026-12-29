import type { Bookmark, World } from "@/lib/types"

const after = (): Bookmark => ({
  kind: "timecode",
  seconds: 116 * 60,
  label: "Фильм просмотрен",
})

const unlockedAt = after()

const cast = [
  { id: "louise", name: "Луиза Бэнкс", role: "На встречу с пришельцами лингвист берёт белую доску. Вскоре Луиза снимает защитный костюм. Ей важно, чтобы собеседники по ту сторону перегородки видели её лицо.", motif: "quill" },
  { id: "ian", name: "Иэн Доннелли", role: "Физик даёт гептаподам прозвища Эбботт и Костелло. Позже Иэн замечает то, что ускользнуло от остальных, когда они разглядывали знаки. Он измеряет пустоты между ними.", motif: "spectacles" },
  { id: "weber", name: "Полковник Вебер", role: "Вебер приезжает к Луизе с записью чужой речи. Ему нужен перевод, а она просит встречи с теми, кто издаёт эти звуки. Вскоре за ней прилетает военный вертолёт.", motif: "hat" },
  { id: "halpern", name: "Агент Халперн", role: "Агент ЦРУ при группе в Монтане. Халперн вслушивается в перехваченные переговоры и пытается понять, что узнали команды в других странах.", motif: "mask" },
  { id: "shang", name: "Генерал Шан", role: "Китайский генерал готов отдать приказ об атаке. Его останавливает звонок женщины, с которой он впервые встретится лицом к лицу только через полтора года.", motif: "crown" },
  { id: "heptapod", name: "Гептаподы", role: "В тумане за прозрачной стеной проступают две огромные фигуры. Один взмах конечности оставляет в воздухе чернильное кольцо. Луизе и Иэну предстоит научиться его читать.", motif: "wing" },
] as const

export const arrivalWorld: World = {
  workId: "arrival",
  atmosphere: { imageSrc: "/places/arrival/header.webp", tint: "#1a2a24", glow: "rgba(140, 150, 120, .16)" },
  layerLabels: {
    chronology: "Как всё происходило",
    "film-order": "Как это показано в фильме",
  },
  characters: cast.map(({ id, name, role, motif }) => ({
    id,
    name,
    role,
    unlockedAt,
    portrait: {
      description: role,
      imageSrc: `/portraits/arrival/${id}.webp`,
      accent: "mist" as const,
      motif,
    },
  })),
  relations: [
    { from: "louise", to: "ian", relation: "Иэн читает вслух отрывок из книги Луизы о языке и тут же с ней спорит. Много позже, когда Ханна попросит назвать научный термин, мама посоветует ей позвонить папе.", unlockedAt },
    { from: "louise", to: "weber", relation: "Вебер хочет спросить, зачем пришельцы здесь. Луиза пишет вопрос на доске и разбирает его по словам. К концу разговора полковник разрешает ей продолжать занятия по её плану.", unlockedAt },
    { from: "louise", to: "halpern", relation: "Халперн хочет знать, чем грозит полученное сообщение. Луиза не уверена даже в том, кто кому что предлагает. Чтобы это выяснить, ей нужно вернуться на корабль.", unlockedAt },
    { from: "louise", to: "heptapod", relation: "Сначала Луиза показывает на себя и пишет «человек». При следующем знакомстве она пишет своё имя. В ответ появляются два разных знака.", unlockedAt },
    { from: "ian", to: "heptapod", relation: "Иэн предлагает назвать гостей в честь комедийного дуэта. С этого момента в разговоре учёных можно различить двух собеседников и заметить, когда один из них не приходит.", unlockedAt },
    { from: "weber", to: "halpern", relation: "После взрыва Вебер готовит лагерь к эвакуации. Халперн всё ещё пытается понять, кому выгодно, чтобы учёные из разных стран обменялись данными.", unlockedAt },
    { from: "louise", to: "shang", relation: "На приёме Шан благодарит Луизу за звонок. Она удивлена, ведь у неё нет его личного номера. Генерал достаёт телефон и показывает ей экран.", unlockedAt },
  ],
  places: [
    { id: "lecture-hall", name: "Аудитория", note: "Луиза начинает лекцию перед несколькими студентами. Один из них просит включить новости. Теперь и преподавательница, и студенты смотрят в одну сторону.", unlockedAt, imageSrc: "/places/arrival/lecture-hall.webp" },
    { id: "field-camp", name: "Лагерь в Монтане", note: "С вертолёта видна целая россыпь палаток у подножия гор. Когда из тумана выплывает неподвижный корабль, лагерь вдруг кажется крошечным.", unlockedAt, imageSrc: "/places/arrival/field-camp.webp" },
    { id: "contact-chamber", name: "У перегородки", note: "Из темноты люди смотрят в освещённый туман. Луиза подходит вплотную к перегородке и прижимает к ней ладонь. С другой стороны ей отвечают.", unlockedAt, imageSrc: "/places/arrival/contact-chamber.webp" },
    { id: "linguistics-desk", name: "Стол лингвистов", note: "На листах рядом лежат десятки почти одинаковых колец. Попробуйте выбрать два и проследить, где край линии распадается на тонкие брызги.", unlockedAt, imageSrc: "/places/arrival/linguistics-desk.webp" },
    { id: "lakeside-house", name: "Дом у воды", note: "Сначала за большими окнами видна только вода. В доме пройдут годы жизни Ханны, а на экране от первого объятия до прощания с дочерью пройдёт всего несколько минут.", unlockedAt, imageSrc: "/places/arrival/lakeside-house.webp" },
    { id: "ship-passage", name: "Вход в корабль", note: "Подъёмник останавливается под тёмным проходом. Чтобы идти дальше, нужно оттолкнуться от платформы и приземлиться на то, что секунду назад казалось стеной.", unlockedAt, imageSrc: "/places/arrival/ship-passage.webp" },
  ],
  timeline: [
    { id: "chronology-arrival", axis: "chronology", label: "В двенадцати точках Земли появляются корабли. Вебер приглашает Луизу в Монтану.", characterIds: ["louise","weber"], placeIds: ["lecture-hall","field-camp"], unlockedAt },
    { id: "chronology-sessions", axis: "chronology", label: "Луиза и Иэн знакомятся с двумя гептаподами и начинают собирать словарь.", characterIds: ["louise","ian","heptapod"], placeIds: ["ship-passage","contact-chamber","linguistics-desk"], unlockedAt },
    { id: "chronology-crisis", axis: "chronology", label: "В переводе появляется слово «оружие». Страны прекращают обмен данными.", characterIds: ["louise","halpern","weber","shang"], placeIds: ["field-camp"], unlockedAt },
    { id: "chronology-blast", axis: "chronology", label: "Солдаты закладывают бомбу. Перед взрывом гептаподы успевают передать множество знаков.", characterIds: ["heptapod","louise","ian"], placeIds: ["contact-chamber"], unlockedAt },
    { id: "chronology-fraction", axis: "chronology", label: "Иэн находит в послании подсказку. У группы в Монтане лишь одна двенадцатая целого.", characterIds: ["ian","louise"], placeIds: ["linguistics-desk"], unlockedAt },
    { id: "chronology-gift", axis: "chronology", label: "Луиза встречается с Костелло без Иэна и узнаёт, зачем прилетели гептаподы.", characterIds: ["louise","heptapod"], placeIds: [], unlockedAt },
    { id: "chronology-call", axis: "chronology", label: "Луиза звонит Шану. Китай отменяет удар и соглашается поделиться данными.", characterIds: ["louise","shang"], placeIds: ["field-camp"], unlockedAt },
    { id: "chronology-reception", axis: "chronology", label: "Через полтора года Шан показывает Луизе свой номер и шепчет последние слова жены.", characterIds: ["shang","louise"], placeIds: [], unlockedAt },
    { id: "chronology-choice", axis: "chronology", label: "У Луизы и Иэна рождается Ханна. Спустя годы редкая болезнь уносит её жизнь.", characterIds: ["louise","ian"], placeIds: ["lakeside-house"], unlockedAt },
    { id: "screen-opening", axis: "film-order", label: "За несколько минут мы видим, как Луиза впервые берёт дочь на руки и как прощается с ней.", characterIds: ["louise"], placeIds: ["lakeside-house"], unlockedAt },
    { id: "screen-camp", axis: "film-order", label: "Из почти пустой аудитории мы вслед за Луизой попадаем в лагерь и на корабль.", characterIds: ["louise","ian","weber","heptapod"], placeIds: ["lecture-hall","field-camp","ship-passage","contact-chamber"], unlockedAt },
    { id: "screen-pressure", axis: "film-order", label: "Пока учёные спорят о переводе, к Луизе всё чаще возвращаются образы девочки.", characterIds: ["louise","ian","halpern"], placeIds: ["linguistics-desk"], unlockedAt },
    { id: "screen-term", axis: "film-order", label: "Ханна ищет слово для игры, в которой выигрывают обе стороны. Подсказку даёт разговор Иэна с военными.", characterIds: ["louise","ian"], placeIds: ["lakeside-house","field-camp"], unlockedAt },
    { id: "screen-reveal", axis: "film-order", label: "Луиза спрашивает Костелло, кто эта девочка. Впервые становится ясно, что сама Луиза ещё не знает Ханну.", characterIds: ["louise","heptapod"], placeIds: [], unlockedAt },
    { id: "screen-phone", axis: "film-order", label: "Звонок из лагеря и приём через полтора года чередуются. Шан подсказывает Луизе, что сказать ему самому.", characterIds: ["louise","shang"], placeIds: ["field-camp"], unlockedAt },
    { id: "screen-end", axis: "film-order", label: "После отбытия кораблей мы снова видим дом у воды. Теперь слышно, что Луиза отвечает на предложение Иэна завести ребёнка.", characterIds: ["louise","ian"], placeIds: ["lakeside-house"], unlockedAt },
  ],
  confusionNodes: [
    { id: "first-question", title: "Зачем Луиза разбирает вопрос Вебера по словам?", summary: "Военным нужен ответ на простой вопрос о цели визита. Луиза останавливается уже на слове «вы». К кому оно относится? К одному существу за перегородкой, к обоим или ко всем, кто прилетел на Землю? И даже если гости поймут вопрос, людям ещё предстоит выучить достаточно слов, чтобы понять ответ.", discussionQuestion: "Как бы вы показали разницу между «ты» и «вы» без переводчика?", imageSrc: "/places/arrival/lecture-hall.webp", unlockedAt },
    { id: "language-time", title: "Почему у знака нет начала?", summary: "Чтобы написать фразу по кругу и свести края, приходится заранее знать, как она закончится. Похожим образом Луиза начинает воспринимать собственную жизнь. Она слышит голос дочери задолго до её рождения. Так в фильме обыграна мысль, что язык влияет на мышление. Возможность видеть будущее остаётся фантастическим допущением.", discussionQuestion: "Где вы впервые заподозрили, что Луиза видит больше, чем её коллеги?", imageSrc: "/places/arrival/linguistics-desk.webp", unlockedAt },
    { id: "weapon-gift", title: "Кто кому предлагает оружие?", summary: "В переводе два слова. Военные слышат в них угрозу, а у Луизы остаются два вопроса. Различают ли гости оружие и инструмент? И кто должен что-то предложить, люди или гептаподы? Только после встречи с Костелло Луиза понимает, что пришельцы делятся с людьми своим языком. Через три тысячи лет им самим понадобится помощь.", discussionQuestion: "Какой вопрос вы задали бы гостям, прежде чем передать перевод другим странам?", imageSrc: "/places/arrival/contact-chamber.webp", unlockedAt },
    { id: "shang-call", title: "Откуда у Луизы номер генерала Шана?", summary: "В лагере Луиза берёт спутниковый телефон. В этот же момент она видит приём, который состоится через полтора года. Там Шан показывает ей свой личный номер и повторяет последние слова жены. Луиза произносит их в трубку. Шан вспоминает разговор, который Луиза в лагере ещё только ведёт.", discussionQuestion: "Как меняется смысл сцены, если мысленно убрать из неё кадры приёма?", imageSrc: "/places/arrival/field-camp.webp", unlockedAt },
    { id: "louise-choice", title: "Что Иэн узнаёт позже Луизы?", summary: "Когда Иэн предлагает завести ребёнка, Луиза уже знает, как мало лет проживёт их дочь. Она соглашается. В разговоре с Ханной Луиза вспоминает, как рассердился её отец, когда узнал правду. Мы слышим об этом от Луизы. Самого разговора родителей фильм нам не показывает.", discussionQuestion: "В какой момент, по-вашему, Луизе стоило рассказать Иэну о том, что она видит?", imageSrc: "/places/arrival/lakeside-house.webp", unlockedAt },
    { id: "memory-future", title: "Почему первые минуты похожи на воспоминание?", summary: "Сначала мы видим жизнь Ханны, затем Луиза одна идёт на лекцию. Легко решить, что её молчание и пустой дом говорят о пережитой утрате. Но на корабле Луиза спрашивает, кто эта девочка. При втором просмотре особенно заметно, что в прологе никто не называет дату.", discussionQuestion: "Что в облике или поведении Луизы вы теперь объяснили бы иначе?", imageSrc: "/places/arrival/lakeside-house.webp", unlockedAt },
    { id: "science-boundary", title: "Как Иэн получает одну двенадцатую?", summary: "Иэн сравнивает площадь знаков с пустым пространством между ними. Получается одна двенадцатая. На Земле двенадцать кораблей. Отсюда его догадка, что командам придётся сложить свои части послания. Сама дробь ещё не доказывает, что гостям можно доверять. Из неё можно сделать и другой вывод, будто у приза двенадцать претендентов.", discussionQuestion: "Что убедило бы вас поделиться своей частью с остальными?", imageSrc: "/places/arrival/linguistics-desk.webp", unlockedAt },
  ],
  understandingCheck: {
    unlockedAt,
    questions: [
      { id: "contact-start", kind: "observation", correctId: "concepts", topicId: "first-question", title: "Что Луиза пишет на доске, когда впервые показывает её гептаподам?", options: [
        { id: "weapons", text: "Своё имя", feedback: "Имя появляется позже, когда Луиза снимает защитный костюм." },
        { id: "concepts", text: "Слово «человек»", feedback: "Луиза указывает на себя и произносит написанное вслух. Гептапод отвечает знаком." },
        { id: "math", text: "Вопрос о цели визита", feedback: "Этот вопрос Луиза разбирает на доске перед Вебером. До него ещё далеко." },
      ] },
      { id: "language-claim", kind: "observation", correctId: "film-rule", topicId: "shang-call", title: "Что Луиза узнаёт на приёме через полтора года?", options: [
        { id: "film-rule", text: "Личный номер Шана и последние слова его жены", feedback: "Обе детали сообщает ей сам Шан. Они понадобятся Луизе во время звонка из лагеря." },
        { id: "proven", text: "Что однажды гептаподам понадобится помощь людей", feedback: "О будущей помощи говорит Костелло. Шан вспоминает решение, которое принял после звонка." },
        { id: "none", text: "Какую часть послания получила группа в Монтане", feedback: "Долю вычисляет Иэн ещё в лагере. На приёме речь идёт о личном разговоре." },
      ] },
      { id: "weapon-word", kind: "observation", correctId: "context", topicId: "weapon-gift", title: "Почему Луиза просит о новой встрече после перевода про оружие?", options: [
        { id: "attack", text: "Две команды получили разные рисунки одного предмета", feedback: "Учёные спорят о значении слов. Рисунка предмета, который можно было бы опознать, у них нет." },
        { id: "typo", text: "Один из гептаподов отказывается отвечать", feedback: "Ответ уже получен. Луизу тревожит, насколько точно люди его поняли." },
        { id: "context", text: "Неясно, что именно предлагают и кто должен это дать", feedback: "Луиза допускает, что речь об инструменте или даже о просьбе к людям." },
      ] },
      { id: "choice-fact", kind: "observation", correctId: "knowing", topicId: "louise-choice", title: "О чём Луиза рассказывает Ханне, когда та спрашивает об отце?", options: [
        { id: "blind", text: "О споре родителей из-за звонка в Китай", feedback: "Иэн помогает Луизе позвонить. В беседе с дочерью она вспоминает другой разговор." },
        { id: "knowing", text: "О том, как отец отреагировал на её знание будущего", feedback: "По словам Луизы, он рассердился и счёл её решение ошибкой." },
        { id: "forced", text: "О решении отца отказаться от работы с гептаподами", feedback: "Иэн остаётся в группе до конца операции. Ханна спрашивает о том, что произошло в семье." },
      ] },
      { id: "time-reflection", kind: "reflection", topicId: "memory-future", title: "Как на вас подействовало возвращение к сценам с Ханной?", options: [
        { id: "reread", text: "Я почувствовал(а) утрату ещё острее", feedback: "Можно вернуться к первому объятию. Теперь вы знаете, что Луиза уже видела и последнее." },
        { id: "both", text: "Я заметил(а), сколько в этих сценах радости", feedback: "Вспомните, как Ханна придумывает название для передачи о работе родителей. Какое мгновение вам хочется сохранить?" },
        { id: "uncertain", text: "Я больше думал(а) об Иэне", feedback: "При пересмотре попробуйте проследить, что в каждой сцене известно ему." },
      ] },
      { id: "science-reflection", kind: "reflection", topicId: "science-boundary", title: "Вы бы передали другим командам свою часть послания?", options: [
        { id: "layers", text: "Да, сразу после расчёта Иэна", feedback: "Что в его объяснении убедило вас рискнуть первыми?" },
        { id: "images", text: "Только в обмен на чужую часть", feedback: "Какой первый шаг показал бы обеим сторонам, что обмен честный?" },
        { id: "ethics", text: "Сначала задал(а) бы ещё один вопрос гостям", feedback: "С какого слова вы начали бы этот разговор после спора об оружии?" },
      ] },
    ],
  },
}

export const arrivalSources = [
  { label: "Фильм «Прибытие» · Paramount", url: "https://www.paramount.com/movies/arrival" },
  { label: "Съёмочный сценарий Эрика Хайссерера (вспомогательный; приоритет у фильма)", url: "https://assets.scriptslug.com/live/pdf/scripts/arrival-2016.pdf" },
] as const
