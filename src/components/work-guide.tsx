import type { ReactNode } from "react"
import { mediaUrl } from "@/lib/media-url"
import type { StoryGuide } from "@/lib/story-guides"

export function WorkGuide({ guide, onWrite, series }: { guide: StoryGuide; onWrite: () => void; series?: ReactNode }) {
  return (
    <section className="story-guide" aria-labelledby="story-guide-title">
      <header className="story-guide-intro">
        <p className="story-kicker">{series ? "Первая серия" : "Бесплатный путеводитель"}</p>
        <h2 id="story-guide-title">{guide.heading ?? "Присмотритесь к истории"}</h2>
        <p>{guide.intro}</p>
        {!series && <p className="story-guide-coverage">{guide.coverage}. Здесь — только завязка и ориентиры для размышления, без раскрытия дальнейших событий.</p>}
      </header>
      {series}
      <section aria-labelledby="guide-characters-title">
        <h3 id="guide-characters-title">{series ? "Четыре семьи Виндена" : "Герои завязки"}</h3>
        <dl className="story-guide-characters">{guide.characters.map(character => <div key={character.name}><dt>{character.name}</dt><dd>{character.role}</dd></div>)}</dl>
      </section>
      <section aria-labelledby="guide-themes-title">
        <h3 id="guide-themes-title">За чем наблюдать</h3>
        <div className="story-guide-themes">{guide.themes.map((theme, index) => <article key={theme.title}>
          {theme.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={mediaUrl(theme.image.src)} width={506} height={506} alt={theme.image.alt} />
          ) : <span aria-hidden="true">0{index + 1}</span>}
          <div><h4>{theme.title}</h4><p>{theme.text}</p></div>
        </article>)}</div>
      </section>
      <section className="story-guide-questions" aria-labelledby="guide-questions-title">
        <h3 id="guide-questions-title">Вопросы для себя</h3>
        {!series && <p>Выберите вопрос и ответьте на примере уже прочитанного или увиденного. Можно вернуться к ответу позже.</p>}
        <ul>{guide.questions.map(question => <li key={question}>{question}</li>)}</ul>
        <button type="button" className="copper-button" onClick={onWrite}>{series ? "Перейти к заметкам" : "Сохранить мысль"}</button>
      </section>
      <details className="story-guide-sources"><summary>Источники и сведения о произведении</summary><p>Редакционные вопросы подготовлены Листорией. Внешние страницы могут содержать подробности сюжета.</p><ul>{guide.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a></li>)}</ul></details>
    </section>
  )
}
