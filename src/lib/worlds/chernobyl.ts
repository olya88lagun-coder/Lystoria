import type { Bookmark, World } from "@/lib/types"

const ep = (
  episode: number,
  label = `S01E${String(episode).padStart(2, "0")}`
): Bookmark => ({
  kind: "episode",
  season: 1,
  episode,
  label,
})

const portrait = (id: string) =>
  `/portraits/chernobyl/${id}.jpg` as const

const placeImage = (id: string) =>
  `/places/chernobyl/${id}.jpg` as const

export const CHERNOBYL_SILHOUETTE_SRC =
  "/portraits/chernobyl/silhouette.jpg"

export const CHERNOBYL_PLACE_FOG_SRC = "/places/chernobyl/fog.jpg"

/**
 * HBO «Чернобыль» — series closed-world exemplar.
 * Episode unlocks + curated visuals; template for longer multi-season titles.
 */
export const chernobylWorld: World = {
  workId: "chernobyl",
  atmosphere: {
    imageSrc: "/atmospheres/chernobyl.jpg",
    tint: "#1a2428",
    glow: "rgba(180, 190, 160, 0.14)",
  },
  silhouetteSrc: CHERNOBYL_SILHOUETTE_SRC,
  placeFogSrc: CHERNOBYL_PLACE_FOG_SRC,
  layerLabels: {
    plant: "АЭС",
    pripyat: "Припять",
    power: "Власть",
  },
  episodeGuides: [
    {
      season: 1,
      episode: 1,
      label: "S01E01. 1:23:45",
      hint: "Ночь взрыва: блок управления, Дятлов, первые пожарные; Припять ещё смотрит на зарево.",
    },
    {
      season: 1,
      episode: 2,
      label: "S01E02. Сохраняйте спокойствие",
      hint: "Легасов и Щербина прибывают; учёные спорят о графите и масштабе, пока город дышит пеплом.",
    },
    {
      season: 1,
      episode: 3,
      label: "S01E03. Откройся, земля",
      hint: "Шахтёры, могильник и цена «сдерживания» — земля принимает то, что нельзя показать.",
    },
    {
      season: 1,
      episode: 4,
      label: "S01E04. Счастье всего человечества",
      hint: "Ликвидаторы, зачистка и звери; человечность сталкивается с приказом.",
    },
    {
      season: 1,
      episode: 5,
      label: "S01E05. Вічная пам'ять",
      hint: "Суд, правда о эксперименте и память — кто виноват и что остаётся после цифр.",
    },
  ],
  characters: [
    {
      id: "dyatlov",
      name: "Анатолий Дятлов",
      role: "зам. главного инженера",
      unlockedAt: ep(1),
      portrait: {
        description:
          "Мужчина средних лет, жёсткий взгляд, редкие волосы, лабораторный халат поверх рубашки, тень пультовой.",
        imageSrc: portrait("dyatlov"),
        accent: "ink",
        motif: "spectacles",
      },
    },
    {
      id: "lyudmilla",
      name: "Людмила Игнатенко",
      role: "жена пожарного",
      unlockedAt: ep(1),
      portrait: {
        description:
          "Молодая женщина, тёмные волосы, тревожные глаза, пальто поверх простого платья, ночь Припяти.",
        imageSrc: portrait("lyudmilla"),
        accent: "mist",
        motif: "wing",
      },
    },
    {
      id: "vasily",
      name: "Василий Игнатенко",
      role: "пожарный",
      unlockedAt: ep(1),
      portrait: {
        description:
          "Молодой пожарный, коротко стрижен, копоть на лице, каска и куртка, усталая решимость.",
        imageSrc: portrait("vasily"),
        accent: "ember",
        motif: "mask",
      },
    },
    {
      id: "legasov",
      name: "Валерий Легасов",
      role: "академик",
      unlockedAt: ep(2),
      portrait: {
        description:
          "Учёный 50-х, очки, седеющие волосы, мятый костюм, блокнот, взгляд человека, который считает риск.",
        imageSrc: portrait("legasov"),
        accent: "ochre",
        motif: "spectacles",
      },
    },
    {
      id: "shcherbina",
      name: "Борис Щербина",
      role: "зампред Совмина",
      unlockedAt: ep(2),
      portrait: {
        description:
          "Плотный чиновник, седые волосы, жёсткая челюсть, тёмное пальто, привычка командовать.",
        imageSrc: portrait("shcherbina"),
        accent: "blood",
        motif: "hat",
      },
    },
    {
      id: "khomyuk",
      name: "Ульяна Хомюк",
      role: "физик",
      unlockedAt: ep(2),
      portrait: {
        description:
          "Женщина-учёный, короткие светлые волосы, острый взгляд, практичный пиджак, папка с расчётами.",
        imageSrc: portrait("khomyuk"),
        accent: "gold",
        motif: "spectacles",
      },
    },
    {
      id: "miners-lead",
      name: "Бригадир шахтёров",
      role: "ликвидация",
      unlockedAt: ep(3),
      portrait: {
        description:
          "Коренастый шахтёр, угольная пыль на лице, каска с фонарём, насмешливая усталость.",
        imageSrc: portrait("miners-lead"),
        accent: "ink",
        motif: "hat",
      },
    },
    {
      id: "liquidator",
      name: "Ликвидатор",
      role: "зачистка крыши",
      unlockedAt: ep(4),
      portrait: {
        description:
          "Молодой солдат в свинцовом фартуке и респираторе, глаза над маской, секунды на крыше.",
        imageSrc: portrait("liquidator"),
        accent: "mist",
        motif: "mask",
      },
    },
    {
      id: "gorbachev",
      name: "Михаил Горбачёв",
      role: "генсек",
      unlockedAt: ep(5),
      portrait: {
        description:
          "Мужчина с фирменной отметиной на лбу, серый костюм, сдержанное лицо власти на трибуне.",
        imageSrc: portrait("gorbachev"),
        accent: "ochre",
        motif: "hat",
      },
    },
  ],
  relations: [
    {
      from: "lyudmilla",
      to: "vasily",
      relation: "любовь и уход",
      unlockedAt: ep(1),
    },
    {
      from: "dyatlov",
      to: "vasily",
      relation: "смена и пожар",
      unlockedAt: ep(1),
    },
    {
      from: "legasov",
      to: "shcherbina",
      relation: "наука и власть",
      unlockedAt: ep(2),
    },
    {
      from: "legasov",
      to: "khomyuk",
      relation: "ищут правду",
      unlockedAt: ep(2),
    },
    {
      from: "shcherbina",
      to: "miners-lead",
      relation: "приказ копать",
      unlockedAt: ep(3),
    },
    {
      from: "liquidator",
      to: "legasov",
      relation: "цена расчёта",
      unlockedAt: ep(4),
    },
    {
      from: "legasov",
      to: "gorbachev",
      relation: "доклад системе",
      unlockedAt: ep(5),
    },
    {
      from: "khomyuk",
      to: "dyatlov",
      relation: "следствие об эксперименте",
      unlockedAt: ep(5),
    },
  ],
  places: [
    {
      id: "control-room",
      name: "Блок управления",
      note: "Пульт четвёртого энергоблока в ночь эксперимента.",
      unlockedAt: ep(1),
      layer: "plant",
      map: { x: 32, y: 40 },
      imageSrc: placeImage("control-room"),
    },
    {
      id: "reactor-roof",
      name: "Крыша реактора",
      note: "Графит, жар и секунды, которых не хватает.",
      unlockedAt: ep(1),
      layer: "plant",
      map: { x: 48, y: 28 },
      imageSrc: placeImage("reactor-roof"),
    },
    {
      id: "pripyat-bridge",
      name: "Мост Припяти",
      note: "Горожане смотрят на зарево — ещё не зная цены.",
      unlockedAt: ep(1),
      layer: "pripyat",
      map: { x: 72, y: 48 },
      imageSrc: placeImage("pripyat-bridge"),
    },
    {
      id: "hospital",
      name: "Больница",
      note: "Ожоги, изоляция и правила, которые ломает любовь.",
      unlockedAt: ep(2),
      layer: "pripyat",
      map: { x: 78, y: 68 },
      imageSrc: placeImage("hospital"),
    },
    {
      id: "moscow-office",
      name: "Кабинеты Москвы",
      note: "Совещания, звонки и язык, в котором нельзя сказать «графит».",
      unlockedAt: ep(2),
      layer: "power",
      map: { x: 22, y: 70 },
      imageSrc: placeImage("moscow-office"),
    },
    {
      id: "mine-tunnel",
      name: "Под реактором",
      note: "Шахтный ход и жара — сдержать расплав любой ценой.",
      unlockedAt: ep(3),
      layer: "plant",
      map: { x: 40, y: 62 },
      imageSrc: placeImage("mine-tunnel"),
    },
    {
      id: "pripyat-yard",
      name: "Двор Припяти",
      note: "Пустые дворы после приказа: зачистка людей и зверей.",
      unlockedAt: ep(4),
      layer: "pripyat",
      map: { x: 68, y: 58 },
      imageSrc: placeImage("pripyat-yard"),
    },
    {
      id: "trial-hall",
      name: "Зал суда",
      note: "Показательный процесс и борьба за формулировку вины.",
      unlockedAt: ep(5),
      layer: "power",
      map: { x: 58, y: 78 },
      imageSrc: placeImage("trial-hall"),
    },
  ],
  timeline: [
    {
      id: "explosion-night",
      label: "Взрыв на четвёртом блоке",
      axis: "plant",
      unlockedAt: ep(1),
    },
    {
      id: "bridge-watch",
      label: "Жители Припяти смотрят на зарево",
      axis: "pripyat",
      unlockedAt: ep(1),
    },
    {
      id: "legasov-arrives",
      label: "Легасов и Щербина входят в зону",
      axis: "power",
      unlockedAt: ep(2),
    },
    {
      id: "graphite-truth",
      label: "Спор о графите на крыше",
      axis: "plant",
      unlockedAt: ep(2),
    },
    {
      id: "miners-dig",
      label: "Шахтёры роют под реактором",
      axis: "plant",
      unlockedAt: ep(3),
    },
    {
      id: "animal-clear",
      label: "Зачистка территории",
      axis: "pripyat",
      unlockedAt: ep(4),
    },
    {
      id: "roof-bots",
      label: "Люди вместо роботов на крыше",
      axis: "plant",
      unlockedAt: ep(4),
    },
    {
      id: "trial",
      label: "Суд и публичная правда",
      axis: "power",
      unlockedAt: ep(5),
    },
  ],
  confusionNodes: [
    {
      id: "what-exploded",
      title: "Что взорвалось на станции?",
      summary:
        "Ночью на четвёртом блоке сорвало крышу. В пультовой спорят, можно ли смотреть на реактор и что означает графит на земле.",
      unlockedAt: ep(1),
    },
    {
      id: "why-legasov",
      title: "Зачем Легасов рядом со Щербиной?",
      summary:
        "Учёный считает риск в цифрах, чиновник — в приказах. Вместе они пытаются назвать масштаб так, чтобы система услышала.",
      unlockedAt: ep(2),
    },
    {
      id: "miners-why",
      title: "Зачем шахтёры под реактором?",
      summary:
        "Нужен ход под фундамент, чтобы сбить температуру. Цена — люди в жаре без гарантии, что расчёт верен.",
      unlockedAt: ep(3),
    },
    {
      id: "liquidators-cost",
      title: "Что стоит «зачистка»?",
      summary:
        "Секунды на крыше, свинец на теле и приказ убрать то, чего машины не берут. Героизм здесь — единица измерения дозы.",
      unlockedAt: ep(4),
    },
    {
      id: "who-is-guilty",
      title: "Кто виноват по суду?",
      summary:
        "Процесс ищет удобных виновных. Легасов и Хомюк пытаются сказать о конструкции и эксперименте — шире, чем один Дятлов.",
      unlockedAt: ep(5),
    },
  ],
}
