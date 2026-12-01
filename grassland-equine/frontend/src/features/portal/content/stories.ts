export type StoryId = 'bloodlines' | 'sunflower'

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
  {
    id: 'sunflower',
    title: '白音锡勒的太阳花马',
    subtitle: '从一枚太阳花印记，到一万米草场测试',
    english: 'Sunflower Horses',
    intro: '在白音锡勒牧场，太阳花马的名字先从一个形状传开。要了解这群马为什么走上中长距离赛道，还得顺着印记去找母马的来历，再把几代马的场上表现放到一起看。',
    excerpt: '循着白音锡勒牧场的花形印记，认识太阳花马的来历、选育、竞赛与秋拍。',
    sections: [
      {
        id: 'pasture-mark',
        title: '牧场里的名字，马臀上的花',
        period: '白音锡勒',
        body: ['白音锡勒牧场的工作人员介绍，当地人看到马臀的太阳花形印记，就把这群马称为太阳花马。翻开锡林浩特的运动性能测试记录，又可以看到耐力型锡林郭勒马“太阳花”的写法。一个是牧场里口口相传的名字，一个说明了当地关注的运动用途。',
          '新疆农业大学的锡林郭勒马资料把时间追到1995年。那时，白音锡勒牧场开始引入纯血马，与一部分锡林郭勒母马配对，以适应骑乘用马的需求。作为母本的锡林郭勒马，已于1987年通过自治区验收命名。'],
        sourceIds: ['sunflower-name', 'xilingol-history', 'sunflower-auction'],
      },
      {
        id: 'selection',
        title: '为什么把目光放到长途上',
        period: '草场选育',
        body: ['在白音锡勒，育种者需要的马既要适应草场生活，又要在长距离中保持速度。锡林郭勒盟科技局的项目记录写到，育种人员除了引进种马，还观察后代的运动表现，考察饲养和调教对表现的影响。',
          '项目以锡林郭勒母马和英国纯血公马起步，前后经历约三十年。到2025年5月这份记录发布时，工作已进入第三个阶段。'],
        entries: [
          { term: '引进种源', detail: '用选定的公马与本地母马繁育后代，为马群引入新的遗传来源。' },
          { term: '横交固定', detail: '在培育群的后代中选配，持续观察所选性状能否传到下一代。' },
          { term: '扩群繁育', detail: '从已经选育的群体继续繁育，让更多马匹进入后续测定和选择。' },
        ],
        sourceIds: ['sunflower-selection'],
      },
      {
        id: 'auction',
        title: '先看马跑，再举牌',
        period: '2023.10.10–11',
        body: ['2023年10月10日，白音锡勒牧场举行运动性能测试。锡林浩特市的记录将参测对象称作耐力型锡林郭勒马“太阳花”。次日举办良种马专场拍卖，逐匹举牌竞价。上拍的142匹马中，一周岁公马55匹，两周岁公马57匹，还有30匹成年母马。', '市政府报道写到发稿时，已有50匹成交，成交总额超过200万元。142匹是当次上拍规模，50匹是报道发出时的交易进度，两个数字各自记录了拍卖中的一个环节。'],
        sourceIds: ['sunflower-auction'],
      },
      {
        id: 'race-plan',
        title: '赛程单上的三岁马',
        period: '2025.06',
        body: ['翻到太仆寺旗2025年的大赛马活动实施方案，可以看到一个专列的太阳花马组别。计划地点是太仆寺旗文化旅游区马苑，方案把这一项列作太阳花马争霸赛，括注锡林郭勒马，规定途程3400米，参赛马龄为3岁，公母均可。', '同一份方案还给阿拉伯马设置了3400米的性能测定赛，但年龄条件写的是两岁及以上。同样的距离由不同马群来跑，读赛程得把组名、年龄和途程放在一起。这份材料留下的是办赛安排。'],
        sourceIds: ['sunflower-plan'],
      },
      {
        id: 'research-yard',
        title: '白音锡勒有了科技小院',
        period: '2025.07.27',
        body: ['2025年7月27日，锡林郭勒太阳花马科技小院在白音锡勒牧场揭牌，仪式地点是内蒙古草原纯血马培育有限公司。当天还举行了专题座谈。此前因拍卖吸引养马人前来的牧场，又有了一项围绕日常养殖开展的科研合作。', '揭牌报道列出的方向包括马匹遗传改良和健康养殖，小院将依托中国农业大学的科研力量开展工作。这些方向道出了要研究的问题，将来的具体成效还要由后续记录说明。'],
        sourceIds: ['sunflower-yard'],
      },
      {
        id: 'winter-herd',
        title: '到白音锡勒选马驹的人',
        period: '2026.02',
        body: [
          '2026年春节期间，记者到白音锡勒牧场采访，在雪地里看见近百匹马。在现场看，这群马的体形比常见蒙古马高大，马臀上的花形印记也格外醒目。',
          '牧场工作人员王蕊香说，当时公司养着约一千匹马，一年售出的马驹有上百匹，买家中有人来自新疆、青海。她谈到，买家也看重这些马耐寒、好养的特点。赛道上的表现和离开牧场后的生活，都关系到养马人怎样选一匹幼马。',
        ],
        sourceIds: ['sunflower-name'],
      },
      {
        id: 'breeding-partnership',
        title: '种公马连接两处牧场',
        period: '2026.03',
        body: [
          '2026年3月，苏尼特左旗公布了另一起合作。当地的图木奈额河马业与内蒙古草原纯血马培育有限公司，也就是报道中的太阳花马场，围绕种公马“吉祥如意”开展跨场配种合作。',
          '若要问某匹幼驹是否出自“吉祥如意”，要查的就是这匹幼驹自己的出生登记，以及父马、母马的个体标识。跨场合作的报道为这样的查访指明了牧场。',
        ],
        sourceIds: ['sunflower-partnership'],
      },
      {
        id: 'ten-kilometres',
        title: '在阿巴嘎旗，跑完一万米',
        period: '2026.07.05–06',
        body: [
          '2026年7月5日至6日，锡林郭勒盟在阿巴嘎旗举办马匹性能测试赛。太阳花马有自己的10000米测试项目。同场活动还安排了蒙古马、锡林郭勒马的5000米和10000米测试，共有七项性能测试。',
          '如果手边放着上一年太仆寺旗的3400米赛程单，先对照两份材料的日期和地点。太仆寺旗的文件写明三岁马的参赛条件，阿巴嘎旗的现场记录告诉我们一万米项目确实在当次活动中设置。要还原哪匹马最先抵达，还需要对应场次的赛果。',
        ],
        sourceIds: ['sunflower-test', 'sunflower-plan'],
      },
      {
        id: 'ancestry-study',
        title: '31匹太阳花马留下的祖源线索',
        period: '2026年学报第7期',
        body: [
          '郑皓文等研究者把三组马的遗传资料放在一起。31匹太阳花马作为研究对象，另外两组分别是31匹蒙古马和32匹纯血马。论文报告，研究样本中的太阳花马整体上与纯血马遗传距离更近，同时仍保有蒙古马祖源的遗传片段。',
          '模型给出的76.5%，是这31匹太阳花马的纯血马祖源比例的平均估计。读回牧场资料时，一边可以用它理解几十年选育如何改变了整个样本群，另一边仍可以沿母马、公马各自的登记页，追查一匹具体幼驹的父母。',
        ],
        sourceIds: ['sunflower-ancestry'],
      },
    ],
    sources: [
      { id: 'sunflower-name', label: '中国农业大学收录 · 白音锡勒牧场工作人员谈太阳花印记', url: 'https://news.cau.edu.cn/mtndnew/10dde3ab758a42dda6a9b1bb22d38e9a.htm' },
      { id: 'xilingol-history', label: '新疆农业大学 · 锡林郭勒马的产区与繁育历史', url: 'https://horse.xjau.edu.cn/breeds/list/350' },
      { id: 'sunflower-selection', label: '锡林郭勒盟科技局 · 草原纯血马培育项目进展', url: 'https://kjj.xlgl.gov.cn/kjj/xwdt/tpxw/2025051409494021667/index.html' },
      { id: 'sunflower-test', label: '锡林郭勒盟行政公署 · 阿巴嘎旗马匹性能测试与选美', url: 'https://www.xlgl.gov.cn/xlgl/zx/mnyw/2026070717514647162/index.html' },
      { id: 'sunflower-auction', label: '锡林浩特市人民政府 · 白音锡勒牧场2023年秋季太阳花马拍卖', url: 'https://www.xilinhaote.gov.cn/xilinhaote/slsy/xwdt/xsyw/2023101210204242043/index.html' },
      { id: 'sunflower-plan', label: '太仆寺旗人民政府 · 2025中国马会大赛马活动实施方案', url: 'https://www.tpsq.gov.cn/tpsq/zwgk/zfxxgk/fdzdgknr/zfwj/2025062310563070047/index.html' },
      { id: 'sunflower-yard', label: '锡林郭勒盟行政公署 · 太阳花马科技小院揭牌成立', url: 'https://www.tpsq.gov.cn/eportal/ui?articleKey=b9fb4f7fb7bb4ac9b31e04aa8f186524&columnId=d6e85a3bf0d54c35b3d183d0c217a21e&pageId=6d4a786c2987477a9497764e53c05a6a' },
      { id: 'sunflower-partnership', label: '苏尼特左旗发布 · 图木奈额河马业与太阳花马场开展种公马合作', url: 'https://xlhtrd.xlglrd.gov.cn/xlgl/zt/zdgz/xczx/2026032311050828536/index.html' },
      { id: 'sunflower-ancestry', label: '中国农业大学学报 · 太阳花马祖源研究（2026）', url: 'https://opaj.napstic.cn/periodicalArticle/0120260702447883' },
    ],
  },
]
