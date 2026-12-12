import "server-only"
import type { LiteraryStudy, StudyScene, StudySource } from "@/lib/literary-study"

const ch = (index: number) => ({ kind: "chapter" as const, index, label: `Глава ${index}` })
const pushkin = (chapter: number): StudySource => ({ label: `А. С. Пушкин · глава ${chapter} · РВБ`, url: `https://rvb.ru/pushkin/01text/04onegin/01onegin/0836-0${chapter}.htm` })
const bulgakov = (chapter: number): StudySource => ({ label: `М. А. Булгаков · глава ${chapter}`, url: `https://m-bulgakov.ru/sochineniya/master-i-margarita-okonchatelnaya-redakciya/p${chapter}` })
const lotman: StudySource = { label: "Ю. М. Лотман · Комментарий, 1995 · с. 654–657", url: "https://feb-web.ru/feb/pushkin/critics/lot/lot-472-.htm?cmd=p" }
const belinsky: StudySource = { label: "В. Г. Белинский · Статья восьмая, 1844", url: "https://ru.wikisource.org/wiki/Сочинения_Александра_Пушкина._Статья_восьмая_(Белинский)/Версия_2" }
const peaceSource: StudySource = { label: "Г. А. Лесскис, К. Н. Атарова · Москва — Ершалаим · «Покой»", url: "https://m-bulgakov.ru/publikacii/moskva-ershalaim-putevoditel-po-romanu-bulgakova-master-i-margarita/p291" }
const initiationSource: StudySource = { label: "И. Белобровцева, С. Кульюс · Комментарий · раздел 3", url: "https://m-bulgakov.ru/publikacii/roman-m-bulgakova-master-i-margarita-kommentariy/p13" }

const dreamDetails = [
  { id: "dream-night", file: "dream-01-night", title: "Ночь перед сном", observation: "Святочные гадания и тревога подготавливают сон Татьяны. В строфе X она засыпает с зеркалом под подушкой.", locator: "V, X–XI", alt: "Татьяна в светлом платье у зимнего окна; свеча и зеркало на столе.", details: [{ label: "Зеркало", x: 52, y: 72, note: "В тексте зеркало оказывается под подушкой. На иллюстрации оно ещё на столе: это художественное соединение предшествующих сну мгновений." }, { label: "Зимнее окно", x: 25, y: 25, note: "Зимний пейзаж возвращается уже внутри сна. Отметьте, как знакомое пространство становится тревожным." }] },
  { id: "dream-bridge", file: "dream-02-bridge", title: "Две жердочки над потоком", observation: "Медведь протягивает лапу, и Татьяна переходит через ручей. Затем он преследует её и несёт в лесную хижину. Помощь здесь соседствует со страхом.", locator: "V, XI–XV", alt: "Татьяна переходит тёмный ручей по двум обледенелым жердям, опираясь на лапу медведя.", details: [{ label: "Переправа", x: 57, y: 77, note: "Текст называет две жердочки, склеенные льдиной. Узкая опора усиливает ощущение неуверенности." }, { label: "Лапа медведя", x: 41, y: 48, note: "Он помогает перейти воду. Но этим его роль не исчерпывается: дальше начинается погоня. Не превращайте эпизод в однозначную эмблему доброты." }] },
  { id: "dream-feast", file: "dream-03-feast", title: "Пир несоединимого", observation: "Татьяна видит чудовищных гостей. Их облики соединяют части людей, зверей и предметов; шум пира напоминает и праздник, и похороны.", locator: "V, XVI–XVII", alt: "Свечной пир гротескных существ: рогатая морда, петушиная голова, ведьма и скелет.", details: [{ label: "Несочетаемые части", x: 24, y: 35, note: "Найдите у Пушкина конкретные сочетания частей тела. Иллюстрация выбирает несколько образов, а не воспроизводит весь перечень." }, { label: "Праздничный стол", x: 60, y: 58, note: "Пир выглядит узнаваемо, хотя гости невозможны. Эта встреча обычного и страшного помогает увидеть гротеск." }] },
  { id: "dream-host", file: "dream-04-host", title: "Жест хозяина", observation: "Среди гостей Татьяна узнаёт Онегина. Он подаёт знаки, а пирующие повторяют его движения и подчиняются ему.", locator: "V, XVIII–XX", alt: "Онегин во главе фантастического пира поднимает руку, Татьяна стоит у дверного проёма.", details: [{ label: "Поднятая рука", x: 47, y: 37, note: "В тексте меняется не только настроение гостей: их поведение зависит от знаков хозяина. Проверьте глаголы вокруг фигуры Онегина." }] },
  { id: "dream", file: "dream-05-knife", title: "Резкий обрыв сна", observation: "Во сне появляются Ольга и Ленский. Вспыхивает спор, Онегин берёт нож, Ленский падает. Татьяна просыпается.", locator: "V, XXI", alt: "Символическая композиция сна: нож на переднем плане, тёмные фигуры и падающий поэт; без изображения раны.", details: [{ label: "Нож", x: 37, y: 68, note: "Это деталь самого сна в главе V. Её связь с последующими событиями обсуждается только после главы VI." }] },
  { id: "dream-morning", file: "dream-06-morning", title: "Книга не даёт ответа", observation: "Утром Татьяна, ещё в постели, читает сонник Мартына Задеки. Она ищет отдельные слова, но не может сложить из них понятный смысл сна.", locator: "V, XXII–XXIV", alt: "Утренний свет в спальне: Татьяна сидит в постели с раскрытым сонником.", details: [{ label: "Сонник", x: 58, y: 69, note: "Героиня ищет готовый ключ к сновидению. Отсутствие ясного ответа оставляет пространство и для её тревоги, и для читательского вопроса." }] },
]

export function addSchoolStudyDetails(studies: Record<string, LiteraryStudy>) {
  const onegin = studies["eugene-onegin"]
  const master = studies["master-and-margarita"]
  for (const study of [onegin, master]) for (const parallel of study.parallels) {
    // Only the public question and one open side are sent before the later chapter.
    parallel.unlockedAt = ch(Math.min(parallel.a.chapter, parallel.b.chapter))
  }
  const letters = onegin.parallels.find(item => item.id === "letters")!
  Object.assign(letters.a, { source: pushkin(3), quote: { text: "Я к вам пишу — чего же боле?\nЧто я могу еще сказать?\nТеперь, я знаю, в вашей воле\nМеня презреньем наказать.", focus: "в вашей воле", locator: "Глава III · письмо Татьяны · начало" } })
  Object.assign(letters.b, { source: pushkin(8), quote: { text: "Но так и быть: я сам себе\nПротивиться не в силах боле;\nВсе решено: я в вашей воле\nИ предаюсь моей судьбе.", focus: "в вашей воле", locator: "Глава VIII · письмо Онегина · конец" } })
  const capitals = onegin.parallels.find(item => item.id === "two-capitals")!
  Object.assign(capitals.a, { source: pushkin(1), quote: { text: "Как dandy лондонский одет —\nИ наконец увидел свет.", focus: "увидел свет", locator: "Глава I · строфа IV" } })
  Object.assign(capitals.b, { source: pushkin(8), quote: { text: "Она была нетороплива,\nНе холодна, не говорлива,\nБез взора наглого для всех,\nБез притязаний на успех,", focus: "Без притязаний", locator: "Глава VIII · строфа XIV · отрывок" } })
  onegin.scenes = [onegin.scenes[0], ...dreamDetails.map(item => ({
    id: item.id, title: item.title, chapter: 5, unlockedAt: ch(5), sequence: "tatiana-dream",
    imageSrc: `/places/eugene-onegin/${item.file}.webp`, imageAlt: item.alt, imageWidth: 1440, imageHeight: 1080,
    observation: item.observation, details: item.details,
    interpretation: item.id === "dream" ? "После шестой главы можно сопоставить насилие во сне с дуэлью. Это связь образов, а не точный перечень предсказаний: оружие и обстоятельства различаются." : "После главы VI можно вернуться к сну как к целому. Фольклорные образы, тревога героини и композиционные переклички допускают несколько уровней прочтения; отдельный символ не служит готовой разгадкой.",
    interpretationChapter: 6, source: { ...pushkin(5), label: `Пушкин · ${item.locator} · РВБ` },
  } satisfies StudyScene)), ...onegin.scenes.filter(item => ["duel", "study"].includes(item.id))]
  onegin.debates.push({ id: "dream-readings", question: "Сон: обрядовые образы или личная тревога?", unlockedAt: ch(6), positions: [
    { label: "Фольклорный слой", argument: "Лотман рассматривает переправу и медведя в двойном контексте: свадебные смыслы соседствуют с угрозой, границей и гибелью. Поэтому один образ не даёт однозначной разгадки.", attribution: lotman },
    { label: "Психологический слой", argument: "В том же комментарии сон связан с душевным состоянием Татьяны и предшествующим объяснением в саду. Эти ракурсы дополняют друг друга: культурный язык образов передаёт личную тревогу.", attribution: lotman },
  ], prompt: "Выберите одну деталь сна. Что объясняет каждый ракурс и чего он пока не объясняет?", source: pushkin(5) })
  onegin.debates.push({ id: "belinsky-hero", question: "Как критик связывает эгоизм Онегина с его страданием?", unlockedAt: ch(8), positions: [
    { label: "Эгоизм и способность чувствовать", argument: "Белинский не считает Онегина бесчувственным: он соединяет его эгоизм с внутренним страданием и неудовлетворённостью доступной жизнью.", attribution: belinsky },
    { label: "Проверка читателя", argument: "Редакционный вопрос: объяснение характером и воспитанием не заменяет оценки конкретных решений. Сопоставьте взгляд критика с одним поступком героя и сохраните своё возражение." },
  ], prompt: "Где прочтение Белинского помогает вам увидеть героя сложнее? Какая сцена требует дополнительного объяснения?", source: pushkin(8) })

  const conversations = master.parallels.find(item => item.id === "two-conversations")!
  Object.assign(conversations.a, { quote: { text: "И доказательств никаких не требуется", focus: "доказательств", locator: "Глава 1 · реплика неизвестного перед рассказом" } })
  Object.assign(conversations.b, { quote: { text: "Истина прежде всего в том, что у тебя болит голова", focus: "у тебя болит голова", locator: "Глава 2 · начало ответа Иешуа, отрывок" } })
  master.parallels.push({ id: "hands-and-responsibility", title: "Жест и ответственность", question: "Как внешний жест связан с попыткой отстраниться от решения? Это литературное сопоставление: Иешуа у Булгакова не тождествен евангельскому Иисусу.", unlockedAt: ch(2),
    a: { label: "Пилат у Булгакова", chapter: 2, observation: "Движение рук появляется внутри личного разговора. Сравнение вводится рассказчиком; публичного обряда с водой в этой сцене нет.", source: bulgakov(2), quote: { text: "а руки потер, как бы обмывая их", focus: "как бы обмывая", locator: "Глава 2 · жест Пилата, отрывок" } },
    b: { label: "Евангелие от Матфея", chapter: 2, observation: "Жест совершается перед народом и сопровождается заявлением о невиновности. Сопоставляйте устройство сцен, не подменяя одним текстом другой.", source: { label: "Мф. 27:24 · Синодальный перевод", url: "https://azbyka.ru/biblia/?Mt.27:24" }, quote: { text: "взял воды и умыл руки перед народом, и сказал: невиновен я в крови Праведника Сего", focus: "умыл руки", locator: "Евангелие от Матфея · 27:24 · отрывок" } },
  })
  const power = master.parallels.find(item => item.id === "word-and-power")!
  Object.assign(power.a, { quote: { text: "власть является насилием", focus: "насилием", locator: "Глава 2 · Иешуа пересказывает свой разговор, отрывок" } })
  Object.assign(power.b, { quote: { text: "Я впервые попал в мир литературы", focus: "мир литературы", locator: "Глава 13 · рассказ Мастера, отрывок" } })
  for (const [id, file, alt] of [
    ["flight", "flight-1930s", "Маргарита в тёмной шали летит над невысокими ночными кварталами Москвы; вдали Кремль."],
    ["ball", "ball-candles", "Художественный образ бала: женщина с тяжёлым ожерельем на лестнице огромного зала со свечами."],
  ]) Object.assign(master.scenes.find(item => item.id === id)!, { imageSrc: `/places/master-and-margarita/${file}.webp`, imageAlt: alt, imageWidth: 1440, imageHeight: 810 })
  master.scenes.splice(2, 0, { id: "yellow-flowers", title: "Жёлтые цветы", chapter: 13, unlockedAt: ch(13), imageSrc: "/places/master-and-margarita/yellow-flowers-1930s.webp", imageAlt: "Мужчина и женщина встречаются в московском переулке; жёлтый букет выделяется на тёмном пальто.", imageWidth: 1440, imageHeight: 810,
    observation: "Мастер вспоминает встречу в переулке. Жёлтый букет и взгляд незнакомки становятся точными опорами его воспоминания.",
    details: [{ label: "Букет", x: 29, y: 75, note: "Булгаков называет цвет, но не определяет вид цветов. Растение на иллюстрации — художественный выбор, а не ботаническая расшифровка текста." }],
    interpretation: "В рассказе Мастера цветы тревожны. Это восприятие героя в воспоминании: его не следует превращать в универсальное значение жёлтого цвета.", interpretationChapter: 13, source: bulgakov(13) })
  master.debates.push({ id: "peace-scholars", question: "Что исследователи оставляют открытым в образе покоя?", unlockedAt: ch(33), positions: [
    { label: "Не сводить приют к одной оценке", argument: "Лесскис и Атарова сопоставляют разные объяснения покоя. Они не считают доказанным ни его превосходство над светом, ни исчерпывающее понимание приюта через мрачные параллели.", attribution: peaceSource },
    { label: "Ракурс посвящения", argument: "Белобровцева и Кульюс исследуют возможный масонский слой романа и читают свет, покой и бессмертие в контексте ступеней посвящения. Это исследовательская гипотеза, требующая проверки системой мотивов.", attribution: initiationSource },
  ], prompt: "Как эпилог меняет вашу уверенность в первом прочтении финала? Назовите деталь, которую каждая версия объясняет по-своему.", source: bulgakov(29) })
}
