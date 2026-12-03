import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import { ProgressBar } from '@/components/common/ProgressBar'
import { AnimatedNumber } from '@/components/common/AnimatedNumber'

const SERVICE_MODULES = [
  { id: 'reg', title: '工商注册咨询', icon: '🏢', steps: ['提交信息', '运营对接', '材料生成', '注册完成'] },
  { id: 'legal', title: '法律合同审核', icon: '⚖️', steps: ['选择模板', '在线修改', '法务审核', '风险标注'] },
  { id: 'tax', title: '财税开票辅助', icon: '🧾', steps: ['开票信息', '报税指引', '台账归档'] },
  { id: 'price', title: '项目报价标准库', icon: '📊', steps: ['选择类别', '参考报价', '一键套用'] },
]

export function UnionServicesPage() {
  const data = useAppStore((s) => s.unionServices)
  const staticMode = useAppStore((s) => s.staticMode)
  const [activeModule, setActiveModule] = useState('reg')
  const [animStep, setAnimStep] = useState(0)

  if (!data) return <div className="text-text-muted">加载中...</div>

  const playDemo = (moduleId: string) => {
    setActiveModule(moduleId)
    setAnimStep(0)
    const mod = SERVICE_MODULES.find((m) => m.id === moduleId)
    if (!mod || staticMode) return
    mod.steps.forEach((_, i) => {
      setTimeout(() => setAnimStep(i + 1), (i + 1) * 1200)
    })
  }

  return (
    <div className="grid h-full grid-cols-12 gap-4 overflow-auto scrollbar-thin">
      <div className="col-span-8 grid grid-cols-2 gap-4">
        {SERVICE_MODULES.map((mod) => (
          <motion.div
            key={mod.id}
            className="glass-card cursor-pointer rounded-xl p-4"
            whileHover={{ scale: 1.02 }}
            onClick={() => playDemo(mod.id)}
          >
            <div className="mb-3 flex items-center gap-2">
              <span className="text-2xl">{mod.icon}</span>
              <h3 className="font-bold text-union">{mod.title}</h3>
            </div>
            {activeModule === mod.id && (
              <div className="space-y-1">
                {mod.steps.map((step, i) => (
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: i < animStep ? 1 : 0.3, x: 0 }}
                    className="flex items-center gap-2 text-xs"
                  >
                    <span className={i < animStep ? 'text-union' : 'text-text-muted'}>
                      {i < animStep ? '✓' : '○'}
                    </span>
                    {step}
                  </motion.div>
                ))}
              </div>
            )}
            {mod.id === 'legal' && activeModule === 'legal' && (
              <div className="mt-2 rounded bg-red-500/10 p-2 text-xs text-red-300">
                风险标红：{data.legalReview.risks.join(' · ')}
              </div>
            )}
            {mod.id === 'price' && (
              <div className="mt-2 space-y-1">
                {data.priceStandards.slice(0, 2).map((p) => (
                  <p key={p.category} className="text-xs text-text-muted">
                    {p.category}: ¥{p.min}-{p.max}/{p.unit}
                  </p>
                ))}
              </div>
            )}
          </motion.div>
        ))}
      </div>

      <div className="col-span-4 space-y-4">
        <div className="glass-card rounded-xl p-4">
          <h3 className="mb-3 text-sm font-bold text-union">创业陪跑服务台账</h3>
          <div className="mb-3 grid grid-cols-2 gap-2 text-center">
            <div>
              <AnimatedNumber value={data.coaching.totalServices} className="text-2xl" />
              <p className="text-xs text-text-muted">服务次数</p>
            </div>
            <div>
              <AnimatedNumber value={data.coaching.problemsSolved} className="text-2xl" />
              <p className="text-xs text-text-muted">解决问题</p>
            </div>
          </div>
          {data.coaching.records.map((r) => (
            <p key={r.date} className="text-xs text-text-muted">{r.date}: {r.content}</p>
          ))}
        </div>

        <div className="glass-card rounded-xl p-4">
          <h3 className="mb-3 text-sm font-bold text-union">政策补贴申报</h3>
          <p className="text-sm">状态：{data.subsidy.status}</p>
          <p className="gradient-gold text-lg font-bold">¥{data.subsidy.amount.toLocaleString()}</p>
          <ProgressBar progress={data.subsidy.progress} color="union" label="申报进度" />
        </div>

        <div className="glass-card rounded-xl p-4 text-xs">
          <p className="text-text-muted">财税台账</p>
          <p>已开票 {data.taxAssist.invoices} · 已归档 {data.taxAssist.archived}</p>
        </div>
      </div>
    </div>
  )
}
