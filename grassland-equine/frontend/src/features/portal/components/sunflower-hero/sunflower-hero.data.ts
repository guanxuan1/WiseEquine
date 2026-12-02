import { media } from '../../content/home'

export interface SunflowerHeroSlide {
  id: string
  /** 标签栏上的短名。 */
  label: string
  /** 巨型标题的前半句。 */
  lead: string
  /** 巨型标题里用渐变强调的后半句。 */
  accent: string
  photo: string
  alt: string
  /** 照片取景焦点，与媒体交付单登记的构图一致。 */
  focus: string
  /** 仅第一幕有英文名与副题。 */
  english?: string
  note?: string
}

// 七幕对应专题正文里已核实的资料点，顺序与《太阳花马档案》一致。
export const sunflowerHeroSlides: SunflowerHeroSlide[] = [
  {
    id: 'origins',
    label: '印记来历',
    lead: '白音锡勒的',
    accent: '太阳花马',
    photo: media.running,
    alt: '广阔的草地上，一匹深栗色马向前奔跑，黑鬃随风向后扬起',
    focus: '55% 45%',
    english: 'Sunflower Horses',
    note: '从一枚太阳花印记，到一万米草场测试',
  },
  {
    id: 'name',
    label: '名字的由来',
    lead: '名字来自马臀上的',
    accent: '太阳花印记',
    photo: media.mareFoal,
    alt: '草地上的母马低头，幼驹贴近它的额头',
    focus: '50% 45%',
  },
  {
    id: 'foundation',
    label: '育种的起点',
    lead: '1995年，从锡林郭勒母本起步',
    accent: '引入纯血马',
    photo: media.studYard,
    alt: '马场围栏旁，两名牧人陪一匹深色马走过',
    focus: '54% 45%',
  },
  {
    id: 'selection',
    label: '选育三阶段',
    lead: '引进种源、横交固定、',
    accent: '扩群繁育',
    photo: media.fieldStudy,
    alt: '围栏旁，两名工作人员为栗色马测量体尺',
    focus: '55% 48%',
  },
  {
    id: 'auction',
    label: '2023年秋拍',
    lead: '142匹上拍，',
    accent: '50匹成交',
    photo: media.marketCatalogue,
    alt: '围栏旁的买家翻看图册，被牵出的马站在一旁',
    focus: '52% 50%',
  },
  {
    id: 'race',
    label: '3400米与一万米',
    lead: '三岁马跑3400米；',
    accent: '一万米另有项目',
    photo: media.racing,
    alt: '草地上，两名骑手俯身前倾，马匹并行向右',
    focus: '55% 45%',
  },
  {
    id: 'ancestry',
    label: '祖源研究',
    lead: '31匹太阳花马留下的',
    accent: '祖源线索',
    photo: media.bloodline,
    alt: '侧光中的栗色马眼、鬃毛与皮革笼头',
    focus: '52% 46%',
  },
]
