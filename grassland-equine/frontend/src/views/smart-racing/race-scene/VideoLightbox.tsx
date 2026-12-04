import { useEffect, useRef } from 'react'
import './video-lightbox.css'

/**
 * 视频放大播放层。
 *
 * 赛事超现场那条流动影像带里，带「AIGC」角标的卡片本身就是动态影像，
 * 但带子里的卡片只有一屏大小，看不清画面。这里点开之后放大成一层，
 * 用原生控件播放，可以暂停、拖进度、放大声音。
 *
 * 用原生 <dialog> 的 showModal()，理由和跑姿分析弹框一样：
 *   · 焦点被浏览器接管，Esc 天然可关；
 *   · ::backdrop 免去自己写遮罩层；
 *   · 关闭后焦点回到触发它的那张卡。
 */
export function VideoLightbox({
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
  video: string
  poster?: string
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
    className="video-lightbox"
    aria-label={title}
    onCancel={event => {
      event.preventDefault()
      onClose()
    }}
    onClick={event => {
      // 点在遮罩上（dialog 自身）才关；点在面板里不关。
      if (event.target === event.currentTarget) onClose()
    }}>
    <div className="video-lightbox__panel">
      <header className="video-lightbox__head">
        <div>
          {tag && <p className="video-lightbox__tag">{tag}</p>}
          <h2 className="video-lightbox__title">{title}</h2>
        </div>
        <button type="button" className="video-lightbox__close" onClick={onClose} aria-label="关闭视频">
          <span aria-hidden="true">×</span>
        </button>
      </header>

      <div className="video-lightbox__stage">
        <video
          className="video-lightbox__video"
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
      </div>

      {note && <p className="video-lightbox__note">{note}</p>}
    </div>
  </dialog>
}
