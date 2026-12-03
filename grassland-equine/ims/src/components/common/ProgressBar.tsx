import clsx from 'clsx'

interface ProgressBarProps {
  progress: number
  color?: 'demand' | 'supply' | 'union' | 'info' | 'warning' | 'success'
  label?: string
  height?: number
}

const colorMap = {
  demand: 'bg-demand',
  supply: 'bg-supply',
  union: 'bg-union',
  info: 'bg-blue-500',
  warning: 'bg-yellow-500',
  success: 'bg-green-500',
}

export function ProgressBar({ progress, color = 'union', label, height = 8 }: ProgressBarProps) {
  return (
    <div className="w-full">
      {label && (
        <div className="mb-1 flex justify-between text-xs text-text-muted">
          <span>{label}</span>
          <span>{progress}%</span>
        </div>
      )}
      <div className="overflow-hidden rounded-full bg-white/10" style={{ height }}>
        <div
          className={clsx('h-full rounded-full transition-all duration-700', colorMap[color])}
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        />
      </div>
    </div>
  )
}
