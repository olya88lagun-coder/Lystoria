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
      hint: "Дятлов требует подать воду в реактор. А во дворе станции пожарные уже ступают по его обломкам.",
    },
    {
      season: 1,
      episode: 2,
      label: "S01E02. Пожалуйста, сохраняйте спокойствие",
      hint: "Из окна вертолёта Легасов видит то, о чём в Москве прочёл лишь одну строчку в докладе. А в Припять один за другим въезжают автобусы.",
    },
    {
      season: 1,
      episode: 3,
      label: "S01E03. Да разверзнется Земля!",
      hint: "Пока шахтёры прокладывают тоннель под станцией, в московской больнице Хомюк расспрашивает тех, кто дежурил у пульта в ночь аварии.",
    },
    {
      season: 1,
      episode: 4,
      label: "S01E04. Счастье всего человечества",
      hint: "На крыше у каждого есть полторы минуты. В опустевших сёлах солдатам приходится искать животных, которых хозяева оставили дома.",
    },
    {
      season: 1,
      episode: 5,
      label: "S01E05. Вечная память",
      hint: "В зале суда Легасов крепит к доске красные и синие карточки. Минуту за минутой мы вновь проживаем ночь аварии.",
    },
  ],
  characters: [
    {
      id: "dyatlov",
      name: "Анатолий Дятлов",
      role: "Заместитель главного инженера станции. В ту ночь он руководит испытанием. Когда с четвёртого блока приходят первые известия о разрушениях, Дятлов требует подать воду в реактор. Он уверен, что тот цел.",
      unlockedAt: ep(1),
      portrait: {
        description:
          "Дятлов в белом халате поверх рубашки.",
        imageSrc: portrait("dyatlov"),
        accent: "ink",
        motif: "spectacles",
      },
    },
    {
      id: "lyudmilla",
      name: "Людмила Игнатенко",
      role: "Жена пожарного Василия Игнатенко. Людмила привыкла, что мужа могут поднять по тревоге среди ночи. Только на этот раз она видит зарево из собственного окна.",
      unlockedAt: ep(1),
      portrait: {
        description:
          "Людмила в пальто. Взгляд у неё встревоженный.",
        imageSrc: portrait("lyudmilla"),
        accent: "mist",
        motif: "wing",
      },
    },
    {
      id: "vasily",
      name: "Василий Игнатенко",
      role: "Один из первых пожарных, приехавших на станцию в ночь аварии. На его глазах товарищ поднимает с земли чёрный обломок и почти сразу жалуется на боль в руке.",
      unlockedAt: ep(1),
      portrait: {
        description:
          "Василий в пожарной каске. На лице следы копоти.",
        imageSrc: portrait("vasily"),
        accent: "ember",
        motif: "mask",
      },
    },
    {
      id: "legasov",
      name: "Валерий Легасов",
      role: "Академик, химик, член правительственной комиссии. Пока на совещании готовятся утвердить план действий, Легасов перечитывает доклад. Там сказано, что пожарный обжёг руку о чёрный камень. Легасов догадывается, откуда тот взялся.",
      unlockedAt: ep(2),
      portrait: {
        description:
          "Легасов с папкой в руках.",
        imageSrc: portrait("legasov"),
        accent: "ochre",
        motif: "quill",
      },
    },
    {
      id: "shcherbina",
      name: "Борис Щербина",
      role: "Заместитель председателя Совета министров СССР, глава правительственной комиссии. По пути на станцию Щербина просит Легасова объяснить, как устроен реактор. Вскоре от того, насколько хорошо он понял ответ, будут зависеть его решения.",
      unlockedAt: ep(2),
      portrait: {
        description:
          "Щербина в тёмном пальто. У висков заметна седина.",
        imageSrc: portrait("shcherbina"),
        accent: "ink",
        motif: "hat",
      },
    },
    {
      id: "khomyuk",
      name: "Ульяна Хомюк",
      role: "Физик из Минска. По показаниям приборов в своей лаборатории Хомюк понимает, что в сотнях километров случилась авария. В этой героине сценарист объединил черты многих учёных, которые выясняли причины взрыва.",
      unlockedAt: ep(2),
      portrait: {
        description:
          "Ульяна Хомюк в белом халате.",
        imageSrc: portrait("khomyuk"),
        accent: "mist",
        motif: "spectacles",
      },
    },
    {
      id: "miners-lead",
      name: "Бригадир шахтёров",
      role: "Ему предстоит вести своих людей под четвёртый блок. Когда в тоннеле становится нечем дышать, он идёт за вентиляторами. Человеку, который двадцать лет проработал в шахте, пытаются объяснить, чем опасна пыль.",
      unlockedAt: ep(3),
      portrait: {
        description:
          "Бригадир в шахтёрской каске с фонарём.",
        imageSrc: portrait("miners-lead"),
        accent: "ember",
        motif: "mask",
      },
    },
    {
      id: "liquidator",
      name: "Ликвидатор",
      role: "Один из тех, кому поручили сбросить с крыши обломки графита. Ещё в коридоре он должен запомнить дорогу туда и обратно. Наверху времени осмотреться не будет.",
      unlockedAt: ep(4),
      portrait: {
        description:
          "Ликвидатор в защитном костюме и респираторе.",
        imageSrc: portrait("liquidator"),
        accent: "blood",
        motif: "cloak",
      },
    },
    {
      id: "gorbachev",
      name: "Михаил Горбачёв",
      role: "Генеральный секретарь ЦК КПСС. На совещаниях Горбачёв слушает доклады о том, что происходит на станции. Порой достаточно одного его короткого вопроса, чтобы в комнате стало тихо.",
      unlockedAt: ep(5),
      portrait: {
        description:
          "Михаил Горбачёв в тёмном костюме.",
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
        "Василий торопится на вызов. Людмиле остаётся ждать. Из их квартиры станцию видно так хорошо, что отвести взгляд от окна почти невозможно.",
      unlockedAt: ep(1),
    },
    {
      from: "dyatlov",
      to: "vasily",
      relation:
        "Дятлов ещё пытается выяснить, откуда взялись обломки. Во дворе станции Василий и его товарищи уже ходят среди них.",
      unlockedAt: ep(1),
    },
    {
      from: "legasov",
      to: "shcherbina",
      relation:
        "В вертолёте Щербина требует подлететь ближе к реактору. Легасов обращается прямо к пилоту. Кому из двоих тот подчинится?",
      unlockedAt: ep(2),
    },
    {
      from: "legasov",
      to: "khomyuk",
      relation:
        "Легасов смотрит на разрушенный блок с воздуха. Хомюк за сотни километров от станции изучает пробы из минской лаборатории. Их выводы сходятся.",
      unlockedAt: ep(2),
    },
    {
      from: "shcherbina",
      to: "miners-lead",
      relation:
        "Комиссии Щербины нужен тоннель под реактором. Бригадиру нужно знать, в каких условиях будут работать его люди и чем они рискуют.",
      unlockedAt: ep(3),
    },
    {
      from: "liquidator",
      to: "legasov",
      relation:
        "По расчётам Легасова, на крыше можно провести лишь полторы минуты. Ликвидатору за этот срок нужно добежать до обломков, подцепить графит лопатой и успеть к выходу.",
      unlockedAt: ep(4),
    },
    {
      from: "legasov",
      to: "gorbachev",
      relation:
        "Горбачёв просит оценить возможные последствия аварии. Легасову приходится объяснять, что произойдёт, если сбудутся худшие опасения учёных.",
      unlockedAt: ep(5),
    },
    {
      from: "khomyuk",
      to: "dyatlov",
      relation:
        "Хомюк пытается восстановить последние минуты испытания, которым руководил Дятлов. Для неё особенно важно, что произошло сразу после нажатия кнопки аварийной защиты.",
      unlockedAt: ep(5),
    },
  ],
  places: [
    {
      id: "control-room",
      name: "Блочный щит управления",
      note: "За этими пультами дежурит ночная смена четвёртого блока. После взрыва сюда один за другим возвращаются люди, побывавшие у реактора. Каждому приходится доказывать, что он видел собственными глазами.",
      unlockedAt: ep(1),
      layer: "plant",
      map: { x: 32, y: 40 },
      imageSrc: placeImage("control-room"),
    },
    {
      id: "reactor-roof",
      name: "Крыша энергоблока",
      note: "Пожарные тянут рукава по лестницам. Снизу видно, где горит кровля. Среди обломков на крыше им предстоит найти дорогу к огню.",
      unlockedAt: ep(1),
      layer: "plant",
      map: { x: 48, y: 28 },
      imageSrc: placeImage("reactor-roof"),
    },
    {
      id: "pripyat-bridge",
      name: "Мост в Припяти",
      note: "Отсюда хорошо видно зарево над станцией. На мост приходят целыми семьями, берут с собой детей. Ветер подхватывает пепел, и на миг кажется, будто в апреле пошёл снег.",
      unlockedAt: ep(1),
      layer: "pripyat",
      map: { x: 72, y: 48 },
      imageSrc: placeImage("pripyat-bridge"),
    },
    {
      id: "hospital",
      name: "Больница",
      note: "В приёмное отделение везут пожарных и работников станции. Людмила пробирается сквозь толпу, высматривая одно знакомое лицо.",
      unlockedAt: ep(2),
      layer: "pripyat",
      map: { x: 78, y: 68 },
      imageSrc: placeImage("hospital"),
    },
    {
      id: "moscow-office",
      name: "Зал заседаний в Москве",
      note: "У каждого участника совещания перед глазами один и тот же доклад. Когда Легасов просит вернуться к строчке об ожоге на руке пожарного, разговор принимает совсем другой оборот.",
      unlockedAt: ep(2),
      layer: "power",
      map: { x: 22, y: 70 },
      imageSrc: placeImage("moscow-office"),
    },
    {
      id: "mine-tunnel",
      name: "Тоннель под реактором",
      note: "Шахтёры прокладывают тоннель под фундаментом четвёртого блока. Внизу так жарко, что они просят поставить вентиляторы. Пикалов отказывает. Вентиляторы поднимут в воздух радиоактивную пыль.",
      unlockedAt: ep(3),
      layer: "plant",
      map: { x: 40, y: 62 },
      imageSrc: placeImage("mine-tunnel"),
    },
    {
      id: "pripyat-yard",
      name: "Двор в Припяти",
      note: "Окна выходят во двор, как в тысячах других домов. Здесь особенно остро замечаешь, каких звуков не хватает. Никто не хлопает дверью подъезда, никто не зовёт детей обедать.",
      unlockedAt: ep(4),
      layer: "pripyat",
      map: { x: 68, y: 58 },
      imageSrc: placeImage("pripyat-yard"),
    },
    {
      id: "trial-hall",
      name: "Зал суда",
      note: "Рядом со свидетельской трибуной стоит доска с цветными карточками. Пока Легасов объясняет, что означают цвета, действие переносится в ночь аварии. Теперь за каждым движением оператора у пульта мы следим особенно пристально.",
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
      label: "Легасов и Щербина подлетают к станции",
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
      label: "Шахтёры прокладывают тоннель",
      axis: "plant",
      characterIds: ["miners-lead", "shcherbina"],
      placeIds: ["mine-tunnel"],
      unlockedAt: ep(3),
    },
    {
      id: "animal-clear",
      label: "Солдаты ищут брошенных животных",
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
      label: "Легасов объясняет, как произошла авария",
      axis: "power",
      characterIds: ["legasov", "khomyuk", "dyatlov", "shcherbina"],
      placeIds: ["trial-hall"],
      unlockedAt: ep(5),
    },
  ],
  confusionNodes: [
    {
      id: "what-exploded",
      title: "Почему Дятлов требует подать воду?",
      summary:
        "Дятлов убеждён, что реактор цел. Пока он в этом уверен, распоряжение кажется разумным. Но мы уже побывали с пожарными во дворе и видели куски графита, которые прежде находились внутри реактора. Оттого с каждым повторением приказа всё страшнее за тех, кто идёт его выполнять.",
      discussionQuestion: "В какой момент вы перестали верить, что реактор цел?",
      unlockedAt: ep(1),
    },
    {
      id: "why-legasov",
      title: "Кого послушает пилот?",
      summary:
        "Щербина хочет увидеть реактор сверху. Легасов понимает, чем грозит такой полёт, и предупреждает пилота. На несколько долгих секунд исход спора двух пассажиров зависит от человека, которого мы почти не видим.",
      discussionQuestion: "Что убедило бы вас на месте пилота?",
      unlockedAt: ep(2),
    },
    {
      id: "miners-why",
      title: "Зачем под станцией роют тоннель?",
      summary:
        "В третьей серии учёные опасаются, что расплавленное топливо прожжёт основание блока. Они хотят установить под ним теплообменник для охлаждения. Ещё неизвестно, понадобится ли он. А спуститься под землю шахтёрам нужно уже сегодня.",
      discussionQuestion: "О чём на месте бригадира вы спросили бы Легасова до начала работ?",
      unlockedAt: ep(3),
    },
    {
      id: "liquidators-cost",
      title: "Почему сцена на крыше кажется такой долгой?",
      summary:
        "После отказа робота на крышу выходят люди. На всю работу каждому дают девяносто секунд. Камера следует за одним из ликвидаторов почти вплотную. Вначале ждёшь, когда он доберётся до графита. На обратном пути уже следишь за его ногами.",
      discussionQuestion: "Какой момент на крыше показался вам самым долгим?",
      unlockedAt: ep(4),
    },
    {
      id: "who-is-guilty",
      title: "Зачем Легасову цветные карточки?",
      summary:
        "Красные и синие карточки помогают следить за тем, как меняется мощность реактора. Мы уже знаем, какие решения приняла смена. Под конец Легасов объясняет, почему нажатие кнопки аварийной защиты в тех условиях ускорило катастрофу. Кто мог предупредить об этом людей за пультом?",
      discussionQuestion: "Что вы теперь замечаете в сцене у пульта, чего не заметили в первой серии?",
      unlockedAt: ep(5),
    },
    {
      id: "drama-vs-history",
      title: "Была ли на самом деле Ульяна Хомюк?",
      summary:
        "Ульяну Хомюк придумал Крейг Мейзин. За ней стоят десятки учёных, которые разбирались в причинах аварии. Когда в титрах появляются их лица, вспоминаешь, сколько работы мы привыкли приписывать одной героине. Выступление Легасова на суде тоже придумано для сериала. На том процессе он не выступал.",
      discussionQuestion: "Как изменилось ваше отношение к Хомюк, когда вы увидели фотографии в титрах?",
      unlockedAt: ep(5),
    },
    {
      id: "cost-of-truth",
      title: "Зачем Легасов записывает свой рассказ?",
      summary:
        "В начале сериала человек сидит перед магнитофоном и говорит в пустой комнате. К финалу мы знаем, сколько у него было слушателей на совещаниях и в суде. Зачем тогда ещё раз рассказывать всё с самого начала? Быть может, только здесь он может сам решить, на чём закончить рассказ.",
      discussionQuestion: "Кому, по-вашему, Легасов хотел оставить эти записи?",
      unlockedAt: ep(5),
    },
  ],
  understandingCheck: {
    unlockedAt: ep(5),
    questions: chernobylQuiz,
  },
}

export { chernobylSources } from "@/lib/chernobyl-content"
