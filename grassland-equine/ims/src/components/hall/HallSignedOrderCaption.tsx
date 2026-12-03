import { useAppStore } from '@/store/useAppStore'

/** 底部签订星云说明 — 纯文字，无边框（培训系统不显示） */
export function HallSignedOrderCaption() {
  const signedCount = useAppStore((s) => s.signedContracts.length)
  const stageMode = useAppStore((s) => s.stageMode)
  const activeHallSystemId = useAppStore((s) => s.activeHallSystemId)

  if (activeHallSystemId === 'training' || activeHallSystemId === 'opc') return null
  if (stageMode !== 'none') return null

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[2.2%] z-[38] text-center">
      <p className="text-[13px] font-medium tracking-[0.28em] text-[#60a5fa]/92">签订订单</p>
      {signedCount > 0 && (
        <p className="mt-0.5 text-[10px] tracking-[0.14em] text-white/36">点击蓝色节点查看履约</p>
      )}
    </div>
  )
}
