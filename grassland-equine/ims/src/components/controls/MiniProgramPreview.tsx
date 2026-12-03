import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'

export function MiniProgramPreview() {
  const open = useAppStore((s) => s.miniProgramOpen)
  const setMiniProgramOpen = useAppStore((s) => s.setMiniProgramOpen)

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8, x: 50 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          exit={{ opacity: 0, scale: 0.8, x: 50 }}
          className="fixed bottom-20 right-4 z-30 w-48 rounded-2xl border-4 border-gray-700 bg-gray-900 p-2 shadow-2xl"
        >
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="text-[10px] text-text-muted">创业者小程序</span>
            <button
              type="button"
              onClick={() => setMiniProgramOpen(false)}
              className="text-xs text-text-muted hover:text-white"
            >
              ✕
            </button>
          </div>
          <div className="space-y-2 rounded-xl bg-bg-primary p-3">
            <div className="rounded-lg bg-supply/20 p-2 text-center">
              <p className="text-[10px] text-green-300">推荐订单</p>
              <p className="text-xs font-bold">鸭梨礼盒短视频推广</p>
              <p className="gradient-gold text-sm font-bold">¥42,000</p>
            </div>
            <div className="flex gap-1">
              {['接单', '竞标', '消息'].map((t) => (
                <div
                  key={t}
                  className="flex-1 rounded bg-white/10 py-1 text-center text-[9px] text-text-muted"
                >
                  {t}
                </div>
              ))}
            </div>
            <div className="rounded bg-white/5 p-2">
              <p className="text-[9px] text-text-muted">我的信用分</p>
              <p className="text-lg font-bold text-green-400">92</p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
