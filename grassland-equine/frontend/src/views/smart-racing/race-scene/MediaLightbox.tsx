import { useEffect, useRef } from 'react'
import './media-lightbox.css'

/**
 * 影像放大层。
 *
 * 赛事超现场那条流动影像带里的卡片只有一屏大小，看不清画面。
 * 点开之后放大成一层：
 *   · 带视频的用原生控件播放，可以暂停、拖进度、放大声音；
 *   · 静态示意图同样能点开放大，只是没有播放控件。
 *
 * 用原生 <dialog> 的 showModal()，理由和跑姿分析弹框一样：
 *   · 焦点被浏览器接管，Esc 天然可关；
 *   · ::backdrop 免去自己写遮罩层；
 *   · 关闭后焦点回到触发它的那张卡。
 */
export function MediaLightbox({
  open,
  title,
  tag,
  note,
  video,
  poster,
  alt,
  onClose,
}: {
  open: boolean
  title: string
  tag?: string
  note?: string
  /** 视频地址。有值就渲染 <video>；没有就当静态图放大。 */
  video?: string | null
  /** 静态图地址，或视频的封面。 */
  poster: string
  alt: string
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      dialog.showModal()
      // 打开即播；从后台标签页切回来时浏览器会拦自动播放，
      // 这里显式 play() 并吞掉被拒绝的情况。
      const video = dialog.querySelector('video')
      void video?.play()?.catch(() => {})
    }
    if (!open && dialog.open) {
      dialog.close()
      trigger.current?.focus()
    }
  }, [open])

  return <dialog
    ref={ref}
    className="media-lightbox"
    aria-label={title}
    onCancel={event => {
      event.preventDefault()
      onClose()
    }}
    onClick={event => {
      // 点在遮罩上（dialog 自身）才关；点在面板里不关。
      if (event.target === event.currentTarget) onClose()
    }}>
    <div className="media-lightbox__panel">
      <header className="media-lightbox__head">
        <div>
          {tag && <p className="media-lightbox__tag">{tag}</p>}
          <h2 className="media-lightbox__title">{title}</h2>
        </div>
        <button type="button" className="media-lightbox__close" onClick={onClose} aria-label="关闭影像">
          <span aria-hidden="true">×</span>
        </button>
      </header>

      <div className="media-lightbox__stage">
        {video
          ? <video
            className="media-lightbox__video"
            src={video}
            poster={poster}
            controls
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-label={alt}
          />
          : <img className="media-lightbox__image" src={poster} alt={alt} />}
      </div>

      {note && <p className="media-lightbox__note">{note}</p>}
    </div>
  </dialog>
}
