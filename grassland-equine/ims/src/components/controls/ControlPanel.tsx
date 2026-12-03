import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import { exportPagePng, startRecording, stopRecording, isRecording, exportDashboardReport } from '@/utils/export'
import { useState } from 'react'
import clsx from 'clsx'

export function ControlPanel() {
  const staticMode = useAppStore((s) => s.staticMode)
  const autoPlay = useAppStore((s) => s.autoPlay)
  const viewMode = useAppStore((s) => s.viewMode)
  const controlPanelOpen = useAppStore((s) => s.controlPanelOpen)
  const auditEntries = useAppStore((s) => s.auditEntries)
  const setStaticMode = useAppStore((s) => s.setStaticMode)
  const setAutoPlay = useAppStore((s) => s.setAutoPlay)
  const setViewMode = useAppStore((s) => s.setViewMode)
  const setControlPanelOpen = useAppStore((s) => s.setControlPanelOpen)
  const setMiniProgramOpen = useAppStore((s) => s.setMiniProgramOpen)
  const [recording, setRecording] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setControlPanelOpen(!controlPanelOpen)}
        className="fixed bottom-4 right-4 z-40 rounded-full bg-union/90 px-3 py-2 text-xs font-bold text-black shadow-lg"
        title="Ctrl+D"
      >
        控制
      </button>

      <AnimatePresence>
        {controlPanelOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-14 right-4 z-40 w-56 rounded-xl glass-card p-4 shadow-2xl"
          >
            <p className="mb-3 text-sm font-bold text-union">展厅控制面板</p>
            <div className="space-y-2">
              <ToggleRow label="静态模式" checked={staticMode} onChange={setStaticMode} />
              <ToggleRow label="自动轮播" checked={autoPlay} onChange={setAutoPlay} />
              <ToggleRow
                label="曲面展厅"
                checked={viewMode === 'curved'}
                onChange={(v) => setViewMode(v ? 'curved' : 'flat')}
              />
              <button
                type="button"
                onClick={() => setMiniProgramOpen(true)}
                className="w-full rounded-lg bg-white/10 py-2 text-xs hover:bg-white/15"
              >
                小程序预览
              </button>
              <button
                type="button"
                onClick={() => exportPagePng('exhibition-root')}
                className="w-full rounded-lg bg-white/10 py-2 text-xs hover:bg-white/15"
              >
                导出 PNG
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (recording || isRecording()) {
                    stopRecording()
                    setRecording(false)
                  } else {
                    const ok = await startRecording('exhibition-root')
                    setRecording(ok)
                  }
                }}
                className={clsx(
                  'w-full rounded-lg py-2 text-xs',
                  recording ? 'bg-demand text-white' : 'bg-white/10 hover:bg-white/15',
                )}
              >
                {recording ? '停止录屏' : '开始录屏'}
              </button>
              <button
                type="button"
                onClick={() => exportDashboardReport()}
                className="w-full rounded-lg bg-union/20 py-2 text-xs text-union hover:bg-union/30"
              >
                导出季度报告
              </button>
              {auditEntries.length > 0 && (
                <div className="mt-2 max-h-24 overflow-auto border-t border-white/10 pt-2">
                  <p className="mb-1 text-[10px] text-text-muted">审计留痕</p>
                  {auditEntries.slice(0, 5).map((a) => (
                    <p key={a.id} className="truncate text-[9px] text-text-muted">
                      {a.action}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between text-xs">
      <span className="text-text-muted">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={clsx(
          'relative h-5 w-9 rounded-full transition-colors',
          checked ? 'bg-union' : 'bg-white/20',
        )}
      >
        <span
          className={clsx(
            'absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform',
            checked ? 'left-4' : 'left-0.5',
          )}
        />
      </button>
    </label>
  )
}
