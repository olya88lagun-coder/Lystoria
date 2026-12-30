"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { ArrowRight, ArrowUpRight, Bookmark as Ribbon, ChevronRight } from "lucide-react"
import { chapterSource, volumeName, warChapters, warMark } from "@/lib/war-chapters"
import { useWorkWorld } from "@/lib/work-world-context"
import { useStore } from "@/lib/store"
import type { Bookmark, Character, UnderstandingQuestion, Work, World } from "@/lib/types"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { belongsTo, parseReadingNote, readingNote } from "@/lib/war-journal"
import { closingQuestions } from "@/lib/reader-return"
import { Position, Portraits } from "./war-people"
import { lessonHref, warCharactersHref } from "@/lib/story-links"
import { mediaUrl } from "@/lib/media-url"
import { noteSaveError } from "@/lib/notes"
import { ZoomableImage } from "./zoomable-image"
import { ChapterLetter } from "./chapter-letter"
import { WorkShelfButton } from "./work-shelf-button"
import { WorkCompanion } from "./work-companion"
import { WorkDiary } from "./work-diary"
import s from "./war-edition.module.css"

const tabs = { cover: "Обложка", path: "Мой путь", world: "Мир книги", diary: "Дневник",
  cast: "Герои", atlas: "Карта", events: "События", gallery: "Галерея", practice: "К уроку", companion: "Лис" }
const primary = ["cover","path","world","diary"] as const
type Tab = keyof typeof tabs
const section = (name?: string | null): Tab =>
  name && Object.hasOwn(tabs, name) ? name as Tab :
    name === "records" || name === "notes" ? "diary" :
    name === "bookmark" || name === "confusion" ? "path" : "cover"
const matchesTerm = (term: string, query: string) =>
  term.toLowerCase().replaceAll("ё","е").includes(query.trim().toLowerCase().replaceAll("ё","е"))
const numberOf = (b: Bookmark) => b.kind === "chapter" ? b.index : 0
const textLink = (index: number, text = "Открыть главу у Толстого") =>
  <a href={chapterSource(index)} target="_blank" rel="noreferrer">{text} <ArrowUpRight size={15} aria-hidden /></a>

const stops: Record<number, { chapters: number[]; people: [number, string][] }> = {
  1: { chapters: [1,2,3,4,116,118,120,260], people: [[1,"p01"],[1,"p02"],[2,"p03"],[3,"p06"],[116,"p11"]] },
  7: { chapters: [7,8,16,17,68,150,241,245,251,327], people: [[7,"p09"],[7,"p10"],[8,"p11"],[8,"p12"],[9,"p13"]] },
  22: { chapters: [22,23,25,50,51,74,188,191,342,349], people: [[22,"p16"],[22,"p17"],[23,"p06"],[23,"p05"],[50,"p21"]] },
  62: { chapters: [62,63,64,65], people: [[62,"p06"],[63,"p12"],[62,"p19"]] },
  104: { chapters: [104,131,132,137,138,140], people: [[104,"p06"],[104,"p11"],[104,"p13"],[131,"p12"]] },
  216: { chapters: [216,217,218,219,221,222,223,225], people: [[216,"p03"],[219,"p22"],[221,"p19"],[222,"p06"]] },
}

function Atlas({ places, data }: { places: World["places"]; data: WorldClientPayload }) {
  const [current, set] = useState(0)
  const place = places[current]
  const n = numberOf(place.unlockedAt)
  const art = data.world?.chapterIllustrations?.find(a => a.index === n)
  const here = stops[n]
  const names = here?.people.flatMap(([at,id]) => {
    const person = data.unlocked.characters.find(p => p.id === id)
    return person && at <= data.unlocked.chapterGuides.length ? [person.name] : []
  })
  return <><h2>Места романа</h2><p>На этой иллюстрации места собраны рядом. Расстояния условны.</p>
    <div className={s.map}>
      <img src={mediaUrl("/places/war-and-peace/atlas.webp")} alt="Панорама городов и усадеб вдоль реки" />
      {places.map((p,i) => <button key={p.id} style={{left:p.map?.x+"%",top:p.map?.y+"%"}}
        title={p.name} aria-label={p.name} aria-pressed={current === i} onClick={() => set(i)}>{i+1}</button>)}
    </div>
    <div className={s.actions}>{places.map((p,i) => <button key={p.id} aria-pressed={current === i} onClick={() => set(i)}>{i+1}. {p.name}</button>)}</div>
    <section className={s.panel} aria-live="polite">
      <div className={s.stop}>
        {art && <ZoomableImage className={s.zoom} src={mediaUrl(art.src)!} alt={art.alt} caption={art.description}/>}
        <div><h3>{place.name}</h3><p>{place.note}</p>
          <p>{names?.join(" · ")}</p>
          {data.unlocked.chapterGuides.filter(g => here?.chapters.includes(g.index)).map(g =>
            <div key={g.index}>{textLink(g.index, g.label + " · " + g.hint)}</div>)}
        </div>
      </div>
    </section>
  </>
}

function MyPeople({ people, witnesses, index }: { people: Character[]; witnesses: (string | null)[]; index: number }) {
  const { state } = useStore()
  const groups = people.map(person => ({
    person,
    notes: state.notes.filter(note => {
      const n = numberOf(note.bookmark)
      if (note.deletedAt || note.workId !== "war-and-peace" || note.origin !== "diary" || n < 1 || n > index) return false
      const entry = parseReadingNote(note.text)
      if (!entry) return false
      if (entry.subject) return entry.subject === person.name
      return entry.voice ? belongsTo(person.name, entry.voice) : witnesses[n-1] === person.id
    }),
  })).filter(group => group.notes.length > 0)
  if (!groups.length) return null
  return <section className={s.panel}>
    <h2>Я и герои</h2>
    <p>Откройте имя, чтобы сравнить первые и последние впечатления. Здесь собраны ответы к портретам и записи с выбранной точкой зрения.</p>
    {groups.map(({person,notes}) => <details key={person.id}>
      <summary><img className={s.face} src={mediaUrl(person.portrait?.imageSrc)} alt="" />{person.name} · {notes.length}</summary>
      {Array.from(new Set([notes[notes.length-1],notes[0]])).map((note,i) => <div key={note.id}>
        <h3>{i ? "Сейчас" : notes.length === 1 ? "Моя мысль" : "В начале"}</h3>
        {textLink(numberOf(note.bookmark), note.bookmark.label)}
        <p style={{whiteSpace:"pre-wrap"}}>{note.text}</p>
      </div>)}
    </details>)}
  </section>
}

type Reading = NonNullable<WorldClientPayload["warReading"]>

function ReadingQuestion({ page, subject, people, journal }: { page: Reading; subject?: string; people: Character[]; journal: () => void }) {
  const { state, addNote, trashNote } = useStore()
  const lenses = page.perspectives?.map(view => {
    const full = people.find(person => person.id === view.character)?.name
    const label = full && (page.chapter === 105 || page.chapter === 272) ? full + " · " + view.name : full ?? view.name
    return { ...view, label }
  })
  function answerAt(step: Pick<Reading, "chapter" | "question">) {
    for (const note of state.notes) {
      if (note.deletedAt || note.workId !== "war-and-peace" || note.origin !== "diary" || numberOf(note.bookmark) !== step.chapter) continue
      const entry = parseReadingNote(note.text)
      if (entry?.question === step.question) return { ...entry, id: note.id }
    }
  }
  const last = answerAt(page)
  const before = page.recall && answerAt(page.recall)
  const [draft, write] = useState(last?.answer ?? "")
  const [voice, chooseVoice] = useState(last?.voice)
  const activeView = lenses?.find(view => view.label === voice)
  const storageKey = "lystoria:war:thought:v1:" + page.chapter + (subject ? ":second" : "")
  const [editing, edit] = useState(false)
  const [temporary, warn] = useState(false)
  const [error, report] = useState("")
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      const savedVoice = localStorage.getItem(storageKey + ":view")
      if (saved !== null) { write(saved); edit(true) }
      if (savedVoice !== null) chooseVoice(savedVoice || undefined)
    } catch { warn(true) }
  }, [storageKey])
  function switchVoice(label?: string) {
    chooseVoice(label)
    try {
      if (label === last?.voice) localStorage.removeItem(storageKey + ":view")
      else localStorage.setItem(storageKey + ":view", label ?? "")
    } catch { warn(true) }
  }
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
  const unchanged = draft.trim() === last?.answer && last?.voice === activeView?.label
  function save() {
    if (!draft.trim() || unchanged) return
    const ok = addNote("war-and-peace", warMark(page.chapter), readingNote(page.question, draft, activeView?.label, subject), "diary")
    if (ok) {
      try {
        localStorage.removeItem(storageKey)
        localStorage.removeItem(storageKey + ":view")
      } catch { warn(true) }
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
    {lenses && <details>
      <summary>Сменить точку зрения</summary>
      <div className={s.actions} role="group" aria-label="Точка зрения">
        {lenses.map(view => <button key={view.name} aria-pressed={activeView === view}
          onClick={() => switchVoice(view.label)}>{view.name}</button>)}
        <button aria-pressed={!activeView} onClick={() => switchVoice()}>Свой взгляд</button>
      </div>
      <p aria-live="polite">{activeView?.prompt ?? "Выберите, с чьего места посмотреть на сцену. Свой ответ можно записать ниже."}</p>
    </details>}
    {page.recall && <details>
      <summary>Сопоставить с прочитанным · {warMark(page.recall.chapter).label}</summary>
      <p>{page.recall.detail}</p><p>{page.recall.question}</p>
      {before && <blockquote><strong>Ваш ответ тогда{before.voice && " · " + before.voice}</strong><p>{before.answer}</p></blockquote>}
      {textLink(page.recall.chapter, "Перечитать прежний эпизод")}
    </details>}
    <details open={editing} onToggle={e => edit(e.currentTarget.open)}>
      <summary>{last ? "Мой ответ" : "Записать свою мысль"}</summary>
      {temporary && <p role="status">Браузер не разрешил запомнить черновик. Не закрывайте вкладку до сохранения.</p>}
      {activeView && <p>Точка зрения · {activeView.label}</p>}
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
          switchVoice()
          setSaved(false)
        }}>Отменить сохранение</button>}
        {last && <button onClick={journal}>К записям</button>}
      </div>
      <span role="status">{error || (unchanged ? "Ответ сохранён в дневнике." :
        last ? "Прежний ответ останется в дневнике." : "")}</span>
    </details>
    <details><summary>На что обратил внимание Лис</summary>{page.detail && <p>{page.detail}</p>}<p>{page.commentary}</p></details>
  </section>
}

function Practice({ quiz, themes, index, journal }: { themes: NonNullable<WorldClientPayload["warThemes"]>; quiz: UnderstandingQuestion[]; index: number; journal: () => void }) {
  const [picks, answer] = useState<Record<string,string>>({})
  const [volume, selectVolume] = useState(index === 361 ? 0 : (warChapters[Number(quiz.at(-1)?.topicId) - 1]?.volume ?? 0))
  const [retry, toggle] = useState<number[] | null>(null)
  const [theme, choose] = useState(themes.at(-1)?.n)
  const topic = themes.find(t => t.n === theme)
  const [drafts, updateDrafts] = useState<Record<number, string[]>>({})
  const draft = drafts[topic?.n ?? 0] ?? ["","","",""]
  const group = quiz.filter(q => !volume || warChapters[Number(q.topicId)-1].volume === volume)
  const visible = retry ? group.filter(q => retry.includes(Number(q.topicId))) : group
  const [notice, report] = useState("")
  const essayKey = "lystoria:war:essays:v1"
  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(essayKey) ?? "{}")
      if (stored && typeof stored === "object") {
        updateDrafts(Object.fromEntries(Object.entries(stored).filter(([n,entry]) =>
          /^\d{1,3}$/.test(n) && Array.isArray(entry) && entry.length === 4 &&
          entry.every(field => typeof field === "string"))))
      }
    } catch { report("Не удалось восстановить черновики на этом устройстве.") }
  }, [])
  function editField(i: number, value: string) {
    if (!topic) return
    const next = { ...drafts, [topic.n]: draft.map((d,j) => j === i ? value : d) }
    updateDrafts(next)
    try {
      localStorage.setItem(essayKey, JSON.stringify(next))
      report("")
    } catch { report("Сохраните черновик в дневник перед уходом со страницы.") }
  }
  const { addNote } = useStore()
  const score = group.filter(q => picks[q.id] === q.correctId).length
  function save() {
    if (!addNote("war-and-peace", warMark(index), ["Сочинение · " + (topic?.title ?? ""), ...draft].map(d => d.trim()).filter(Boolean).join("\n\n"), "diary")) return report(noteSaveError)
    report("Черновик сохранён в дневнике этого браузера.")
  }
  return <><p><Link href={lessonHref("war-and-peace")}>Два отрывка из первой главы <ArrowUpRight size={16} /></Link></p>
    <section className={s.panel}>
      <h2>Проверить себя</h2>
      <p><a href="#essay-studio">К мастерской сочинения ↓</a></p>
      <div className={s.actions} aria-label="Вопросы по томам">
        {[...new Set(quiz.map(q => warChapters[Number(q.topicId)-1].volume)),0].map(v =>
          <button key={v} aria-pressed={v === volume} onClick={() => {selectVolume(v); toggle(null)}}>
            {v ? volumeName(v) : index === 361 ? "Весь роман" : "Всё прочитанное"}
          </button>)}
      </div>
      <p aria-live="polite">Верно {score} из {group.length} · отвечено {group.filter(q => picks[q.id] !== undefined).length}</p>
      <button disabled={!retry && score === group.length} onClick={() => toggle(retry ? null : group.filter(q => picks[q.id] !== q.correctId).map(q => Number(q.topicId)))} aria-pressed={!!retry}>{retry ? "Показать все вопросы" : "Осталось разобрать · " + (group.length - score)}</button>
      {retry && score === group.length && <p role="status">Все ответы верны. Можно выбрать другой том.</p>}
      {visible.map(q => {
        const choice = q.options.find(option => picks[q.id] === option.id)
        return <details key={q.id}><summary>{q.title}</summary>
          <div className={s.actions}>{q.options.map(option => <button key={option.id} aria-pressed={choice === option}
            onClick={() => answer({...picks,[q.id]:option.id})}>{option.text}</button>)}</div>
          {choice && <p role="status">{choice.id === q.correctId ? "Верно. " : "Попробуйте ещё раз. "}{choice.feedback}</p>}
          {textLink(Number(q.topicId),warMark(Number(q.topicId)).label)}
        </details>
      })}
      {group.some(q => picks[q.id] !== undefined) && <button onClick={() => {
        const next = { ...picks }
        for (const q of group) delete next[q.id]
        answer(next)
        toggle(null)
      }}>Пройти ещё раз</button>}
    </section>
    <section className={s.panel}>
      <h2 id="essay-studio">Мастерская сочинения</h2>
      <label>Тема<select aria-label="Тема сочинения" value={topic?.n} onChange={e => { choose(+e.target.value); report("") }}>
        {themes.map(t => <option value={t.n} key={t.n}>{t.title}</option>)}
      </select></label>
      <p>{topic?.title}</p>
      <div className={s.passages}>{topic?.passages.map(n => <div key={n}>{textLink(n,warMark(n).label)}</div>)}</div>
      {["Мой тезис", "Эпизод и деталь из текста", "Как деталь подтверждает мою мысль", "Вывод"].map((field,i) =>
        <label key={field}>{field}<textarea aria-label={field} value={draft[i]} rows={2} onChange={e => editField(i, e.target.value)} /></label>)}
      <div className={s.actions}><button disabled={!draft.some(line => line.trim()) || notice.startsWith("Черновик")} onClick={save}>Сохранить черновик</button>
        <button onClick={journal}>В дневник</button></div>
      <p role="status">{notice}</p>
    </section>
  </>
}

export function WarEdition({ work, initialTab }: {work: Work; initialTab?: string}) {
  const { getProgress, patchProgress, restoreBookmark, ready: localReady, state } = useStore()
  const { ready, payload, error, refresh } = useWorkWorld()
  const progress = getProgress(work.id)
  const index = Math.min(warChapters.length, Math.max(0, numberOf(progress.bookmark)))
  const empty = !state.progress[work.id]
  const saved = ready && !error && empty && payload?.workId === work.id ? payload.warReading?.chapter : undefined
  const finding = !localReady || (empty && (!ready || !!saved))
  useEffect(() => {
    if (saved) restoreBookmark(work.id, warMark(saved), saved === warChapters.length)
  }, [saved, restoreBookmark, work.id])
  const [tab, change] = useState<Tab>(section(initialTab))
  const [editing, edit] = useState(initialTab === "bookmark")
  const [track, filter] = useState("Все")
  const [secondAt, selectSecond] = useState(0)
  const [wordSearch, lookup] = useState("")
  useEffect(() => { lookup(""); filter("Все") }, [index])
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
    selectSecond(0)
    patchProgress(work.id, { bookmark: warMark(n), status: n === warChapters.length ? "finished" : n ? "in_progress" : "want" })
    go(n ? "path" : "cover")
  }
  // Never display a stale response for a later reading position, even for a single render.
  const data = ready && payload?.depth && payload.unlocked.chapterGuides.length === index ? payload : null
  const opened = data?.unlocked
  const here = opened?.chapterGuides.at(-1)
  const scenes = opened?.confusionNodes ?? []
  const word = data?.warGlossary?.find(g => g.index === index)
  const last = scenes.find(scene => numberOf(scene.unlockedAt) === index)
  const reading = data?.warReading?.chapter === index ? data.warReading : undefined
  const second = secondAt === index ? reading?.second : undefined
  const step: Reading | undefined = reading && second ? {
    ...reading, ...second, detail: "", perspectives: undefined, recall: undefined,
    illustration: undefined, artQuestion: undefined,
  } : reading
  const person = opened?.characters.find(c => c.id === step?.person)
  const art = data?.world?.chapterIllustrations ?? []
  const picture = art.find(image => image.index === step?.illustration)
  const portrait = !picture && person && person.portrait?.imageSrc
  const controls = <div className={s.actions}>
    {index < warChapters.length && <button className={s.primary} onClick={() => move(index+1)}>
      {index ? "Ещё одна глава прочитана" : "Первая глава прочитана"}
    </button>}
    <button onClick={() => go("path",true)}>{index ? "Изменить закладку" : "Выбрать главу"}</button>
  </div>
  const cover = tab === "cover" && !editing
  const mainTab = primary.find(key => key === tab) ?? "world"
  const latestArt = art.at(-1)
  const face = person || opened?.characters.at(-1)
  return <article className={s.edition} data-cover={cover} ref={top}>
    <nav className={s.nav} aria-label="Разделы романа">
      <span>Война и мир</span>
      {primary.map(key =>
        <button key={key} aria-current={mainTab === key ? "page" : undefined} onClick={() => go(key)}>{tabs[key]}</button>
      )}
    </nav>
    {cover ? <header className={s.hero}>
      <div className={s.artwork}>
        <img src={mediaUrl(work.coverSrc)} alt="Всадник над рекой на рассвете" fetchPriority="high" />
      </div>
      <div className={s.trail}><WorkShelfButton work={work} /></div>
      <div className={s.title}>
        <Link href="/catalog/books/authors/leo-tolstoy" className={s.kicker}>Лев Толстой</Link>
        <h1>Война <em>и мир</em></h1>
        <span aria-hidden="true" className={s.ornament}>✧</span>
        <p>Что останется в памяти о большом дне — ход сражения или лицо одного человека?</p>
        <button className={s.primary} disabled={finding} onClick={() => go("path")}>
          {finding ? "Ищем закладку…" : index ? "Продолжить чтение" : "Начать путь"} <ArrowRight size={18}/>
        </button>
        <div className={s.meta}>{localReady && index ? warMark(index).label : "1869 · Четыре тома и эпилог · 361 глава"}</div>
      </div>
    </header> : <div className={s.line}>
      <h1>{tab === "path" ? "Война и мир" : tabs[tab]}</h1>
      {!editing && localReady && index > 0 && <button onClick={() => go("path", true)}><Ribbon size={16}/> {warMark(index).label}</button>}
    </div>}
    {finding ? !cover && <p role="status">Ищем закладку…</p> : editing ? <Position index={index} apply={move} cancel={() => go(tab)}/> :
      cover ? <div className={s.afterCover}>
        <button type="button" onClick={() => go("path",true)}><Ribbon size={16}/> {index ? "Моя закладка" : "Я уже читаю"}</button>
        <Link href={warCharactersHref + "?chapter=" + Math.max(1,index)}>Кто есть кто</Link>
        <Link href={lessonHref(work.id)}>К уроку</Link>
        <Link href="/catalog/books/authors/leo-tolstoy#history-war-and-peace">История создания</Link>
      </div> : !ready ? <p role="status">Открываем мир до закладки…</p> :
      !data ? <div role="alert"><p>{error || "Не удалось открыть материалы до закладки."}</p><button onClick={() => void refresh()}>Повторить</button></div> :
      <>
        {tab === "diary" && <><MyPeople key={index} index={index} people={data.unlocked.characters} witnesses={data.warWitnesses ?? []}/><div className={s.tools}><WorkDiary work={work} bookmark={warMark(index)} title="Мои мысли о книге" /></div></>}
        {tab !== "diary" && !index && <div className={s.start}>
          <img src={mediaUrl(work.coverSrc)} alt="Всадник на холме над рекой на рассвете" />
          <div><span className={s.kicker}>Том 1 · Часть 1 · Глава 1</span>
            <h2>Первый гость</h2>
            <p>Читаете с начала? Заметьте, на каком языке хозяйка спорит с гостем и на каком его приветствует.</p>
            <p>{textLink(1, "Читать первую главу")} · <Link href={lessonHref(work.id)}>Задание к главе</Link></p>
            <p>После первой отметки откроются герои, карта и разборы. Ссылка на текст не меняет закладку.</p>
            {controls}
          </div>
        </div>}
        {index > 0 && opened && here && <div key={index}>
          {tab === "world" && <>
            <p>{index === warChapters.length ? "Открыты все герои, места и события романа." : "Герои, места и события открываются по мере чтения."}</p>
            <div className={s.shelves}>
              <button aria-label="Герои" onClick={() => go("cast")}>
                {face && <img src={mediaUrl(face.portrait?.imageSrc)} alt="" className={s.paintedFace} />}
                <strong>Герои</strong><span>Портреты и связи · {opened.characters.length}</span>
              </button>
              <button aria-label="Карта" onClick={() => go("atlas")}>
                <img src={mediaUrl("/places/war-and-peace/atlas.webp")} alt=""/>
                <strong>Карта</strong><span>Открытые места · {opened.places.length}</span>
              </button>
              <button aria-label="События" onClick={() => go("events")}>
                <img src={mediaUrl(art.find(a => a.index === (index >= 216 ? 216 : index >= 62 ? 62 : 1))?.src)} alt="" />
                <strong>События</strong><span>Дом и война · {scenes.length} из 23 сцен</span>
              </button>
              <button aria-label="Галерея" onClick={() => go("gallery")}>
                <img src={mediaUrl(art.length > 1 && latestArt?.index !== 216 ? latestArt?.src : work.coverSrc)} alt=""/>
                <strong>Галерея</strong><span>Картины к главам · {art.length}</span>
              </button>
            </div>
            <div className={s.shortcuts}>
              <button onClick={() => go("practice")}>К уроку</button>
              <button onClick={() => go("companion")}>Лис</button>
              <button onClick={() => go("events")}>Разборы и словарь</button>
              <Link href="/catalog/books/authors/leo-tolstoy#history-war-and-peace">Как Толстой пришёл к 1805 году</Link>
              {textLink(index,"Открыть текст главы")}
            </div>
          </>}
          {tab === "gallery" && <>
            <p>У каждой картины можно открыть главу Толстого. Ваша закладка останется на месте.</p>
              <div className={s.gallery}>{art.map(a => <figure key={a.index}>
                <ZoomableImage className={s.zoom} src={mediaUrl(a.src)!} alt={a.alt} caption={a.description} /><figcaption>{textLink(a.index,a.description)}</figcaption>
              </figure>)}</div>
          </>}
          {tab === "path" && <>
            {reading?.second && <div className={s.episodes} role="group" aria-label="Эпизоды главы">
              <button aria-pressed={!second} onClick={() => selectSecond(0)}>1. {here.hint}</button>
              <button aria-pressed={!!second} onClick={() => selectSecond(index)}>2. {reading.second.title}</button>
            </div>}
            <div className={picture || portrait ? s.scene : s.unpictured}>
              {picture && <figure>
                <ZoomableImage className={s.zoom} src={mediaUrl(picture.src)!} alt={picture.alt} caption={picture.description} loading="eager" />
                <figcaption>{reading?.artQuestion ? <>
                  Вспомните картину · {picture.description}
                  <span className={s.artQuestion}>{reading.artQuestion}</span>
                  {textLink(picture.index, picture.unlockedAt.label)}
                </> : <>{picture.description} · {picture.unlockedAt.label}</>}</figcaption>
              </figure>}
              {portrait && person && <figure className={s.sitter}>
                <ZoomableImage className={s.zoom} src={mediaUrl(portrait)!} alt={person.name} caption={person.name} loading="eager" />
                <figcaption><button onClick={() => go("cast")}>{person.name} · К героям <ChevronRight size={15}/></button></figcaption>
              </figure>}
              <div><div className={s.kicker}>{index === 361 ? "Книга прочитана" : "Прочитано"} · {index} из 361</div>
                <progress max={361} value={index} aria-label="Прочитано глав" />
                <h2>{second?.title ?? here.hint}</h2><p className={s.chapterLabel}>{here.label}</p>
                {step && <ReadingQuestion key={step.question} people={opened.characters} page={step} subject={second ? person?.name : undefined} journal={() => go("diary")} />}
                {index < 361 ? <p>{textLink(index + 1, "Далее · " + warMark(index+1).label)}</p> :
                  <><p>{closingQuestions[work.id]}</p><button onClick={() => go("diary")}>Записать ответ</button> <button onClick={() => go("practice")}>Итоговый тест</button></>}
                {controls}
              </div>
            </div>
            {word && <details><summary>Слово главы · {word.term}</summary><p>{word.meaning}</p></details>}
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
            <button onClick={() => go("gallery")}>Галерея · {art.length}</button>
          </>}
          {tab === "companion" && <>
            <h2>Разговор с Лисом</h2>
            <p>{index === 361 ? closingQuestions[work.id] : here.label}</p>
            {step && <details className={s.panel}>
              <summary>Подсказка без входа · {step.question}</summary>
              {step.detail && <p>{step.detail}</p>}<p>«{step.line}»</p><p>{step.commentary}</p>
              {textLink(index, "Сверить с текстом")}
            </details>}
            <p>Для личного разговора с Лисом нужен вход в аккаунт.</p>
            <div className={s.tools}><WorkCompanion work={work} bookmark={warMark(index)} /></div>
          </>}
          {tab === "cast" && <><p><Link href={warCharactersHref + "?chapter=" + index}>Открыть справочник отдельно <ArrowUpRight size={16}/></Link></p><Portraits people={opened.characters} links={data.world?.relations ?? []}/></>}
          {tab === "atlas" && <Atlas data={data} places={opened.places}/>}
          {tab === "events" && <>
            <h2>Время романа</h2>
            <p>Даты по старому стилю. Откройте хронологию или проследите за одним героем. Ссылки ведут к тексту и не меняют закладку.</p>
            <details className={s.panel}>
              <summary>История и герои · {data.warHistory?.dates.length}</summary>
              {data.warHistory?.dates.map(d => <div key={d.n} className={s.date}>
                <span className={s.kicker}>{d.when}</span>
                <h3>{d.title}</h3><p>{d.note}</p>{textLink(d.n,warMark(d.n).label)}
              </div>)}
            </details>
            {data.warHistory?.threads.map(thread => {
              const hero = opened.characters.find(c => c.id === thread.person)
              return hero && <details key={thread.person}>
                <summary><img className={s.face} src={mediaUrl(hero.portrait?.imageSrc)} alt="" />{hero.name} · {thread.chapters.length}</summary>
                <div className={s.past}>{thread.chapters.map(n =>
                  <div key={n}>{textLink(n, warMark(n).label + " · " + opened.chapterGuides[n-1].hint)}</div>)}</div>
              </details>
            })}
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
              <label>Найти слово<input type="search" placeholder="Например, фрейлина" value={wordSearch}
                onChange={e => lookup(e.target.value)} /></label>
              {!data.warGlossary?.some(g => matchesTerm(g.term,wordSearch)) && <p role="status">Среди открытых слов совпадений нет.</p>}
              {data.warGlossary?.filter(g => matchesTerm(g.term,wordSearch)).map(g => <p key={g.index}><strong>{g.term}.</strong> {g.meaning} {textLink(g.index, "В тексте")}</p>)}
            </details>
          </>}
          <div className={s.practice} hidden={tab !== "practice"}><Practice themes={data.warThemes ?? []} quiz={data.warCheck ?? []} index={index} journal={() => go("diary")}/></div>
          {mainTab === "world" && tab !== "world" && <button onClick={() => go("world")}>Вернуться в мир книги</button>}
        </div>}
      </>}
  </article>
}
