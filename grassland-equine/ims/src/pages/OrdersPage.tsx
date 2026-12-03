import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import { Tag } from '@/components/common/Tag'
import { ProgressBar } from '@/components/common/ProgressBar'
import type { Bid } from '@/types'
import clsx from 'clsx'

const STATUS_TABS = [
  { key: 'pending', label: '待竞标' },
  { key: 'bidding', label: '竞标中' },
  { key: 'fulfilling', label: '履约中' },
  { key: 'accepted', label: '已验收' },
  { key: 'settled', label: '已结算' },
  { key: 'cancelled', label: '已作废' },
] as const

export function OrdersPage() {
  const orders = useAppStore((s) => s.orders)
  const staticMode = useAppStore((s) => s.staticMode)
  const [bids, setBids] = useState<Bid[]>([])
  const [activeTab, setActiveTab] = useState<string>('bidding')
  const [formStep, setFormStep] = useState(0)
  const [subsidyEnabled, setSubsidyEnabled] = useState(false)
  const [budget, setBudget] = useState(50000)
  const [showArchive, setShowArchive] = useState(false)
  const [batchAnimating, setBatchAnimating] = useState(false)
  const [countdown, setCountdown] = useState(7200)

  useEffect(() => {
    fetch('/data/bids.json')
      .then((r) => r.json())
      .then(setBids)
      .catch(console.error)
  }, [])

  useEffect(() => {
    if (staticMode) return
    const t = setInterval(() => setFormStep((s) => (s + 1) % 8), 2000)
    return () => clearInterval(t)
  }, [staticMode])

  useEffect(() => {
    if (staticMode) return
    const t = setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000)
    return () => clearInterval(t)
  }, [staticMode])

  const filteredOrders = orders.filter((o) => o.status === activeTab)
  const cancelledOrders = orders.filter((o) => o.status === 'cancelled')
  const sortedBids = [...bids].sort((a, b) => {
    if (a.isLocal !== b.isLocal) return a.isLocal ? -1 : 1
    return a.amount - b.amount
  })
  const lowestBid = sortedBids[0]?.amount
  const subsidyAmount = subsidyEnabled ? Math.round(budget * 0.15) : 0
  const finalBudget = budget - subsidyAmount

  const h = Math.floor(countdown / 3600)
  const m = Math.floor((countdown % 3600) / 60)
  const s = countdown % 60

  return (
    <div className="grid h-full grid-cols-12 gap-4">
      {/* Left: Forms */}
      <div className="col-span-3 space-y-4 overflow-auto scrollbar-thin">
        <FormSection title="政府单位发布" fields={GOV_FIELDS} step={formStep % 4} />
        <FormSection title="企业商家发布" fields={ENT_FIELDS} step={formStep % 4} />
        <div className="glass-card rounded-xl p-4">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={subsidyEnabled}
              onChange={(e) => setSubsidyEnabled(e.target.checked)}
            />
            工会补贴抵扣
          </label>
          {subsidyEnabled && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 text-xs">
              <p className="text-text-muted">
                预算 ¥{budget.toLocaleString()} - 补贴 ¥{subsidyAmount.toLocaleString()}
              </p>
              <p className="gradient-gold font-bold">实付 ¥{finalBudget.toLocaleString()}</p>
            </motion.div>
          )}
          <input
            type="range"
            min={10000}
            max={200000}
            step={5000}
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="mt-2 w-full"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            setBatchAnimating(true)
            setTimeout(() => setBatchAnimating(false), 3000)
          }}
          className="w-full rounded-lg bg-union/20 py-2 text-sm text-union hover:bg-union/30"
        >
          批量导入季度需求
        </button>
        <AnimatePresence>
          {batchAnimating && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              {[1, 2, 3, 4, 5].map((i) => (
                <motion.div
                  key={i}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: i * 0.3 }}
                  className="mb-1 rounded bg-white/5 px-2 py-1 text-xs"
                >
                  导入订单 #{i} ✓
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Center: Auction */}
      <div className="col-span-5 flex flex-col gap-4">
        <div className="glass-card flex flex-col items-center rounded-xl p-6">
          <p className="mb-4 text-sm font-bold text-union">本地竞标倒计时</p>
          <div className="relative flex h-32 w-32 items-center justify-center">
            {!staticMode && (
              <motion.div
                className="absolute inset-0 rounded-full border-2 border-union/50"
                animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.2, 0.5] }}
                transition={{ repeat: Infinity, duration: 2 }}
              />
            )}
            <motion.span
              className="gradient-gold text-2xl font-bold tabular-nums"
              animate={staticMode ? {} : { scale: [1, 0.95, 1] }}
              transition={{ repeat: Infinity, duration: 1 }}
            >
              {String(h).padStart(2, '0')}:{String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}
            </motion.span>
          </div>
        </div>

        <div className="min-h-0 flex-1 space-y-2 overflow-auto scrollbar-thin">
          <AnimatePresence>
            {sortedBids.map((bid, i) => (
              <motion.div
                key={bid.id}
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: i * 0.1 }}
                className={clsx(
                  'glass-card rounded-xl p-4',
                  bid.amount === lowestBid && 'ring-2 ring-union border-union/30',
                )}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{bid.name}</span>
                      {bid.isLocal && <Tag variant="union">本地</Tag>}
                      {bid.amount === lowestBid && (
                        <Tag variant="union">最低报价</Tag>
                      )}
                    </div>
                    <p className="text-xs text-text-muted">
                      {bid.skills.join(' · ')} · 评分 {bid.rating}
                    </p>
                  </div>
                  <span
                    className={clsx(
                      'text-lg font-bold',
                      bid.amount === lowestBid ? 'gradient-gold' : 'text-white',
                    )}
                  >
                    ¥{bid.amount.toLocaleString()}
                  </span>
                </div>
                <div className="mt-2 flex gap-1">
                  {bid.caseImages.map((c) => (
                    <div
                      key={c}
                      className="h-8 w-12 rounded bg-white/10 text-center text-[8px] leading-8 text-text-muted"
                    >
                      {c}
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Right: Status ledger */}
      <div className="col-span-4 flex flex-col gap-2">
        <div className="flex flex-wrap gap-1">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={clsx(
                'rounded-lg px-2 py-1 text-xs',
                activeTab === tab.key
                  ? 'bg-union/20 text-union'
                  : 'bg-white/5 text-text-muted hover:bg-white/10',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="min-h-0 flex-1 space-y-2 overflow-auto scrollbar-thin">
          {filteredOrders.length === 0 ? (
            <p className="text-center text-sm text-text-muted py-8">暂无订单</p>
          ) : (
            filteredOrders.map((o) => (
              <div key={o.id} className="glass-card rounded-lg p-3">
                <p className="font-bold text-sm">{o.title}</p>
                <p className="text-xs text-text-muted">{o.publishUnit}</p>
                <p className="gradient-gold text-sm font-bold">¥{o.budget.toLocaleString()}</p>
                <ProgressBar progress={o.status === 'fulfilling' ? 60 : 20} color="demand" height={3} />
              </div>
            ))
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowArchive(!showArchive)}
          className="rounded-lg bg-white/5 py-2 text-xs text-text-muted hover:bg-white/10"
        >
          作废订单归档 ({cancelledOrders.length})
        </button>
        {showArchive && (
          <div className="max-h-32 overflow-auto space-y-1">
            {cancelledOrders.map((o) => (
              <div key={o.id} className="rounded bg-white/5 px-2 py-1 text-xs text-text-muted">
                {o.title} - 已归档
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

const GOV_FIELDS = ['所属地区', '需求类型', '预算区间', '交付周期', '本地优先', '履约保证金', '附件上传']
const ENT_FIELDS = ['企业资质', '外包需求', '采购预算', '验收标准', '工会补贴抵扣']

function FormSection({
  title,
  fields,
  step,
}: {
  title: string
  fields: string[]
  step: number
}) {
  return (
    <div className="glass-card rounded-xl p-4">
      <h3 className="mb-3 text-sm font-bold text-union">{title}</h3>
      <div className="space-y-2">
        {fields.map((f, i) => (
          <motion.div
            key={f}
            className={clsx(
              'rounded-lg border px-3 py-2 text-xs transition-all',
              i <= step ? 'border-union/40 bg-union/10 text-white' : 'border-white/10 text-text-muted',
            )}
            animate={i === step ? { scale: [1, 1.02, 1] } : {}}
            transition={{ repeat: i === step ? Infinity : 0, duration: 1.5 }}
          >
            {f}
            {i <= step && <span className="ml-2 text-union">✓</span>}
          </motion.div>
        ))}
      </div>
    </div>
  )
}
