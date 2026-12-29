import "server-only"
import type { UnderstandingQuestion } from "@/lib/types"

/** Server-owned; payload exposes questions only after chapter 27. topicId must match confusionNodes. */
export const littlePrinceQuiz: UnderstandingQuestion[] = [
  {
    id: "drawing-one",
    kind: "observation",
    topicId: "drawing-one",
    title: "Каким задуман первый рисунок рассказчика?",
    correctId: "boa",
    options: [
      { id: "hat", text: "Шляпа с широкими полями.", feedback: "Так рисунок поняли взрослые. Вспомните пояснение ребёнка." },
      { id: "boa", text: "Удав со слоном внутри.", feedback: "На втором рисунке ребёнок показывает, кого проглотил удав." },
      { id: "plane", text: "Змея, которая нападает на зверя.", feedback: "Такую картинку ребёнок видел в книге. На его рисунке удав уже проглотил добычу." },
    ],
  },
  {
    id: "rose-words",
    kind: "observation",
    topicId: "rose-words",
    title: "В чём, по мнению принца, он ошибся, слушая розу?",
    correctId: "pride",
    options: [
      { id: "silent", text: "Редко разговаривал с ней.", feedback: "Он слушал её очень внимательно. Но что оставалось за словами?" },
      { id: "garden", text: "Сравнивал её с другими розами.", feedback: "Сад роз он увидит гораздо позже, уже на Земле." },
      { id: "pride", text: "Слишком всерьёз принимал её слова.", feedback: "Теперь принц вспоминает, как роза украшала его жизнь и наполняла планету ароматом." },
    ],
  },
  {
    id: "what-is-tame",
    kind: "observation",
    topicId: "what-is-tame",
    title: "Зачем Лис просит приходить в один и тот же час?",
    correctId: "bonds",
    options: [
      { id: "bonds", text: "Чтобы заранее радоваться встрече.", feedback: "Если друг придёт к четырём, Лис начнёт радоваться уже с трёх." },
      { id: "speed", text: "Чтобы быстрее привыкнуть к голосу принца.", feedback: "Поначалу Лис просит посидеть молча. Важна сама возможность ждать друга." },
      { id: "own", text: "Чтобы успеть спрятаться от охотников.", feedback: "Об охотниках Лис говорит, объясняя, чем один день отличается от другого." },
    ],
  },
  {
    id: "what-well-means",
    kind: "observation",
    topicId: "what-well-means",
    title: "С чем лётчик сравнивает воду из колодца?",
    correctId: "gift",
    options: [
      { id: "pills", text: "С водой из источника, к которому хотел пойти принц.", feedback: "Об источнике мечтает принц после разговора с торговцем. Сравнение у колодца принадлежит лётчику." },
      { id: "gift", text: "С рождественским подарком.", feedback: "Вкус воды хранит память о дороге, как подарок хранит память о свете ёлки и музыке." },
      { id: "magic", text: "С ароматом розы.", feedback: "О цветке лётчик думает, когда несёт спящего принца. У колодца он вспоминает своё детство." },
    ],
  },
  {
    id: "return-and-parting",
    kind: "reflection",
    topicId: "return-and-parting",
    title: "Что для вас важнее в прощании у стены?",
    options: [
      { id: "home", text: "Вера принца в то, что он вернётся домой.", feedback: "Какие его слова вам особенно хочется запомнить?" },
      { id: "loss", text: "Горе лётчика, который теряет друга.", feedback: "Какая деталь передаёт его горе точнее всего?" },
      { id: "both", text: "Я чувствую и надежду, и боль.", feedback: "В какой момент одно чувство сменяется другим?" },
    ],
  },
  {
    id: "open-ending",
    kind: "reflection",
    topicId: "open-ending",
    title: "Что вас больше всего трогает в последней главе?",
    options: [
      { id: "care", text: "Забытый ремешок и тревога за розу.", feedback: "Почему такая маленькая деталь не даёт лётчику покоя?" },
      { id: "stars", text: "Звёзды, которые звучат по-разному.", feedback: "Как звучат звёзды для вас после этой главы?" },
      { id: "reader", text: "Просьба написать, если мы встретим принца.", feedback: "Что вы рассказали бы лётчику в письме?" },
    ],
  },
]
