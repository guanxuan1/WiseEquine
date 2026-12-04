import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import './gait-dialog.css'

/**
 * 跑姿分析弹框。
 *
 * 成绩档案卡点开之后弹出的那一层：
 * 左边是这个马在赛场上的成绩与赛段计时，右边是跑姿读数 ——
 * 蹄序、支撑期、步频步长，以及两张示意图（蹄序图 + 惯性信号波形）。
 *
 * 用原生 <dialog> 的 showModal()：
 *   · 焦点被浏览器接管，Esc 天然可关；
 *   · ::backdrop 免去自己写遮罩层；
 *   · 关闭后焦点回到触发它的那张卡。
 */
export function GaitDialog({
  open,
  title,
  english,
  onClose,
  children,
}: {
  open: boolean
  title: string
  english?: string
  onClose: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      dialog.showModal()
    }
    if (!open && dialog.open) {
      dialog.close()
      trigger.current?.focus()
    }
  }, [open])

  return <dialog
    ref={ref}
    className="gait-dialog"
    aria-label={title}
    onCancel={event => {
      event.preventDefault()
      onClose()
    }}
    onClick={event => {
      // 点在遮罩上（dialog 自身）才关；点在面板里不关。
      if (event.target === event.currentTarget) onClose()
    }}>
    <div className="gait-dialog__panel">
      <header className="gait-dialog__head">
        <div>
          <p className="gait-dialog__kicker" lang="en">{english}</p>
          <h2 className="gait-dialog__title">{title}</h2>
        </div>
        <button type="button" className="gait-dialog__close" onClick={onClose} aria-label="关闭跑姿分析">
          <span aria-hidden="true">×</span>
        </button>
      </header>
      <div className="gait-dialog__body">{children}</div>
    </div>
  </dialog>
}
