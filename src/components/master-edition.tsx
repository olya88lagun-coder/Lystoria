"use client"

import Link from "next/link"
import { useRef, useState, type ReactNode } from "react"
import { ArrowRight, ArrowUpRight, Bookmark, Feather } from "lucide-react"
import { getAuthorForWork } from "@/lib/authors"
import { BRAND_MASCOT_SMALL_SRC } from "@/lib/brand"
import { mediaUrl } from "@/lib/media-url"
import { useStore } from "@/lib/store"
import { getWork } from "@/lib/works"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import { MasterOpening } from "./master-opening"
import { NotesList } from "./notes-list"
import { PersonalBookQuotes } from "./personal-book-quotes"
import { openReadingView as openView } from "./reading-screens"

const work = getWork("master-and-margarita")!
const author = getAuthorForWork(work.id)!
const authorArt = `/brand/authors/${author.id}.webp`
const ponds = `/places/${work.id}/header-1536.webp`

export function MasterCover({ chapter, ready, onBegin }: { chapter: number; ready: boolean; onBegin: () => void }) {
  const position = chapter === 33 ? "Роман и эпилог прочитаны" : chapter === 32 ? "Дальше — эпилог"
    : chapter ? `Прочитано глав: ${chapter} из 32` : "32 главы и эпилог"
  return <header className="edition-cover">
    <div className="edition-title">
      <Link className="edition-kicker" href={`/catalog/books/authors/${author.id}`}>{author.name}</Link>
      <h1>Мастер<br /><em>и</em> Маргарита</h1>
      <p>Два города, две тысячи лет между ними.<br />Что связывает Москву и Ершалаим?</p>
      <button className="edition-action" onClick={onBegin} disabled={!ready}>
        {chapter === 33 ? "Вернуться к роману" : chapter ? "Продолжить путь" : "Начать путь"} <ArrowRight size={19} />
      </button>
    </div>
    <figure className="edition-moon">
      <div><img src={mediaUrl(work.coverSrc)} alt="Чёрный кот над Москвой в полнолуние" fetchPriority="high" /></div>
      <figcaption>Москва. Ночь над городом</figcaption>
    </figure>
    <div className="edition-position">
      <Bookmark size={17} />{ready ? position : "Открываем закладку…"}
      <progress max={33} value={chapter} aria-label="Прогресс чтения" />
      {chapter < 32 && <span>{chapter ? `Дальше — глава ${chapter + 1}` : "Без спойлеров"}</span>}
    </div>
  </header>
}

export function MasterPath({ chapter, data, progress, onCharacter, onPlace, onDiscuss }: {
  chapter: number
  data?: WorldClientPayload
  progress: ReactNode
  onCharacter: (id: string) => void
  onPlace: (id: string) => void
  onDiscuss: () => void
}) {
  const current = data?.chapterGuides.find(guide => guide.index === chapter)
  const place = data?.unlocked.places.find(item => item.id === data.reflection?.placeId)
  const prompt = data?.companionPrompts.at(-1)
  const newPlace = place?.unlockedAt.kind === "chapter" && place.unlockedAt.index === chapter
  return <>
    <header className="reading-path-head">
      <div>
        <p className="edition-kicker">Мой читательский путь</p>
        <h2>{current?.label.replace(/^Глава \d+\. /, "") ?? (chapter ? "Моя закладка" : "С чего начать?")}</h2>
      </div>
      {progress}
    </header>
    <div id="about-intro">
      <MasterOpening onRecords={() => openView("diary")} onCharacter={onCharacter}>
        <div className="reading-next">
          {chapter > 0 && data && <button onClick={onDiscuss}>
            <img src={mediaUrl(BRAND_MASCOT_SMALL_SRC)} alt="" />
            <span><small>Обсудить с лисом</small>{prompt ?? "Что вас удивило?"}</span>
            <ArrowUpRight size={19} />
          </button>}
          <button onClick={() => place ? onPlace(place.id) : openView("world")}>
            <img src={mediaUrl(place?.imageSrc ?? ponds)} alt="" />
            <span><small>{newPlace ? "Новое место на карте" : place ? "На карте романа" : "Мир книги"}</small>{place?.name ?? "Исследовать роман"}</span>
            <ArrowUpRight size={19} />
          </button>
        </div>
      </MasterOpening>
    </div>
  </>
}

export function MasterWorld({ data, onDiscuss }: { data?: WorldClientPayload; onDiscuss: () => void }) {
  const cast = data?.unlocked.characters ?? []
  const places = data?.unlocked.places ?? []
  const picture = (id: string) => places.find(place => place.id === id)?.imageSrc
  const art = picture(data?.reflection?.placeId ?? "")
  const study = data?.education?.study
  const editions = [
    { id: "cast", title: "Герои и судьбы", src: (cast.find(c => c.id === "woland") ?? cast[0])?.portrait?.imageSrc },
    { id: "atlas", title: "География романа", src: picture("pilate-layer") ?? picture("patriarch-ponds") },
    { id: "scenes", title: "Ключевые сцены", src: study?.scenes.length ? art ?? ponds : undefined },
    { id: "voices", title: "Скрытые смыслы", src: study?.debates.length ? picture("apartment") ?? ponds : undefined },
    { id: "context", title: "Эпоха и быт", src: picture("griboedov") ?? picture("moscow-day") },
    { id: "history", title: "История создания", src: authorArt },
  ].filter(item => item.src)
  return <>
    <p className="edition-kicker">Мир книги</p>
    <h2>Исследовать роман</h2>
    <div className="edition-atlas">
      {editions.map(({ id, title, src }) => <button key={id} data-topic={id} onClick={() => openView(id)}>
        <img src={mediaUrl(src)} alt="" loading="lazy" />
        <span>{title}<ArrowUpRight size={22} /></span>
      </button>)}
      {!cast.length && <button onClick={() => openView("path")}>
        <img src={mediaUrl(ponds)} alt="" loading="lazy" />
        <span>Открыть героев и места<ArrowRight size={22} /></span>
        <small>Отметьте первую прочитанную главу</small>
      </button>}
    </div>
    {cast.length > 0 && <div className="reading-tools">
      <button className="reading-link" onClick={() => openView("gallery")}>Иллюстрации</button>
      <button className="reading-link" onClick={() => openView("confusion")}>Разобрать сцену</button>
      <button className="reading-link" onClick={() => openView("practice")}>Проверить себя</button>
      <button className="reading-link" onClick={onDiscuss}>Обсудить с лисом <ArrowUpRight size={16} /></button>
    </div>}
  </>
}

export function MasterHistory() {
  return <article className="edition-history">
    <img src={mediaUrl(authorArt)} alt={author.name} />
    <div>
      <p className="edition-kicker">История создания</p>
      <h2>Роман, который Булгаков так и не увидел в печати</h2>
      <p>В конце 1920-х Булгаков начал писать роман о дьяволе. В 1930 году он сжёг первый вариант. Когда писатель вернулся к работе, в центре истории постепенно оказались двое, чьи имена мы теперь видим на обложке.</p>
      <p>В последние месяцы жизни Булгаков диктовал правки жене, Елене Сергеевне. Она сохранила рукопись. Первые читатели увидели роман с сокращениями в двух номерах журнала «Москва» — в 1966 и 1967 годах.</p>
      <Link className="reading-link" href={`/catalog/books/authors/${author.id}`}>Об авторе <ArrowRight size={16} /></Link>
    </div>
  </article>
}

export function MasterDiary({ tools }: { tools: ReactNode }) {
  const { getProgress, addNote, ready } = useStore()
  const { bookmark } = getProgress(work.id)
  const [writing, setWriting] = useState(false)
  const [draft, setDraft] = useState("")
  const [notice, setNotice] = useState("")
  const editor = useRef<HTMLTextAreaElement>(null)
  return <>
    <header className="edition-journal">
      <div>
        <p className="edition-kicker">Личное пространство</p>
        <h2>Мой дневник</h2>
        <button className="edition-action" aria-expanded={writing} onClick={() => {
          setWriting(!writing)
          setNotice("")
          if (!writing) requestAnimationFrame(() => editor.current?.focus())
        }}><Feather size={17} />{writing ? "Свернуть" : draft ? "Продолжить запись" : "Новая запись"}</button>
      </div>
      <img src={mediaUrl(ponds)} alt="" loading="lazy" />
    </header>
    {writing && <form className="edition-draft" onSubmit={e => {
      e.preventDefault()
      if (!draft.trim() || !ready) return
      addNote(work.id, bookmark, draft.trim())
      setDraft(""); setWriting(false); setNotice("Запись сохранена в этом браузере.")
    }}>
      <label>Что хочется запомнить?<textarea ref={editor} value={draft} rows={4}
        onChange={e => setDraft(e.target.value)} placeholder="Мысль, цитата или деталь…" /></label>
      <button className="edition-action" disabled={!ready || !draft.trim()}>Сохранить запись</button>
    </form>}
    {notice && <p role="status">{notice}</p>}
    <NotesList workId={work.id} compact />
    <PersonalBookQuotes workId={work.id} bookmark={bookmark} />
    {tools}
  </>
}
