import { motion } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import { useAuditLog } from '@/hooks/useAuditLog'
import clsx from 'clsx'

export function ModeToggle() {
  const regionMode = useAppStore((s) => s.regionMode)
  const setRegionMode = useAppStore((s) => s.setRegionMode)
  const platform = useAppStore((s) => s.platform)
  const { log } = useAuditLog()

  return (
    <div className="flex items-center gap-2">
      <motion.button
        type="button"
        layout
        onClick={() => {
          setRegionMode('local')
          log('切换本地优先模式', 'global')
        }}
        className={clsx(
          'rounded-lg px-4 py-2 text-sm font-bold transition-all',
          regionMode === 'local'
            ? 'bg-union text-black shadow-lg shadow-union/30'
            : 'bg-white/10 text-text-muted hover:bg-white/15',
        )}
        whileTap={{ scale: 0.95 }}
      >
        本地优先模式
      </motion.button>
      <motion.button
        type="button"
        layout
        onClick={() => {
          setRegionMode('national')
          log('切换全国开放模式', 'global')
        }}
        className={clsx(
          'rounded-lg px-4 py-2 text-sm font-bold transition-all',
          regionMode === 'national'
            ? 'bg-supply text-black shadow-lg shadow-supply/30'
            : 'bg-white/10 text-text-muted hover:bg-white/15',
        )}
        whileTap={{ scale: 0.95 }}
      >
        全国开放模式
      </motion.button>
      {platform?.localPriorityEndsAt && regionMode === 'local' && (
        <LocalCountdown endsAt={platform.localPriorityEndsAt} />
      )}
    </div>
  )
}

function LocalCountdown({ endsAt }: { endsAt: string }) {
  const end = new Date(endsAt).getTime()
  const now = Date.now()
  const diff = Math.max(0, end - now)
  const days = Math.floor(diff / 86400000)
  const hours = Math.floor((diff % 86400000) / 3600000)

  return (
    <span className="text-xs text-union">
      本地优先剩余 {days}天{hours}时
    </span>
  )
}
