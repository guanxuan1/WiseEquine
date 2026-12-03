import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import type { HistoryIndustryGroup } from '@/utils/historyIndustryAnalysis'
import { formatDealAmount } from '@/utils/historyOrderAnalytics'
import { HallHistoryAnalyticsCanvas } from '@/components/hall/HallHistoryAnalyticsCanvas'
import { HallSideRail } from '@/components/hall/HallSideRail'

interface HallHistoryIndustryPanelProps {
  group: HistoryIndustryGroup
  onClose: () => void
}

function MetricTile({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div
      className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-2.5 py-2.5 text-center"
      style={{ borderColor: `${accent}18` }}
    >
      <p className="text-[9px] text-white/38">{label}</p>
      <p className="mt-1 text-[12px] font-light tabular-nums text-white/90">{value}</p>
    </div>
  )
}

export function HallHistoryIndustryPanel({ group, onClose }: HallHistoryIndustryPanelProps) {
  const [expanded, setExpanded] = useState(false)

  const sample = group.orders[0]?.analytics
  const successPct = Math.round(group.successRate * 100)
  const failCount = group.orderCount - group.successCount
  const topOrders = useMemo(
    () => [...group.orders].sort((a, b) => b.analytics.dealAmount - a.analytics.dealAmount).slice(0, 6),
    [group.orders],
  )
  const previewOrders = topOrders.slice(0, 3)

  const accent = group.color

  return (
    <HallSideRail
      side="right"
      label="INDUSTRY ANALYSIS"
      title={group.industry}
      subtitle={expanded ? undefined : `聚合 ${group.orderCount} 笔历史订单 · 成功 ${group.successCount} 笔`}
      accent={accent}
      onClose={onClose}
      showExpand
      expandLabel={expanded ? '收起代表订单' : '展开代表订单'}
      onExpand={() => setExpanded((v) => !v)}
    >
      {expanded ? (
        <div className="space-y-2">
          <p className="text-[10px] text-white/40">退出行业分析后，可单击节点查看本单详情</p>
          <ul className="space-y-1.5">
            {topOrders.map((order) => (
              <li
                key={order.id}
                className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5"
              >
                <p className="line-clamp-2 text-[11px] leading-snug text-white/82">{order.orderTitle}</p>
                <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px]">
                  <span className="truncate text-white/40">{order.demandParty}</span>
                  <span className="shrink-0 tabular-nums" style={{ color: `${accent}cc` }}>
                    {formatDealAmount(order.analytics.dealAmount)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <IndustryPreviewSummary
          group={group}
          sample={sample}
          successPct={successPct}
          failCount={failCount}
          accent={accent}
          previewOrders={previewOrders}
        />
      )}
    </HallSideRail>
  )
}

function IndustryPreviewSummary({
  group,
  sample,
  successPct,
  failCount,
  accent,
  previewOrders,
}: {
  group: HistoryIndustryGroup
  sample: HistoryIndustryGroup['orders'][0]['analytics'] | undefined
  successPct: number
  failCount: number
  accent: string
  previewOrders: HistoryIndustryGroup['orders']
}) {
  const maxOpcCount = group.topSupplyParties[0]?.count ?? 1

  return (
    <div className="flex h-full min-h-[min(72vh,640px)] flex-col gap-3">
      <div
        className="h-[210px] shrink-0 overflow-hidden rounded-xl border"
        style={{ borderColor: `${accent}26` }}
      >
        {sample ? (
          <HallHistoryAnalyticsCanvas
            mode="industry"
            analytics={{
              ...sample,
              industryOrderCount: group.orderCount,
              industrySuccessRate: group.successRate,
              demandIndustry: group.industry,
            }}
            merchantName={group.topSupplyParties[0]?.name ?? 'OPC'}
            className="h-full w-full"
            industryExtras={{
              accentColor: accent,
              successCount: group.successCount,
              failCount,
              avgDealAmount: group.avgDealAmount,
              avgCycleDays: group.avgCycleDays,
              opcCount: group.topSupplyParties.length,
            }}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[11px] text-white/35">暂无行业参照</div>
        )}
      </div>

      <div className="grid shrink-0 grid-cols-3 gap-2">
        <MetricTile label="均额" value={formatDealAmount(group.avgDealAmount)} accent={accent} />
        <MetricTile label="周期" value={`${group.avgCycleDays} 天`} accent={accent} />
        <MetricTile label="规模" value={`${group.orderCount} 单`} accent={accent} />
      </div>

      <div className="shrink-0 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[10px] text-white/40">行业成交率</span>
          <span className="text-[18px] font-light tabular-nums" style={{ color: accent }}>
            {successPct}%
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
          <motion.div
            className="h-full rounded-full"
            style={{
              background: `linear-gradient(to right, ${accent}66, ${accent}, ${accent}dd)`,
            }}
            initial={{ width: 0 }}
            animate={{ width: `${successPct}%` }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
        <div className="mt-2 flex justify-between text-[9px] text-white/38">
          <span>成功 {group.successCount} 笔</span>
          <span>未成交 {failCount} 笔</span>
          <span>活跃 OPC {group.topSupplyParties.length} 人</span>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3">
        <section className="flex-1 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-3">
          <p className="text-[10px] text-white/40">活跃 OPC TOP</p>
          <div className="mt-3 space-y-3">
            {group.topSupplyParties.map((item, index) => {
              const pct = Math.round((item.count / maxOpcCount) * 100)
              return (
                <div key={item.name}>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="truncate text-[11px] text-white/85">
                      <span className="mr-1.5 tabular-nums text-white/35">#{index + 1}</span>
                      {item.name}
                    </span>
                    <span className="shrink-0 text-[10px] tabular-nums" style={{ color: `${accent}aa` }}>
                      {item.count} 单
                    </span>
                  </div>
                  <div className="h-1 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${accent}55, ${accent})` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <section className="shrink-0 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-3">
          <p className="text-[10px] text-white/40">主要需求方</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {group.topDemandParties.map((item) => (
              <span
                key={item.name}
                className="rounded-md border px-2 py-0.5 text-[9px] text-white/55"
                style={{ borderColor: `${accent}22`, background: `${accent}08` }}
              >
                {item.name} · {item.count}
              </span>
            ))}
          </div>
        </section>

        <section className="min-h-[120px] flex-1 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-3">
          <p className="text-[10px] text-white/40">代表订单</p>
          <ul className="mt-2 space-y-2">
            {previewOrders.map((order) => (
              <li
                key={order.id}
                className="rounded-lg border border-white/[0.05] bg-white/[0.02] px-2.5 py-2"
              >
                <p className="line-clamp-1 text-[11px] text-white/80">{order.orderTitle}</p>
                <p className="mt-0.5 text-[9px] text-white/38">
                  {order.demandParty}
                  <span className="mx-1">·</span>
                  <span style={{ color: `${accent}aa` }}>{formatDealAmount(order.analytics.dealAmount)}</span>
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[9px] text-white/30">点击「展开代表订单」查看完整列表</p>
        </section>
      </div>
    </div>
  )
}
