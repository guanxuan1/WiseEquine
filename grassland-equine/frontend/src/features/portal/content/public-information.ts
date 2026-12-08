// Initial editorial examples; the dates also serve as the public calendar dates.
export const sampleNotices = [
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

// Populate only institutional contact details cleared for publication.
export const publicContact: { email: string | null; phone: string | null; ranch: string | null } = {
  email: null,
  phone: null,
  ranch: '可汗御马苑',
}
