"use client"

import Link from "next/link"
import { isReadingEdition, readingEdition, readingUnitLabel, readingUnitNumber } from "@/lib/reading-editions"
import { ArrowDown, ArrowUpRight, BookOpen, Check, Feather, LockKeyhole, Map, MessageCircle, ShieldCheck } from "lucide-react"
import type { Author } from "@/lib/authors"
import type { ChapterGuide, Work } from "@/lib/types"
import { mediaUrl } from "@/lib/media-url"

export function isSchoolExemplar(id: string) {
  return isReadingEdition(id)
}

export function SchoolBookHero({ work, author, chapter, ready, onBegin, onExplore }: {
  work: Work; author: Author; chapter: number; ready: boolean; onBegin: () => void; onExplore: () => void
}) {
  const edition = readingEdition(work.id)
  return <header className="school-hero" data-reading-edition={work.id}>
    <img className="school-hero-art" src={mediaUrl(`/places/${work.id}/header-1536.webp`)} srcSet={`${mediaUrl(`/places/${work.id}/header-768.webp`)} 768w, ${mediaUrl(`/places/${work.id}/header-1536.webp`)} 1536w`} sizes="(max-width: 767px) 100vw, (min-width: 1500px) 68vw, 76vw" alt="" fetchPriority="high" decoding="async" />
    <div className="school-hero-shade" />
    <nav className="school-breadcrumb" aria-label="Хлебные крошки"><Link href="/catalog">Библиотека</Link><span>/</span><Link href="/catalog/books">Книги</Link><span>/</span><span aria-current="page">{work.title}</span></nav>
    <div className="school-hero-content">
      <p className="school-kicker"><span /> Классика. Своими глазами</p>
      <Link className="school-author" href={`/catalog/books/authors/${author.id}`}>{author.name}<span>{author.years}</span></Link>
      <h1>{edition.title[0]}{" "}<br /><em>{edition.title[1]}</em></h1>
      <p className="school-hero-meta">{edition.meta}</p>
      <p className="school-hero-lead">{edition.lead}</p>
      <div className="school-hero-actions"><button className="school-button" onClick={onBegin} disabled={!ready}><BookOpen size={17} aria-hidden="true" />{chapter ? `Продолжить с главы ${chapter}` : "Начать знакомство"}<ArrowUpRight size={17} aria-hidden="true" /></button><button className="school-hero-link" onClick={onExplore}>Как устроена страница <ArrowDown size={16} aria-hidden="true" /></button></div>
      <p className="school-hero-footnote"><ShieldCheck size={15} aria-hidden="true" /> Материалы открываются по мере чтения</p>
    </div>
    <div className="school-hero-caption" aria-hidden="true"><span>Иллюстрированный мир</span><b>{edition.caption}</b></div>
  </header>
}

export function SchoolReadingPath({ workId, chapter, max, guides, onChoose, onExplore, ready = true }: {
  ready?: boolean; workId: string; chapter: number; max: number; guides: ChapterGuide[]; onChoose: (index: number) => void; onExplore: () => void
}) {
  const master = workId === "master-and-margarita"
  const edition = readingEdition(workId)
  const groups = edition.groups.filter(group => group.start <= max).map(group => ({ ...group, end: Math.min(group.end, max) }))
  const chapterCovers = "chapterCovers" in edition ? edition.chapterCovers : []
  const current = guides.find(g => g.index === chapter)
  return <section id="school-reading-path" className="school-reading-path" aria-labelledby="school-path-title">
    <div className="school-section-heading"><div><p className="school-eyebrow">В вашем темпе</p><h2 id="school-path-title">Путь по книге</h2></div><span className="school-path-count" role="group" aria-label={master ? `Прочитано глав: ${Math.min(chapter, 32)} из 32${chapter > 32 ? "; эпилог прочитан" : "; эпилог ещё впереди"}` : `Прочитано глав: ${chapter} из ${max}`}>{master ? Math.min(chapter, 32) : chapter}<span> / {master ? "32 + эпилог" : max}</span></span></div>
    <p className="school-path-instruction">Отметьте последнюю прочитанную главу. Будущие события останутся за страницей.</p>
    {groups.map(group => <div className="school-path-group" key={group.label}><h3>{group.label}</h3><ol>{Array.from({ length: group.end - group.start + 1 }, (_, i) => i + group.start).map(index => <li key={index}><button type="button" disabled={!ready} className={`${index <= chapter ? "is-read" : "is-locked"}${index === chapter ? " is-current" : ""}`} aria-current={index === chapter ? "step" : undefined} aria-label={`${readingUnitLabel(workId, index)}${index === chapter ? ", ваша закладка" : index < chapter ? ", прочитана" : ", выбрать как прочитанную"}`} onClick={() => onChoose(index)}>{readingUnitNumber(workId, index)}<span aria-hidden="true">{index < chapter ? <Check size={11} /> : index > chapter ? <LockKeyhole size={10} /> : <Feather size={12} />}</span></button></li>)}</ol></div>)}
    {chapterCovers.length > 0 && <div className="school-chapter-covers" aria-label={workId === "eugene-onegin" ? "Иллюстрированные обложки глав" : "Иллюстрированные обложки частей"}>
      <p className="school-eyebrow">{workId === "eugene-onegin" ? "Обложки глав" : "Обложки частей"}</p>
      <p className="school-chapter-covers-hint">{workId === "eugene-onegin" ? "Иллюстрации открываются по мере чтения. Нажмите на главу, чтобы отметить её прочитанной." : "Обложки открываются вместе с соответствующей частью. Будущие события останутся скрыты."}</p>
      <div className="school-chapter-covers-grid">{chapterCovers.map(cover => {
        const unlocked = cover.index <= chapter || cover.index === chapter + 1
        const label = "label" in cover ? cover.label : readingUnitLabel(workId, cover.index)
        const status = cover.index <= chapter ? "Прочитано" : cover.index === chapter + 1 ? "Следующая" : "Впереди"
        const state = cover.index <= chapter ? "прочитана" : cover.index === chapter + 1 ? "следующая" : "ещё впереди"
        return <button key={cover.index} type="button" disabled={!ready} className={`school-chapter-cover${cover.index <= chapter ? " is-read" : " is-next"}${cover.index === chapter ? " is-current" : ""}`} aria-label={`${status} ${label}: ${state}`} onClick={() => onChoose(cover.index)}>
          {unlocked ? <img src={mediaUrl(`/places/${workId}/${cover.src}`)} alt="" loading="lazy" decoding="async" /> : <span className="school-chapter-cover-locked" aria-hidden="true"><LockKeyhole size={18} /></span>}
          <span className="school-chapter-cover-shade" aria-hidden="true" />
          <span className="school-chapter-cover-label"><small>{status}</small> <strong>{label}</strong></span>
        </button>
      })}</div>
    </div>}
    <div className="school-current-chapter"><span className="school-current-mark"><BookOpen size={22} aria-hidden="true" /></span><div><p className="school-eyebrow">{chapter ? "Ваша закладка" : "Первая страница"}</p><h3>{current?.label ?? (chapter ? `Глава ${chapter}` : "У каждой истории есть начало")}</h3><p>{current?.hint || "Читайте в своём издании. Здесь можно вернуться к деталям, героям и своим вопросам."}</p></div><button className="school-inline-link" disabled={!ready} onClick={chapter ? onExplore : () => onChoose(1)}>{chapter ? "К материалам" : "Указать главу"}<ArrowUpRight size={17} aria-hidden="true" /></button></div>
  </section>
}

export function SchoolOverview({ workId, onBegin, onWorld, onDiscuss, onRecords, onStudy }: {
  workId: string; onBegin: () => void; onWorld: () => void; onDiscuss: () => void; onRecords: () => void; onStudy: () => void
}) {
  const edition = readingEdition(workId)
  const onegin = workId === "eugene-onegin"
  const guided = onegin || workId === "crime-and-punishment" || workId === "master-and-margarita"
  return <section id="about-intro" className="school-overview" aria-labelledby="school-overview-title">
    <div className="school-intro"><p className="school-eyebrow">Читать. Замечать. Понимать.</p><h2 id="school-overview-title">{edition.introTitle[0]}<br /><em>{edition.introTitle[1]}</em></h2><p>{edition.intro}</p></div>
    {guided ? <div className="school-first-steps">
      <p className="school-eyebrow">Три простых шага — или начните с того, что интересно вам</p>
      <div className="school-first-steps-grid">
        <article><span>01</span><h3>Укажите место чтения</h3><p>Если читаете в книге, отметьте последнюю прочитанную главу. Это помогает не раскрыть будущие события.</p><button onClick={onBegin}>Выбрать главу <ArrowUpRight size={16} aria-hidden="true" /></button></article>
        <article><span>02</span><h3>Откройте мир книги</h3><p>Познакомьтесь с героями, их связями, местами и событиями — только до вашей закладки.</p><button onClick={onWorld}>Герои и места <ArrowUpRight size={16} aria-hidden="true" /></button></article>
        <article><span>03</span><h3>Исследуйте ключевую сцену</h3><p>Откройте иллюстрацию, разбор, детали текста и несколько возможных прочтений.</p><button onClick={onStudy}>К сценам <ArrowUpRight size={16} aria-hidden="true" /></button></article>
      </div>
      <details className="school-extra-entrances"><summary>Хочу копнуть глубже</summary><div>
        <button onClick={onStudy}>{onegin ? "Словарь, строфа, эпоха и параллели" : "Словарь, события, эпоха и прочтения"}</button>
        <button onClick={onDiscuss}>Обсудить роман и проверить себя</button>
        <button onClick={onRecords}>Сохранить свою мысль</button>
      </div></details>
    </div> : <div className="school-entrances">
      <button onClick={onWorld}><span className="school-entrance-icon"><Map size={22} aria-hidden="true" /></span><span><b>Войти в мир книги</b><small>Герои, отношения, места и события</small></span><ArrowUpRight size={20} aria-hidden="true" /></button>
      <button onClick={onStudy}><span className="school-entrance-icon"><BookOpen size={22} aria-hidden="true" /></span><span><b>{edition.tools}</b><small>{edition.toolsHint}</small></span><ArrowUpRight size={20} aria-hidden="true" /></button>
      <button onClick={onDiscuss}><span className="school-entrance-icon"><MessageCircle size={22} aria-hidden="true" /></span><span><b>Задать свой вопрос</b><small>Разбор сцены и разговор с лисом</small></span><ArrowUpRight size={20} aria-hidden="true" /></button>
      <button onClick={onRecords}><span className="school-entrance-icon"><Feather size={22} aria-hidden="true" /></span><span><b>Собрать свою мысль</b><small>Мастерская сочинения и личные записи</small></span><ArrowUpRight size={20} aria-hidden="true" /></button>
    </div>}
  </section>
}
