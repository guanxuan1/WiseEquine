import { useEffect } from 'react'
import {
  archivePhoto,
  sunflowerArchiveCover,
  sunflowerArchiveLede,
  sunflowerArchiveTitle,
} from './sunflower-archive-grid.data'
import { useSunflowerArchiveGrid } from './useSunflowerArchiveGrid'
import './sunflower-archive-grid.css'

/**
 * 草原影像档案：八组双图对照的网格。
 * 点开一组后在弹窗里并排看两张图，可用方向键在组之间翻阅。
 */
export function SunflowerArchiveGrid() {
  const { records, record, openIndex, shotKey, captions, dialogRef, open, close, step } =
    useSunflowerArchiveGrid()

  // 弹窗关闭时同步清掉选中状态，避免焦点误回。
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const onClose = () => close()
    dialog.addEventListener('close', onClose)
    return () => dialog.removeEventListener('close', onClose)
  }, [close, dialogRef])

  return <section className="sunflower-archive-grid" aria-labelledby="sunflower-archive-grid-title">
    <header className="sunflower-archive-grid__intro">
      <img src={sunflowerArchiveCover.src} alt={sunflowerArchiveCover.alt} loading="lazy" decoding="async" />
      <h2 id="sunflower-archive-grid-title">
        {sunflowerArchiveTitle.first}<em>{sunflowerArchiveTitle.second}</em>
      </h2>
    </header>
    <p className="sunflower-archive-grid__lede">{sunflowerArchiveLede}</p>

    <div className="sunflower-archive-grid__grid">
      {records.map((item, index) => <button key={item.name} type="button" className="sunflower-archive-grid__record"
        aria-label={`打开${item.name}影像对照`} aria-haspopup="dialog"
        onClick={event => open(index, event.currentTarget)}>
        <span className="sunflower-archive-grid__inside">
          <img className="sunflower-archive-grid__base" src={archivePhoto(item.first)} alt="" loading="lazy" decoding="async" />
          <img className="sunflower-archive-grid__alternate" src={archivePhoto(item.second)} alt="" loading="lazy" decoding="async" />
          <span className="sunflower-archive-grid__tag">
            <small>{item.type}</small>
            <strong>{item.name}</strong>
          </span>
          <span className="sunflower-archive-grid__plus" aria-hidden="true">＋</span>
        </span>
      </button>)}
    </div>

    <dialog className="sunflower-archive-grid__dialog" ref={dialogRef}
      aria-labelledby="sunflower-archive-dialog-title">
      <div className="sunflower-archive-grid__dialog-top">
        <span>草原影像档案</span>
        <button type="button" className="sunflower-archive-grid__icon" data-archive-close
          aria-label="关闭影像详情" onClick={close}>×</button>
      </div>

      <div className="sunflower-archive-grid__diptych">
        {shotKey?.map((key, index) => <figure key={key}>
          <span className="sunflower-archive-grid__shot">
            <img src={archivePhoto(key)} alt={captions[index]?.alt ?? ''} />
          </span>
          <figcaption>{captions[index]?.text}</figcaption>
        </figure>)}
      </div>

      <div className="sunflower-archive-grid__dialog-bottom">
        <div aria-live="polite">
          <small>{record ? `${record.type}　${(openIndex ?? 0) + 1} / ${records.length}` : ''}</small>
          <h3 id="sunflower-archive-dialog-title">{record?.name ?? ''}</h3>
        </div>
        <div className="sunflower-archive-grid__dialog-nav">
          <button type="button" className="sunflower-archive-grid__icon" aria-label="上一组影像"
            onClick={() => step(-1)}>←</button>
          <button type="button" className="sunflower-archive-grid__icon" aria-label="下一组影像"
            onClick={() => step(1)}>→</button>
        </div>
      </div>
    </dialog>
  </section>
}
