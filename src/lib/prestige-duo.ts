export const duoPrice = 99
export const duoArt = "/places/the-prestige/header.webp"

export type DuoRound = {
  title: string
  question: string
  choices: [string, string]
  together: [string, string]
  apart: string
  discuss: string
}

export const trial: DuoRound = {
  title: "Первый ряд",
  question: "Вы в зале. Фокусник исчезает. Куда вы смотрите?",
  choices: ["На пустую сцену", "На руки помощника"],
  together: [
    "Вы оба оставили помощника без присмотра. Вот кому сегодня повезло.",
    "Две пары глаз следят за помощником. А кто тогда смотрит на фокусника?",
  ],
  apart: "Идеальные соседи по креслам. Пока один следит за сценой, другой замечает, кто двигает декорации.",
  discuss: "Какую деталь в «Престиже» вы заметили раньше другого?",
}

export type DuoAccess =
  | { state: "guest"; salesClosed?: boolean }
  | { state: "unfinished" | "offline" | "available" | "pending" | "canceled" }
  | { state: "open"; rounds: DuoRound[] }
  | { state: "redirect"; url: string }

// A new order is offered only after two people have seen their trial result.
// Existing payment attempts still have a route back from the introductory screen.
export function showCheckout(state: DuoAccess["state"] | undefined, afterTrial: boolean) {
  return state === "pending" || state === "canceled" || (afterTrial && state === "available")
}

export type Pair = [number, number]

export function foxLine(round: DuoRound, [a, b]: Pair) {
  return a === b ? round.together[a] : round.apart
}

export function duoResult(rounds: DuoRound[], answers: Pair[]) {
  const same = answers.filter(([a,b]) => a === b).length
  const different = answers.findIndex(([a,b]) => a !== b)
  const title = same === rounds.length ? "В унисон" : same === 0 ? "По разные стороны сцены"
    : same > rounds.length / 2 ? "В одном ряду" : "С двух ракурсов"
  return {
    title, same,
    invitation: different < 0
      ? "Вы каждый раз выбирали одно и то же. А причины совпали? Вернитесь к разговору о Саре."
      : "Вы разошлись в раунде «" + rounds[different].title + "». Попробуйте сейчас защитить выбор друг друга.",
  }
}
