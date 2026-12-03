import { useState } from 'react'
import { motion } from 'framer-motion'
import ReactECharts from 'echarts-for-react'
import { useAppStore } from '@/store/useAppStore'
import { Modal } from '@/components/common/Modal'
import { Tag } from '@/components/common/Tag'
import { AnimatedNumber } from '@/components/common/AnimatedNumber'
import clsx from 'clsx'

export function ProfilePage() {
  const profile = useAppStore((s) => s.memberProfile)
  const staticMode = useAppStore((s) => s.staticMode)
  const [showCreditDetail, setShowCreditDetail] = useState(false)
  const [showLimitModal, setShowLimitModal] = useState(false)
  const [honorIndex, setHonorIndex] = useState(0)

  if (!profile) return <div className="text-text-muted">加载中...</div>

  const creditScore = 92
  const creditLevel = creditScore >= 80 ? 'high' : creditScore >= 60 ? 'medium' : 'low'
  const creditColor =
    creditLevel === 'high' ? 'text-green-400' : creditLevel === 'medium' ? 'text-yellow-400' : 'text-red-400'

  const barOption = {
    backgroundColor: 'transparent',
    animation: !staticMode,
    grid: { left: 40, right: 20, top: 20, bottom: 30 },
    xAxis: { type: 'category', data: profile.monthlyOrders.map((m) => m.month), axisLabel: { color: '#94a3b8' } },
    yAxis: { type: 'value', axisLabel: { color: '#94a3b8' }, splitLine: { lineStyle: { color: '#ffffff10' } } },
    series: [
      {
        type: 'bar',
        data: profile.monthlyOrders.map((m) => m.count),
        itemStyle: { color: '#2ecc71' },
      },
    ],
  }

  const growthOption = {
    backgroundColor: 'transparent',
    animation: !staticMode,
    grid: { left: 50, right: 20, top: 20, bottom: 30 },
    xAxis: { type: 'category', data: profile.growthData.map((g) => g.month), axisLabel: { color: '#94a3b8', fontSize: 10 } },
    yAxis: [
      { type: 'value', name: '收入', axisLabel: { color: '#94a3b8' }, splitLine: { lineStyle: { color: '#ffffff10' } } },
      { type: 'value', name: '订单', axisLabel: { color: '#94a3b8' } },
    ],
    series: [
      { type: 'line', data: profile.growthData.map((g) => g.income), smooth: true, itemStyle: { color: '#f59e0b' } },
      { type: 'line', yAxisIndex: 1, data: profile.growthData.map((g) => g.orders), smooth: true, itemStyle: { color: '#60a5fa' } },
    ],
  }

  return (
    <div className="grid h-full grid-cols-12 gap-4 overflow-auto scrollbar-thin">
      {/* Top profile */}
      <div className="col-span-12 grid grid-cols-3 gap-4">
        <div className="glass-card col-span-1 rounded-xl p-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-supply/30 text-xl font-bold text-green-300">
              {profile.name[0]}
            </div>
            <div>
              <h2 className="text-lg font-bold">{profile.name}</h2>
              <p className="text-xs text-text-muted">{profile.region}</p>
              <Tag variant="supply">金牌工匠</Tag>
            </div>
          </div>
          <div className="flex flex-wrap gap-1">
            {profile.skills.map((s) => (
              <Tag key={s} variant="supply">{s}</Tag>
            ))}
          </div>
          <div className="mt-3">
            <p className="text-xs text-text-muted">实训档案（联动培训系统）</p>
            {profile.trainingRecords.map((t) => (
              <p key={t.course} className="text-xs">{t.course} · {t.date}</p>
            ))}
          </div>
        </div>

        <div className="glass-card col-span-1 rounded-xl p-4">
          <p className="mb-2 text-xs text-text-muted">荣誉资质</p>
          <motion.div
            key={honorIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex h-24 items-center justify-center rounded-lg bg-union/10"
          >
            <div className="text-center">
              <p className="text-2xl">🏆</p>
              <p className="font-bold text-union">{profile.honors[honorIndex]?.title}</p>
            </div>
          </motion.div>
          <div className="mt-2 flex justify-center gap-1">
            {profile.honors.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setHonorIndex(i)}
                className={clsx('h-1.5 w-4 rounded', i === honorIndex ? 'bg-union' : 'bg-white/20')}
              />
            ))}
          </div>
        </div>

        <div className="glass-card col-span-1 rounded-xl p-4 text-center">
          <p className="text-xs text-text-muted">信用分</p>
          <AnimatedNumber value={creditScore} className={clsx('text-5xl', creditColor)} />
          <p className={clsx('text-sm font-bold', creditColor)}>
            {creditLevel === 'high' ? '优秀' : creditLevel === 'medium' ? '良好' : '受限'}
          </p>
          <button
            type="button"
            onClick={() => setShowCreditDetail(true)}
            className="mt-2 text-xs text-union hover:underline"
          >
            查看加减分明细
          </button>
          <button
            type="button"
            onClick={() => setShowLimitModal(true)}
            className="mt-1 block w-full text-xs text-red-400"
          >
            模拟低信用限制
          </button>
        </div>
      </div>

      {/* Middle */}
      <div className="col-span-4 glass-card rounded-xl p-4">
        <h3 className="mb-2 text-sm font-bold">月度接单</h3>
        <ReactECharts option={barOption} style={{ height: 200 }} opts={{ renderer: 'canvas' }} />
      </div>

      <div className="col-span-4 glass-card rounded-xl p-4 overflow-auto scrollbar-thin">
        <h3 className="mb-2 text-sm font-bold">竞标记录</h3>
        {profile.bidHistory.map((b, i) => (
          <div key={i} className="mb-2 flex justify-between rounded-lg bg-white/5 p-2 text-xs">
            <span>{b.orderTitle}</span>
            <Tag variant={b.status === 'won' ? 'supply' : 'default'}>
              {b.status === 'won' ? '中标' : '未中标'}
            </Tag>
          </div>
        ))}
      </div>

      <div className="col-span-4 glass-card rounded-xl p-4">
        <h3 className="mb-2 text-sm font-bold">技能匹配推荐</h3>
        {profile.recommendedOrders.map((o, i) => (
          <motion.div
            key={o.id}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.2 }}
            className="mb-2 rounded-lg border border-supply/30 bg-supply/10 p-3"
          >
            <p className="text-sm font-bold">{o.title}</p>
            <p className="gradient-gold text-sm">¥{o.budget.toLocaleString()}</p>
            <p className="text-xs text-green-400">匹配度 {o.matchScore}%</p>
          </motion.div>
        ))}
        <a
          href="#"
          onClick={(e) => e.preventDefault()}
          className="mt-2 block rounded-lg bg-union/20 py-2 text-center text-xs text-union"
        >
          跳转沉浸式实训系统 →
        </a>
      </div>

      <div className="col-span-12 glass-card rounded-xl p-4">
        <h3 className="mb-2 text-sm font-bold">创业成长路径</h3>
        <ReactECharts option={growthOption} style={{ height: 180 }} opts={{ renderer: 'canvas' }} />
      </div>

      <Modal open={showCreditDetail} onClose={() => setShowCreditDetail(false)} title="信用体系明细">
        <div className="space-y-3 text-sm">
          <div>
            <p className="font-bold text-green-400">加分项</p>
            <p>按时履约 +5 · 高分评价 +3 · 工会实训 +2 · 本地项目 +2</p>
          </div>
          <div>
            <p className="font-bold text-red-400">减分项</p>
            <p>逾期交付 -10 · 纠纷投诉 -8 · 弃标 -5</p>
          </div>
          <p className="text-text-muted">低于60分限制参与本地优先订单</p>
        </div>
      </Modal>

      <Modal open={showLimitModal} onClose={() => setShowLimitModal(false)} title="信用限制提示">
        <p className="text-sm text-red-300">
          您的信用分低于60分，暂时无法参与本地优先订单。请完成工会实训提升信用。
        </p>
      </Modal>
    </div>
  )
}
