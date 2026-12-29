import type { Bookmark, World } from "@/lib/types"
import { masterReadingTopics } from "./master-reading-topics"
import { withChapterTopics } from "./master-leaves"

const ch = (index: number, label = `Глава ${index}`): Bookmark => ({
  kind: "chapter",
  index,
  label,
})

const revisedPortraits = new Set(["berlioz", "ivan", "margarita", "woland", "azazello", "korovyev", "master"])
const portrait = (id: string) =>
  `/portraits/master-and-margarita/${id}${["hella", "levi", "behemoth", "yeshua"].includes(id) ? "-v3" : revisedPortraits.has(id) ? "-v2" : ""}.jpg` as const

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
      hint: "Почему Берлиоз требует переписать поэму, хотя Иван изобразил Иисуса в самых мрачных красках?",
    },
    {
      index: 2,
      label: "Глава 2. Понтий Пилат",
      hint: "Пилат с трудом выносит запах розового масла. Как арестант догадывается, что мучает прокуратора?",
    },
    {
      index: 3,
      label: "Глава 3. Седьмое доказательство",
      hint: "Вспомните слова незнакомца об Аннушке, когда Берлиоз подходит к турникету.",
    },
    {
      index: 4,
      label: "Глава 4. Погоня",
      hint: "Кот протягивает кондукторше гривенник. Что именно возмущает её в поведении пассажира?",
    },
    {
      index: 5,
      label: "Глава 5. Было дело в Грибоедове",
      hint: "Иван со свечой в руке ищет консультанта среди ужинающих. Кого здесь ждали весь вечер?",
    },
    {
      index: 6,
      label: "Глава 6. Шизофрения, как и было сказано",
      hint: "На обратном пути из клиники Рюхин затевает спор с памятником Пушкину. Чьи слова задели поэта?",
    },
    {
      index: 7,
      label: "Глава 7. Нехорошая квартира",
      hint: "Пока Стёпа пытается вспомнить вчерашний вечер, приглядитесь к двум зеркалам в квартире.",
    },
    {
      index: 8,
      label: "Глава 8. Поединок между профессором и поэтом",
      hint: "Стравинский предлагает Ивану самому представить, что произойдёт в милиции. Почему поэт меняет решение?",
    },
    {
      index: 9,
      label: "Глава 9. Коровьевские штуки",
      hint: "Никанор Иванович пересчитывает рубли. Откуда в свёртке берутся доллары?",
    },
    {
      index: 10,
      label: "Глава 10. Вести из Ялты",
      hint: "Телеграммы из Ялты приходят одна за другой. Попробуйте вместе с Римским восстановить утро Лиходеева.",
    },
    {
      index: 11,
      label: "Глава 11. Раздвоение Ивана",
      hint: "Иван никак не может записать историю у пруда. А вот спорить с самим собой у него получается прекрасно.",
    },
    {
      index: 12,
      label: "Глава 12. Чёрная магия и её разоблачение",
      hint: "Сравните слова Воланда с тем, как Бенгальский пересказывает их публике.",
    },
    {
      index: 13,
      label: "Глава 13. Явление героя",
      hint: "Вместо фамилии ночной гость показывает Ивану чёрную шапочку. Кто вышил на ней букву «М»?",
    },
    {
      index: 14,
      label: "Глава 14. Слава петуху!",
      hint: "Присмотритесь к теням в кабинете Римского. Чего не хватает на стене?",
    },
    {
      index: 15,
      label: "Глава 15. Сон Никанора Ивановича",
      hint: "Во сне Босой попадает в театр. Почему зрителям здесь куда страшнее, чем артистам?",
    },
    {
      index: 16,
      label: "Глава 16. Казнь",
      hint: "На склоне Лысой Горы Левий Матвей вспоминает, зачем украл хлебный нож и на что потерял время.",
    },
    {
      index: 17,
      label: "Глава 17. Беспокойный день",
      hint: "Пустой костюм подписывает бумаги, а служащие филиала поют хором. Кто может остановить эту работу?",
    },
    {
      index: 18,
      label: "Глава 18. Неудачливые визитёры",
      hint: "Дядя Берлиоза и буфетчик Варьете идут по одному адресу. Чего каждый надеется добиться?",
    },
    {
      index: 19,
      label: "Глава 19. Маргарита",
      hint: "В Александровском саду Азазелло произносит несколько знакомых Маргарите строк. Как меняется разговор?",
    },
    {
      index: 20,
      label: "Глава 20. Крем Азазелло",
      hint: "Маргарита ждёт назначенного часа. Проследите за судьбой часов на её запястье.",
    },
    {
      index: 21,
      label: "Глава 21. Полёт",
      hint: "Что заставляет Маргариту прервать погром в доме, где живёт критик Латунский?",
    },
    {
      index: 22,
      label: "Глава 22. При свечах",
      hint: "Как Коровьев объясняет размеры квартиры? Сравните его объяснение с тем, что видит Маргарита.",
    },
    {
      index: 23,
      label: "Глава 23. Великий бал у сатаны",
      hint: "Среди сотен гостей Маргарита запоминает Фриду. Что ей рассказывают о носовом платке?",
    },
    {
      index: 24,
      label: "Глава 24. Извлечение Мастера",
      hint: "О чём Маргарита просит Воланда в первый раз? Почему ей приходится высказать ещё одно желание?",
    },
    {
      index: 25,
      label: "Глава 25. Как прокуратор пытался спасти Иуду из Кириафа",
      hint: "Пилат просит начальника тайной службы защитить Иуду. Зачем прокуратор так подробно описывает будущее преступление?",
    },
    {
      index: 26,
      label: "Глава 26. Погребение",
      hint: "Как меняется исход допроса, когда Пилат видит во сне лунную дорогу?",
    },
    {
      index: 27,
      label: "Глава 27. Конец квартиры № 50",
      hint: "В квартире № 50 ищут целую компанию. Встречает пришедших кот с примусом.",
    },
    {
      index: 28,
      label: "Глава 28. Последние похождения Коровьева и Бегемота",
      hint: "Сосчитайте, что съел Бегемот в Торгсине. Сколько из этого упомянет Коровьев в защитительной речи?",
    },
    {
      index: 29,
      label: "Глава 29. Судьба Мастера и Маргариты определена",
      hint: "Проследите, как тень шпаги на террасе становится доводом в споре Воланда с Левием Матвеем.",
    },
    {
      index: 30,
      label: "Глава 30. Пора! Пора!",
      hint: "Перед отъездом Мастер навещает Ивана. Кому из них предстоит писать продолжение?",
    },
    {
      index: 31,
      label: "Глава 31. На Воробьёвых горах",
      hint: "Что изменилось в Москве за те мгновения, пока Мастер прощался с городом?",
    },
    {
      index: 32,
      label: "Глава 32. Прощение и вечный приют",
      hint: "Мастер видит своего героя. Какие слова ему осталось произнести, чтобы закончить роман?",
    },
    {
      index: 33,
      label: "Эпилог",
      hint: "Сопоставьте выводы следствия с тем, что каждую весну снится Ивану Николаевичу.",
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
          "Молодой человек лет двадцати семи в ветхом голубом хитоне. На голове белая повязка с ремешком, под левым глазом синяк, в уголке рта ссадина.",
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
      role: "чёрный кот",
      unlockedAt: ch(4),
      portrait: {
        description:
          "Огромный чёрный кот с пышными кавалерийскими усами. Уверенно ходит на задних лапах.",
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
      unlockedAt: ch(7),
      portrait: {
        description:
          "Невысокий пламенно-рыжий мужчина с клыком и бельмом на левом глазу. На голове котелок, плечи необыкновенно широкие.",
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
      unlockedAt: ch(18),
      portrait: {
        description:
          "Рыжеволосая женщина с зелёными глазами. На бледной шее виден багровый шрам.",
        imageSrc: portrait("hella"),
        accent: "gold",
        motif: "wing",
      },
    },
    {
      id: "levi",
      name: "Левий Матвей",
      role: "ученик Иешуа",
      unlockedAt: ch(16),
      portrait: {
        description: "Чернобородый человек с редкими волосами. Глаза воспалены от солнца и бессонницы.",
        imageSrc: portrait("levi"),
        accent: "ochre",
        motif: "quill",
      },
    },
  ],
  relations: [
    {
      from: "levi",
      to: "yeshua",
      relation: "ученик и учитель",
      unlockedAt: ch(16),
    },
    {
      from: "woland",
      to: "berlioz",
      relation: "разговор о судьбе",
      unlockedAt: ch(1),
    },
    {
      from: "ivan",
      to: "berlioz",
      relation: "поэт и редактор",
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
      relation: "свита",
      unlockedAt: ch(7),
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
      unlockedAt: ch(18),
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
      note: "Из квартиры № 50 на Садовой один за другим исчезают жильцы.",
      unlockedAt: ch(7),
      layer: "moscow",
      map: { x: 22, y: 72 },
      imageSrc: placeImage("apartment"),
    },
    {
      id: "variety-theatre",
      name: "Варьете",
      note: "Здесь Римский и Варенуха пытаются выяснить, куда пропал директор театра.",
      unlockedAt: ch(10),
      layer: "moscow",
      map: { x: 58, y: 28 },
      imageSrc: placeImage("variety-theatre"),
    },
    {
      id: "master-basement",
      name: "Подвал Мастера",
      note: "Мастер вспоминает две комнаты в подвале. Из окон видны сирень, липа и клён. Здесь он писал роман о Пилате.",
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
      characterIds: ["ivan","woland","korovyev","behemoth"],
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
      characterIds: ["woland","korovyev","behemoth","azazello"],
      label: "Нехорошая квартира принимает новых жильцов",
      axis: "moscow",
      unlockedAt: ch(7),
    },
    {
      id: "master-event-8",
      placeIds: ["clinic"],
      characterIds: ["ivan"],
      label: "Стравинский предлагает Ивану остаться в клинике",
      axis: "moscow",
      unlockedAt: ch(8),
    },
    {
      id: "master-event-9",
      placeIds: ["apartment"],
      characterIds: ["korovyev"],
      label: "Босой заключает договор с Коровьевым",
      axis: "moscow",
      unlockedAt: ch(9),
    },
    {
      id: "master-event-10",
      placeIds: ["variety-theatre"],
      label: "В Варьете приходят телеграммы из Ялты",
      axis: "moscow",
      unlockedAt: ch(10),
    },
    {
      id: "master-event-11",
      placeIds: ["clinic"],
      characterIds: ["ivan"],
      label: "Иван спорит с самим собой",
      axis: "moscow",
      unlockedAt: ch(11),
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
      id: "master-event-14",
      placeIds: ["variety-theatre"],
      label: "Римский замечает, что Варенуха не отбрасывает тени",
      axis: "moscow",
      unlockedAt: ch(14),
    },
    {
      id: "master-event-15",
      placeIds: ["clinic"],
      label: "Босому снится театр, где требуют сдать валюту",
      axis: "moscow",
      unlockedAt: ch(15),
    },
    {
      id: "pilate-verdict",
      placeIds: ["pilate-layer", "bald-mountain"],
      characterIds: ["yeshua", "levi"],
      label: "Казнь на Лысой Горе",
      axis: "pilate",
      unlockedAt: ch(16),
    },
    {
      id: "master-event-17",
      placeIds: ["moscow-day"],
      label: "Служащие филиала не могут перестать петь",
      axis: "moscow",
      unlockedAt: ch(17),
    },
    {
      id: "master-event-18",
      placeIds: ["apartment"],
      characterIds: ["behemoth","azazello","hella"],
      label: "Дядя Берлиоза и буфетчик Варьете посещают квартиру № 50",
      axis: "moscow",
      unlockedAt: ch(18),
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
      id: "master-event-20",
      placeIds: ["moscow-day"],
      characterIds: ["margarita"],
      label: "Маргарита пробует крем и пишет мужу записку",
      axis: "moscow",
      unlockedAt: ch(20),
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
      id: "master-event-22",
      placeIds: ["apartment"],
      characterIds: ["korovyev","margarita","woland"],
      label: "Коровьев объясняет Маргарите, почему выбрали именно её",
      axis: "moscow",
      unlockedAt: ch(22),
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
      id: "master-event-24",
      placeIds: ["apartment"],
      characterIds: ["margarita","woland","master"],
      label: "Маргарита просит за Фриду, а затем зовёт Мастера",
      axis: "moscow",
      unlockedAt: ch(24),
    },
    {
      id: "pilate-aftermath",
      placeIds: ["herod-palace","pilate-layer"],
      characterIds: ["pilate"],
      label: "Пилат обсуждает с начальником тайной службы угрозу Иуде",
      axis: "pilate",
      unlockedAt: ch(25),
    },
    {
      id: "master-event-26",
      placeIds: ["herod-palace"],
      characterIds: ["pilate","levi"],
      label: "Пилат читает записи Левия Матвея",
      axis: "pilate",
      unlockedAt: ch(26),
    },
    {
      id: "master-event-27",
      placeIds: ["apartment"],
      characterIds: ["behemoth"],
      label: "Бегемот встречает незваных гостей с примусом",
      axis: "moscow",
      unlockedAt: ch(27),
    },
    {
      id: "master-event-28",
      placeIds: ["griboedov"],
      characterIds: ["korovyev","behemoth"],
      label: "Коровьев и Бегемот навещают Торгсин и Грибоедов",
      axis: "moscow",
      unlockedAt: ch(28),
    },
    {
      id: "light-and-peace", characterIds: ["levi", "woland"], label: "Левий Матвей передаёт просьбу о Мастере",
      axis: "between", unlockedAt: ch(29),
    },
    {
      id: "master-event-30",
      placeIds: ["clinic"],
      characterIds: ["master","margarita","ivan"],
      label: "Мастер и Маргарита прощаются с Иваном",
      axis: "moscow",
      unlockedAt: ch(30),
    },
    {
      id: "master-event-31",
      placeIds: ["moscow-day"],
      characterIds: ["master","margarita","woland"],
      label: "Мастер прощается с Москвой на Воробьёвых горах",
      axis: "moscow",
      unlockedAt: ch(31),
    },
    {
      id: "pilate-freedom", characterIds: ["master", "pilate"], label: "История Пилата получает завершение",
      axis: "between", unlockedAt: ch(32),
    },
    {
      id: "ivan-memory", characterIds: ["ivan"], placeIds: ["patriarch-ponds"], label: "Иван возвращается к пережитому в сновидении",
      axis: "moscow", unlockedAt: ch(33),
    },
  ],
  confusionNodes: withChapterTopics([
    ...masterReadingTopics,
    {
      id: "berlioz-and-ivan-manner",
      title: "Как различаются манеры Берлиоза и Ивана у пруда?",
      summary: "Наблюдение по тексту, глава 1: Берлиоз читает Ивану учёную лекцию, поправляет замысел антирелигиозной поэмы, ссылается на историков и отвечает незнакомцу учтиво. Иван сначала внимательно слушает редактора, но к незнакомцу относится раздражённо; он поддерживает атеистическую позицию Берлиоза, предлагает отправить Канта в Соловки и сердито утверждает, что человек сам управляет жизнью. Различие манер не означает, что Иван менее привязан к атеизму или более открыт новым идеям.\n\nВозможное прочтение: спокойная аргументация редактора и резкие реплики поэта могут выражать разными средствами близкую уверенность. Это гипотеза о сцене, а не окончательный психологический портрет. Источник: М. А. Булгаков, «Мастер и Маргарита», глава 1 (окончательная редакция).",
      discussionQuestion: "Сопоставьте одну учтивую реплику Берлиоза и одну резкую реплику Ивана: различаются ли их убеждения так же, как манеры?",
      unlockedAt: ch(1),
    },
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
        "Наблюдение по тексту: в седьмой главе рассказ о прежних исчезновениях жильцов квартиры №50 сменяется пробуждением Стёпы Лиходеева и появлением незнакомого гостя. Бытовые подробности соседствуют с событиями, которым герой не находит привычного объяснения. Возможное прочтение: квартира становится местом нарушения повседневного порядка. Источник: глава 7.",
      unlockedAt: ch(7),
    },
    {
      id: "retinue-role",
      title: "Зачем свита Воланда?",
      summary:
        "Наблюдение по тексту: Коровьев участвует в переговорах с Никанором Ивановичем, меняет ход разговора и оставляет ему деньги. Затем следует донос о валюте. Возможное прочтение: вмешательство свиты превращает обычные договорённости в испытание выгодой и страхом. Нельзя по одной сцене объявить всех москвичей одинаковыми. Источник: глава 9.",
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
  ]),
}
