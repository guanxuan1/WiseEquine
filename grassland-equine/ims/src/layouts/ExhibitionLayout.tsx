import type { ReactNode } from 'react'
import { useMockData } from '@/hooks/useMockData'

/** 仅协同服务系统入口挂载大厅数据，不与调度大厅共载。 */
export function ExhibitionLayout({ children }: { children: ReactNode }) {
  useMockData()

  return (
    <div id="exhibition-root" className="h-full overflow-hidden bg-[#11160f]">
      {children}
    </div>
  )
}
