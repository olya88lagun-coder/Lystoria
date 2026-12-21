"use client"

import { useEffect, useRef, useState } from "react"

import Link from "next/link"
import { isReadingEdition, readingEdition, readingUnitLabel, readingUnitNumber } from "@/lib/reading-editions"
import { useWorkWorld } from "@/lib/work-world-context"
import { ArrowDown, ArrowUpRight, BookOpen, Check, ChevronDown, Feather, LockKeyhole, Map, MessageCircle, ShieldCheck, X } from "lucide-react"
import type { Author } from "@/lib/authors"
import type { ChapterGuide, ChapterIllustration, Work } from "@/lib/types"
import { mediaUrl } from "@/lib/media-url"
import { MasterCover } from "./master-edition"

export function isSchoolExemplar(id: string) {
  return isReadingEdition(id)
}

export function SchoolBookHero({ work, author, chapter, ready, onBegin, onExplore }: {
  work: Work; author: Author; chapter: number; ready: boolean; onBegin: () => void; onExplore: () => void
}) {
  const edition = readingEdition(work.id)
  if (work.id === "master-and-margarita") return <MasterCover chapter={chapter} ready={ready} onBegin={onBegin} />
  const janeEyre = work.id === "jane-eyre"
  const orwell = work.id === "nineteen-eighty-four"
  const algernon = work.id === "flowers-for-algernon"
  const littlePrince = work.id === "little-prince"
  const beartown = work.id === "beartown"
  const austen = work.id === "pride-and-prejudice"
  const harryBook = work.id === "harry-potter-book"
  const anna = work.id === "anna-karenina"
  const heroImage = austen ? mediaUrl("/places/pride-and-prejudice/header.png") : beartown ? mediaUrl("/places/beartown/header.png") : littlePrince ? mediaUrl("/atmospheres/little-prince.jpg") : janeEyre || orwell || algernon || harryBook || anna ? mediaUrl(`/places/${work.id}/header.webp`) : mediaUrl(`/places/${work.id}/header-1536.webp`)
  return <header className="school-hero" data-reading-edition={work.id}>
    <img className="school-hero-art" src={heroImage} srcSet={austen || beartown || littlePrince || janeEyre || orwell || algernon || harryBook || anna ? undefined : `${mediaUrl(`/places/${work.id}/header-768.webp`)} 768w, ${mediaUrl(`/places/${work.id}/header-1536.webp`)} 1536w`} sizes="(max-width: 767px) 100vw, (min-width: 1500px) 68vw, 76vw" alt="" fetchPriority="high" decoding="async" />
    <div className="school-hero-shade" />
    <nav className="school-breadcrumb" aria-label="Хлебные крошки"><Link href="/catalog">Библиотека</Link><span>/</span><Link href="/catalog/books">Книги</Link><span>/</span><span aria-current="page">{work.title}</span></nav>
    <div className="school-hero-content">
      <p className="school-kicker"><span /> {littlePrince ? "Философская сказка. Своими глазами" : beartown ? "Северный роман. Своими глазами" : "Классика. Своими глазами"}</p>
      <Link className="school-author" href={`/catalog/books/authors/${author.id}`}>{author.name}<span>{author.years}</span></Link>
      <h1>{edition.title[0]}{edition.title[1] && <>{" "}<br /><em>{edition.title[1]}</em></>}</h1>
      <p className="school-hero-meta">{edition.meta}</p>
      <p className="school-hero-lead">{edition.lead}</p>
      <div className="school-hero-actions"><button className="school-button" onClick={onBegin} disabled={!ready}><BookOpen size={17} aria-hidden="true" />{chapter ? orwell || algernon || anna ? "Продолжить: " + readingUnitLabel(work.id, chapter) : `Продолжить с главы ${chapter}` : "Начать знакомство"}<ArrowUpRight size={17} aria-hidden="true" /></button><button className="school-hero-link" onClick={onExplore}>Как устроена страница <ArrowDown size={16} aria-hidden="true" /></button></div>
      <p className="school-hero-footnote"><ShieldCheck size={15} aria-hidden="true" /> Материалы открываются по мере чтения</p>
    </div>
    <div className="school-hero-caption" aria-hidden="true"><span>Иллюстрированный мир</span><b>{edition.caption}</b></div>
  </header>
}

type ReadingCoverPreview = {
  index: number
  src: string
  alt: string
  label?: string
  description: string
  groupLabel: string
  groupEnd: number
}

export function SchoolReadingPath({ workId, chapter, max, guides, onChoose, onExplore, ready = true }: {
  ready?: boolean; workId: string; chapter: number; max: number; guides: ChapterGuide[]; onChoose: (index: number) => void; onExplore: () => void
}) {
  const isMaster = workId === "master-and-margarita"
  const isOrwell = workId === "nineteen-eighty-four"
  const isAlgernon = workId === "flowers-for-algernon"
  const edition = readingEdition(workId)
  const groups = edition.groups.filter(group => group.start <= max).map(group => ({ ...group, end: Math.min(group.end, max) }))
  const current = guides.find(g => g.index === chapter)
  const totalRead = isMaster ? Math.min(chapter, 32) : isOrwell ? Math.min(chapter, 24) : isAlgernon ? Math.min(chapter, 17) : chapter
  const totalCount = isMaster ? 32 : isOrwell ? 24 : isAlgernon ? 17 : max
  const progressPercent = totalCount ? Math.min(100, Math.round(totalRead / totalCount * 100)) : 0
  const progressLabel = isMaster
    ? "Прочитано глав: " + totalRead + " из 32" + (chapter > 32 ? "; эпилог прочитан" : "; эпилог ещё впереди")
    : isOrwell
      ? "Прочитано глав: " + totalRead + " из 24" + (chapter > 24 ? "; приложение прочитано" : "; приложение ещё впереди")
      : isAlgernon ? "Прочитано отчётов: " + totalRead + " из 17" : "Прочитано глав: " + chapter + " из " + max

  return <section id="school-reading-path" className="school-reading-path" aria-labelledby="school-path-title">
    <div className="school-path-heading">
      <div className="school-path-heading-copy">
        <p className="school-eyebrow">Ваш читательский маршрут</p>
        <h2 id="school-path-title">Путь по книге</h2>
        <p className="school-path-instruction"><LockKeyhole size={14} aria-hidden="true" /> {isMaster ? "Выберите последнюю прочитанную главу." : <>Отметьте последний прочитанный {isAlgernon ? "отчёт" : "главу"} — будущие материалы останутся скрыты.</>}</p>
      </div>
      <div className="school-path-progress">
        <div className="school-path-progress-label">
          <strong aria-label={progressLabel}>{totalRead}<span> / {totalCount}</span></strong>
          <small>{chapter > 32 && isMaster ? "и эпилог" : chapter > 24 && isOrwell ? "и приложение" : isAlgernon ? "отчётов прочитано" : "глав прочитано"}</small>
        </div>
        <div className="school-path-progress-track" role="progressbar" aria-label="Прогресс чтения" aria-valuemin={0} aria-valuemax={totalCount} aria-valuenow={totalRead}>
          <span style={{ width: progressPercent + "%" }} />
        </div>
      </div>
    </div>

    <div className="school-path-groups" aria-label="Части книги и главы">
      {groups.map((group, groupIndex) => {
        const groupTotal = group.end - group.start + 1
        const groupRead = Math.max(0, Math.min(chapter, group.end) - group.start + 1)
        const firstNumber = readingUnitNumber(workId, group.start)
        const lastNumber = readingUnitNumber(workId, group.end)
        const range = group.start === group.end
          ? readingUnitLabel(workId, group.start)
          : isAlgernon ? "Отчёты " + firstNumber + "–" + lastNumber : "Главы " + firstNumber + "–" + lastNumber

        return <details className="school-path-group" key={group.label} open={(chapter >= group.start && chapter <= group.end) || (!chapter && groupIndex === 0)}>
          <summary className="school-path-group-summary">
            <span className="school-path-part-index">{String(groupIndex + 1).padStart(2, "0")}</span>
            <span className="school-path-part-title"><strong>{group.label}</strong><small>{range}</small></span>
            <span className="school-path-part-status">{groupRead === groupTotal ? "Прочитано" : groupRead > 0 ? groupRead + " из " + groupTotal : "Впереди"}</span>
            <ChevronDown size={17} aria-hidden="true" />
          </summary>
          <div className="school-path-group-content">
            <ol aria-label={(isAlgernon ? "Отчёты: " : "Главы: ") + group.label}>
              {Array.from({ length: groupTotal }, (_, i) => i + group.start).map(index => (
                <li key={index}>
                  <button type="button" disabled={!ready} className={(index <= chapter ? "is-read" : "is-locked") + (index === chapter ? " is-current" : "")}
                    aria-current={index === chapter ? "step" : undefined}
                    aria-label={readingUnitLabel(workId, index) + (index === chapter ? ", ваша закладка" : index < chapter ? ", прочитана" : ", выбрать как прочитанную")}
                    onClick={() => onChoose(index)}>
                    {readingUnitNumber(workId, index)}
                    <span aria-hidden="true">{index < chapter ? <Check size={11} /> : index > chapter ? <LockKeyhole size={10} /> : <Feather size={12} />}</span>
                  </button>
                </li>
              ))}
            </ol>

          </div>
        </details>
      })}
    </div>

    <div className="school-current-chapter">
      <span className="school-current-mark"><BookOpen size={19} aria-hidden="true" /></span>
      <div>
        <p className="school-eyebrow">{chapter ? "Ваша закладка" : "Первая страница"}</p>
        <h3>{current?.label ?? (chapter ? isMaster ? readingUnitLabel(workId, chapter) : isAlgernon ? "Отчёт " + chapter : "Глава " + chapter : "У каждой истории есть начало")}</h3>
        <p>{current?.hint || "Читайте в своём издании. Здесь можно вернуться к деталям, героям и своим вопросам."}</p>
      </div>
      <button className="school-inline-link" disabled={!ready} onClick={chapter ? onExplore : () => onChoose(1)}>
        {chapter ? "К материалам" : isAlgernon ? "Указать отчёт" : "Указать главу"}<ArrowUpRight size={16} aria-hidden="true" />
      </button>
    </div>

  </section>
}
export function SchoolVisualGallery({ workId, chapter }: { workId: string; chapter: number }) {
  const edition = readingEdition(workId)
  const { payload } = useWorkWorld()
  const isOnegin = workId === "eugene-onegin"
  const isJaneEyre = workId === "jane-eyre"
  const isOrwell = workId === "nineteen-eighty-four"
  const isAlgernon = workId === "flowers-for-algernon"
  const isLittlePrince = workId === "little-prince"
  const isBeartown = workId === "beartown"
  const isAusten = workId === "pride-and-prejudice"
  const isHarryBook = workId === "harry-potter-book"
  const isAnna = workId === "anna-karenina"
  const annaAtlas = isAnna ? payload?.unlocked.places : undefined
  const usesServerArt = isOnegin || isOrwell || workId === "harry-potter-book"
  const chapterCovers = isAnna
    ? (annaAtlas ?? []).flatMap(place => place.unlockedAt.kind === "chapter" && place.imageSrc
      ? [{
          index: place.unlockedAt.index, src: place.imageSrc.split("/").at(-1)!,
          label: place.name, alt: place.name, description: place.note ?? "",
        }]
      : [])
    : usesServerArt
    ? payload?.world?.chapterIllustrations?.filter(art => !isOnegin || art.index <= chapter) ?? []
    : "chapterCovers" in edition ? edition.chapterCovers : []
  const [selectedCover, setSelectedCover] = useState<ReadingCoverPreview | null>(null)
  const coverDialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = coverDialog.current
    if (!dialog) return
    if (selectedCover && !dialog.open) dialog.showModal()
    else if (!selectedCover && dialog.open) dialog.close()
  }, [selectedCover])

  useEffect(() => {
    if ((!usesServerArt && !isAnna) || !selectedCover) return
    const stillUnlocked = isAnna
      ? annaAtlas?.some(place => place.unlockedAt.kind === "chapter" && place.unlockedAt.index === selectedCover.index)
      : payload?.world?.chapterIllustrations?.some(cover => cover.index === selectedCover.index)
    if (stillUnlocked) return
    setSelectedCover(null)
    if (coverDialog.current?.open) coverDialog.current.close()
  }, [usesServerArt, isAnna, annaAtlas, selectedCover, payload?.world?.chapterIllustrations])

  const closeCover = () => {
    setSelectedCover(null)
    if (coverDialog.current?.open) coverDialog.current.close()
  }
  const selectedDescriptionUnlocked = selectedCover
    ? isAnna || isOnegin || isJaneEyre || usesServerArt || isAlgernon || isLittlePrince || isBeartown || isAusten ? selectedCover.index <= chapter : selectedCover.groupEnd <= chapter
    : false

  const isMaster = workId === "master-and-margarita"
  const covers = chapterCovers.filter(cover => !isMaster || cover.index <= chapter).map(cover => {
    const group = edition.groups.find(item => cover.index >= item.start && cover.index <= item.end) ?? edition.groups[0]
    const label = "label" in cover && cover.label ? cover.label : readingUnitLabel(workId, cover.index)
    const read = isAnna || isOnegin || isJaneEyre || usesServerArt || isAlgernon || isLittlePrince || isBeartown || isAusten ? cover.index <= chapter : Boolean(group && group.end <= chapter)
    const next = isOnegin || isJaneEyre || usesServerArt || isAlgernon || isLittlePrince || isBeartown || isAusten ? cover.index === chapter + 1 : Boolean(group && cover.index <= chapter + 1 && group.end > chapter)
    return {
      ...cover,
      label,
      groupLabel: group?.label ?? "Иллюстрированный мир",
      groupEnd: group?.end ?? cover.index,
      status: isMaster ? read ? "Прочитано" : "Сейчас читаю" : read ? "Вы уже здесь" : next ? "Следующий шаг" : "Дальше по роману",
    }
  })

  if (!covers.length) return null

  return <section className="school-visual-gallery" aria-labelledby="school-visual-gallery-title">
    <header className="school-visual-gallery-heading">
      <div>
        <p className="school-eyebrow">История в образах</p>
        <h3 id="school-visual-gallery-title">{isOnegin ? "Пройдите роман через сцены" : isJaneEyre ? "Путь Джейн в образах" : isOrwell ? "Уинстон: путь под надзором" : isAlgernon ? "Путь Чарли в отчётах" : isLittlePrince ? "От пустыни к колодцу" : isBeartown ? "Город вокруг арены" : isAusten ? "От первого взгляда к разговору" : isHarryBook ? "Герои и сцены романа" : "Посмотрите на мир книги"}</h3>
        <p>{isOnegin
          ? "Иллюстрации появляются по мере чтения. Выберите сцену, чтобы рассмотреть её и прочитать пояснение."
          : isJaneEyre ? "От красной комнаты до Ферндина. Новые сцены появляются по мере чтения; нажмите на изображение, чтобы рассмотреть его крупно."
          : isOrwell ? "От тайного дневника до кафе после заключения. Карта сцен открывается по мере чтения, без забегания в будущие главы."
          : isAlgernon ? "От первого отчёта до поздних вопросов. Следующая сцена открывается вместе с вашей закладкой."
          : isLittlePrince ? "Пустыня, астероиды и встречи, меняющие взгляд на дом. Открывайте сцены по мере чтения."
          : isBeartown ? "От зимнего города к пустой арене. Открывайте иллюстрации по мере чтения; тяжёлые события романа здесь показаны через место, тишину и последствия."
          : isAusten ? "Гостиная, бал, Хансфорд, Пемберли и прогулка. Рассматривайте сцены; их подробности откроются после соответствующей главы."
          : isHarryBook ? "Карта пути Гарри, галерея героев и шесть ключевых сцен. Портреты открываются по ходу чтения, чтобы сохранить интригу."
          : "Откройте иллюстрацию, чтобы рассмотреть её крупно и увидеть, что стоит за сценой."}</p>
      </div>
      <span className="school-visual-gallery-count"><b>{covers.length}</b><small>{isMaster ? covers.length === 1 ? "заставка" : "заставки" : isOnegin ? "из 8 глав" : isJaneEyre || isOrwell || isBeartown || isAusten ? "глав в образах" : isAlgernon ? "отчётов в образах" : "иллюстраций"}</small></span>
    </header>
    {isLittlePrince && <figure className="little-prince-map">
      <img src={mediaUrl("/places/little-prince/map.png")} alt="Карта маршрута от астероида Б-612 через планеты к Земле; отмечены пустыня, сад роз, пшеничное поле и колодец." loading="lazy" decoding="async" />
      <figcaption><strong>Маршрут Маленького принца</strong><span>От Б-612 через планеты и встречи — к Земле.</span></figcaption>
    </figure>}
    {isBeartown && <figure className="beartown-map">
      <img src={mediaUrl("/places/beartown/town-map.png")} alt="Художественная карта вымышленного зимнего городка: арена, главная улица, дом Андерссонов, бар, кабинет клуба и дорога к лесу." loading="lazy" decoding="async" />
      <figcaption>
        <strong>Карта Медвежьего угла</strong>
        <span>Город раскрывается через места, где встречаются хоккей, семья и повседневная жизнь.</span>
        <ul><li>Ледовая арена</li><li>Главная улица</li><li>Дом Андерссонов</li><li>Кабинет клуба</li><li>Бар «Медведь»</li><li>Дорога к лесу</li></ul>
      </figcaption>
    </figure>}
    {isAusten && <figure className="beartown-map">
      <img src={mediaUrl("/places/pride-and-prejudice/map.png")} alt="Художественный маршрут по вымышленным местам романа: семейный дом Лонгборн, деревня Меритон, усадьбы Незерфилд, Розингс и Пемберли у реки." loading="lazy" decoding="async" />
      <figcaption><strong>Карта мест романа</strong><span>Художественный маршрут Элизабет, а не географический план Англии. Названия служат ориентиром для чтения.</span><ul><li>Лонгборн</li><li>Меритон</li><li>Незерфилд</li><li>Розингс</li><li>Пемберли</li></ul></figcaption>
    </figure>}
    <div className="school-visual-gallery-grid">
      {covers.filter(cover => isAlgernon || isLittlePrince || isBeartown || isAusten ? cover.index <= chapter + 1 : !isJaneEyre || (cover.index <= chapter + 1 && (![23, 26, 37].includes(cover.index) || cover.index <= chapter))).map((cover, index) => <button
        key={cover.index}
        type="button"
        className={"school-visual-card" + (cover.status === "Вы уже здесь" ? " is-read" : cover.status === "Следующий шаг" ? " is-next" : "")}
        aria-label={cover.status + ": " + cover.label + ". Рассмотреть иллюстрацию"}
        onClick={() => setSelectedCover(cover)}
      >
        <img src={mediaUrl("/places/" + workId + "/" + cover.src)} alt="" loading={index < 4 ? "eager" : "lazy"} decoding="async" />
        <span className="school-visual-card-shade" aria-hidden="true" />
        <span className="school-visual-card-copy">
          <small>{cover.status}</small>
          <strong>{cover.label}</strong>
          <em>Рассмотреть <ArrowUpRight size={14} aria-hidden="true" /></em>
        </span>
      </button>)}
    </div>
    <dialog ref={coverDialog} className="school-cover-dialog" aria-labelledby="school-visual-dialog-title"
      onClose={() => setSelectedCover(null)}
      onClick={event => { if (event.target === event.currentTarget) closeCover() }}>
      {selectedCover && <div className="school-cover-dialog-inner">
        <div className="school-cover-dialog-art">
          <img src={mediaUrl("/places/" + workId + "/" + selectedCover.src)} alt={selectedCover.alt} />
        </div>
        <div className="school-cover-dialog-copy">
          <button type="button" className="school-cover-dialog-close" aria-label="Закрыть просмотр иллюстрации" onClick={closeCover}><X size={19} aria-hidden="true" /></button>
          <p className="school-eyebrow">{selectedCover.groupLabel}</p>
          <h3 id="school-visual-dialog-title">{selectedCover.label || readingUnitLabel(workId, selectedCover.index)}</h3>
          {selectedDescriptionUnlocked
            ? <p className="school-cover-description">{selectedCover.description}</p>
            : <p className="school-cover-description is-sealed"><LockKeyhole size={16} aria-hidden="true" /> Иллюстрация открыта для просмотра. Подробности этой сцены появятся, когда вы дочитаете до неё.</p>}
        </div>
      </div>}
    </dialog>
  </section>
}

export function SchoolOverview({ workId, chapter, onBegin, onWorld, onDiscuss, onRecords, onStudy, onFinish, opening }: {
  onFinish?: () => void; opening?: React.ReactNode
  workId: string; chapter: number; onBegin: () => void; onWorld: () => void; onDiscuss: () => void; onRecords: () => void; onStudy: () => void
}) {
  const edition = readingEdition(workId)
  const onegin = workId === "eugene-onegin"
  const isOrwell = workId === "nineteen-eighty-four"
  const littlePrince = workId === "little-prince"
  const beartown = workId === "beartown"
  const austen = workId === "pride-and-prejudice"
  const guided = onegin || workId === "crime-and-punishment" || workId === "jane-eyre" || isOrwell || workId === "flowers-for-algernon" || littlePrince || beartown || austen
  return <section id="about-intro" className="school-overview" aria-labelledby="school-overview-title">
    {opening ?? <div className="school-intro">
      <p className="school-eyebrow">Читать. Замечать. Понимать.</p>
      <h2 id="school-overview-title">{edition.introTitle[0]}<br /><em>{edition.introTitle[1]}</em></h2>
      <p>{edition.intro}</p>
    </div>}
    {guided ? <div className="school-first-steps">
      {onegin ? <div className="school-start-copy">
        <p className="school-eyebrow">Восемь глав романа</p>
        <h3>{chapter === 8 ? "Весь роман открыт" : chapter ? "Вернуться к чтению" : "Уже знакомы с Онегиным?"}</h3>
        <p>{chapter === 8 ? "Сравните письма, исследуйте сцены или соберите аргументы для сочинения." : "Отметьте последнюю прочитанную главу. Герои, места и разборы откроются до её конца."}</p>
      </div> : <div className="school-start-copy">
        <p className="school-eyebrow">{littlePrince ? "Войти в сказку" : beartown ? "Войти в Медвежий угол" : "Войти в роман"}</p>
        <h3>{littlePrince ? "Путешествовать по главам" : "Читать можно в своём темпе"}</h3>
        <p>Укажите {workId === "flowers-for-algernon" ? "последний прочитанный отчёт" : "последнюю прочитанную главу"} — и мы подберём героев, сцены и разборы без спойлеров.</p>
      </div>}
      <button className="school-start-primary" onClick={onegin && chapter === 8 ? onStudy : onBegin}>
        <BookOpen size={20} aria-hidden="true" />
        {onegin ? <span><b>{chapter === 8 ? "Исследовать роман" : chapter ? "Изменить закладку" : "Сейчас читаю"}</b><small>{chapter === 8 ? "Сцены и разные прочтения" : "Выбрать главу"}</small></span> :
          <span><b>{workId === "flowers-for-algernon" ? "Выбрать отчёт" : "Выбрать главу"}</b><small>Настроить страницу под своё чтение</small></span>}
        <ArrowUpRight size={19} aria-hidden="true" />
      </button>
      {onegin && chapter < 8 && onFinish && <button className="master-text-button" onClick={onFinish}>Уже прочитано · все 8 глав</button>}
      <details className="school-extra-entrances"><summary>Все возможности страницы</summary><div>
        <button onClick={onWorld}>Герои, отношения и места</button>
        <button onClick={onStudy}>{onegin ? "Словарь, строфа, эпоха и разборы" : "События, эпоха и прочтения"}</button>
        <button onClick={onDiscuss}>Обсудить роман и проверить себя</button>
        <button onClick={onRecords}>Сохранить свою мысль</button>
      </div></details>
    </div> : <div className="school-entrances">
      <button onClick={onWorld}><span className="school-entrance-icon"><Map size={22} aria-hidden="true" /></span><span><b>Войти в мир книги</b><small>Герои, отношения, места и события</small></span><ArrowUpRight size={20} aria-hidden="true" /></button>
      <button onClick={onStudy}><span className="school-entrance-icon"><BookOpen size={22} aria-hidden="true" /></span><span><b>{edition.tools}</b><small>{edition.toolsHint}</small></span><ArrowUpRight size={20} aria-hidden="true" /></button>
      <button onClick={onDiscuss}><span className="school-entrance-icon"><MessageCircle size={22} aria-hidden="true" /></span><span><b>Задать свой вопрос</b><small>Разбор сцены и разговор с лисом</small></span><ArrowUpRight size={20} aria-hidden="true" /></button>
      <button onClick={onRecords}><span className="school-entrance-icon"><Feather size={22} aria-hidden="true" /></span><span><b>Собрать свою мысль</b><small>Мастерская сочинения и личные записи</small></span><ArrowUpRight size={20} aria-hidden="true" /></button>
    </div>}
    {(guided || isOrwell) && <SchoolVisualGallery workId={workId} chapter={chapter} />}
  </section>
}
