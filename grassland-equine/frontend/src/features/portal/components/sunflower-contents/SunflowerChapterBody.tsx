import type { ContentsChapter } from './sunflower-contents.data'

/**
 * 一章的完整阅读材料：标题、时间标注、正文、条目对照、插图与资料出处。
 * 窗口里的“整篇”与单章页签共用这一套排版，两处内容保持一致。
 */
export function SunflowerChapterBody({ chapter }: { chapter: ContentsChapter }) {
  return <>
    <header className="sunflower-contents__chapter">
      <p className="sunflower-contents__kindline">{chapter.kind}</p>
      {chapter.period && <p className="sunflower-contents__period">{chapter.period}</p>}
      <h3 id="sunflower-contents-dialog-title">{chapter.title}</h3>
    </header>
    <img className="sunflower-contents__photo" src={chapter.photo} alt={chapter.alt}
      loading="lazy" decoding="async" />
    <div className="sunflower-contents__body">
      {chapter.body.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    </div>
    {chapter.entries && <div className="sunflower-contents__records-block">
      <p className="sunflower-contents__records-label">关键事实</p>
      <dl className="sunflower-contents__records">
        {chapter.entries.map(entry => <div key={entry.term}>
          <dt>{entry.term}</dt><dd>{entry.detail}</dd>
        </div>)}
      </dl>
    </div>}
    {chapter.sources.length > 0 && <aside className="sunflower-contents__sources"
      aria-label={`${chapter.title}的资料出处`}>
      <span className="sunflower-contents__sources-label">资料出处</span>
      <ol>{chapter.sources.map(source =>
        <li key={source.id}><a href={source.url}>{source.label}</a></li>)}</ol>
    </aside>}
  </>
}
