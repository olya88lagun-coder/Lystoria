import type { Bookmark, World } from "@/lib/types"
import { chernobylQuiz } from "@/lib/chernobyl-quiz"

const ep = (
  episode: number,
  label = `S01E${String(episode).padStart(2, "0")}`
): Bookmark => ({
  kind: "episode",
  season: 1,
  episode,
  label,
})

const portrait = (id: string) => `/portraits/chernobyl/${id}.jpg` as const
const placeImage = (id: string) => `/places/chernobyl/${id}.jpg` as const

export const CHERNOBYL_SILHOUETTE_SRC = "/portraits/chernobyl/silhouette.jpg"
export const CHERNOBYL_PLACE_FOG_SRC = "/places/chernobyl/fog.jpg"

/**
 * HBO «Чернобыль» — serial closed-world exemplar (Prestige-class depth).
 * Progressive episode unlocks; quiz after S01E05.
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
      role: "Заместитель главного инженера на смене эксперимента. В сериале он воплощает давление выполнить план и отказ признать невозможное — жёсткость, которая дорого обходится пультовой.",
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
      role: "Жена пожарного Василия. Через неё сериал показывает Припять изнутри семьи: любовь, больницы и правила, которые ломает близость к пострадавшему.",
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
      role: "Пожарный первой смены у зарева. Его путь делает видимой телесную цену ночи, которую система сначала называет «пожаром».",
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
      role: "Академик, которого отправляют в зону считать риск. Драма делает его голосом научной правды, вынужденным переводить цифры на язык власти.",
      unlockedAt: ep(2),
      portrait: {
        description:
          "Мужчина с усталыми глазами, редкая борода, костюм под пыльным пальто, папка с расчётами.",
        imageSrc: portrait("legasov"),
        accent: "ochre",
        motif: "quill",
      },
    },
    {
      id: "shcherbina",
      name: "Борис Щербина",
      role: "Представитель власти в зоне. Сначала говорит языком приказов, затем всё чаще сталкивается с тем, что цифры Легасова нельзя «сгладить».",
      unlockedAt: ep(2),
      portrait: {
        description:
          "Крупный мужчина в тёмном пальто, седые виски, тяжёлый взгляд чиновника на ветру.",
        imageSrc: portrait("shcherbina"),
        accent: "ink",
        motif: "hat",
      },
    },
    {
      id: "khomyuk",
      name: "Ульяна Хомюк",
      role: "Композитный персонаж сериала: несколько учёных и линий расследования собраны в одну фигуру, которая требует называть причины аварии вслух. Это драма, не биография одного человека.",
      unlockedAt: ep(2),
      portrait: {
        description:
          "Женщина-учёный, короткие светлые волосы, строгий взгляд, блокнот и белый халат.",
        imageSrc: portrait("khomyuk"),
        accent: "mist",
        motif: "spectacles",
      },
    },
    {
      id: "miners-lead",
      name: "Бригадир шахтёров",
      role: "Голос тех, кого посылают под реактор копать ход. Сериал показывает цену приказа «сдержать» без гарантии, что расчёт верен.",
      unlockedAt: ep(3),
      portrait: {
        description:
          "Шахтёр средних лет, закопчённое лицо, каска с фонарём, тяжёлая куртка.",
        imageSrc: portrait("miners-lead"),
        accent: "ember",
        motif: "mask",
      },
    },
    {
      id: "liquidator",
      name: "Ликвидатор",
      role: "Обобщённый образ людей на зачистке: секунды на крыше, свинец и приказ убрать то, чего машины не берут.",
      unlockedAt: ep(4),
      portrait: {
        description:
          "Мужчина в защитном костюме и респираторе, взгляд через узкую щель, пыль на плечах.",
        imageSrc: portrait("liquidator"),
        accent: "blood",
        motif: "cloak",
      },
    },
    {
      id: "gorbachev",
      name: "Михаил Горбачёв",
      role: "Верхний уровень системы, куда доходит доклад. Краткие сцены власти показывают, как формулировка масштаба становится политическим решением.",
      unlockedAt: ep(5),
      portrait: {
        description:
          "Мужчина с характерной отметиной на лбу, тёмный костюм, кабинетный свет.",
        imageSrc: portrait("gorbachev"),
        accent: "gold",
        motif: "crown",
      },
    },
  ],
  relations: [
    {
      from: "lyudmilla",
      to: "vasily",
      relation:
        "Брак и ночь аварии связывают Припять с больницей: близость к пострадавшему ломает формальные правила изоляции.",
      unlockedAt: ep(1),
    },
    {
      from: "dyatlov",
      to: "vasily",
      relation:
        "Смена и пожар встречаются у зарева: пультовая ещё спорит о природе аварии, а пожарные уже входят в жар.",
      unlockedAt: ep(1),
    },
    {
      from: "legasov",
      to: "shcherbina",
      relation:
        "Наука и власть вынуждены идти рядом: один считает риск, другой переводит его в приказы — и оба меняются под давлением фактов.",
      unlockedAt: ep(2),
    },
    {
      from: "legasov",
      to: "khomyuk",
      relation:
        "Вместе ищут формулировку правды, которую система не хочет слышать; Хомюк толкает расследование шире личной осторожности Легасова.",
      unlockedAt: ep(2),
    },
    {
      from: "shcherbina",
      to: "miners-lead",
      relation:
        "Приказ копать под реактором сталкивает язык власти с телесной работой шахтёров.",
      unlockedAt: ep(3),
    },
    {
      from: "liquidator",
      to: "legasov",
      relation:
        "Расчёт дозы и человеческие секунды на крыше: цена цифр, которые звучат в кабинетах.",
      unlockedAt: ep(4),
    },
    {
      from: "legasov",
      to: "gorbachev",
      relation:
        "Доклад системе: научная оценка проходит через фильтр политической речи.",
      unlockedAt: ep(5),
    },
    {
      from: "khomyuk",
      to: "dyatlov",
      relation:
        "Следствие об эксперименте связывает смену на блоке с более широким вопросом о конструкции и вине.",
      unlockedAt: ep(5),
    },
  ],
  places: [
    {
      id: "control-room",
      name: "Блок управления",
      note: "Пульт четвёртого энергоблока в ночь эксперимента. Здесь спорят о показаниях приборов, пока реальность за стеной уже другая. Драма сжимает часы смены в узнаваемый конфликт.",
      unlockedAt: ep(1),
      layer: "plant",
      map: { x: 32, y: 40 },
      imageSrc: placeImage("control-room"),
    },
    {
      id: "reactor-roof",
      name: "Крыша реактора",
      note: "Графит, жар и секунды, которых не хватает. Место, где «пожар» перестаёт быть удобным словом.",
      unlockedAt: ep(1),
      layer: "plant",
      map: { x: 48, y: 28 },
      imageSrc: placeImage("reactor-roof"),
    },
    {
      id: "pripyat-bridge",
      name: "Мост Припяти",
      note: "Горожане смотрят на зарево — ещё не зная цены. Сериал делает этот взгляд одним из самых спорных по исторической точности образов; держите его как драму города, а не как документ.",
      unlockedAt: ep(1),
      layer: "pripyat",
      map: { x: 72, y: 48 },
      imageSrc: placeImage("pripyat-bridge"),
    },
    {
      id: "hospital",
      name: "Больница",
      note: "Ожоги, изоляция и правила, которые ломает любовь. Через палаты сериал переносит катастрофу из техники в тела.",
      unlockedAt: ep(2),
      layer: "pripyat",
      map: { x: 78, y: 68 },
      imageSrc: placeImage("hospital"),
    },
    {
      id: "moscow-office",
      name: "Кабинеты Москвы",
      note: "Совещания, звонки и язык, в котором нельзя сразу сказать «графит». Здесь формулировка масштаба становится политикой.",
      unlockedAt: ep(2),
      layer: "power",
      map: { x: 22, y: 70 },
      imageSrc: placeImage("moscow-office"),
    },
    {
      id: "mine-tunnel",
      name: "Под реактором",
      note: "Шахтный ход и жара — сдержать расплав любой ценой. Работа, которую приказ описывает коротко, а тела проживают долго.",
      unlockedAt: ep(3),
      layer: "plant",
      map: { x: 40, y: 62 },
      imageSrc: placeImage("mine-tunnel"),
    },
    {
      id: "pripyat-yard",
      name: "Двор Припяти",
      note: "Пустые дворы после приказа: зачистка людей и зверей. Город перестаёт быть домом и становится зоной процедуры.",
      unlockedAt: ep(4),
      layer: "pripyat",
      map: { x: 68, y: 58 },
      imageSrc: placeImage("pripyat-yard"),
    },
    {
      id: "trial-hall",
      name: "Зал суда",
      note: "Показательный процесс и борьба за формулировку вины. Драма суда сводит линии сериала к вопросу: кого удобно наказать и что остаётся неназванным.",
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
      characterIds: ["dyatlov", "vasily"],
      placeIds: ["control-room", "reactor-roof"],
      unlockedAt: ep(1),
    },
    {
      id: "bridge-watch",
      label: "Жители Припяти смотрят на зарево",
      axis: "pripyat",
      characterIds: ["lyudmilla"],
      placeIds: ["pripyat-bridge"],
      unlockedAt: ep(1),
    },
    {
      id: "legasov-arrives",
      label: "Легасов и Щербина входят в зону",
      axis: "power",
      characterIds: ["legasov", "shcherbina"],
      placeIds: ["moscow-office", "reactor-roof"],
      unlockedAt: ep(2),
    },
    {
      id: "graphite-truth",
      label: "Спор о графите на крыше",
      axis: "plant",
      characterIds: ["legasov", "shcherbina"],
      placeIds: ["reactor-roof"],
      unlockedAt: ep(2),
    },
    {
      id: "miners-dig",
      label: "Шахтёры роют под реактором",
      axis: "plant",
      characterIds: ["miners-lead", "shcherbina"],
      placeIds: ["mine-tunnel"],
      unlockedAt: ep(3),
    },
    {
      id: "animal-clear",
      label: "Зачистка территории",
      axis: "pripyat",
      characterIds: ["liquidator"],
      placeIds: ["pripyat-yard"],
      unlockedAt: ep(4),
    },
    {
      id: "roof-bots",
      label: "Люди вместо роботов на крыше",
      axis: "plant",
      characterIds: ["liquidator", "legasov"],
      placeIds: ["reactor-roof"],
      unlockedAt: ep(4),
    },
    {
      id: "trial",
      label: "Суд и публичная правда",
      axis: "power",
      characterIds: ["legasov", "khomyuk", "dyatlov", "gorbachev"],
      placeIds: ["trial-hall"],
      unlockedAt: ep(5),
    },
  ],
  confusionNodes: [
    {
      id: "what-exploded",
      title: "Что взорвалось на станции?",
      summary:
        "Факт / ориентир сериала: ночью на четвёртом блоке сорвало крышу, и в пультовой спорят, можно ли смотреть на реактор. Драма: спор о графите на земле становится способом назвать аварию настоящей, а не «пожаром». Интерпретация: сцена учит читать отказ системы признать невозможное — не как урок физики целиком, а как конфликт языка и реальности.",
      discussionQuestion: "В какой момент для вас «пожар» перестал быть достаточным словом?",
      unlockedAt: ep(1),
    },
    {
      id: "why-legasov",
      title: "Зачем Легасов рядом со Щербиной?",
      summary:
        "Драма сериала: учёный считает риск в цифрах, чиновник — в приказах. Вместе они пытаются назвать масштаб так, чтобы система услышала. Факт-рамка: реальные фигуры существовали, но диалоги и темп сближения сжаты. Интерпретация: пара показывает, как правда проходит через перевод на язык власти — и меняет обоих.",
      discussionQuestion: "Кто в этой паре для вас чаще «переводит», а кто «считает» — и меняется ли это по сериям?",
      unlockedAt: ep(2),
    },
    {
      id: "miners-why",
      title: "Зачем шахтёры под реактором?",
      summary:
        "Драма: нужен ход под фундамент, чтобы сбить температуру; цена — люди в жаре без полной гарантии расчёта. Факт / осторожность: реальные работы по сдерживанию были сложнее и дольше, чем пять серий. Интерпретация: приказ «сдержать» звучит коротко, а тело проживает его как долгую неизвестность.",
      discussionQuestion: "Что в этой линии для вас важнее — героизм, расчёт или принуждение приказа?",
      unlockedAt: ep(3),
    },
    {
      id: "liquidators-cost",
      title: "Что стоит «зачистка»?",
      summary:
        "Драма: секунды на крыше, свинец на теле, люди вместо отказавших машин. Факт-рамка: ликвидация была огромной и разнородной; сериал выбирает узнаваемые образы дозы. Интерпретация: героизм здесь измеряется временем и телом, а не лозунгом «счастье всего человечества».",
      discussionQuestion: "Какую цену сериал делает видимой, а какую оставляет за кадром?",
      unlockedAt: ep(4),
    },
    {
      id: "who-is-guilty",
      title: "Кто виноват по суду?",
      summary:
        "Драма финала: процесс ищет удобных виновных; Легасов и Хомюк пытаются сказать о конструкции и эксперименте шире одного Дятлова. Факт / осторожность: судебные линии и ответственность в истории сложнее экранного зала. Интерпретация: вопрос «кто виноват» может закрыть разговор о системе — или открыть его.",
      discussionQuestion: "Чью вину сериал делает удобной, а чью — трудной для названия?",
      unlockedAt: ep(5),
    },
    {
      id: "drama-vs-history",
      title: "Где драма, а где история?",
      summary:
        "Факт: авария 1986 года и её последствия реальны. Драма сериала: сжатие сроков, композитные персонажи (в том числе Хомюк), отдельные спорные образы вроде моста. Интерпретация: Мейзин и companion podcast сами проговаривают изменения — чтобы зритель не принял художественное решение за документ. Листория держит ту же границу.",
      discussionQuestion: "Какой момент вы бы сверили с историческим источником — и зачем?",
      unlockedAt: ep(5),
    },
    {
      id: "cost-of-truth",
      title: "Какова цена правды?",
      summary:
        "Сквозная идея мини-сериала: общество, привыкшее к полезной лжи, платит телами, карьерами и памятью, когда правда всё же прорывается. Драма показывает это через пультовую, Припять, кабинеты и суд. Интерпретация: «сказать правду» здесь не моральный слоган, а риск с конкретной ценой — разная для пожарного, академика и чиновника.",
      discussionQuestion: "Чью цену правды вы унесли с собой сильнее всего после финала?",
      unlockedAt: ep(5),
    },
  ],
  understandingCheck: {
    unlockedAt: ep(5),
    questions: chernobylQuiz,
  },
}

export { chernobylSources } from "@/lib/chernobyl-content"
