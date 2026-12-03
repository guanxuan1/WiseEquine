import { motion } from 'framer-motion'
import type { ExplosionLayer } from '@/types/exhibition'

interface ExplosionPanelsProps {
  layers: ExplosionLayer[]
  visible: boolean
  accent?: string
}

export function ExplosionPanels({ layers, visible, accent = '#d4a74d' }: ExplosionPanelsProps) {
  if (!visible) return null

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {layers.map((layer, i) => (
        <motion.div
          key={layer.id}
          className="absolute left-1/2 top-1/2 max-w-[200px] rounded-xl border border-white/10 bg-black/70 px-4 py-3 backdrop-blur-md"
          initial={{ opacity: 0, x: '-50%', y: '-50%', scale: 0.6 }}
          animate={{
            opacity: 1,
            x: `calc(-50% + ${layer.offsetX}px)`,
            y: `calc(-50% + ${layer.offsetY}px)`,
            scale: 1,
          }}
          transition={{ delay: 1.6 + i * 0.15, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="text-[10px] tracking-[0.2em]" style={{ color: accent }}>
            {layer.title}
          </p>
          <p className="mt-1.5 text-[11px] font-light leading-relaxed text-white/70">{layer.body}</p>
        </motion.div>
      ))}
    </div>
  )
}
