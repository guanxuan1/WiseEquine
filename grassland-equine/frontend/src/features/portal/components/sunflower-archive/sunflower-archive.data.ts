import { media } from '../../content/home'

export const frames = [
  {
    id: 'sunflower-origins', scene: 'origins', year: null,
    place: '锡林郭勒 · 白音锡勒牧场', title: '印记里的太阳花',
    line: '这里的人认得马臀上的花形印记，便把这群马叫作“太阳花马”。牧场以锡林郭勒马为母本，引入英国纯血马，逐代观察后代的速度、耐力和草原适应能力。',
    photo: media.running, alt: '广阔的草地上，一匹深栗色马向前奔跑，黑鬃随风向后扬起',
  },
  {
    id: 'sunflower-2023', scene: 'auction', year: '2023', date: '2023-10-11', day: '10月11日',
    place: '白音锡勒牧场', title: '先看马跑，再举牌',
    line: '耐力型锡林郭勒马“太阳花”跑完运动性能测试，次日便走进秋拍现场。142 匹上拍马中，既有一两岁的公马，也有成年母马。',
    photo: media.fieldRace, alt: '草场上一列骑手向右奔跑，马与马之间留着间距',
  },
  {
    id: 'sunflower-2025-plan', scene: 'course', year: '2025', date: '2025-06-03', day: '6月3日',
    place: '太仆寺旗', title: '赛程单上的三岁马',
    line: '旗政府的办赛方案专设太阳花马组，三岁、公母均可参赛，途程 3400 米。年龄和距离一起限定了这一场要比较的表现。',
    photo: media.racing, alt: '竞速场景示意，两名骑手俯身前倾，马匹并行向右',
  },
  {
    id: 'sunflower-2025', scene: 'study', year: '2025', date: '2025-07-27', day: '7月27日',
    place: '白音锡勒牧场', title: '科技小院落在牧场',
    line: '太阳花马科技小院在牧场揭牌，马匹遗传改良与健康养殖成为研究方向。从父母的登记到后代上场的表现，育种观察跨越几代马。',
    photo: media.fieldStudy, alt: '围栏旁，两人正在查看栗色马的体尺',
  },
  {
    id: 'sunflower-2026', scene: 'stud', year: '2026', date: '2026-03', day: '3月',
    place: '苏尼特左旗', title: '两家马场，一匹种公马',
    line: '图木奈额河马业与太阳花马场开展合作，种公马“吉祥如意”把两家马场的育种工作接在一起。后代的亲缘要回到每匹幼驹的出生登记中查阅。',
    photo: media.studYard, alt: '马场场景示意，两名牧人陪一匹深色马穿过围栏',
  },
] as const
