"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useSignIn } from "./auth-controls"
import { ArrowRight, UsersRound, X } from "lucide-react"
import { BRAND_MASCOT_SMALL_SRC } from "@/lib/brand"
import { mediaUrl } from "@/lib/media-url"
import { trackStory } from "@/lib/story-events"
import { duoArt, duoPrice, duoResult, foxLine, showCheckout, trial, type DuoAccess, type DuoRound, type Pair } from "@/lib/prestige-duo"
import { CopyInvitation } from "./copy-invitation"
import { DuoPostcard } from "./prestige-postcard"
import "./prestige-duo.css"

// Both entrances use the same in-memory game and server access check.
export function EveningTicket() {
  const [mode, setMode] = useState<"trial" | "access">()
  const router = useRouter()
  return <section className="pd evening-ticket" aria-labelledby="evening-title">
    <img className="evening-art" src={mediaUrl(duoArt)} alt="" />
    <div className="evening-copy">
      <p className="together-kicker">После титров · Вечер для двоих</p>
      <h2 id="evening-title">Престиж</h2>
      <p>Куда вы смотрите, когда фокусник исчезает? Ответьте по очереди на одном телефоне. Лис покажет оба ответа и предложит вопрос для разговора.</p>
      <button type="button" className="pd-gold" onClick={() => { setMode("trial"); trackStory("duo_trial") }}>
        Сыграть бесплатно <ArrowRight aria-hidden size={18} />
      </button>
      <p className="evening-details">Пробный раунд без спойлеров и входа.<br />7 раундов и открытка — {duoPrice} ₽ за двоих.</p>
      <button className="evening-access" type="button" onClick={() => setMode("access")}>Проверить доступ к вечеру</button>
    </div>
    {mode && <Evening initial={mode === "trial" ? "first" : "intro"} close={() => setMode(undefined)}
      onMark={afterTrial => router.push("/work/the-prestige?tab=" + (afterTrial ? "duo-continue" : "duo-bookmark"))} />}
  </section>
}

type Props = { onMark: (afterTrial: boolean) => void; autoOpen?: "intro" | "offer"; onSolo?: () => void }

export function PrestigeDuo({ onMark, autoOpen, onSolo }: Props) {
  const [playing, setPlaying] = useState(autoOpen)
  const launch = useRef<HTMLButtonElement>(null)
  function close() {
    setPlaying(undefined)
    const url = new URL(location.href)
    if (url.searchParams.get("tab") === "duo") {
      url.searchParams.set("tab", "guide")
      history.replaceState(null, "", url)
    }
    launch.current?.focus()
  }
  return <section className="pd" aria-label="После титров">
    <div className="pd-ticket" style={{ backgroundImage: 'url("' + mediaUrl(duoArt) + '")' }}>
      <div>
        <p className="pd-label">После титров · Престиж</p>
        <h2>Один фильм. Два взгляда.</h2>
        <p>Выберите ответы по очереди на одном устройстве. Лис откроет их, когда ответят оба.</p>
      </div>
      <div className="pd-stub">
        <button type="button" className="pd-gold" ref={launch} onClick={() => setPlaying("intro")}>
          <UsersRound size={19} aria-hidden /> Обсудить вдвоём
        </button>
        <span>Пробный раунд бесплатно</span>
        <span>Ещё 7 раундов · {duoPrice} ₽ за двоих</span>
        {onSolo && <button type="button" className="pd-solo" onClick={onSolo}>Разобраться самому</button>}
      </div>
    </div>
    {playing && <Evening close={close} initial={playing} onMark={afterTrial => { close(); onMark(afterTrial) }} />}
  </section>
}

type Step = "intro" | "first" | "pass" | "second" | "reveal" | "offer" | "finish"
type Access = Exclude<DuoAccess, { state: "redirect" }> & { test?: boolean }

async function requestAccess(action: "buy" | "status", signal: AbortSignal, test?: boolean) {
  const response = await fetch("/api/prestige-duo", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, test }), signal, cache: "no-store",
  })
  if (!response.ok) throw new Error("Access unavailable")
  return await response.json() as DuoAccess & { test?: boolean }
}

function Evening({ close, onMark, initial }: { close: () => void; onMark: Props["onMark"]; initial: "first" | "intro" | "offer" }) {
  const { show } = useSignIn()
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [access, setAccess] = useState<Access>()
  const [loading, setLoading] = useState(true)
  const [buying, setBuying] = useState(false)
  const [error, setError] = useState(false)
  const [step, setStep] = useState<Step>(initial)
  const [leaving, setLeaving] = useState(false)
  const [deck, setDeck] = useState<DuoRound[]>([trial])
  const [pairs, setPairs] = useState<Pair[]>([])
  const [first, setFirst] = useState<number>()
  const trackedIntro = useRef(false)
  const attempt = useRef<AbortController | null>(null)

  async function check(buy = false, test = false) {
    attempt.current?.abort()
    const controller = new AbortController()
    attempt.current = controller
    setBuying(buy)
    setLoading(true)
    setError(false)
    try {
      const data = await requestAccess(buy ? "buy" : "status", controller.signal, test)
      if (controller.signal.aborted) return
      if (data.state === "redirect") {
        if (buy) window.location.assign(data.url)
        return
      }
      setAccess(data)
    } catch {
      if (!controller.signal.aborted) setError(true)
    } finally {
      if (!controller.signal.aborted) { setLoading(false); setBuying(false) }
    }
  }

  useEffect(() => {
    const node = dialog.current!
    node.showModal()
    if (initial === "intro" && !trackedIntro.current) {
      trackStory("duo_intro")
      trackedIntro.current = true
    }
    void check()
    return () => { attempt.current?.abort(); node.close() }
  }, [initial])
  useEffect(() => {
    dialog.current?.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [step, leaving])

  const demo = deck.length === 1
  const index = Math.max(0, pairs.length - Number(step === "reveal" || step === "finish" || step === "offer"))
  const round = deck[index]
  const last = pairs[index]
  const progress = ["first", "pass", "second", "reveal"].includes(step)
  const opened = access?.state === "open"
  const pending = access?.state === "pending"
  const closed = access?.state === "offline" || (access?.state === "guest" && access.salesClosed)
  function start(rounds: DuoRound[]) {
    setDeck(rounds)
    setPairs([])
    setFirst(undefined)
    setStep("first")
    trackStory(rounds.length === 1 ? "duo_trial" : "duo_start")
  }
  function exit() {
    if (leaving) setLeaving(false)
    else if (progress || step === "finish") setLeaving(true)
    else close()
  }
  function choose(choice: number) {
    if (step === "first") {
      setFirst(choice)
      setStep("pass")
    } else if (step === "second" && first !== undefined) {
      setPairs([...pairs, [first, choice]])
      setFirst(undefined)
      setStep("reveal")
      trackStory("duo_reveal")
      if (demo) trackStory("duo_trial_result")
    }
  }
  function next() {
    if (demo) {
      setStep("offer")
      trackStory("duo_offer")
    } else if (pairs.length === deck.length) {
      setStep("finish")
      trackStory("duo_finish")
    } else setStep("first")
  }
  const result = step === "finish" ? duoResult(deck, pairs) : null
  const headline = leaving ? "Закончить вечер?" : pending && (step === "intro" || step === "offer") ? "Ожидаем подтверждения" : step === "intro" ? "Один фильм. Два взгляда."
    : step === "offer" ? "Ещё семь сцен для двоих"
    : step === "pass" ? "Передайте устройство второму зрителю"
    : result ? result.title : step === "reveal" ? last[0] === last[1] ? "Вы выбрали одно и то же" : "Вы увидели сцену по-разному"
    : round.question

  return <dialog ref={dialog} aria-label="После титров · Престиж" className="pd-dialog"
    onCancel={event => { event.preventDefault(); exit() }}>
    <header className="pd-top">
      <span>После титров <i>✦</i> Престиж</span>
      <button type="button" aria-label={leaving ? "Отменить выход" : "Закрыть"} onClick={exit}><X size={21} /></button>
    </header>
    {!leaving && (step === "intro" || step === "offer") &&
      <img className="pd-scene" alt="" src={mediaUrl(duoArt)} />}
    <div className="pd-body">
      {!leaving && progress && <>
        <p className="pd-label">{demo ? "Пробный раунд" : "Раунд " + (index + 1) + " из " + deck.length} · {round.title}</p>
        {!demo && <div className="pd-track" aria-hidden>{deck.map((r,i) => <i key={r.title} data-lit={i <= index} />)}</div>}
        {(step === "first" || step === "second") && <p className="pd-seat">{step === "first" ? "Первый зритель" : "Второй зритель"}</p>}
      </>}
      <h2 ref={heading} tabIndex={-1}>{headline}</h2>
      {leaving ? <>
        <p>Ответы исчезнут. Восстановить их потом не получится.</p>
        <button className="pd-primary" onClick={() => setLeaving(false)}>Продолжить</button>
        <button className="pd-quiet" onClick={close}>Выйти и очистить ответы</button>
      </> : step === "intro" || step === "offer" ? <>
        {pending ? null : step === "intro" ? <>
          <p>Сначала один из вас выбирает ответ и передаёт экран. Второй отвечает, не видя первого выбора. Потом Лис покажет оба ответа и предложит тему для разговора.</p>
          <p className="pd-note">Второму зрителю не нужен аккаунт. После выхода ответы исчезнут.</p>
        </> : <p>Сравните свои впечатления от семи сцен «Престижа». В конце Лис соберёт ваши совпадения и разногласия в открытку. В этих раундах есть спойлеры.</p>}
        {!opened && !pending && !buying && step === "intro" && <button className="pd-primary" onClick={() => start([trial])}>Попробовать бесплатно <ArrowRight size={18} /></button>}
        <div className="pd-access" aria-live="polite">
          {loading ? <p>{buying ? "Переходим к оплате…" : "Проверяем доступ…"}</p> : error ? <p>Не удалось проверить доступ. Если вы уже заплатили, повторите проверку.</p>
            : access?.state === "open" ? <>
              <p>{access.test ? "Тестовая оплата подтверждена. Открыты семь раундов и открытка. Деньги не списаны." : "Вам доступны все семь раундов со спойлерами и итоговая открытка."}</p>
              <button className="pd-primary" onClick={() => start(access.rounds)}>Начать семь раундов <ArrowRight size={18} /></button>
            </> : <>
              <p><strong>7 раундов · {duoPrice} ₽ за двоих</strong></p>
              {closed ? <p>Продажи пока не открыты. Пробный раунд доступен бесплатно.</p> :
                <p className="pd-note">{access?.test
                ? "Проверка ЮKassa без списания денег. Используйте тестовую карту или тестовый кошелёк."
                : "Разовая покупка для этого аккаунта. Можно пройти снова. Покупка открывает только «После титров»."}</p>}
              {access?.state === "guest" && <>
                <p>{closed ? "Уже есть доступ? Войдите с почтой, к которой он привязан." :
                  "Для полной версии войдите по почте и отметьте просмотр. Если вы уже покупали вечер, используйте тот же адрес."}</p>
                <button className="pd-quiet" onClick={() => show({ afterSignIn: () => void check() })}>Войти по почте</button>
              </>}
              {access?.state === "unfinished" && <button className="pd-quiet" onClick={() => onMark(step === "offer")}>Указать мой просмотр</button>}
              {pending && <>
                <p>Платёж ещё не подтверждён. Если вы уже оплатили, проверьте доступ.</p>
                <button className="pd-primary" onClick={() => void check()}>Проверить доступ</button>
              </>}
              {access?.state === "canceled" && <p>Платёж отменён. Можно попробовать ещё раз.</p>}
              {access && showCheckout(access.state, step === "offer") &&
                <button className={pending ? "pd-quiet" : "pd-primary"} onClick={() => { if (!access.test) trackStory("duo_checkout"); void check(true, access.test) }}>
                  {pending ? (access.test ? "Вернуться к тестовой оплате" : "Вернуться к оплате") : access.test ? "Тестовая оплата · " + duoPrice + " ₽" : "Оплатить " + duoPrice + " ₽ через ЮKassa"}
                </button>}
            </>}
          {!loading && error && <button className="pd-quiet" onClick={() => void check()}>Проверить доступ</button>}
        </div>
        {!buying && (opened || pending || step === "offer") && <button className="pd-quiet" onClick={() => start([trial])}>{step === "offer" ? "Повторить пробный раунд" : "Сначала пробный раунд"}</button>}
      </> : step === "pass" ? <>
        <p>Первый ответ скрыт. Теперь ход второго зрителя.</p>
        <button className="pd-primary" onClick={() => setStep("second")}>Я второй зритель</button>
      </> : step === "first" || step === "second" ?
        <div className="pd-choices">{round.choices.map((choice,i) =>
          <button key={choice} onClick={() => choose(i)}><span>{i ? "Б" : "А"}</span>{choice}</button>)}</div>
      : step === "reveal" ? <>
        <div className="pd-pair">{last.map((choice,i) =>
          <p key={i}><small>Зритель {i+1}</small>{round.choices[choice]}</p>)}</div>
        <div className="pd-fox"><img src={mediaUrl(BRAND_MASCOT_SMALL_SRC)} alt="Лис" width={54} height={54} />
          <p>{foxLine(round,last)}</p></div>
        <p className="pd-talk">{round.discuss}</p>
        {demo && <p className="pd-note">{opened ? "Ваш вечер открыт. Вас ждут семь раундов и открытка." : `Семь раундов и открытка · ${duoPrice} ₽ за двоих`}</p>}
        <button className="pd-primary" onClick={next}>{demo ? closed ? "О полной версии" : "Продолжить вечер" : pairs.length === deck.length ? "Открыть нашу открытку" : "Следующий раунд"} <ArrowRight size={18} /></button>
        {demo && <CopyInvitation destination="prestige_trial" />}
      </> : result && <>
        <p>Одинаковых ответов — {result.same} из {deck.length}. {result.invitation}</p>
        <DuoPostcard rounds={deck} answers={pairs} />
        <button className="pd-quiet" onClick={() => start(deck)}>Сыграть снова</button>
        <button className="pd-quiet" onClick={close}>Закончить вечер</button>
      </>}
    </div>
  </dialog>
}
