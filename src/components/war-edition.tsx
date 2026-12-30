"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { ArrowUpRight, Bookmark as Ribbon, ChevronRight, X } from "lucide-react"
import { chapterSource, volumeName, volumes, warChapters, warMark } from "@/lib/war-chapters"
import { useWorkWorld } from "@/lib/work-world-context"
import { useStore } from "@/lib/store"
import type { Bookmark, Character, UnderstandingQuestion, Work, World } from "@/lib/types"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { getBookWorkspace } from "@/lib/book-workspaces"
import { closingQuestions } from "@/lib/reader-return"
import { lessonHref } from "@/lib/story-links"
import { mediaUrl } from "@/lib/media-url"
import { noteSaveError } from "@/lib/notes"
import { ZoomableImage } from "./zoomable-image"
import { ChapterLetter } from "./chapter-letter"
import { WorkShelfButton } from "./work-shelf-button"
import { WorkCompanion } from "./work-companion"
import { WorkDiary } from "./work-diary"
import s from "./war-edition.module.css"

const tabs = { cover: "Обложка", path: "Мой путь", cast: "Герои", atlas: "Карта", events: "События", practice: "К уроку", companion: "Лис", diary: "Дневник" }
type Tab = keyof typeof tabs
const section = (name?: string | null): Tab =>
  name && Object.hasOwn(tabs, name) ? name as Tab :
    name === "records" || name === "notes" ? "diary" :
    name === "bookmark" || name === "confusion" ? "path" : name === "world" ? "cast" : "cover"
const numberOf = (b: Bookmark) => b.kind === "chapter" ? b.index : 0
const textLink = (index: number, text = "Открыть главу у Толстого") =>
  <a href={chapterSource(index)} target="_blank" rel="noreferrer">{text} <ArrowUpRight size={15} aria-hidden /></a>

function Position({ index, apply, cancel }: { index: number; apply: (n: number) => void; cancel: () => void }) {
  const [draft, setDraft] = useState(index || 1)
  const {volume, part, chapter} = warChapters[draft - 1]
  function choose(v: number, p = 1, c = 1) {
    setDraft(1 + warChapters.findIndex(item => item.volume === v && item.part === p && item.chapter === c))
  }
  return <section className={s.panel} id="reading-position">
    <h2>До какой главы вы дочитали?</h2>
    <p>Отметьте последнюю главу, которую прочли целиком. По ней откроются портреты, связи и разборы.</p>
    <div className={s.picker}>
      <label>Том<select value={volume} onChange={e => choose(+e.target.value)}>
        {volumes.map((_, i) => <option value={i+1} key={i}>{volumeName(i+1)}</option>)}
      </select></label>
      <label>Часть<select value={part} onChange={e => choose(volume, +e.target.value)}>
        {volumes[volume-1].map((_, i) => <option key={i}>{i+1}</option>)}
      </select></label>
      <label>Глава<select value={chapter} onChange={e => choose(volume, part, +e.target.value)}>
        {Array.from({length: volumes[volume-1][part-1]}, (_,i) => <option key={i}>{i+1}</option>)}
      </select></label>
    </div>
    <p>{textLink(draft, "Сверить место в тексте")}</p>
    {draft < index && <p>Более поздние материалы скроются. Записи в дневнике сохранятся.</p>}
    <div className={s.actions}>
      <button className={s.primary} onClick={() => apply(draft)}>Прочитано до этой главы</button>
      <button onClick={cancel}>Отмена</button>
    </div>
    {index > 0 && <button className={s.reset} onClick={() => apply(0)}>Вернуться к началу и скрыть все главы</button>}
  </section>
}

function Portraits({ people, links }: { people: Character[]; links: World["relations"] }) {
  const [query, search] = useState("")
  const [active, select] = useState<Character>()
  const dialog = useRef<HTMLDialogElement>(null)
  const norm = (str: string) => str.toLowerCase().replaceAll("ё", "е")
  const shown = people.filter(person => norm(person.name).includes(norm(query.trim())))
  function open(person: Character) {
    select(person)
    dialog.current?.showModal()
    dialog.current?.scrollTo(0, 0)
  }
  return <>
    <div className={s.line}><h2>Герои и связи</h2>
      <input type="search" aria-label="Найти героя" placeholder="Имя или фамилия" value={query} onChange={e => search(e.target.value)} />
    </div>
    <p>Открыто {people.length} из 24 · Нажмите на портрет, чтобы увидеть связи.</p>
    {!shown.length && <p>Среди открытых героев совпадений нет. <button onClick={() => search("")}>Сбросить поиск</button></p>}
    <div className={s.grid}>{shown.map(c => <button key={c.id} onClick={() => open(c)} aria-haspopup="dialog">
      <img src={mediaUrl(c.portrait?.imageSrc)} alt="" loading="lazy" width={551} height={691} />
      <span>{c.name}</span>
    </button>)}</div>
    <dialog ref={dialog} className={s.dialog} aria-labelledby="portrait-name" onClose={() => select(undefined)}>
      <button className={s.close} aria-label="Закрыть портрет" onClick={() => dialog.current?.close()}><X /></button>
      {active && <div className={s.bio}>
        <img src={mediaUrl(active.portrait?.imageSrc)} alt={active.portrait?.description} />
        <div key={active.id} aria-live="polite">
          <div className={s.kicker}>{active.unlockedAt.label}</div><h2 id="portrait-name">{active.name}</h2>
          <p>{active.role}</p><p>{active.portrait?.description}</p>
          {textLink(numberOf(active.unlockedAt), "Сверить с романом")}
          <h3>Рядом в романе</h3>
          {people.filter(c => c.id !== active.id).map(c => {
            const pair = links.filter(r => r.from === active.id && r.to === c.id || r.to === active.id && r.from === c.id)
            return pair.length ? <div key={c.id} className={s.pair}>
              <button onClick={() => open(c)}><img src={mediaUrl(c.portrait?.imageSrc)} alt="" />{c.name} <ChevronRight size={15}/></button>
              {pair.map(link => <p key={link.relation}>{link.relation}</p>)}
            </div> : null
          })}
          {!links.some(r => r.to === active.id || r.from === active.id) && <p>Связи появятся по мере чтения.</p>}
        </div>
      </div>}
    </dialog>
  </>
}

function Atlas({ places }: { places: World["places"] }) {
  const [current, set] = useState(0)
  const place = places[current]
  return <><h2>Места романа</h2><p>На этой иллюстрации места собраны рядом. Расстояния условны.</p>
    <div className={s.map}>
      <img src={mediaUrl("/places/war-and-peace/atlas.webp")} alt="Панорама городов и усадеб вдоль реки" />
      {places.map((p,i) => <button key={p.id} style={{left:p.map?.x+"%",top:p.map?.y+"%"}}
        title={p.name} aria-label={p.name} aria-pressed={current === i} onClick={() => set(i)}>{i+1}</button>)}
    </div>
    <div className={s.actions}>{places.map((p,i) => <button key={p.id} aria-pressed={current === i} onClick={() => set(i)}>{i+1}. {p.name}</button>)}</div>
    <section className={s.panel} aria-live="polite"><h3>{place.name}</h3><p>{place.note}</p>{textLink(numberOf(place.unlockedAt),place.unlockedAt.label)}</section>
  </>
}

type Reading = NonNullable<WorldClientPayload["warReading"]>

function ReadingQuestion({ page, journal }: { page: Reading; journal: () => void }) {
  const { state, addNote, trashNote } = useStore()
  function answerAt(step: Pick<Reading, "chapter" | "question">) {
    const prefix = step.question + "\n\n"
    const note = state.notes.find(n => !n.deletedAt && n.workId === "war-and-peace" &&
      n.origin === "diary" && numberOf(n.bookmark) === step.chapter && n.text.startsWith(prefix))
    return note && { id: note.id, answer: note.text.slice(prefix.length) }
  }
  const last = answerAt(page)
  const before = page.recall && answerAt(page.recall)
  const [draft, write] = useState(last?.answer ?? "")
  const storageKey = "lystoria:war:thought:v1:" + page.chapter
  const [editing, edit] = useState(false)
  const [temporary, warn] = useState(false)
  const [error, report] = useState("")
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      if (saved !== null) { write(saved); edit(true) }
    } catch { warn(true) }
  }, [storageKey])
  function changeText(value: string) {
    write(value)
    report("")
    try {
      if (value.trim() && value !== last?.answer) localStorage.setItem(storageKey, value)
      else localStorage.removeItem(storageKey)
      warn(false)
    } catch { warn(true) }
  }
  const [justSaved, setSaved] = useState(false)
  const unchanged = draft.trim() === last?.answer
  function save() {
    if (!draft.trim() || unchanged) return
    const ok = addNote("war-and-peace", warMark(page.chapter), page.question + "\n\n" + draft.trim(), "diary")
    if (ok) {
      try { localStorage.removeItem(storageKey) } catch { warn(true) }
    }
    setSaved(ok)
    report(ok ? "" : noteSaveError)
  }
  return <section className={s.reading} aria-label="Вопрос к главе">
    <blockquote className={s.source}>
      <p>«{page.line}»</p>
      <cite>{textLink(page.chapter, "Л. Н. Толстой · " + warMark(page.chapter).label)}</cite>
    </blockquote>
    <h3>{page.question}</h3>
    <div className={s.views} role="group" aria-label="Два возможных прочтения">
      {page.views.map(view => <button key={view} aria-pressed={draft === view}
        onClick={() => {
          edit(true)
          // A tap on a suggestion must never erase the reader's own unfinished text.
          if (draft.trim() && !page.views.includes(draft) && !unchanged) {
            report("Сначала сохраните свою мысль или очистите поле.")
          } else changeText(view)
        }}>{view}</button>)}
      <button onClick={() => { if (page.views.includes(draft)) changeText(""); edit(true) }}>
        У меня другой ответ
      </button>
    </div>
    {page.recall && <details>
      <summary>Сопоставить с прочитанным · {warMark(page.recall.chapter).label}</summary>
      <p>{page.recall.detail}</p><p>{page.recall.question}</p>
      {before && <blockquote><strong>Ваш ответ тогда</strong><p>{before.answer}</p></blockquote>}
      {textLink(page.recall.chapter, "Перечитать прежний эпизод")}
    </details>}
    <details open={editing} onToggle={e => edit(e.currentTarget.open)}>
      <summary>{last ? "Мой ответ" : "Записать свою мысль"}</summary>
      {temporary && <p role="status">Браузер не разрешил запомнить черновик. Не закрывайте вкладку до сохранения.</p>}
      <label>Моё наблюдение
        <textarea rows={3} value={draft} onChange={e => changeText(e.target.value)} />
      </label>
      <div className={s.actions}>
        <button className={s.primary} disabled={!draft.trim() || unchanged} onClick={save}>
          {last ? "Сохранить ещё одну версию" : "Сохранить в дневник"}
        </button>
        {justSaved && last && unchanged && <button onClick={() => {
          trashNote(last.id)
          changeText("")
          setSaved(false)
        }}>Отменить сохранение</button>}
        {last && <button onClick={journal}>К записям</button>}
      </div>
      <span role="status">{error || (unchanged ? "Ответ сохранён в дневнике." :
        last ? "Прежний ответ останется в дневнике." : "")}</span>
    </details>
    <details><summary>На что обратил внимание Лис</summary><p>{page.detail}</p></details>
  </section>
}

function Practice({ quiz, index, journal }: { quiz: UnderstandingQuestion[]; index: number; journal: () => void }) {
  const [picks, answer] = useState<Record<string,string>>({})
  const [draft, write] = useState(["","","",""])
  const [notice, report] = useState("")
  const { addNote } = useStore()
  const score = quiz.filter(q => picks[q.id] === q.correctId).length
  function save() {
    if (!addNote("war-and-peace", warMark(index), draft.map(d => d.trim()).filter(Boolean).join("\n\n"), "diary")) return report(noteSaveError)
    report("Черновик сохранён в дневнике этого браузера.")
  }
  return <><h2>К уроку</h2><p><Link href={lessonHref("war-and-peace")}>Два отрывка из первой главы <ArrowUpRight size={16} /></Link></p>
    <section className={s.panel}>
      <h3>Проверить себя</h3>
      <p aria-live="polite">Верно {score} из {quiz.length} · отвечено {Object.keys(picks).length}</p>
      {quiz.map(q => {
        const choice = q.options.find(option => picks[q.id] === option.id)
        return <details key={q.id}><summary>{q.title}</summary>
          <div className={s.actions}>{q.options.map(option => <button key={option.id} aria-pressed={choice === option}
            onClick={() => answer({...picks,[q.id]:option.id})}>{option.text}</button>)}</div>
          {choice && <p role="status">{choice.id === q.correctId ? "Верно. " : "Попробуйте ещё раз. "}{choice.feedback}</p>}
          {textLink(Number(q.topicId),warMark(Number(q.topicId)).label)}
        </details>
      })}
      {!!Object.keys(picks).length && <button onClick={() => answer({})}>Пройти ещё раз</button>}
    </section>
    <section className={s.panel}>
      <h3>Мастерская сочинения</h3>
      <p>{index >= 229 ? "Кто решает, как пойдёт история? Сопоставьте два эпизода, в которых расходятся замысел и результат." : index >= 65 ? "Как меняется представление Андрея о славе? Сопоставьте его ожидание боя и встречу с Наполеоном." : "В какой момент вежливость мешает людям услышать друг друга? Возьмите для примера разговор в салоне."}</p>
      {["Мой тезис", "Эпизод и деталь из текста", "Как деталь подтверждает мою мысль", "Вывод"].map((field,i) =>
        <label key={field}>{field}<textarea value={draft[i]} rows={2} onChange={e => {
          write(draft.map((d,j) => j === i ? e.target.value : d)); report("")
        }} /></label>)}
      <div className={s.actions}><button disabled={!draft.some(line => line.trim()) || notice.startsWith("Черновик")} onClick={save}>Сохранить черновик</button>
        <button onClick={journal}>В дневник</button></div>
      <p role="status">{notice}</p>
    </section>
  </>
}

export function WarEdition({ work, initialTab }: {work: Work; initialTab?: string}) {
  const { getProgress, patchProgress, ready: localReady } = useStore()
  const { ready, payload, error, refresh } = useWorkWorld()
  const progress = getProgress(work.id)
  const index = Math.min(warChapters.length, Math.max(0, numberOf(progress.bookmark)))
  const [tab, change] = useState<Tab>(section(initialTab))
  const [editing, edit] = useState(initialTab === "bookmark")
  const [track, filter] = useState("Все")
  const top = useRef<HTMLElement>(null)
  useEffect(() => {
    function back() {
      const value = new URL(location.href).searchParams.get("tab")
      change(section(value)); edit(value === "bookmark")
    }
    window.addEventListener("popstate", back)
    return () => window.removeEventListener("popstate", back)
  }, [])
  function go(target: Tab, choose = false) {
    change(target); edit(choose)
    const url = new URL(location.href)
    url.hash = ""
    url.searchParams.set("tab", choose ? "bookmark" : target)
    if (url.href !== location.href) history.pushState(null, "", url)
    requestAnimationFrame(() => top.current?.scrollIntoView({block:"start"}))
  }
  function move(n: number) {
    // The existing provider synchronizes the new bookmark before loading the world.
    patchProgress(work.id, { bookmark: warMark(n), status: n === warChapters.length ? "finished" : n ? "in_progress" : "want" })
    go(n ? "path" : "cover")
  }
  // Never display a stale response for a later reading position, even for a single render.
  const data = ready && payload?.depth && payload.unlocked.chapterGuides.length === index ? payload : null
  const opened = data?.unlocked
  const here = opened?.chapterGuides.at(-1)
  const scenes = opened?.confusionNodes ?? []
  const last = scenes.find(scene => numberOf(scene.unlockedAt) === index)
  const reading = data?.warReading?.chapter === index ? data.warReading : undefined
  const person = reading?.person && opened?.characters.find(c => c.id === reading.person)
  const art = data?.world?.chapterIllustrations ?? []
  const picture = art.find(image => image.index === reading?.illustration)
  const portrait = !picture && person && person.portrait?.imageSrc
  const controls = <div className={s.actions}>
    {index < warChapters.length && <button className={s.primary} onClick={() => move(index+1)}>
      {index ? "Ещё одна глава прочитана" : "Первая глава прочитана"}
    </button>}
    <button onClick={() => go("path",true)}>{index ? "Изменить закладку" : "Выбрать главу"}</button>
  </div>
  return <article className={s.edition} ref={top}>
    <div className={s.trail}><div className={s.crumb}><Link href="/catalog/books">Книги</Link> / <Link href="/catalog/books/authors/leo-tolstoy">Лев Толстой</Link></div><WorkShelfButton work={work} /></div>
    {tab === "cover" && !editing ? <header className={s.hero}>
      <img src={mediaUrl(work.headerSrc)} alt="Петербургский салон в июльский вечер" />
      <div>
        <span className={s.kicker}>Лев Толстой · Роман-эпопея</span>
        <h1>Война и мир</h1>
        <p>{getBookWorkspace(work.id)?.introduction}</p>
        <div className={s.actions}>
          <button className={s.primary} onClick={() => go("path")}>{index ? "Продолжить чтение" : "Открыть первую главу"} <ChevronRight size={18} /></button>
          <button onClick={() => go("path",true)}><Ribbon size={16} />{index ? "Моя закладка" : "Я уже читаю"}</button>
        </div>
      </div>
    </header> : <div className={s.line}>
      <h1>Война и мир</h1><button onClick={() => go("path", true)}><Ribbon size={16}/>{index ? warMark(index).label : "Выбрать главу"}</button>
    </div>}
    <nav className={s.nav} aria-label="Разделы романа">{(Object.keys(tabs) as Tab[]).map(key =>
      <button key={key} aria-current={tab===key ? "page" : undefined} onClick={() => go(key)}>{tabs[key]}</button>
    )}</nav>
    {!localReady ? <p role="status">Ищем закладку…</p> : editing ? <Position index={index} apply={move} cancel={() => go(tab)}/> :
      tab === "cover" ? <>
        <div className={s.tiles}>
          <button onClick={() => go("cast")}><span>24 портрета</span><strong>Кто кому родня?</strong>Перейти от героя к его близким</button>
          <button onClick={() => go("atlas")}><span>Литературная карта</span><strong>Города и усадьбы</strong>Проследить путь героев</button>
          <Link href={lessonHref(work.id)}><span>К уроку</span><strong>Как заведённые часы</strong>Сопоставить два отрывка и ответить</Link>
        </div>
        <div className={s.line}><p>Четыре тома и эпилог · 361 глава</p>
          <Link href="/catalog/books/authors/leo-tolstoy#history-war-and-peace">Как Толстой пришёл к 1805 году <ArrowUpRight size={16} /></Link>
        </div>
        <p>Мир открывается по вашей закладке. Пока глава не отмечена, её события и новые связи скрыты.</p>
      </> : !ready ? <p role="status">Открываем мир до закладки…</p> :
      !data ? <div role="alert"><p>{error || "Не удалось открыть материалы до закладки."}</p><button onClick={() => void refresh()}>Повторить</button></div> :
      <>
        {tab === "diary" && <div className={s.tools}><WorkDiary work={work} bookmark={warMark(index)} title="Мои мысли о книге" /></div>}
        {tab !== "diary" && !index && <div className={s.start}>
          <img src={mediaUrl(work.coverSrc)} alt="Всадник на холме над рекой на рассвете" />
          <div><span className={s.kicker}>Том 1 · Часть 1 · Глава 1</span>
            <h2>{tab === "path" ? "Первый гость" : tabs[tab]}</h2>
            <p>Читаете с начала? Заметьте, на каком языке хозяйка спорит с гостем и на каком его приветствует.</p>
            <p>{textLink(1, "Читать первую главу")} · <Link href={lessonHref(work.id)}>Задание к главе</Link></p>
            <p>Отметьте прочитанное, чтобы открыть героев, карту и разбор. Сам переход к тексту закладку не сдвигает.</p>
            {controls}
          </div>
        </div>}
        {index > 0 && opened && here && <div key={index}>
          {tab === "path" && <>
            <div className={picture || portrait ? s.scene : s.unpictured}>
              {picture && <figure><ZoomableImage className={s.zoom} src={mediaUrl(picture.src)!} alt={picture.alt} caption={picture.description} loading="eager" /><figcaption>{picture.index !== index && "Вспомните картину · "}{picture.description} · {picture.unlockedAt.label}</figcaption></figure>}
              {portrait && person && <figure className={s.sitter}>
                <ZoomableImage className={s.zoom} src={mediaUrl(portrait)!} alt={person.name} caption={person.name} loading="eager" />
                <figcaption><button onClick={() => go("cast")}>{person.name} · К героям <ChevronRight size={15}/></button></figcaption>
              </figure>}
              <div><div className={s.kicker}>{index === 361 ? "Книга прочитана" : "Прочитано"} · {index} из 361</div>
                <progress max={361} value={index} aria-label="Прочитано глав" />
                <h2>{here.hint}</h2><p className={s.chapterLabel}>{here.label}</p>
                {reading && <ReadingQuestion page={reading} journal={() => go("diary")} />}
                {index < 361 ? <p>{textLink(index + 1, "Далее · " + warMark(index+1).label)}</p> :
                  <><p>{closingQuestions[work.id]}</p><button onClick={() => go("diary")}>Записать ответ</button> <button onClick={() => go("practice")}>Итоговый тест</button></>}
                {controls}
              </div>
            </div>
            {last && <details className={s.panel}><summary>Лис о сцене · {last.title}</summary>
              <p>{last.unlockedAt.label} · {last.shortTitle}</p>
              <p>{last.summary}</p><p>{textLink(numberOf(last.unlockedAt), "Вернуться к эпизоду")}</p>
              <button onClick={() => go("diary")}>Записать своё прочтение</button>
            </details>}
            <div className={s.actions}>
              <button onClick={() => go("companion")}>Обсудить с Лисом</button>
              <button onClick={() => go("cast")}>Герои и связи · {opened.characters.length}</button>
              <button onClick={() => go("practice")}>Проверить себя</button>
              <button onClick={() => go("events")}>Все разборы и словарь</button>
            </div>
            <div className={s.tools}><ChapterLetter chapter={index} finished={index === warChapters.length} letter={progress.letter}
              save={letter => patchProgress(work.id,{letter})} /></div>
            <details className={s.panel}><summary>Прочитанные главы · {index}</summary>
              <div className={s.past}>{[...opened.chapterGuides].reverse().map(g =>
                <div key={g.index}>{textLink(g.index, g.label + " · " + g.hint)}</div>
              )}</div>
            </details>
            <details className={s.panel}><summary>Галерея · {art.length}</summary>
              <div className={s.gallery}>{art.map(a => <figure key={a.index}>
                <ZoomableImage className={s.zoom} src={mediaUrl(a.src)!} alt={a.alt} caption={a.description} /><figcaption>{textLink(a.index,a.description)}</figcaption>
              </figure>)}</div>
            </details>
          </>}
          {tab === "companion" && <>
            <h2>Разговор с Лисом</h2>
            <p>{index === 361 ? closingQuestions[work.id] : here.label}</p>
            <div className={s.tools}><WorkCompanion work={work} bookmark={warMark(index)} /></div>
          </>}
          {tab === "cast" && <Portraits people={opened.characters} links={data.world?.relations ?? []}/>}
          {tab === "atlas" && <Atlas places={opened.places}/>}
          {tab === "events" && <>
            <h2>Дом и война</h2>
            <p>Разборы ключевых сцен до вашей закладки. Откройте вопрос, чтобы прочитать ответ Лиса и вернуться к тексту.</p>
            <div className={s.actions}>{["Все","Дом","Война"].map(t =>
              <button key={t} aria-pressed={track === t} onClick={() => filter(t)}>{t}</button>)}</div>
            {!opened.timeline.some(e => track === "Все" || e.axis === track) && <p>Эта линия откроется позже.</p>}
            {opened.timeline.filter(e => track === "Все" || e.axis === track).map(event => {
              const scene = scenes.find(c => c.id === event.id)!
              return <details key={event.id}>
                <summary><span className={s.kicker}>{event.axis} · {event.unlockedAt.label}</span>{scene.title}</summary>
                <p>{scene.summary}</p>{textLink(numberOf(event.unlockedAt),event.label)}
              </details>
            })}
            <details className={s.panel}><summary>Словарь · {data.warGlossary?.length}</summary>
              {data.warGlossary?.map(g => <p key={g.index}><strong>{g.term}.</strong> {g.meaning} {textLink(g.index, "В тексте")}</p>)}
            </details>
          </>}
          <div hidden={tab !== "practice"}><Practice quiz={data.warCheck ?? []} index={index} journal={() => go("diary")}/></div>
        </div>}
      </>}
  </article>
}
