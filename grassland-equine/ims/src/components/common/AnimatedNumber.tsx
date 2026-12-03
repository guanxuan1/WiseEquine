import { useEffect, useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import clsx from 'clsx'

interface AnimatedNumberProps {
  value: number
  decimals?: number
  suffix?: string
  prefix?: string
  className?: string
}

export function AnimatedNumber({
  value,
  decimals = 0,
  suffix = '',
  prefix = '',
  className,
}: AnimatedNumberProps) {
  const staticMode = useAppStore((s) => s.staticMode)
  const [display, setDisplay] = useState(staticMode ? value : 0)

  useEffect(() => {
    if (staticMode) {
      setDisplay(value)
      return
    }
    let start = 0
    const diff = value - start
    const duration = 2000
    const startTime = performance.now()
    let frameId = 0

    const tick = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(start + diff * eased)
      if (progress < 1) frameId = requestAnimationFrame(tick)
    }

    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [value, staticMode])

  const formatted = display.toLocaleString('zh-CN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })

  return (
    <span className={clsx('gradient-number font-bold tabular-nums', className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  )
}
