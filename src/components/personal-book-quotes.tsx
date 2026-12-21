"use client"

import { useRef, useState } from "react"
import { decodePersonalBook, findBookPassages, MAX_BOOK_BYTES, type BookPassage } from "@/lib/personal-book"
import { useStore } from "@/lib/store"
import type { Bookmark } from "@/lib/types"

export function PersonalBookQuotes({ workId, bookmark, epilogue = false }: { workId: string; bookmark: Bookmark; epilogue?: boolean }) {
  const { addNote } = useStore()
  const [open, setOpen] = useState(false)
  const [book, setBook] = useState<{ name: string; text: string } | null>(null)
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<BookPassage[] | null>(null)
  const [quote, setQuote] = useState("")
  const [comment, setComment] = useState("")
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [reading, setReading] = useState(false)
  const generation = useRef(0)
  const fileInput = useRef<HTMLInputElement>(null)
  const quoteInput = useRef<HTMLTextAreaElement>(null)

  function clearFile() {
    generation.current++
    setBook(null); setResults(null); setQuery(""); setQuote(""); setComment(""); setError(""); setNotice(""); setReading(false)
    if (fileInput.current) fileInput.current.value = ""
  }

  async function readFile(file: File) {
    const current = ++generation.current
    setReading(true); setError(""); setNotice(""); setBook(null); setResults(null); setQuote(""); setComment("")
    try {
      if (file.size > MAX_BOOK_BYTES) throw new Error("Выберите TXT размером до 5 МБ.")
      const text = decodePersonalBook(new Uint8Array(await file.arrayBuffer()), file.name)
      if (current === generation.current) setBook({ name: file.name, text })
    } catch (err) {
      if (current === generation.current) setError(err instanceof Error ? err.message : "Не удалось открыть файл. Попробуйте другой TXT.")
    } finally { if (current === generation.current) setReading(false) }
  }

  function search() {
    if (!book || !query.trim()) return
    setResults(findBookPassages(book.text, query)); setQuote(""); setComment(""); setNotice("")
  }

  function save() {
    if (!quote.trim() || !book) return
    const text = [`Цитата из «${book.name}»`, `«${quote.trim()}»`, comment.trim() ? `Моя мысль: ${comment.trim()}` : ""].filter(Boolean).join("\n\n")
    addNote(workId, bookmark, text)
    setQuote(""); setComment(""); setNotice("Цитата сохранена в ваших записях на этом устройстве.")
  }

  return <section className="personal-quotes">
    <button className="master-secondary" aria-expanded={open} aria-controls="personal-quote-search" onClick={() => setOpen(!open)}>Найти цитату в моей книге</button>
    <div id="personal-quote-search" hidden={!open}>
      <h3>Найдите нужные слова</h3>
      <p>Откройте свой TXT до 5 МБ. Полная книга остаётся в памяти браузера: мы не отправляем её на сервер или лису.</p>
      <p className="master-small">Поиск идёт по всему файлу, включая ещё не прочитанные главы. Сохранённую цитату вы сами привязываете к текущему прогрессу.</p>
      <div className="personal-file-actions">
        <label className="master-secondary personal-file-label">{reading ? "Открываем файл…" : book ? "Выбрать другой TXT" : "Открыть мой файл TXT"}
          <input ref={fileInput} type="file" accept=".txt,text/plain" disabled={reading} aria-label="Открыть личный файл книги TXT" onChange={event => { const file = event.target.files?.[0]; if (file) void readFile(file) }} />
        </label>
        {book && <><span className="personal-filename">{book.name}</span><button className="master-text-button" onClick={clearFile}>Закрыть файл</button></>}
      </div>
      {error && <p role="alert" className="master-error">{error}</p>}
      {book && <>
        <form className="personal-search" onSubmit={event => { event.preventDefault(); search() }}>
          <label htmlFor="personal-book-query">Слова из нужной фразы</label>
          <div><input id="personal-book-query" value={query} maxLength={200} onChange={event => setQuery(event.target.value)} placeholder="Что вы запомнили?" /><button className="master-primary" disabled={!query.trim()}>Найти</button></div>
        </form>
        {results && <div aria-live="polite"><p className="master-small">{results.length ? `Показано совпадений: ${results.length}${results.length === 20 ? " · первые 20, уточните поиск для остальных" : ""}` : "Совпадений нет. Попробуйте более короткую фразу или другое слово."}</p>
          <ol className="personal-results">{results.map((result, index) => <li key={result.offset}>
            <p className="master-small">Совпадение {index + 1}</p>
            <p>{result.excerpt.slice(0, result.matchStart)}<mark>{result.excerpt.slice(result.matchStart, result.matchStart + result.matchLength)}</mark>{result.excerpt.slice(result.matchStart + result.matchLength)}</p>
            <button className="master-text-button" onClick={() => { setQuote(result.excerpt); setComment(""); setNotice(""); requestAnimationFrame(() => quoteInput.current?.focus()) }}>Выбрать фрагмент</button>
          </li>)}</ol>
        </div>}
        {quote && <div className="personal-quote-editor">
          <label htmlFor="personal-book-quote">Оставьте только нужные слова</label>
          <textarea ref={quoteInput} id="personal-book-quote" value={quote} maxLength={2000} rows={4} onChange={event => setQuote(event.target.value)} />
          <label htmlFor="personal-book-comment">Почему хочется это сохранить?</label>
          <textarea id="personal-book-comment" value={comment} maxLength={4000} rows={3} onChange={event => setComment(event.target.value)} placeholder="Моя мысль рядом с цитатой…" />
          <p className="master-small">Запись будет привязана к {epilogue ? "эпилогу" : bookmark.kind === "chapter" && bookmark.index > 0 ? `прочитанной главе ${bookmark.index}` : "началу книги"}. Если цитата из другой главы, сначала измените прогресс.</p>
          <button className="master-primary" disabled={!quote.trim()} onClick={save}>Сохранить цитату и мысль</button>
        </div>}
      </>}
      <p className="master-small personal-privacy">После перезагрузки файл потребуется открыть заново. Сохранённые цитаты останутся в личных записях этого браузера.</p>
    </div>
    {notice && <p className="master-save-notice" role="status">{notice}</p>}
  </section>
}
