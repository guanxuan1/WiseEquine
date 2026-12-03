import { useAppStore } from '@/store/useAppStore'
import type { OrderTag } from '@/types'
import clsx from 'clsx'

const SPECTRUM: { tag: OrderTag; color: string; label: string }[] = [
  { tag: '政务类', color: '#ff6b4a', label: '政务' },
  { tag: '企业商业', color: '#ff8b5c', label: '企业' },
  { tag: '短视频', color: '#ffa502', label: '短视频' },
  { tag: '设计', color: '#fbbf24', label: '设计' },
  { tag: '活动策划', color: '#55efc4', label: '活动' },
  { tag: '文案服务', color: '#2ecc71', label: '文案' },
  { tag: '技术开发', color: '#48dbfb', label: '技术' },
]

export function SpectrumTagBar() {
  const spectrumHoverTag = useAppStore((s) => s.spectrumHoverTag)
  const setSpectrumHoverTag = useAppStore((s) => s.setSpectrumHoverTag)
  const activeTags = useAppStore((s) => s.activeTags)
  const toggleTag = useAppStore((s) => s.toggleTag)

  return (
    <div className="mt-2 px-1">
      <div className="mb-1 flex items-center justify-between">
        <span className="text-[10px] text-text-muted">行业光谱 · 悬浮高亮同类粒子</span>
        {spectrumHoverTag && (
          <span className="text-[10px] text-union">{spectrumHoverTag}</span>
        )}
      </div>
      <div
        className="relative flex h-3 overflow-hidden rounded-full"
        style={{
          background:
            'linear-gradient(90deg, #ff2d55, #ff6348, #ffa502, #fbbf24, #55efc4, #2ecc71, #48dbfb, #a855f7)',
        }}
      >
        {SPECTRUM.map((item, i) => (
          <button
            key={item.tag}
            type="button"
            title={item.tag}
            onMouseEnter={() => setSpectrumHoverTag(item.tag)}
            onMouseLeave={() => setSpectrumHoverTag(null)}
            onClick={() => toggleTag(item.tag)}
            className={clsx(
              'relative flex-1 transition-all',
              (spectrumHoverTag === item.tag || activeTags.includes(item.tag)) &&
                'brightness-125 ring-1 ring-inset ring-white/60',
            )}
            style={{ backgroundColor: 'transparent' }}
          >
            <span
              className="pointer-events-none absolute inset-y-0 left-0 w-px bg-black/20"
              style={{ display: i === 0 ? 'none' : 'block' }}
            />
          </button>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[9px] text-text-muted">
        {SPECTRUM.map((s) => (
          <span key={s.tag} className="flex-1 text-center truncate">
            {s.label}
          </span>
        ))}
      </div>
    </div>
  )
}

export { SPECTRUM }
