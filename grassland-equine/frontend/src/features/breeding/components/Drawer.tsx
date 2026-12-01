import { useEffect, useId, useRef, type ReactNode } from 'react'

export function Drawer({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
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
    className="breed-drawer"
    aria-labelledby={titleId}
    onCancel={event => {
      event.preventDefault()
      onClose()
    }}
    onClick={event => {
      if (event.target === event.currentTarget) onClose()
    }}>
    <div className="breed-drawer__panel">
      <header>
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="breed-button breed-button--ghost" onClick={onClose}>关闭</button>
      </header>
      {children}
    </div>
  </dialog>
}
