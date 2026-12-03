import clsx from 'clsx'

interface TagProps {
  children: React.ReactNode
  variant?: 'demand' | 'supply' | 'union' | 'warning' | 'default'
  active?: boolean
  onClick?: () => void
  pulse?: boolean
}

export function Tag({ children, variant = 'default', active, onClick, pulse }: TagProps) {
  return (
    <span
      role={onClick ? 'button' : undefined}
      onClick={onClick}
      className={clsx(
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition-all',
        onClick && 'cursor-pointer',
        variant === 'demand' && 'bg-demand/20 text-red-300 border border-demand/40',
        variant === 'supply' && 'bg-supply/20 text-green-300 border border-supply/40',
        variant === 'union' && 'bg-union/20 text-amber-300 border border-union/40',
        variant === 'warning' && 'bg-orange-500/20 text-orange-300 border border-orange-500/40',
        variant === 'default' && 'bg-white/10 text-text-muted border border-white/10',
        active && 'ring-2 ring-white/30 scale-105',
        pulse && 'pulse-ring',
      )}
    >
      {children}
    </span>
  )
}
