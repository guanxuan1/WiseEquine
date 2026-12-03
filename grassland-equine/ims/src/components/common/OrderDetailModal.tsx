import { differenceInSeconds, formatDistanceToNow } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { useEffect, useState } from 'react'
import type { Order } from '@/types'
import { Modal } from './Modal'
import { Tag } from './Tag'

interface OrderDetailModalProps {
  order: Order | null
  onClose: () => void
}

export function OrderDetailModal({ order, onClose }: OrderDetailModalProps) {
  const [remaining, setRemaining] = useState('')

  useEffect(() => {
    if (!order) return
    const update = () => {
      const secs = differenceInSeconds(new Date(order.bidEndsAt), new Date())
      if (secs <= 0) {
        setRemaining('已截止')
        return
      }
      const h = Math.floor(secs / 3600)
      const m = Math.floor((secs % 3600) / 60)
      const s = secs % 60
      setRemaining(`${h}时${m}分${s}秒`)
    }
    update()
    const t = setInterval(update, 1000)
    return () => clearInterval(t)
  }, [order])

  if (!order) return null

  return (
    <Modal open={!!order} onClose={onClose} title={order.title}>
      <div className="space-y-4 text-sm">
        <div className="flex flex-wrap gap-2">
          <Tag variant="demand">{order.type === 'government' ? '政务类' : '企业商业'}</Tag>
          {order.localOnly && <Tag variant="union">本地保护</Tag>}
          {order.urgent && <Tag variant="warning" pulse>加急</Tag>}
          {order.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <InfoItem label="预算金额" value={`¥${order.budget.toLocaleString()}`} highlight />
          <InfoItem label="交付周期" value={`${order.deliveryDays} 天`} />
          <InfoItem label="发布单位" value={order.publishUnit} />
          <InfoItem label="竞标倒计时" value={remaining} highlight />
        </div>
        <div>
          <p className="mb-1 text-text-muted">需求描述</p>
          <p className="leading-relaxed text-white/90">{order.description}</p>
        </div>
        <p className="text-xs text-text-muted">
          发布时间：{formatDistanceToNow(new Date(order.bidEndsAt), { addSuffix: true, locale: zhCN })}
        </p>
      </div>
    </Modal>
  )
}

function InfoItem({
  label,
  value,
  highlight,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <div className="rounded-lg bg-white/5 p-3">
      <p className="text-xs text-text-muted">{label}</p>
      <p className={highlight ? 'gradient-gold text-lg font-bold' : 'font-medium text-white'}>
        {value}
      </p>
    </div>
  )
}
