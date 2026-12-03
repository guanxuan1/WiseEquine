import ReactECharts from 'echarts-for-react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import { AnimatedNumber } from '@/components/common/AnimatedNumber'
import { exportDashboardReport } from '@/utils/export'

const TIERS = [
  { name: '新锐创业者', count: 4200, color: '#94a3b8' },
  { name: '成熟从业者', count: 6100, color: '#2ecc71' },
  { name: '金牌工匠', count: 2556, color: '#f59e0b' },
]

const CLOSURE_NODES = [
  { id: 'member', label: '三维会员一张图' },
  { id: 'opc', label: 'OPC撮合平台' },
  { id: 'training', label: '沉浸式实训系统' },
  { id: 'ecommerce', label: '工会电商平台' },
]

export function DashboardPage() {
  const platform = useAppStore((s) => s.platform)
  const dashboard = useAppStore((s) => s.dashboard)
  const staticMode = useAppStore((s) => s.staticMode)

  if (!platform || !dashboard) return <div className="text-text-muted">加载中...</div>

  const heatmapOption = {
    backgroundColor: 'transparent',
    animation: !staticMode,
    tooltip: { trigger: 'item' },
    visualMap: {
      min: 0,
      max: 4000,
      inRange: { color: ['#1a2234', '#166534', '#4ade80', '#fbbf24'] },
      textStyle: { color: '#94a3b8' },
    },
    series: [
      {
        type: 'scatter',
        symbolSize: (val: number[]) => Math.sqrt(val[2]) / 2,
        data: dashboard.regionHeatmap.map((r) => ({
          name: r.name,
          value: [Math.random() * 100, Math.random() * 100, r.value],
        })),
        label: { show: true, formatter: '{b}', color: '#fff', fontSize: 10 },
      },
    ],
  }

  const barOption = {
    backgroundColor: 'transparent',
    animation: !staticMode,
    grid: { left: 50, right: 20, top: 20, bottom: 30 },
    xAxis: { type: 'category', data: dashboard.industryOrders.map((d) => d.name), axisLabel: { color: '#94a3b8' } },
    yAxis: { type: 'value', axisLabel: { color: '#94a3b8' }, splitLine: { lineStyle: { color: '#ffffff10' } } },
    series: [{ type: 'bar', data: dashboard.industryOrders.map((d) => d.value), itemStyle: { color: '#e63946' } }],
  }

  const lineOption = {
    backgroundColor: 'transparent',
    animation: !staticMode,
    grid: { left: 50, right: 20, top: 20, bottom: 30 },
    xAxis: { type: 'category', data: dashboard.monthlyTrend.map((d) => d.month), axisLabel: { color: '#94a3b8', fontSize: 10 } },
    yAxis: { type: 'value', axisLabel: { color: '#94a3b8' }, splitLine: { lineStyle: { color: '#ffffff10' } } },
    series: [
      { type: 'line', data: dashboard.monthlyTrend.map((d) => d.orders), smooth: true, itemStyle: { color: '#60a5fa' } },
      { type: 'line', data: dashboard.monthlyTrend.map((d) => d.revenue / 10000), smooth: true, itemStyle: { color: '#f59e0b' } },
    ],
  }

  const donutOption = {
    backgroundColor: 'transparent',
    animation: !staticMode,
    series: [
      {
        type: 'pie',
        radius: ['45%', '70%'],
        data: dashboard.creditDistribution.map((d) => ({ name: d.name, value: d.value })),
        label: { color: '#94a3b8', fontSize: 10 },
        itemStyle: { borderRadius: 4 },
        color: ['#22c55e', '#eab308', '#ef4444'],
      },
    ],
  }

  return (
    <div className="flex h-full flex-col gap-3 overflow-auto scrollbar-thin">
      <div className="grid grid-cols-7 gap-2">
        <Kpi label="创业者" value={platform.totalEntrepreneurs} suffix="" />
        <Kpi label="季度订单" value={platform.quarterlyOrders} suffix="" />
        <Kpi label="本地占比" value={platform.localOrderRatio} suffix="%" decimals={1} />
        <Kpi label="成交金额" value={platform.totalIncome / 10000} suffix="万" />
        <Kpi label="人均增收" value={platform.avgIncomePerPerson} suffix="" />
        <Kpi label="好评率" value={platform.fulfillmentRate} suffix="%" decimals={1} />
        <Kpi label="兜底补位" value={platform.fallbackOrders} suffix="单" />
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-3">
        <ChartCard title="全省地域热力" option={heatmapOption} />
        <ChartCard title="订单行业需求" option={barOption} />
        <ChartCard title="月度成交趋势" option={lineOption} />
        <ChartCard title="信用分分布" option={donutOption} />
      </div>

      <div className="grid grid-cols-4 gap-3">
        <div className="glass-card rounded-xl p-3">
          <p className="mb-2 text-xs font-bold text-union">创业者分级孵化</p>
          {TIERS.map((t) => (
            <div key={t.name} className="mb-1 flex items-center justify-between text-xs">
              <span style={{ color: t.color }}>{t.name}</span>
              <span>{t.count.toLocaleString()}</span>
            </div>
          ))}
        </div>

        <div className="glass-card rounded-xl p-3">
          <p className="mb-2 text-xs font-bold text-union">案例成果墙</p>
          {dashboard.successCases.map((c) => (
            <div key={c.name} className="mb-1 text-xs">
              <span className="font-bold">{c.name}</span> · {c.title}
              <span className="text-green-400"> +¥{(c.income / 10000).toFixed(0)}万</span>
            </div>
          ))}
        </div>

        <div className="glass-card rounded-xl p-3">
          <p className="mb-2 text-xs font-bold text-union">保证金管理</p>
          {dashboard.depositFlow.map((d) => (
            <div key={d.stage} className="mb-1 text-xs">
              {d.stage}: ¥{d.amount.toLocaleString()}
              <span className={d.status === 'completed' ? 'text-green-400' : d.status === 'active' ? 'text-union' : 'text-text-muted'}>
                {' '}{d.status === 'completed' ? '✓' : d.status === 'active' ? '进行中' : '待处理'}
              </span>
            </div>
          ))}
        </div>

        <div className="glass-card rounded-xl p-3">
          <p className="mb-2 text-xs font-bold text-union">管理员权限</p>
          {dashboard.roles.map((r) => (
            <div key={r.role} className="mb-1 text-xs">
              <span className="text-union">{r.role}</span>
              <p className="text-text-muted">{r.permissions.join(' · ')}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card rounded-xl p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-bold text-union">工会服务闭环</p>
          <button
            type="button"
            onClick={() => exportDashboardReport()}
            className="rounded-lg bg-union/20 px-3 py-1 text-xs text-union hover:bg-union/30"
          >
            导出季度报告
          </button>
        </div>
        <div className="flex items-center justify-between">
          {CLOSURE_NODES.map((node, i) => (
            <div key={node.id} className="flex flex-1 items-center">
              <motion.div
                className="rounded-lg bg-white/10 px-3 py-2 text-center text-xs"
                animate={!staticMode ? { scale: [1, 1.05, 1] } : {}}
                transition={{ repeat: Infinity, duration: 2, delay: i * 0.5 }}
              >
                {node.label}
              </motion.div>
              {i < CLOSURE_NODES.length - 1 && (
                <svg className="mx-1 h-4 flex-1" viewBox="0 0 100 10">
                  <line
                    x1="0"
                    y1="5"
                    x2="100"
                    y2="5"
                    stroke="#f59e0b"
                    strokeWidth="2"
                    className={staticMode ? '' : 'flow-line'}
                  />
                </svg>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Kpi({
  label,
  value,
  suffix,
  decimals = 0,
}: {
  label: string
  value: number
  suffix: string
  decimals?: number
}) {
  return (
    <div className="glass-card rounded-lg p-2 text-center">
      <p className="text-[10px] text-text-muted">{label}</p>
      <AnimatedNumber value={value} suffix={suffix} decimals={decimals} className="text-lg" />
    </div>
  )
}

function ChartCard({ title, option }: { title: string; option: object }) {
  return (
    <div className="glass-card rounded-xl p-3" data-export-chart>
      <p className="mb-1 text-xs font-bold text-text-muted">{title}</p>
      <ReactECharts option={option} style={{ height: '100%', minHeight: 160 }} opts={{ renderer: 'canvas' }} />
    </div>
  )
}
