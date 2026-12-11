import type { Bookmark, World } from "@/lib/types"
import { masterReadingTopics } from "./master-reading-topics"

const ch = (index: number, label = `Глава ${index}`): Bookmark => ({
  kind: "chapter",
  index,
  label,
})

const revisedPortraits = new Set(["berlioz", "ivan", "margarita", "woland", "azazello", "korovyev", "master"])
const portrait = (id: string) =>
  `/portraits/master-and-margarita/${id}${revisedPortraits.has(id) ? "-v2" : ""}.jpg` as const

const placeImage = (id: string) =>
  `/places/master-and-margarita/${id}.jpg` as const

export const MASTER_SILHOUETTE_SRC =
  "/portraits/master-and-margarita/silhouette.jpg"

export const MASTER_PLACE_FOG_SRC =
  "/portraits/master-and-margarita/silhouette.jpg"

/** Canonical Russian chapter titles — the exemplar closed-world template. */
export const masterAndMargaritaWorld: World = {
  workId: "master-and-margarita",
  atmosphere: {
    imageSrc: "/atmospheres/master-and-margarita.jpg",
    glow: "rgba(212, 160, 90, 0.16)",
  },
  silhouetteSrc: MASTER_SILHOUETTE_SRC,
  placeFogSrc: MASTER_PLACE_FOG_SRC,
  layerLabels: {
    moscow: "Москва",
    pilate: "Ершалаим",
    between: "Между мирами",
  },
  chapterGuides: [
    {
      index: 1,
      label: "Глава 1. Никогда не разговаривайте с неизвестными",
      hint: "У Патриарших Берлиоз поправляет Ивана: для редактора Иисус — легенда. К ним садится иностранный профессор с разными глазами и вмешивается в спор.",
    },
    {
      index: 2,
      label: "Глава 2. Понтий Пилат",
      hint: "Воланд переносит слушателей в Ершалаим: прокуратор Пилат допрашивает Иешуа Га-Ноцри — роман в романе звучит рядом с московским спором.",
    },
    {
      index: 3,
      label: "Глава 3. Седьмое доказательство",
      hint: "Спор у пруда кончается ударом трамвая — предсказание профессора сбывается.",
    },
    {
      index: 4,
      label: "Глава 4. Погоня",
      hint: "Иван гонится за странным профессором по Москве и замечает клетчатую фигуру свиты.",
    },
    {
      index: 5,
      label: "Глава 5. Было дело в Грибоедове",
      hint: "Литературный дом МАССОЛИТа: пир, сплетни и пустой стул председателя.",
    },
    {
      index: 6,
      label: "Глава 6. Шизофрения, как и было сказано",
      hint: "Ивана принимают в клинике Стравинского; безумие и ясность меняются местами.",
    },
    {
      index: 7,
      label: "Глава 7. Нехорошая квартирка",
      hint: "Квартира №50: исчезновения жильцов и появление огромного чёрного кота.",
    },
    {
      index: 8,
      label: "Глава 8. Поединок между профессором и поэтом",
      hint: "Иван пытается объяснить врачам встречу у пруда — им верится с трудом.",
    },
    {
      index: 9,
      label: "Глава 9. Коровьевские штуки",
      hint: "Коровьев устраивает канцелярский хаос вокруг квартиры и документов.",
    },
    {
      index: 10,
      label: "Глава 10. Вести из Ялты",
      hint: "Странные телеграммы с юга запутывают следствие ещё сильнее.",
    },
    {
      index: 11,
      label: "Глава 11. Раздвоение Ивана",
      hint: "Иван спорит с самим собой и иначе оценивает погоню; на балконе появляется неизвестный посетитель.",
    },
    {
      index: 12,
      label: "Глава 12. Чёрная магия и её разоблачение",
      hint: "Сеанс в варьете: фокусы, жадность зала и публичное «разоблачение».",
    },
    {
      index: 13,
      label: "Глава 13. Явление героя",
      hint: "В палате появляется худой человек в шапочке с буквой М — автор романа о Пилате.",
    },
    {
      index: 14,
      label: "Глава 14. Слава петуху!",
      hint: "Римский встречает изменившегося Варенуху; ночной страх прерывает крик петуха.",
    },
    {
      index: 15,
      label: "Глава 15. Сон Никанора Ивановича",
      hint: "Сон председателя жилтоварищества — зеркало страха и доносов.",
    },
    {
      index: 16,
      label: "Глава 16. Казнь",
      hint: "Лысая Гора: казнь Иешуа глазами Левия Матвея, бессилие и приближение грозы.",
    },
    {
      index: 17,
      label: "Глава 17. Беспокойный день",
      hint: "Московские службы мечутся между варьете, Ялтой и нехорошей квартирой.",
    },
    {
      index: 18,
      label: "Глава 18. Неудачливые визитёры",
      hint: "Квартира №50 встречает новых гостей — и снова оставляет пустоту.",
    },
    {
      index: 19,
      label: "Глава 19. Маргарита",
      hint: "Появляется Маргарита: тоска по Мастеру и готовность к ночному знаку.",
    },
    {
      index: 20,
      label: "Глава 20. Крем Азазелло",
      hint: "Маргарита пользуется кремом, меняется и прощается с прежней жизнью перед вылетом из дома.",
    },
    {
      index: 21,
      label: "Глава 21. Полёт",
      hint: "Маргарита летит над Москвой — месть и свобода в одном жесте.",
    },
    {
      index: 22,
      label: "Глава 22. При свечах",
      hint: "Подготовка к балу: свечи, свита и порог чужого мира.",
    },
    {
      index: 23,
      label: "Глава 23. Великий бал у сатаны",
      hint: "Маргарита встречает гостей бала, выдерживает церемонию и запоминает историю Фриды.",
    },
    {
      index: 24,
      label: "Глава 24. Извлечение Мастера",
      hint: "Мастера возвращают — рукопись оживает рядом с любовью.",
    },
    {
      index: 25,
      label: "Глава 25. Как прокуратор пытался спасти Иуду из Кириафа",
      hint: "Ершалаимский план: Пилат ищет обходной путь после казни.",
    },
    {
      index: 26,
      label: "Глава 26. Погребение",
      hint: "Погребение Иешуа и ночные распоряжения прокуратора.",
    },
    {
      index: 27,
      label: "Глава 27. Конец квартиры № 50",
      hint: "Нехорошая квартира догорает — след свиты стирается из быта.",
    },
    {
      index: 28,
      label: "Глава 28. Последние похождения Коровьева и Бегемота",
      hint: "Прощальный хаос свиты по Москве перед отлётом.",
    },
    {
      index: 29,
      label: "Глава 29. Судьба Мастера и Маргариты определена",
      hint: "Левий Матвей передаёт Воланду просьбу о Мастере; в разговоре различаются свет и покой.",
    },
    {
      index: 30,
      label: "Глава 30. Пора! Пора!",
      hint: "Отъезд: кони, ночь и дорога прочь из Москвы.",
    },
    {
      index: 31,
      label: "Глава 31. На Воробьёвых горах",
      hint: "Прощальный взгляд на город с высоты.",
    },
    {
      index: 32,
      label: "Глава 32. Прощение и вечный приют",
      hint: "Финал двух планов: покой, прощение и вечный приют.",
    },
    {
      index: 33,
      label: "Эпилог",
      hint: "После московских событий остаются разные объяснения и память Ивана. Сопоставьте их с последней главой, не сводя сон к готовому ответу.",
    },
  ],
  characters: [
    {
      id: "berlioz",
      name: "Берлиоз",
      role: "председатель МАССОЛИТа",
      unlockedAt: ch(1),
      portrait: {
        description:
          "Невысокий упитанный мужчина, лысина, гладко выбритое лицо, крупные очки в чёрной роговой оправе, летний серый костюм.",
        imageSrc: portrait("berlioz"),
        accent: "ink",
        motif: "spectacles",
      },
    },
    {
      id: "ivan",
      name: "Иван Бездомный",
      role: "поэт",
      unlockedAt: ch(1),
      portrait: {
        description:
          "Плечистый рыжеватый молодой поэт, вихрастые волосы, зелёные глаза, клетчатая кепка, ковбойка и мятые белые брюки.",
        imageSrc: portrait("ivan"),
        accent: "mist",
        motif: "quill",
      },
    },
    {
      id: "woland",
      name: "Воланд",
      role: "чужак",
      unlockedAt: ch(1),
      portrait: {
        description:
          "Гладко выбритый темноволосый иностранец лет сорока с лишним, в сером костюме и сером берете. Правый глаз чёрный, левый зелёный; одна бровь выше другой, улыбка едва заметна.",
        imageSrc: portrait("woland"),
        accent: "ochre",
        motif: "cloak",
      },
    },
    {
      id: "pilate",
      name: "Понтий Пилат",
      role: "прокуратор",
      unlockedAt: ch(2),
      portrait: {
        description:
          "Римский прокуратор, усталое лицо с морщинами, короткие седеющие волосы, белый плащ с пунцовой подкладкой поверх доспеха.",
        imageSrc: portrait("pilate"),
        accent: "blood",
        motif: "crown",
      },
    },
    {
      id: "yeshua",
      name: "Иешуа",
      role: "учитель",
      unlockedAt: ch(2),
      portrait: {
        description:
          "Худой молодой человек, синяк на щеке, мягкий взгляд, светло-каштановые волосы и борода, истёртый хитон.",
        imageSrc: portrait("yeshua"),
        accent: "gold",
        motif: "wing",
      },
    },
    {
      id: "korovyev",
      name: "Коровьев",
      role: "свита",
      unlockedAt: ch(4),
      portrait: {
        description:
          "Длинный худой мужчина с тонкими усиками и насмешливой улыбкой. Потёртый клетчатый пиджак, жокейская кепка и повреждённое пенсне без заушных дужек.",
        imageSrc: portrait("korovyev"),
        accent: "ember",
        motif: "hat",
      },
    },
    {
      id: "behemoth",
      name: "Бегемот",
      role: "свита",
      unlockedAt: ch(7),
      portrait: {
        description:
          "Огромный антропоморфный чёрный кот, белая рубашка и бабочка, жёлто-зелёные глаза, озорная ухмылка.",
        imageSrc: portrait("behemoth"),
        accent: "ink",
        motif: "cat",
      },
    },
    {
      id: "master",
      name: "Мастер",
      role: "автор романа",
      unlockedAt: ch(13),
      portrait: {
        description:
          "Темноволосый мужчина около тридцати восьми лет, острый нос, тревожные глаза и прядь на лбу. Бурый больничный халат и чёрная шапочка с вышитой буквой М.",
        imageSrc: portrait("master"),
        accent: "mist",
        motif: "quill",
      },
    },
    {
      id: "azazello",
      name: "Азазелло",
      role: "свита",
      unlockedAt: ch(19),
      portrait: {
        description:
          "Невысокий пламенно-рыжий мужчина с клыком и бельмом на левом глазу. Котелок, добротный полосатый костюм, яркий галстук; из нагрудного кармана торчит куриная кость.",
        imageSrc: portrait("azazello"),
        accent: "blood",
        motif: "mask",
      },
    },
    {
      id: "margarita",
      name: "Маргарита Николаевна",
      role: "вдохновительница",
      unlockedAt: ch(19),
      portrait: {
        description:
          "Темноволосая женщина около тридцати лет. В её взгляде — печаль и решительность. Лёгкое весеннее пальто и простое тёмное платье.",
        imageSrc: portrait("margarita"),
        accent: "ember",
        motif: "cloak",
      },
    },
    {
      id: "hella",
      name: "Гелла",
      role: "свита",
      unlockedAt: ch(22),
      portrait: {
        description:
          "Рыжие волнистые волосы, бледная кожа, шрам на шее, зеленоватые глаза, тёмное платье служанки с высоким воротом.",
        imageSrc: portrait("hella"),
        accent: "gold",
        motif: "wing",
      },
    },
  ],
  relations: [
    {
      from: "woland",
      to: "berlioz",
      relation: "переговоры у пруда",
      unlockedAt: ch(1),
    },
    {
      from: "ivan",
      to: "berlioz",
      relation: "спорят о Христе",
      unlockedAt: ch(1),
    },
    {
      from: "woland",
      to: "ivan",
      relation: "спор у пруда",
      unlockedAt: ch(1),
    },
    {
      from: "pilate",
      to: "yeshua",
      relation: "допрос",
      unlockedAt: ch(2),
    },
    {
      from: "woland",
      to: "korovyev",
      relation: "господин и слуга",
      unlockedAt: ch(4),
    },
    {
      from: "woland",
      to: "behemoth",
      relation: "господин и слуга",
      unlockedAt: ch(7),
    },
    {
      from: "master",
      to: "ivan",
      relation: "разговор в клинике",
      unlockedAt: ch(13),
    },
    {
      from: "master",
      to: "pilate",
      relation: "автор и герой романа",
      unlockedAt: ch(13),
    },
    {
      from: "master",
      to: "margarita",
      relation: "любовь и роман",
      unlockedAt: ch(19),
    },
    {
      from: "woland",
      to: "azazello",
      relation: "посланник",
      unlockedAt: ch(19),
    },
    {
      from: "woland",
      to: "margarita",
      relation: "приглашение на бал",
      unlockedAt: ch(22),
    },
    {
      from: "woland",
      to: "hella",
      relation: "свита",
      unlockedAt: ch(22),
    },
  ],
  places: [
    {
      id: "patriarch-ponds",
      name: "Патриаршие пруды",
      note: "Скамья у пруда — первая встреча с Воландом.",
      unlockedAt: ch(1),
      layer: "moscow",
      map: { x: 28, y: 32 },
      imageSrc: placeImage("patriarch-ponds"),
    },
    {
      id: "moscow-day",
      name: "Москва дневная",
      note: "Столица 1930-х: бюрократия, театры, подъезды.",
      unlockedAt: ch(1),
      layer: "moscow",
      map: { x: 48, y: 58 },
      imageSrc: placeImage("moscow-day"),
    },
    {
      id: "herod-palace",
      name: "Дворец Ирода",
      note: "Колоннада и балкон прокуратора — сцена допроса Иешуа.",
      unlockedAt: ch(2),
      layer: "pilate",
      map: { x: 72, y: 30 },
      imageSrc: placeImage("herod-palace"),
    },
    {
      id: "pilate-layer",
      name: "Ершалаим",
      note: "Древний город внутреннего романа: жара, толпа, власть.",
      unlockedAt: ch(2),
      layer: "pilate",
      map: { x: 84, y: 52 },
      imageSrc: placeImage("pilate-layer-v2"),
    },
    {
      id: "griboedov",
      name: "Дом Грибоедова",
      note: "Литературный дом с рестораном и верандой. Среди ужина и разговоров о делах появление Ивана кажется особенно странным.",
      unlockedAt: ch(5),
      layer: "moscow",
      map: { x: 38, y: 44 },
      imageSrc: placeImage("griboedov"),
    },
    {
      id: "clinic",
      name: "Клиника Стравинского",
      note: "Светлая загородная клиника, куда привозят Ивана. Упорядоченная обстановка контрастирует с его рассказом о погоне.",
      unlockedAt: ch(6),
      layer: "moscow",
      map: { x: 15, y: 18 },
      imageSrc: placeImage("clinic"),
    },
    {
      id: "apartment",
      name: "Нехорошая квартира",
      note: "Квартира №50 — исчезновения и бытовой хаос свиты.",
      unlockedAt: ch(7),
      layer: "moscow",
      map: { x: 22, y: 72 },
      imageSrc: placeImage("apartment"),
    },
    {
      id: "variety-theatre",
      name: "Варьете",
      note: "Сцена чёрной магии и публичного разоблачения.",
      unlockedAt: ch(12),
      layer: "moscow",
      map: { x: 58, y: 28 },
      imageSrc: placeImage("variety-theatre"),
    },
    {
      id: "master-basement",
      name: "Подвал Мастера",
      note: "Воспоминание из рассказа Мастера: маленькие комнаты, сад за низкими окнами и работа над романом. Это образ прошлого, а не текущего возвращения домой.",
      unlockedAt: ch(13),
      layer: "moscow",
      map: { x: 37, y: 78 },
      imageSrc: placeImage("master-basement"),
    },
    {
      id: "bald-mountain",
      name: "Лысая Гора",
      note: "Каменистый холм за городом — место казни. Открытое пространство, бессилие Левия Матвея и приближающаяся гроза определяют настроение сцены.",
      unlockedAt: ch(16),
      layer: "pilate",
      map: { x: 92, y: 75 },
      imageSrc: placeImage("bald-mountain"),
    },
  ],
  timeline: [
    {
      id: "ponds-dialogue",
      placeIds: ["patriarch-ponds"],
      characterIds: ["berlioz","ivan","woland"],
      label: "Разговор у пруда о существовании Христа",
      axis: "moscow",
      unlockedAt: ch(1),
    },
    {
      id: "pilate-interrogation",
      placeIds: ["herod-palace","pilate-layer"],
      characterIds: ["pilate","yeshua"],
      label: "Пилат допрашивает Иешуа",
      axis: "pilate",
      unlockedAt: ch(2),
    },
    {
      id: "berlioz-fate",
      placeIds: ["patriarch-ponds"],
      characterIds: ["berlioz","ivan","woland"],
      label: "Трамвай обрывает спор у пруда",
      axis: "moscow",
      unlockedAt: ch(3),
    },
    {
      id: "ivan-chase",
      placeIds: ["moscow-day"],
      characterIds: ["ivan","woland","korovyev"],
      label: "Иван преследует странного профессора",
      axis: "moscow",
      unlockedAt: ch(4),
    },
    {
      id: "griboedov-banquet",
      placeIds: ["moscow-day", "griboedov"],
      characterIds: ["ivan"],
      label: "Вечер в доме Грибоедова",
      axis: "moscow",
      unlockedAt: ch(5),
    },
    {
      id: "ivan-clinic",
      placeIds: ["clinic"],
      characterIds: ["ivan"],
      label: "Иван пытается объяснить врачам встречу у пруда",
      axis: "moscow",
      unlockedAt: ch(6),
    },
    {
      id: "apartment-opens",
      placeIds: ["apartment"],
      characterIds: ["woland","korovyev","behemoth"],
      label: "Нехорошая квартира принимает новых жильцов",
      axis: "moscow",
      unlockedAt: ch(7),
    },
    {
      id: "variety-show",
      placeIds: ["variety-theatre"],
      characterIds: ["woland","korovyev","behemoth"],
      label: "Сеанс чёрной магии в варьете",
      axis: "moscow",
      unlockedAt: ch(12),
    },
    {
      id: "master-appears",
      placeIds: ["clinic"],
      characterIds: ["ivan", "master"],
      label: "Мастер рассказывает о своём романе",
      axis: "moscow",
      unlockedAt: ch(13),
    },
    {
      id: "basement-memory",
      placeIds: ["master-basement"],
      characterIds: ["master"],
      label: "Мастер вспоминает комнаты в подвале и работу над романом",
      axis: "moscow",
      unlockedAt: ch(13),
    },
    {
      id: "pilate-verdict",
      placeIds: ["pilate-layer", "bald-mountain"],
      characterIds: ["yeshua"],
      label: "Казнь на Лысой Горе",
      axis: "pilate",
      unlockedAt: ch(16),
    },
    {
      id: "margarita-basement-memory",
      placeIds: ["master-basement"],
      characterIds: ["master", "margarita"],
      label: "Маргарита вспоминает жизнь с Мастером",
      axis: "moscow",
      unlockedAt: ch(19),
    },
    {
      id: "margarita-flight",
      placeIds: ["moscow-day"],
      characterIds: ["margarita"],
      label: "Маргарита летит над Москвой",
      axis: "moscow",
      unlockedAt: ch(21),
    },
    {
      id: "satan-ball",
      placeIds: ["apartment"],
      characterIds: ["margarita","woland","korovyev","behemoth","azazello","hella"],
      label: "Великий бал у сатаны",
      axis: "moscow",
      unlockedAt: ch(23),
    },
    {
      id: "pilate-aftermath",
      placeIds: ["herod-palace","pilate-layer"],
      characterIds: ["pilate"],
      label: "Пилат пытается поправить судьбу Иуды",
      axis: "pilate",
      unlockedAt: ch(25),
    },
    {
      id: "light-and-peace", label: "Левий Матвей передаёт просьбу о Мастере",
      axis: "between", unlockedAt: ch(29),
    },
    {
      id: "pilate-freedom", label: "История Пилата получает завершение",
      axis: "between", unlockedAt: ch(32),
    },
    {
      id: "ivan-memory", label: "Иван возвращается к пережитому в сновидении",
      axis: "moscow", unlockedAt: ch(33),
    },
  ],
  confusionNodes: [
    ...masterReadingTopics,
    {
      id: "who-is-woland",
      title: "Кто такой Воланд?",
      summary:
        "У Патриарших прудов к Берлиозу и Ивану подходит иностранец в сером костюме: он представляется специалистом по чёрной магии и говорит по-русски почти без акцента. У него разные глаза — правый чёрный, левый зелёный — и он спорит о Канте, истории и существовании Бога увереннее москвичей.\n\nОн знает детали их разговора и спокойно предсказывает Берлиозу обстоятельства скорой смерти. На этом этапе книги это выглядит как жуткая осведомлённость чужака, а не как уже раскрытая сверхъестественная биография.\n\nКем он является на самом деле — пока открытый вопрос книги. Можно читать его как провокатора, как искусителя или как кого-то ещё; это интерпретации. Факт сцены первой главы: странный профессор вмешивается в атеистический спор и знает о собеседниках больше, чем должен бы знать случайный прохожий.",
      discussionQuestion:
        "Тебе его спокойная осведомлённость кажется остроумием учёного или чем-то уже нечеловеческим?",
      unlockedAt: ch(1),
    },
    {
      id: "berlioz-certainty",
      title: "Почему Берлиоз так уверен в себе?",
      summary:
        "Берлиоз говорит как образованный редактор МАССОЛИТа: для него евангельский Иисус — легенда, а не историческое лицо, и он уверенно поправляет Ивана, требуя «правильной» антирелигиозной поэмы. Он ссылается на учёность и привычный порядок спора, а не на сомнение.\n\nЕго уверенность можно прочитать как силу критического ума — или как привычку не допускать иного взгляда, пока рядом не появится собеседник, который эту привычку ломает. Второе уже интерпретация; первое видно в самой сцене у пруда.",
      discussionQuestion:
        "Тебе его уверенность кажется силой мысли или привычкой не сомневаться?",
      unlockedAt: ch(1),
    },
    {
      id: "two-plots",
      title: "Как связаны Москва и Пилат?",
      summary:
        "Воланд прямо на Патриарших рассказывает историю Пилата и Иешуа Га-Ноцри: московский спор о вере сменяется древним допросом о власти, истине и совести. Два плана звучат рядом в одной беседе, а не как отдельная «вставная новелла» без связи с прудом.\n\nСцену можно читать как доказательство в споре Берлиоза, как чужой рассказ или как второй мир книги, уже открывшийся слушателям. Что именно «истинно» в этом рассказе — пока открытый вопрос; факт главы 2: линия Ершалаима входит в книгу через речь Воланда у московского пруда.",
      discussionQuestion:
        "Для тебя рассказ Воланда — аргумент в споре или уже другой мир рядом с Москвой?",
      unlockedAt: ch(2),
    },
    {
      id: "apartment-mystery",
      title: "Что с квартирой?",
      summary:
        "Квартира №50 полна исчезновений и странных жильцов. Бытовой ужас Москвы совпадает с появлением свиты Воланда.",
      unlockedAt: ch(7),
    },
    {
      id: "retinue-role",
      title: "Зачем свита Воланда?",
      summary:
        "Клетчатый Коровьев и огромный кот Бегемот устраивают хаос вокруг документов, жадности и страха. Они не фон — они проверяют город.",
      unlockedAt: ch(9),
    },
    {
      id: "variety-expose",
      title: "Что разоблачает сеанс в варьете?",
      summary:
        "На сцене обещают разоблачить магию, но испытание проходит публика. Денежный дождь и магазин нарядов показывают, как легко зрители поддаются жадности и соблазну получить что-то даром.\n\nОднако сцена не сводится к обвинению: когда Бенгальскому отрывают голову, зрители просят его простить. Воланд замечает, что людям знакомо и милосердие.\n\nПоэтому сеанс раскрывает противоречие: те же люди способны и на корысть, и на сострадание. Это интерпретация сцены, а не единственная формула её смысла.",
      discussionQuestion:
        "Что сильнее меняет твоё впечатление о зале — погоня за деньгами или просьба пощадить Бенгальского?",
      unlockedAt: ch(12),
    },
    {
      id: "master-novel-line",
      title: "Линия Мастера и сожжённого романа",
      summary:
        "Мастер пишет о Пилате; его рукопись рифмуется с тем, что Воланд уже рассказал в главе 2.",
      unlockedAt: ch(13),
    },
    {
      id: "margarita-choice",
      title: "Почему Маргарита принимает предложение Азазелло?",
      summary:
        "Азазелло даёт Маргарите надежду узнать о Мастере: он знает строки его романа. Это делает предложение убедительным именно для неё. Маргарита не знает, чем закончится встреча, но возможность вернуть связь с Мастером для неё важнее привычной безопасности.\n\nТак её решение можно прочитать как поступок из любви и отчаяния, а не как доверие к незнакомцу без причины.",
      discussionQuestion:
        "Ты видишь в этом выборе больше надежды или отчаяния?",
      unlockedAt: ch(19),
    },
    {
      id: "margarita-love-fear",
      title: "Чем её любовь отличается от страха Москвы?",
      summary:
        "Маргарита действует ради конкретного человека — Мастера. Её страх не исчезает, но надежда услышать о нём побуждает принять риск. Многие московские персонажи, напротив, стараются прежде всего уберечь положение, имущество или привычный порядок.\n\nЭто сопоставление мотивов, а не деление на бесстрашную Маргариту и трусливый город: она тоже уязвима, а московские герои ведут себя по-разному.",
      discussionQuestion:
        "Для тебя смелость — не бояться или действовать, несмотря на страх?",
      unlockedAt: ch(19),
    },
    {
      id: "margarita-price",
      title: "Какую цену Маргарита готова платить?",
      summary:
        "К моменту встречи с Азазелло Маргарита готова рискнуть спокойной обеспеченной жизнью ради возможности узнать о Мастере. Она принимает неизвестность, хотя ещё не понимает всех условий. Здесь важно различать готовность рискнуть и знание будущей цены: второго у неё пока нет.",
      discussionQuestion:
        "Можно ли назвать такой выбор свободным, если человек почти потерял надежду?",
      unlockedAt: ch(19),
    },
  ].sort((a, b) => (a.unlockedAt.kind === "chapter" ? a.unlockedAt.index : 0) - (b.unlockedAt.kind === "chapter" ? b.unlockedAt.index : 0)),
}
