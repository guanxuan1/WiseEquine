export type StoryId = 'bloodlines'

export interface StorySource {
  id: string
  label: string
  url: string
}

export interface StorySection {
  id: string
  title: string
  period?: string
  body: string[]
  entries?: { term: string; detail: string }[]
  sourceIds: string[]
}

export interface PortalStory {
  id: StoryId
  title: string
  subtitle: string
  english: string
  intro: string
  excerpt: string
  sections: StorySection[]
  sources: StorySource[]
}

const registration: StorySource = {
  id: 'registration',
  label: '中国马术协会 · 马品种登记相关小知识',
  url: 'https://www.c-e-a.org.cn/news-info-2956.html',
}

export const stories: PortalStory[] = [
  {
    id: 'bloodlines',
    title: '从祖辈读起',
    subtitle: '从赤峰的古马骨，到乌珠穆沁的马群',
    english: 'Bloodlines',
    intro: '同在赤峰，古马骨里保存着母系传下的遗传线索，辽代银鞍饰上留着工匠錾出的花纹。向北来到锡林郭勒，牧人和登记员手里的档案，又让我们能从一匹幼驹的名字，追到它的父母。',
    excerpt: '从赤峰出土的古马遗骸与辽代鞍桥，到西乌珠穆沁旗牧场上的个体档案，读懂人与马的来处。',
    sections: [
      {
        id: 'saddle',
        title: '赤峰的马骨与银鞍',
        body: [
          '在喀喇沁旗大山前和林西县井沟子两处遗址，考古人员找到了古马的牙齿和骨骼。吉林大学研究者比对了九匹古马的线粒体 DNA。这种遗传信息沿母系传下，九份样本分布在多个分支里。赤峰古代马群中，已经可以辨认出不同的母系来路。',
          '到辽代，人怎样给马装鞍也有了实物线索。1954年，赤峰一座辽代驸马墓出土了八套马具。其中一套鎏金银鞍桥饰，最大的一件高35厘米，厚约一毫米。工匠把双凤、牡丹和流云压在薄薄的银面上，让纹饰顺着鞍桥弯曲。',
          '从这批古物往今天走，问题也渐渐改变。要查明眼前一匹马的外祖母是谁，得先找到它母亲的登记页，再沿着页上的个体标识往上一代查。',
        ],
        sourceIds: ['ancient-horses', 'saddle'],
      },
      {
        id: 'ujimchin',
        title: '在乌珠穆沁，看清一匹马',
        body: ['国家家养动物种质资源库收录了一条以乌珠穆沁马为别名的蒙古马记录，产地写到锡林郭勒盟东、西乌珠穆沁旗。观察这条记录里的马，先看小而直立的耳朵，再看较宽的前胸、结实的躯干和浓密的鬃尾。放牧、耐寒和能利用粗饲料，也与外貌一并列在档案中。', '这些特征描述的是资源类型。要在同一群外貌相近的马里找回某一匹，还需要能落到个体的标记。'],
        sourceIds: ['resource'],
      },
      {
        id: 'pedigree',
        title: '名字之外，还有哪些线索',
        body: ['马驹登记时，工作人员量体高、胸围和管围，观察毛色、画下体表标记。马主提交系谱材料，登记程序还包括核对亲子关系。到这里，一匹马外表的细节、父母的身份以及它自己的记录才有了连接。', '在首页的四代家谱里，可以从“蒙古可汗”沿母系读一遍。它的母亲是 Centafit，Centafit 的母亲是 Galopede，再往上一代是 Regal Step。换走父系，第一代就会读到另一匹马 Holy Roman Emperor。新西兰种马目录把两条线上的双亲逐一并列。'],
        sourceIds: ['registration', 'khan-register', 'khan-ancestors'],
      },
      {
        id: 'khan-damline',
        title: '从塔斯马尼亚出生的一匹马，追到十代母马',
        body: [
          '蒙古可汗于2011年在澳大利亚塔斯马尼亚出生。两岁时，它在新西兰的拍卖记录里有了内蒙古买家。若把出生地、买方所在地和母系祖先的繁育地分别标在地图上，一匹马的故事就连起了三地。',
          '新西兰纯血马育马者协会沿母系查到连续十代在新西兰繁育的母马。以母亲为第一代，下列每个名字都是前一匹的母亲。蒙古可汗与2008年惠灵顿杯冠军 Young Centaur 都出自 Centafit，两匹赛马在这一条母线上相遇。',
        ],
        entries: [
          { term: '母亲至第三代', detail: 'Centafit → Galopede → Regal Step' },
          { term: '第四至第六代', detail: 'Aristocracy → Ma Reine → Excellency' },
          { term: '第七至第十代', detail: 'Rodeur → Tripaway → Killiney → Nithsevo' },
        ],
        sourceIds: ['khan-register', 'khan-damline'],
      },
      {
        id: 'herds',
        title: '保住一匹，也保住不同的家系',
        body: ['2024年6月，西乌珠穆沁旗公布，蒙古马国家保护区为两千五百余匹马植入芯片，并录入信息。次年，锡林郭勒盟农牧局在介绍当地保护工作时列出30群蒙古马家系和120群保护核心群。前一份记录把镜头拉近到一匹马，后一份让人看到不同家系怎样被一同保留下来。', '2026年4月，西乌珠穆沁旗又公布了全旗乌珠穆沁白马的建档情况。当地六千余匹白马都已植入芯片，各有一份与个体对应的档案。'],
        sourceIds: ['chip', 'herds', 'white-horses'],
      },
      {
        id: 'parentage-report',
        title: '家谱里的一条线，怎样找到依据',
        body: ['两匹毛色相近的马，可能有完全不同的父母。加州大学戴维斯分校兽医遗传实验室核验马匹亲缘时，会把幼驹的多个遗传标记与候选父母作比对，再由分析人员复核并出具报告。只有幼驹的样本时，候选父母的记录仍是一块空缺。', '门户规划中的基因数据库从这个查证过程出发。一份样本连到个体登记号，一次核验连到对应的候选亲本与实验室报告。后来若补入了样本，育种人员就能分辨哪条关系已有依据，哪条仍待核验。'],
        sourceIds: ['parent-verification'],
      },
    ],
    sources: [
      { id: 'saddle', label: '中国国家博物馆 · 天下第一契丹鞍', url: 'https://www.chnmuseum.cn/yj/xscg/xslw/201812/t20181224_33224.shtml' },
      { id: 'ancient-horses', label: '蔡大伟等 · 内蒙古赤峰地区青铜时代古马线粒体DNA分析', url: 'https://www.nsfc.gov.cn/csc/20345/22468/pdf/2007/内蒙古赤峰地区青铜时代古马线粒体DNA分析.pdf' },
      { id: 'resource', label: '中国农业科学院国家家养动物种质资源库 · 蒙古马（乌珠穆沁马）', url: 'https://www.cdad-is.org.cn/admin/Commdscribe/view2?id=462' },
      registration,
      { id: 'khan-register', label: '新西兰纯血马登记册 · Mongolian Khan', url: 'https://loveracing.nz/Breeding/300491/Mongolian-Khan-AUS-2011.aspx' },
      { id: 'khan-damline', label: '新西兰纯血马育马者协会 · 蒙古可汗的十代母系', url: 'https://www.nzthoroughbred.co.nz/blog/post/95849/Mongolian-Khan-New-Zealand-Breeding-Background/' },
      { id: 'parent-verification', label: '加州大学戴维斯分校兽医遗传实验室 · 马匹亲缘核验与标记报告', url: 'https://vgl.ucdavis.edu/test/parentage-genetic-marker-report-horse' },
      { id: 'khan-ancestors', label: 'New Zealand Bloodstock · 2019 年种公马目录', url: 'https://assets.nzb.co.nz/sale-documents/karaka-2019-book-1-2019/4faedf3433cd0da9d3301931c6412519/19KAA-First-Season-Sires.pdf' },
      { id: 'white-horses', label: '西乌珠穆沁旗人民政府 · 乌珠穆沁白马数字化建档', url: 'https://www.xwq.gov.cn/xwzmqq/zwgkytj/xwyw/2026040709151965696/index.html' },
      { id: 'chip', label: '西乌珠穆沁旗人民政府 · 芯片植入2500余匹蒙古马', url: 'https://www.xwq.gov.cn/xwzmqq/ywdt/xwyw/2024061110212123326/index.html' },
      { id: 'herds', label: '锡林郭勒盟农牧局 · 2025年地方品种保护记录', url: 'https://nmt.nmg.gov.cn/xw/msdt/xlgl/202510/t20251031_2810851.html' },
    ],
  },
]
