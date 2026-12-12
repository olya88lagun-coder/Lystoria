"use client"

import Link from "next/link"
import { ArrowDown, ArrowUpRight, BookOpen, Check, Feather, LockKeyhole, Map, MessageCircle, ShieldCheck } from "lucide-react"
import type { Author } from "@/lib/authors"
import type { ChapterGuide, Work } from "@/lib/types"
import { mediaUrl } from "@/lib/media-url"

export function isSchoolExemplar(id: string) {
  return id === "eugene-onegin" || id === "master-and-margarita"
}

export function SchoolBookHero({ work, author, chapter, ready, onBegin, onExplore }: {
  work: Work; author: Author; chapter: number; ready: boolean; onBegin: () => void; onExplore: () => void
}) {
  const onegin = work.id === "eugene-onegin"
  return <header className="school-hero">
    <img className="school-hero-art" src={mediaUrl(work.headerSrc ?? work.coverSrc)} alt="" fetchPriority="high" />
    <div className="school-hero-shade" />
    <nav className="school-breadcrumb" aria-label="Хлебные крошки"><Link href="/catalog">Библиотека</Link><span>/</span><Link href="/catalog/books">Книги</Link><span>/</span><span aria-current="page">{work.title}</span></nav>
    <div className="school-hero-content">
      <p className="school-kicker"><span /> Классика. Своими глазами</p>
      <Link className="school-author" href={`/catalog/books/authors/${author.id}`}>{author.name}<span>{author.years}</span></Link>
      <h1>{onegin ? <>Евгений{" "}<br /><em>Онегин</em></> : <>Мастер{" "}<br />и <em>Маргарита</em></>}</h1>
      <p className="school-hero-meta">{onegin ? "Роман в стихах · 8 глав" : "Роман · 2 части и эпилог"}</p>
      <p className="school-hero-lead">{onegin ? "За знакомыми строками — живые люди. Услышать голос, понять поступок, найти собственную мысль." : "У каждого чуда есть вопрос. Пройти между двумя городами, услышать разные голоса и составить своё прочтение."}</p>
      <div className="school-hero-actions"><button className="school-button" onClick={onBegin} disabled={!ready}><BookOpen size={17} aria-hidden="true" />{chapter ? "Продолжить исследование" : "Выбрать свою главу"}<ArrowUpRight size={17} aria-hidden="true" /></button><button className="school-hero-link" onClick={onExplore}>Как устроен этот мир <ArrowDown size={16} aria-hidden="true" /></button></div>
      <p className="school-hero-footnote"><ShieldCheck size={15} aria-hidden="true" /> Материалы открываются по мере чтения</p>
    </div>
    <div className="school-hero-caption" aria-hidden="true"><span>Иллюстрированный мир</span><b>{onegin ? "Петербург. Деревня. Дорога." : "Москва. Ершалаим. Между мирами."}</b></div>
  </header>
}

export function SchoolReadingPath({ workId, chapter, max, guides, onChoose, onExplore, ready = true }: {
  ready?: boolean; workId: string; chapter: number; max: number; guides: ChapterGuide[]; onChoose: (index: number) => void; onExplore: () => void
}) {
  const onegin = workId === "eugene-onegin"
  const groups = onegin ? [{ label: "Восемь глав — один путь", start: 1, end: max }] : [{ label: "Часть первая", start: 1, end: 18 }, { label: "Часть вторая", start: 19, end: Math.min(32, max) }, ...(max > 32 ? [{ label: "После финала", start: 33, end: 33 }] : [])]
  const current = guides.find(g => g.index === chapter)
  return <section className="school-reading-path" aria-labelledby="school-path-title">
    <div className="school-section-heading"><div><p className="school-eyebrow">В вашем темпе</p><h2 id="school-path-title">Путь по книге</h2></div><span className="school-path-count" role="group" aria-label={max > 32 ? `Прочитано глав: ${Math.min(chapter, 32)} из 32${chapter > 32 ? "; эпилог прочитан" : "; эпилог ещё впереди"}` : `Прочитано глав: ${chapter} из ${max}`}>{max > 32 ? Math.min(chapter, 32) : chapter}<span> / {max > 32 ? "32 + эпилог" : max}</span></span></div>
    <p className="school-path-instruction">Отметьте последнюю прочитанную главу. Будущие события останутся за страницей.</p>
    {groups.map(group => <div className="school-path-group" key={group.label}><h3>{group.label}</h3><ol>{Array.from({ length: group.end - group.start + 1 }, (_, i) => i + group.start).map(index => <li key={index}><button type="button" disabled={!ready} className={`${index <= chapter ? "is-read" : "is-locked"}${index === chapter ? " is-current" : ""}`} aria-current={index === chapter ? "step" : undefined} aria-label={`${index === 33 ? "Эпилог" : `Глава ${index}`}${index === chapter ? ", ваша закладка" : index < chapter ? ", прочитана" : ", выбрать как прочитанную"}`} onClick={() => onChoose(index)}>{index === 33 ? "Эпилог" : index}<span aria-hidden="true">{index < chapter ? <Check size={11} /> : index > chapter ? <LockKeyhole size={10} /> : <Feather size={12} />}</span></button></li>)}</ol></div>)}
    <div className="school-current-chapter"><span className="school-current-mark"><BookOpen size={22} aria-hidden="true" /></span><div><p className="school-eyebrow">{chapter ? "Ваша закладка" : "Первая страница"}</p><h3>{current?.label ?? (chapter ? `Глава ${chapter}` : "У каждой истории есть начало")}</h3><p>{current?.hint || "Читайте в своём издании. Здесь можно вернуться к деталям, героям и своим вопросам."}</p></div><button className="school-inline-link" disabled={!ready} onClick={chapter ? onExplore : () => onChoose(1)}>{chapter ? "К материалам" : "Указать главу"}<ArrowUpRight size={17} aria-hidden="true" /></button></div>
  </section>
}

export function SchoolOverview({ onegin, onWorld, onDiscuss, onRecords, onStudy }: {
  onegin: boolean; onWorld: () => void; onDiscuss: () => void; onRecords: () => void; onStudy: () => void
}) {
  return <section id="about-intro" className="school-overview" aria-labelledby="school-overview-title">
    <div className="school-intro"><p className="school-eyebrow">Читать. Замечать. Понимать.</p><h2 id="school-overview-title">{onegin ? <>Знакомая книга.<br /><em>Ваш собственный взгляд.</em></> : <>За странным сюжетом —<br /><em>человеческий выбор.</em></>}</h2><p>{onegin ? "Рассказчик то приближается к героям, то отступает в сторону. Попробуйте услышать эту смену расстояния: за иронией может быть сочувствие, а за красивым жестом — растерянность." : "Здесь полезно задавать два вопроса: что произошло и кто об этом рассказывает? Слова героя, событие и наше толкование могут вести в разные стороны."}</p></div>
    <div className="school-entrances">
      <button onClick={onWorld}><span className="school-entrance-icon"><Map size={22} aria-hidden="true" /></span><span><b>Войти в мир книги</b><small>Герои, отношения, места и события</small></span><ArrowUpRight size={20} aria-hidden="true" /></button>
      <button onClick={onStudy}><span className="school-entrance-icon"><BookOpen size={22} aria-hidden="true" /></span><span><b>{onegin ? "Рассмотреть текст ближе" : "Разобраться в устройстве романа"}</b><small>{onegin ? "Строфа, письма, слова и контекст" : "Время, параллели, слова и контекст"}</small></span><ArrowUpRight size={20} aria-hidden="true" /></button>
      <button onClick={onDiscuss}><span className="school-entrance-icon"><MessageCircle size={22} aria-hidden="true" /></span><span><b>Задать свой вопрос</b><small>Разбор сцены и разговор с лисом</small></span><ArrowUpRight size={20} aria-hidden="true" /></button>
      <button onClick={onRecords}><span className="school-entrance-icon"><Feather size={22} aria-hidden="true" /></span><span><b>Собрать свою мысль</b><small>Мастерская сочинения и личные записи</small></span><ArrowUpRight size={20} aria-hidden="true" /></button>
    </div>
  </section>
}
