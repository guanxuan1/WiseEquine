import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import { Modal } from '@/components/common/Modal'
import { Tag } from '@/components/common/Tag'
import { ProgressBar } from '@/components/common/ProgressBar'
import type { FulfillmentStep } from '@/types'
import clsx from 'clsx'

const STEP_ICONS = ['🔗', '📄', '📝', '✏️', '✅', '🔏', '🧾', '💰']

export function FulfillmentPage() {
  const flow = useAppStore((s) => s.fulfillmentFlow)
  const staticMode = useAppStore((s) => s.staticMode)
  const autoPlay = useAppStore((s) => s.autoPlay)
  const [activeStep, setActiveStep] = useState(0)
  const [showContract, setShowContract] = useState(false)
  const [showStamp, setShowStamp] = useState(false)
  const [showFallback, setShowFallback] = useState(false)
  const [showDispute, setShowDispute] = useState(false)
  const [detailStep, setDetailStep] = useState<FulfillmentStep | null>(null)
  const [fallbackPhase, setFallbackPhase] = useState(0)

  useEffect(() => {
    if (!flow || staticMode || !autoPlay) return
    const t = setInterval(() => {
      setActiveStep((s) => {
        const next = (s + 1) % flow.steps.length
        if (next === 1) setShowContract(true)
        if (next === 5) setShowStamp(true)
        if (next === 7) setShowStamp(false)
        return next
      })
    }, 4000)
    return () => clearInterval(t)
  }, [flow, staticMode, autoPlay])

  if (!flow) return <div className="text-text-muted">加载中...</div>

  return (
    <div className="grid h-full grid-cols-12 gap-4">
      {/* Left timeline */}
      <div className="col-span-3 overflow-auto scrollbar-thin">
        <h3 className="mb-4 text-sm font-bold text-union">履约时间轴</h3>
        <div className="relative space-y-1 pl-4">
          <div className="absolute left-1.5 top-2 bottom-2 w-0.5 bg-white/10" />
          {flow.steps.map((step, i) => (
            <motion.button
              key={step.id}
              type="button"
              onClick={() => {
                setActiveStep(i)
                setDetailStep(step)
              }}
              className={clsx(
                'relative flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs transition-all',
                i === activeStep ? 'bg-union/20 text-union' : 'text-text-muted hover:bg-white/5',
                i < activeStep && 'text-green-400',
              )}
              animate={i === activeStep && !staticMode ? { x: [0, 4, 0] } : {}}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              <span className="text-base">{STEP_ICONS[i] ?? '•'}</span>
              <span>{step.title}</span>
              {step.status === 'completed' && <span className="ml-auto">✓</span>}
            </motion.button>
          ))}
        </div>
        {flow.warningDays && flow.warningDays <= 3 && (
          <div className="mt-4">
            <Tag variant="warning" pulse>
              ⚠ 距交付 {flow.warningDays} 天
            </Tag>
          </div>
        )}
      </div>

      {/* Center detail */}
      <div className="col-span-5 flex flex-col gap-4">
        <div className="glass-card flex-1 rounded-xl p-6">
          <h3 className="mb-2 text-lg font-bold">{flow.orderTitle}</h3>
          <p className="text-sm text-text-muted">当前节点：{flow.steps[activeStep]?.title}</p>

          {activeStep >= 2 && activeStep <= 4 && (
            <div className="mt-4 space-y-2">
              <ProgressBar progress={33} color="info" label="初稿交付" />
              <ProgressBar progress={66} color="warning" label="中期修改" />
              <ProgressBar progress={activeStep >= 4 ? 100 : 50} color="success" label="终稿验收" />
            </div>
          )}

          {activeStep >= 7 && !staticMode && (
            <div className="relative mt-8 h-16 overflow-hidden">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="absolute text-2xl"
                  initial={{ left: '10%', top: '50%' }}
                  animate={{ left: '90%', top: `${30 + i * 20}%`, opacity: [1, 0.3] }}
                  transition={{ repeat: Infinity, duration: 2, delay: i * 0.5 }}
                >
                  🪙
                </motion.div>
              ))}
              <p className="absolute bottom-0 text-xs text-union">资金结算到账中...</p>
            </div>
          )}

          {flow.reviews && (
            <div className="mt-4 rounded-lg bg-white/5 p-3">
              <p className="text-xs font-bold text-union">双向评价</p>
              {flow.reviews.map((r, i) => (
                <p key={i} className="text-xs text-text-muted">
                  {r.from} → {r.to}: {'★'.repeat(r.score)} {r.comment}
                </p>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowFallback(true)}
            className="rounded-lg bg-union/20 px-3 py-2 text-xs text-union"
          >
            演示兜底补位
          </button>
          <button
            type="button"
            onClick={() => setShowDispute(true)}
            className="rounded-lg bg-white/10 px-3 py-2 text-xs"
          >
            纠纷调解
          </button>
        </div>
      </div>

      {/* Right risk */}
      <div className="col-span-4">
        <div className="glass-card h-full rounded-xl p-4">
          <h3 className="mb-4 text-sm font-bold text-union">风险兜底保障</h3>
          <div className="space-y-3 text-xs">
            <FallbackStep done={fallbackPhase >= 0} text="创业者逾期无法交付" />
            <FallbackStep done={fallbackPhase >= 1} text="系统自动触发工会补位" />
            <FallbackStep done={fallbackPhase >= 2} text="合作服务商承接订单" />
            <FallbackStep done={fallbackPhase >= 3} text="进度条持续推进" />
          </div>
          <button
            type="button"
            onClick={() => {
              setFallbackPhase(0)
              const phases = [0, 1, 2, 3]
              phases.forEach((p, i) => setTimeout(() => setFallbackPhase(p + 1), (i + 1) * 1500))
            }}
            className="mt-4 w-full rounded-lg bg-union/20 py-2 text-xs text-union"
          >
            播放兜底动画
          </button>
          {fallbackPhase >= 3 && (
            <ProgressBar progress={75} color="union" label="补位履约进度" />
          )}
        </div>
      </div>

      <Modal open={showContract} onClose={() => setShowContract(false)} title="标准订单合同" wide>
        <div className="space-y-2 text-sm">
          <p>合同编号：OPC-2026-0701</p>
          <p>甲方：魏县农业农村局</p>
          <p>乙方：张明</p>
          <p>标的：鸭梨礼盒短视频推广 · ¥42,000</p>
          <p className="text-text-muted">本合同由平台自动生成，符合工会标准化模板</p>
        </div>
      </Modal>

      <AnimatePresence>
        {showStamp && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowStamp(false)}
          >
            <div className="stamp-animate rounded-full border-4 border-red-600 px-8 py-4 text-2xl font-bold text-red-600">
              验收通过
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Modal open={showFallback} onClose={() => setShowFallback(false)} title="工会兜底补位">
        <p className="text-sm">创业者逾期 → 工会启动补位机制 → 平台合作服务商接管项目</p>
      </Modal>

      <Modal open={showDispute} onClose={() => setShowDispute(false)} title="纠纷调解">
        <div className="space-y-2 text-sm">
          <p>工会管理员：李调解员 已介入</p>
          <ProgressBar progress={50} color="warning" label="调解进度" />
        </div>
      </Modal>

      <Modal
        open={!!detailStep}
        onClose={() => setDetailStep(null)}
        title={detailStep?.title ?? ''}
      >
        {detailStep?.details && (
          <div className="space-y-2 text-xs">
            {detailStep.details.files?.map((f) => (
              <p key={f}>📎 {f}</p>
            ))}
            {detailStep.details.modifications?.map((m) => (
              <p key={m}>✏️ {m}</p>
            ))}
            {detailStep.details.communications?.map((c) => (
              <p key={c}>💬 {c}</p>
            ))}
          </div>
        )}
      </Modal>
    </div>
  )
}

function FallbackStep({ done, text }: { done: boolean; text: string }) {
  return (
    <motion.div
      className={clsx('flex items-center gap-2 rounded-lg p-2', done && 'bg-union/10')}
      animate={done ? { x: [0, 4, 0] } : {}}
    >
      <span className={done ? 'text-union' : 'text-text-muted'}>{done ? '✓' : '○'}</span>
      <span className={done ? 'text-white' : 'text-text-muted'}>{text}</span>
    </motion.div>
  )
}
