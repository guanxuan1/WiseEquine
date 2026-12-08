interface PortalNotice {
  date: string
  category: string
  title: string
  body: string
  sources?: { label: string, href: string }[]
}

interface NoticeGroup {
  id: string
  title: string
  description: string
  notices: PortalNotice[]
}

// Initial editorial examples; the dates also serve as the public calendar dates.
export const sampleNotices: PortalNotice[] = [
  {
    date: '2026-12-19',
    category: '赛事日程',
    title: '冬季走马交流日',
    body: '上午观摩走马步态，下午对照慢镜头，看同侧前后蹄如何交替落地。拟安排在草原冬季训练场举行。',
  },
  {
    date: '2026-12-12',
    category: '赛事日程',
    title: '速度赛马公开训练',
    body: '从起跑到最后一段直道，分段观看马匹训练。练习结束后，围绕当日的赛道侧拍做一次回看。',
  },
  {
    date: '2026-12-01',
    category: '门户更新',
    title: '太阳花马档案开放阅读',
    body: '本期从白音锡勒牧场展开，沿着一匹马从选育、性能测试到秋季拍卖的记录，读懂太阳花马。',
  },
]

export const noticeGroups: NoticeGroup[] = [
  {
    id: '2026-12',
    title: '2026 年 12 月',
    description: '本期为示例公告，含模拟赛事日程。',
    notices: sampleNotices,
  },
  {
    id: '2026-09',
    title: '2026 年 9 月',
    description: '种公马后代赛绩',
    notices: [
      {
        date: '2026-09-12',
        category: '赛事公告',
        title: '关于“旭日噶”后代“东风快递”夺得玉龙赛事冠军的公告',
        body: '2026年9月12日，在2026玉龙国际赛马公开赛暨中国马主联盟系列常规赛第17赛日中，种公马“旭日噶”（Whip Rule）的后代“东风快递”代表路优通马业出赛，夺得中国出生三岁及以上组1800米赛事冠军。根据2021年公布的中国马主联盟认证种公马名单，“旭日噶”（Whip Rule）列于内蒙古可汗御马苑名下。现将该项赛绩予以公告，种公马所属记录、父系关系及赛果详见下方公开资料。',
        sources: [
          { label: '种公马名单', href: 'https://m.sohu.com/a/504982262_352333/' },
          { label: '系谱资料', href: 'https://www.longtoufarm.com/horse/dong_feng_kuai_di' },
          { label: '赛事结果', href: 'https://www.horsechinaone.com/events/2026/18409.html' },
        ],
      },
    ],
  },
]

// Populate only institutional contact details cleared for publication.
export const publicContact: { email: string | null; phone: string | null; ranch: string | null } = {
  email: null,
  phone: null,
  ranch: '可汗御马苑',
}
