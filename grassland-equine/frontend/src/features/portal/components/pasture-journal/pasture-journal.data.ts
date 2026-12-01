import type { CSSProperties } from 'react'
import { media } from '../../content/home'

const scenes = [
  {
    id: 'seasonal-pasture', image: media.pasture, width: 1200, height: 675, focus: '35% 58%',
    alt: '起伏的草坡上，白马和几匹栗马分散采食',
    title: '跟着水草换营地',
    caption: '东乌珠穆沁旗牧人回忆，春营地选融雪早的避风处，入夏再去近水的开阔草场。',
  },
  {
    id: 'mare-and-foal', image: media.mareFoal, width: 1200, height: 800, focus: '57% 38%',
    alt: '幼驹仰起脸，母马低头与它轻触额头',
    title: '找到母马身边的幼驹',
    caption: '额头的斑纹能帮人辨认幼驹。它与哪匹母马有亲缘，还要核对出生和亲子记录。',
  },
  {
    id: 'daily-care', image: media.dailyCare, width: 1200, height: 800, focus: '55% 43%',
    alt: '牧人的手穿过木刷皮带，刷毛贴着马鬃',
    title: '顺着鬃毛梳下去',
    caption: '掌根压住刷背，刷毛贴住马鬃。在东乌珠穆沁旗，牧户也会签下合同，替另一家照料马群。',
  },
  {
    id: 'measurement', image: media.pastureMeasure, width: 1600, height: 900, focus: '53% 43%',
    alt: '一只手扶稳竖尺，另一只手把横杆对准马肩最高处',
    title: '沿着量尺读体高',
    caption: '一手扶稳竖尺，一手把横杆对准鬐甲。幼驹登记时，体高与胸围、管围一同入档。',
  },
  {
    id: 'handover', image: media.pastureHandover, width: 900, height: 1600, focus: '52% 41%',
    alt: '围栏旁，两人交接纸质档案，戴笼头的马站在身后',
    title: '交到下一位马主手中',
    caption: '从当地养马户、合作社到交易市场，一匹马转了手，品种登记里也可以记下新马主。',
  },
] as const

export const shots = scenes.map((scene, index) => ({
  ...scene,
  style: {
    '--layer': index + 1,
    '--start': index / scenes.length,
    '--aspect': scene.width / scene.height,
    '--focus': scene.focus,
  } as CSSProperties,
}))
