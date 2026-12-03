import { useMemo } from 'react'
import { useAppStore } from '@/store/useAppStore'

const TICKER_ITEMS = [
  '白音锡勒牧场以臀上太阳花形印记称呼这群马',
  '2023年10月10日性能测试，对象为耐力型锡林郭勒马“太阳花”',
  '次日秋拍上拍142匹，发稿时50匹成交，总额超过200万元',
  '2025年太仆寺旗方案列太阳花马争霸赛，途程3400米，马龄3岁',
  '2025年7月27日太阳花马科技小院在白音锡勒牧场揭牌',
  '2026年3月图木奈额河马业与太阳花马场围绕种公马吉祥如意配种',
  '2026年7月阿巴嘎旗一万米测试设有太阳花马项目',
  '31匹太阳花马样本与纯血马遗传距离更近，仍保有蒙古马祖源片段',
  '这31匹的纯血马祖源比例平均估计为76.5%',
]

/** 培训系统底部实时动态条 — 滚动假数据营造运转氛围 */
export function TrainingLiveTicker() {
  const activeHallSystemId = useAppStore((s) => s.activeHallSystemId)
  const stageMode = useAppStore((s) => s.stageMode)

  const loop = useMemo(() => [...TICKER_ITEMS, ...TICKER_ITEMS], [])

  if (activeHallSystemId !== 'training' || stageMode !== 'none') return null

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[39] overflow-hidden">
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14"
        style={{
          background:
            'linear-gradient(to top, rgba(17, 22, 15, 0.9) 0%, rgba(34, 44, 31, 0.42) 55%, transparent 100%)',
        }}
      />
      <div className="relative flex items-center gap-3 px-4 pb-3 pt-2">
        <span
          className="shrink-0 rounded px-1.5 py-0.5 text-[9px] tracking-[0.18em]"
          style={{
            color: '#dcf09d',
            border: '1px solid rgba(220,240,157,0.4)',
            background: 'rgba(220,240,157,0.14)',
          }}
        >
          选配
        </span>
        <div className="relative min-w-0 flex-1 overflow-hidden">
          <div className="training-live-ticker flex w-max gap-10 whitespace-nowrap">
            {loop.map((text, i) => (
              <span key={`${text}-${i}`} className="text-[11px] tracking-wide text-white/45">
                <span className="text-[#dcf09d]/80">·</span> {text}
              </span>
            ))}
          </div>
        </div>
      </div>
      <style>{`
        @keyframes trainingLiveTickerScroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .training-live-ticker {
          animation: trainingLiveTickerScroll 48s linear infinite;
        }
      `}</style>
    </div>
  )
}
