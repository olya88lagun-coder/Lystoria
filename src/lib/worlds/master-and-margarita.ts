import type { Bookmark, World } from "@/lib/types"

const ch = (index: number, label = `Глава ${index}`): Bookmark => ({
  kind: "chapter",
  index,
  label,
})

const portrait = (id: string) =>
  `/portraits/master-and-margarita/${id}.jpg` as const

const placeImage = (id: string) =>
  `/places/master-and-margarita/${id}.jpg` as const

export const MASTER_SILHOUETTE_SRC =
  "/portraits/master-and-margarita/silhouette.jpg"

export const MASTER_PLACE_FOG_SRC =
  "/portraits/master-and-margarita/silhouette.jpg"

export const masterAndMargaritaWorld: World = {
  workId: "master-and-margarita",
  atmosphere: {
    imageSrc: "/atmospheres/master-and-margarita.jpg",
    glow: "rgba(212, 160, 90, 0.16)",
  },
  chapterGuides: [
    {
      index: 1,
      label: "Глава 1. Никогда не разговаривайте с неизвестными",
      hint: "Патриаршие пруды, Берлиоз и Иван встречают загадочного профессора.",
    },
    {
      index: 2,
      label: "Глава 2. Понтий Пилат",
      hint: "Начинается роман в романе — прокуратор и Иешуа в Ершалаиме.",
    },
    {
      index: 3,
      label: "Глава 3. Семь док",
      hint: "Иван в клинике; московская линия ищет исчезнувшего странника.",
    },
    {
      index: 4,
      label: "Глава 4. Погоня",
      hint: "Иван бросается за фантазером по улицам Москвы.",
    },
    {
      index: 5,
      label: "Глава 5. Сновидения и произвол",
      hint: "Пилат размышляет у бассейна; в Москве стихают голоса скептиков.",
    },
    {
      index: 6,
      label: "Глава 6. Три билета",
      hint: "Пустой кабинет МАССОЛИТа; призрак шоу набирает обороты.",
    },
    {
      index: 7,
      label: "Глава 7. Нехорошая квартира",
      hint: "История странной квартиры и исчезновений в Москве.",
    },
    {
      index: 8,
      label: "Глава 8. Схватка у Грибоедова",
      hint: "Свита и московская литературная среда сталкиваются.",
    },
    {
      index: 9,
      label: "Глава 9. У цыгана",
      hint: "Коровьев и Бегемот устраивают хаос на Арбате.",
    },
    {
      index: 10,
      label: "Глава 10. Новость",
      hint: "Следы шоу доходят до кабинетов; Иван анализирует прошлое.",
    },
    {
      index: 11,
      label: "Глава 11. Чёрное море",
      hint: "В Ялте оседает тяжёлый воздух грядущих переворотов.",
    },
    {
      index: 12,
      label: "Глава 12. Чёрная магия и её разоблачение",
      hint: "Сеанс в варьете — кульминация публичного чуда.",
    },
    {
      index: 13,
      label: "Глава 13. К исходу войны",
      hint: "Пилат допрашивает; в Москве появляется фигура без паспорта.",
    },
    {
      index: 14,
      label: "Глава 14. Светлое веселье",
      hint: "Появление Мастера и его рукописи.",
    },
    {
      index: 15,
      label: "Глава 15. Пилат",
      hint: "Приговор и мука выбора у прокуратора.",
    },
    {
      index: 16,
      label: "Глава 16. Забытый разговор",
      hint: "Мастер о сожжённом романе и Маргарите.",
    },
    {
      index: 17,
      label: "Глава 17. Исчезновение",
      hint: "Бегство Мастера; ночной разговор у костра.",
    },
    {
      index: 18,
      label: "Глава 18. Ненужные беглые",
      hint: "Маргарита ждёт знака и решается на ночной полёт.",
    },
    {
      index: 19,
      label: "Глава 19. Маргарита",
      hint: "Преображение и бал у сатаны.",
    },
    {
      index: 20,
      label: "Глава 20. Завершение романа",
      hint: "Иешуа и Пилат — финал внутреннего текста.",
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
          "Плотный мужчина средних лет, круглое лицо, аккуратная борода, круглые пенсне, тёмный пиджак редактора 1930-х.",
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
          "Молодой поэт около 25, тёмные растрёпанные волосы, беспокойные глаза, худые черты, потёртый пиджак, блокнот у груди.",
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
          "Иностранный профессор 40–50 лет, разные глаза, тонкая улыбка, тёмный плащ поверх костюма, седина у висков.",
        imageSrc: portrait("woland"),
        accent: "ochre",
        motif: "cloak",
      },
    },
    {
      id: "korovyev",
      name: "Коровьев",
      role: "свита",
      unlockedAt: ch(1),
      portrait: {
        description:
          "Очень высокий худой мужчина, треснувшее пенсне, насмешливая ухмылка, клетчатый пиджак, жокейская кепка.",
        imageSrc: portrait("korovyev"),
        accent: "ember",
        motif: "hat",
      },
    },
    {
      id: "behemoth",
      name: "Бегемот",
      role: "свита",
      unlockedAt: ch(1),
      portrait: {
        description:
          "Огромный антропоморфный чёрный кот, белая рубашка и бабочка, жёлто-зелёные глаза, озорная ухмылка.",
        imageSrc: portrait("behemoth"),
        accent: "ink",
        motif: "cat",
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
      id: "master",
      name: "Мастер",
      role: "автор романа",
      unlockedAt: ch(13),
      portrait: {
        description:
          "Исхудалый мужчина 35–40 лет, пепельное лицо, чёрная шапочка с буквой М, тёмный плащ, свиток рукописи.",
        imageSrc: portrait("master"),
        accent: "mist",
        motif: "quill",
      },
    },
    {
      id: "margarita",
      name: "Маргарита Николаевна",
      role: "вдохновительница",
      unlockedAt: ch(19),
      portrait: {
        description:
          "Красивая женщина с тёмными волнистыми волосами, решительный взгляд, чёрная мантия ведьмы с высоким воротом.",
        imageSrc: portrait("margarita"),
        accent: "ember",
        motif: "cloak",
      },
    },
    {
      id: "azazello",
      name: "Азазелло",
      role: "свита",
      unlockedAt: ch(18),
      portrait: {
        description:
          "Коренастый рыжий мужчина, огненная борода, клык в спокойной улыбке, косой взгляд, рыжеватый плащ.",
        imageSrc: portrait("azazello"),
        accent: "blood",
        motif: "mask",
      },
    },
    {
      id: "hella",
      name: "Гелла",
      role: "свита",
      unlockedAt: ch(19),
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
      to: "korovyev",
      relation: "господин и слуга",
      unlockedAt: ch(1),
    },
    {
      from: "woland",
      to: "behemoth",
      relation: "господин и слуга",
      unlockedAt: ch(1),
    },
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
      from: "pilate",
      to: "yeshua",
      relation: "допрос и приговор",
      unlockedAt: ch(2),
    },
    {
      from: "master",
      to: "margarita",
      relation: "любовь и роман",
      unlockedAt: ch(16),
    },
    {
      from: "woland",
      to: "margarita",
      relation: "приглашение на бал",
      unlockedAt: ch(19),
    },
    {
      from: "woland",
      to: "azazello",
      relation: "посланник",
      unlockedAt: ch(18),
    },
    {
      from: "woland",
      to: "hella",
      relation: "свита",
      unlockedAt: ch(19),
    },
    {
      from: "master",
      to: "pilate",
      relation: "автор и герой романа",
      unlockedAt: ch(14),
    },
  ],
  places: [
    {
      id: "patriarch-ponds",
      name: "Патриаршие пруды",
      note: "Место первой встречи с Воландом.",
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
      id: "pilate-layer",
      name: "Слой романа о Пилате",
      note: "Древний Ершалаим — внутренний план книги.",
      unlockedAt: ch(2),
      layer: "pilate",
      map: { x: 78, y: 38 },
      imageSrc: placeImage("pilate-layer"),
    },
    {
      id: "apartment",
      name: "Нехорошая квартира",
      note: "Старая квартира с призрачными исчезновениями.",
      unlockedAt: ch(7),
      layer: "moscow",
      map: { x: 22, y: 72 },
      imageSrc: placeImage("apartment"),
    },
    {
      id: "variety-theatre",
      name: "Варьете",
      note: "Театр чёрной магии и разоблачения.",
      unlockedAt: ch(12),
      layer: "moscow",
      map: { x: 58, y: 28 },
      imageSrc: placeImage("variety-theatre"),
    },
  ],
  timeline: [
    {
      id: "ponds-dialogue",
      label: "Разговор у пруда о существовании Христа",
      axis: "moscow",
      unlockedAt: ch(1),
    },
    {
      id: "berlioz-fate",
      label: "Трамвай и пруд глотают скептика",
      axis: "moscow",
      unlockedAt: ch(1),
    },
    {
      id: "ivan-chase",
      label: "Иван преследует странного профессора",
      axis: "moscow",
      unlockedAt: ch(4),
    },
    {
      id: "pilate-interrogation",
      label: "Пилат допрашивает Иешуа",
      axis: "pilate",
      unlockedAt: ch(2),
    },
    {
      id: "pilate-dream",
      label: "Пилат у бассейна слышит приговор совести",
      axis: "pilate",
      unlockedAt: ch(5),
    },
    {
      id: "griboedov-banquet",
      label: "Столкновение свиты и литературного дома",
      axis: "moscow",
      unlockedAt: ch(8),
    },
    {
      id: "variety-show",
      label: "Сеанс чёрной магии в варьете",
      axis: "moscow",
      unlockedAt: ch(12),
    },
    {
      id: "master-appears",
      label: "Мастер рассказывает о своём романе",
      axis: "moscow",
      unlockedAt: ch(14),
    },
    {
      id: "margarita-flight",
      label: "Маргарита летит над Москвой",
      axis: "moscow",
      unlockedAt: ch(19),
    },
    {
      id: "pilate-verdict",
      label: "Приговор Иешуа и мука Пилата",
      axis: "pilate",
      unlockedAt: ch(15),
    },
  ],
  confusionNodes: [
    {
      id: "who-is-woland",
      title: "Кто такой Воланд?",
      summary:
        "Иностранный профессор, цитирующий Армана и знаящий слишком много. Связь с дьяволом проявляется постепенно.",
      unlockedAt: ch(1),
    },
    {
      id: "two-plots",
      title: "Как связаны Москва и Пилат?",
      summary:
        "Два плана: журнальный совет и древний Ершалаим. Связь через роман Мастера и темы вины и совести.",
      unlockedAt: ch(2),
    },
    {
      id: "apartment-mystery",
      title: "Что с квартирой?",
      summary:
        "Квартира №50 и исчезновения — не глюк, а след магического вмешательства в быт.",
      unlockedAt: ch(7),
    },
    {
      id: "retinue-role",
      title: "Зачем свита Воланда?",
      summary:
        "Коровьев, Бегемот, Азазелло и Гелла — не декор: каждый проверяет жадность, трусость и злость москвичей.",
      unlockedAt: ch(8),
    },
    {
      id: "master-novel-line",
      title: "Линия Мастера и сожжённого романа",
      summary:
        "Мастер пишет о Пилате; его текст перекликается с тем, что вы уже читаете в «главе 2».",
      unlockedAt: ch(14),
    },
  ],
}