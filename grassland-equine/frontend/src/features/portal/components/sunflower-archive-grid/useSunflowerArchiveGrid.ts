import { useCallback, useEffect, useRef, useState } from 'react'
import { sunflowerArchiveRecords, sunflowerArchiveShots } from './sunflower-archive-grid.data'

/**
 * 草原影像档案：八组双图对照，点开后在弹窗里逐组翻阅。
 *
 * 选中哪一组由组件持有，弹窗只负责呈现；方向键在组之间翻页，
 * Esc 关闭并把焦点还给打开这一组的那张卡片。
 */
export function useSunflowerArchiveGrid() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const [shotKey, setShotKey] = useState<[string, string] | null>(null)

  const record = openIndex === null ? null : sunflowerArchiveRecords[openIndex]

  const open = useCallback((index: number, trigger?: HTMLButtonElement | null) => {
    const next = sunflowerArchiveRecords[index]
    if (!next) return
    // 记住打开这一组的卡片，关闭时把焦点还给它。
    triggerRef.current = trigger ?? null
    setOpenIndex(index)
    setShotKey([next.first, next.second])
  }, [])

  const close = useCallback(() => {
    setOpenIndex(null)
    setShotKey(null)
  }, [])

  /** 在组之间翻页。 */
  const step = useCallback((delta: number) => {
    setOpenIndex(current => {
      if (current === null) return current
      const next = (current + delta + sunflowerArchiveRecords.length) % sunflowerArchiveRecords.length
      const record = sunflowerArchiveRecords[next]
      setShotKey([record.first, record.second])
      return next
    })
  }, [])

  // 弹窗打开时把焦点移入，关闭后还给打开它的那张卡片。
  useEffect(() => {
    if (openIndex === null) return
    const dialog = dialogRef.current
    if (!dialog) return
    if (!dialog.open) dialog.showModal()
    dialog.querySelector<HTMLElement>('[data-archive-close]')?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') return
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      step(event.key === 'ArrowRight' ? 1 : -1)
    }
    dialog.addEventListener('keydown', onKey)
    return () => dialog.removeEventListener('keydown', onKey)
  }, [openIndex, step])

  // 关闭时把焦点还给打开这一组的卡片。
  const opened = useRef(false)
  useEffect(() => {
    if (openIndex !== null) {
      opened.current = true
      return
    }
    // 首次挂载时弹窗从未打开，不需要还焦点。
    if (!opened.current) return
    opened.current = false
    const trigger = triggerRef.current
    triggerRef.current = null
    if (!trigger) return
    trigger.focus({ preventScroll: true })
  }, [openIndex])

  /** 图注：取两张图各自的标题与时间码。 */
  const captions = shotKey
    ? shotKey.map(key => {
      const shot = sunflowerArchiveShots[key]
      return shot ? { text: `${shot.title}　${shot.time}`, alt: shot.alt } : null
    })
    : [null, null]

  return {
    records: sunflowerArchiveRecords,
    record,
    openIndex,
    shotKey,
    captions,
    dialogRef,
    open,
    close,
    step,
  }
}
