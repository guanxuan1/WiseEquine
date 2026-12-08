export type StoryId = 'bloodlines' | 'pasture' | 'racing' | 'sunflower'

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
  /** 已撤下但保留原文的专题：不进路由、不进目录接口，内容留档待后续处置。 */
  withdrawn?: boolean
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
    id: 'pasture',
    title: '牧场的一天',
    subtitle: '跟着水草，读过牧场的四季',
    english: 'Life on the Range',
    intro: '在东乌珠穆沁旗的一项田野调查里，牧户被请来画出自家的草场，指认哪些地方适合哪个季节。地图上的河流、缓坡与背风处连起来，也就能读出马群为什么在这里停驻，又为什么离开。',
    excerpt: '春季的向阳地、夏天的河岸和冬日的背风处，写在牧户亲手画下的草场图里。',
    // 2026-12-07 撤下专题导览里的「草原牧场与流通」：正文与出处留档，
    // 不再进路由、不再进目录接口，等后续处置。
    withdrawn: true,
    sections: [
      {
        id: 'spring-summer',
        title: '从化雪处，走到夏天的水边',
        body: ['东乌珠穆沁旗受访的长者回忆，1984年以前，春营地常选在暖和、避风的地段。雪先融化，草也早些返青，牲畜经过漫长冬季后能尽早找到新草。到了夏天，平坦、开阔又靠近水源的草地更合宜。研究中一幅夏营地图，画的正是马和牛在河边吃草。', '另一处草原有另一种细节。苏尼特右旗对本地营盘的介绍里，夏季选址还会考虑蚊虫，丘陵是可选的去处。'],
        sourceIds: ['seasons', 'camps'],
      },
      {
        id: 'autumn-winter',
        title: '入秋看草，过冬看风',
        body: ['东乌珠穆沁旗受访牧人回忆，秋天会寻找生长野葱、冷蒿等植物的草场。冬季要留意哪里积雪较浅、草还丰厚，遇到大雪时，山地又能为牲畜提供遮护。在这些判断里，地势和草种与季节同样重要。', '苏尼特右旗的冬营盘里还保留着手上的活计。牧人在背风的凹地安顿，用桦木制奶桶、做马鞍；秋营地里以驼毛和马鬃编成的绳子，可以用来固定蒙古包。'],
        sourceIds: ['seasons', 'camps'],
      },
      {
        id: 'hay-reserve',
        title: '为什么夏天有一块草地空着',
        body: [
          '在东乌珠穆沁旗受访牧户画的地图里，有一户向另一户租下草场，整个夏天都把牲畜留在地块外。那里的草要长到能割时再收起来，成为冬天可以取用的干草。隔着围栏看到的空地，已经排进了马群的冬季日程。',
          '另一户缺的是夏营地，便租下河边的草场给牲畜度夏。有些草场面积较小的家庭则在自己的地块里短距离轮换放牧，冬季还需购买饲草。看两张牧场图时，把留作打草的地与当季正在放牧的地分别标出，更容易看懂各家的选择。',
        ],
        sourceIds: ['seasons'],
      },
      {
        id: 'shared-herds',
        title: '谁的马，谁来照料',
        body: ['同一项东乌珠穆沁旗调查还收录了一份牧户提供的2024年代养马群合同。两户人家以书面约定安排照料，并按合同分享幼马带来的收益。马匹的所有者与日常照看它的人，可以是不同家庭。', '研究也记录了今天草场面积各异的情形。有的牧户在有限土地内做较短距离的移动，给前一片草留下恢复的时间。长者记忆中的四季路线，到不同人家会有不同走法。'],
        sourceIds: ['seasons'],
      },
      {
        id: 'mare-dairy',
        title: '六月，牧场开始收马奶',
        body: [
          '白音锡勒牧场黄花树特分场的牧民恩和巴图会酿策格。2024 年接受采访时，他家养着八十多匹马，其中三十匹母马用于挤奶。六月到十月是他家主要的挤奶季，一季的鲜奶约两万到三万斤。',
          '鲜奶也有另一条出路。宝力根苏木的赛很其木格除了自家养马，还经营奶坊。2025 年，她家收了周边四户人家的鲜奶。六月到九月，附近牧民也来帮工，挤奶、加工、销售集中在这个时段。',
        ],
        sourceIds: ['milking-season', 'dairy-workshop'],
      },
      {
        id: 'milk-workshop',
        title: '一碗策格，怎样从奶坊出来',
        body: [
          '“策格”在蒙古语中指酸马奶。把鲜马奶滤净，加入菌种发酵，随后捣搅、冷却，才能得到带酸甜味的成品。2022 年“锡林策格”进入全国名特优新农产品名录，次年当地生产者签约取得品牌授权。',
          '一户人家的手艺也会改变一间屋子的格局。赛很其木格在 2021 年注册了自己的商标，将清洗、发酵、冷冻、灌装分到不同房间。后来她把一百零六平方米的厂房扩到二百零四平方米，新生产线于 2025 年六月启用。',
          '另一位制作者图雅和家人在 2013 年起建设暖棚，兼做养马与马奶加工销售，2019 年注册品牌。当地 2025 年的走访中，她家的酸马奶已有来自北京、浙江的顾客。',
        ],
        sourceIds: ['cege', 'dairy-workshop', 'milk-orders'],
      },
      {
        id: 'milk-products',
        title: '走出奶坊的两种产品',
        body: [
          '锡林郭勒奶酪文化产业园的初王车间里，液体酸马奶与冻干乳粉分线生产。冻干线先把乳液中的水冻结，再在真空条件下让冰晶升华。从液体到粉末，这一步改变的是水分和产品形态。',
          '在马苏乳业，企业和牧户、合作社签订单收奶。2025 年走访中，负责人介绍，收来的鲜奶先检验、冷藏，经过杀菌、低温发酵和灌装，成品还要再检验。包装后的酸马奶从锡林浩特发往外地。',
          '2026 年十月，盟畜牧工作站分别走访这两家企业，在初王查看了液体和冻干生产线，在马苏查看了冷链仓储与研发检测中心。一批产品进入市场之前，收奶、储藏、加工和检验各有自己的环节。',
        ],
        sourceIds: ['freeze-drying', 'milk-orders', 'dairy-lines'],
      },
      {
        id: 'dairy-delivery',
        title: '跟一车酸马奶进城',
        body: [
          '2026年春节，记者又一次走进白音锡勒的恩和巴图家。天刚亮，他和妻子格根达来正在搅拌已经发酵一夜的酸马奶。两人把做好的奶分袋、装车，这一车的目的地是锡林浩特市。',
          '把这次走访和2024年的挤奶季放在一起，就能看见同一家人的两份工作。夏秋在牧场取得鲜奶，产品离开奶坊时还需有人分装、点货和运送。记者分别记录了生产季与新春送货这两个时点。',
        ],
        sourceIds: ['milking-season', 'dairy-delivery'],
      },
      {
        id: 'market',
        title: '当一匹马走向市场',
        body: ['财政部网站在2020年刊载的东乌珠穆沁旗马产业介绍中，写到当地把养马专业户、合作社、企业和牲畜交易市场连接起来。马主卖出一匹马，这条路上还有组织交易和承接买卖的其他人。', '随马交接的资料同样值得看。中国马术协会介绍的品种登记覆盖幼驹、繁殖以及马主变更。把马的个体记录与新主人的登记接起来，下一位饲养者还能认出这匹马出生和成长的线索。'],
        sourceIds: ['market', 'registration'],
      },
      {
        id: 'auction-ring',
        title: '上拍名单与成交记录之间',
        body: ['白音锡勒牧场2023年的秋拍，先分清是哪一匹马，再逐匹举牌。142匹上拍马来自三个组别，包含一周岁公马、两周岁公马和成年母马。读这份名单时，先看年龄和性别，再对照前一天的运动性能测试。', '锡林浩特市发布消息时，已记录50匹成交。这个数字对应的是报道发出的时刻。要复盘整个场次，还需把最终交割清单逐匹接到马号上，分别保留确认成交和尚待核对的记录。'],
        sourceIds: ['autumn-sale'],
      },
    ],
    sources: [
      { id: 'seasons', label: 'Ecology and Society · 东乌珠穆沁旗牧户田野调查，见图2与图7', url: 'https://ecologyandsociety.org/vol30/iss4/art39/' },
      { id: 'cege', label: '锡林浩特市人民政府 · 锡林策格与当地生产', url: 'https://www.xilinhaote.gov.cn/xilinhaote/slsy/xwdt/xsyw/2023102710114350139/index.html' },
      { id: 'milking-season', label: '锡林浩特市人民政府 · 白音锡勒牧户的挤奶季', url: 'https://www.xilinhaote.gov.cn/xilinhaote/xwzx/xsyw/2024060610231965204/index.html' },
      { id: 'dairy-delivery', label: '新华社新春走访 · 恩和巴图夫妇送奶进城（中国农业大学收录）', url: 'https://news.cau.edu.cn/mtndnew/10dde3ab758a42dda6a9b1bb22d38e9a.htm' },
      { id: 'dairy-workshop', label: '锡林浩特市人民政府 · 宝力根苏木奶坊走访', url: 'https://www.xilinhaote.gov.cn/xilinhaote/xwzx/xsyw/2025101308415216232/index.html' },
      { id: 'dairy-lines', label: '内蒙古自治区农牧厅 · 锡林郭勒马产品加工走访记录', url: 'https://nmt.nmg.gov.cn/xw/msdt/xlgl/202610/t20261012_2963710.html' },
      { id: 'milk-orders', label: '锡林浩特市人民政府 · 家庭品牌与订单收奶的走访', url: 'https://www.xilinhaote.gov.cn/xilinhaote/slsy/xwdt/xsyw/2025031110101539385/index.html' },
      { id: 'freeze-drying', label: '锡林浩特市人民政府 · 文化产业园里的冻干乳粉与液体生产线', url: 'https://www.xilinhaote.gov.cn/eportal/ui?articleKey=d108540194da442ab0d6ba5c0b99d75c&columnId=b5c41993a99742278106f6046bec54d7&pageId=d0852b6bbaaa4031b97493c643f1e6a0' },
      { id: 'autumn-sale', label: '锡林浩特市人民政府 · 2023 年太阳花马秋拍现场记录', url: 'https://www.xilinhaote.gov.cn/xilinhaote/slsy/xwdt/xsyw/2023101210204242043/index.html' },
      { id: 'camps', label: '苏尼特右旗人民政府 · 探牧场', url: 'https://www.sntyq.gov.cn/sntyq/qq/cyxs/xswh/2025030516221069314/index.html' },
      { id: 'market', label: '财政部 · 内蒙古锡林郭勒盟东乌旗积极推动马产业发展', url: 'https://www.mof.gov.cn/zhengwuxinxi/xinwenlianbo/neimenggucaizhengxinxilianbo/202006/t20200612_3530884.htm' },
      registration,
    ],
  },
  {
    id: 'racing',
    title: '奔向终点',
    subtitle: '从那达慕的赞马词到呼和浩特的成绩单',
    english: 'Race Day',
    intro: '要看懂一场草原上的马赛，可以先问两件事。人们在什么场合聚到一起？今天比的是哪一个项目？两次冲线的画面看起来相似，距离、组别和获胜的意义可能各不相同。',
    excerpt: '七八月的草原盛会、四子王旗的走马赛，以及蒙古马“东北虎”在呼和浩特的最后一个弯道。',
    sections: [
      {
        id: 'naadam',
        title: '七八月，草原上的人相聚',
        body: ['锡林郭勒盟申报的那达慕，在2006年列入中国第一批国家级非物质文化遗产名录，类别为民俗。当地的那达慕多在七八月举办，赛马同摔跤、射箭一起构成传统竞技的主要内容。', '来到会场，除了赛道，还可能碰上乌兰牧骑演出或物资交流会。一眼望去，人群聚集的方向不止一处。赛马是盛会的一部分，也让分散在不同牧场的人在同一片草地见面。'],
        sourceIds: ['naadam'],
      },
      {
        id: 'disciplines',
        title: '先认项目，再看距离',
        body: ['中国非遗项目记录列出了跑马、走马和颠马。换到有规程的现代运动会，可以直接从项目表辨认赛道的用途。内蒙古自治区第十届少数民族传统体育运动会在乌兰察布市四子王旗分赛区，就分别开设了速度赛马、走马和民族传统走马。', '同样写着1000米，既可能是速度赛马，也可能是走马。该届比赛还列有7750米速度赛马。光凭终点线和距离，很难替一次冲刺说全它属于哪一场比赛。'],
        sourceIds: ['naadam', 'disciplines'],
      },
      {
        id: 'pacing-plate',
        title: '跟着一只蹄子，读一张走马连拍',
        body: [
          '1887年，摄影师迈布里奇把马匹 Pronto 带鞍侧对镜头行进的一次走姿收入《动物运动》第591号图版。下面的二十幅侧面画面取自同一张馆藏图版，可以顺着一行看完，再到下一行接着看。',
          '挑靠近镜头的一只前蹄做记号。先看它何时离地，再看同侧后蹄在何处，最后将视线移到骑手的上身。在赛场边转瞬即过的一步，分到相邻几帧里，就能慢慢辨出四肢怎样接续。图版里的 Pronto 是这份历史摄影记录的主角。',
        ],
        sourceIds: ['pacing-plate'],
      },
      {
        id: 'praise',
        title: '终点之后，还要唱给马听',
        body: ['国家民委记录的一种传统颁奖场面中，获奖马匹与骑手依次来到台前，老艺人捧起哈达、端着鲜奶唱赞马词。唱词可以讲马的体态、产地和比赛表现，也会讲到调教它的人与骑手。', '等歌唱完，人们将少许鲜奶抹在马的额头。此时再看获胜的那匹马，眼前的一次冲线，已经和牧场里许多人的工作连在了一起。'],
        sourceIds: ['praise'],
      },
      {
        id: 'hohhot',
        title: '“东北虎”的最后一个弯道',
        body: ['2025年8月24日，中国速度赛马冠军赛呼和浩特站，第五场。骑师特布沁策骑3号蒙古马“东北虎”，在最后一个弯道从外侧越过对手；领先位置一度易手，进入终点直道后，“东北虎”重新拉开了距离。协会赛报将它记为1.52米及以下蒙古马3800米比赛的冠军，成绩4分40.048秒。', '同一天，第七场也是3800米，参赛蒙古马的体高上限为1.40米。这一场由巴特尔策骑2号“爆克斯”获胜。两匹马各自在自己的组别夺冠，组名与距离一起写全，成绩单才能读得明白。'],
        sourceIds: ['hohhot'],
      },
      {
        id: 'second-finish',
        title: '第七场，读懂“爆克斯”的四分多钟',
        body: [
          '同一天的第七场，蒙古马体高上限降到1.40米。协会赛报写到，巴特尔策骑的“爆克斯”沿弯道外侧赶过“铁蹄”。进入最后一段，“恩希格”仍在身后追赶，2号马守住了领先。',
          '把这两行结果并列读，可以看清同一条终点线怎样留下两位冠军。先看记录开头的场次和体高上限，再读谁骑着哪匹马跑出了这一场的成绩。',
        ],
        entries: [
          { term: '第五场 · 体高1.52米及以下', detail: '东北虎 ／ 3号 ／ 特布沁 ／ 3800米 ／ 4分40.048秒' },
          { term: '第七场 · 体高1.40米及以下', detail: '爆克斯 ／ 2号 ／ 巴特尔 ／ 3800米 ／ 4分56.105秒' },
        ],
        sourceIds: ['hohhot'],
      },
      {
        id: 'stride-replay',
        title: '把镜头停在同一次落蹄',
        body: ['一段侧拍里，马蹄碰到地面，支撑身体，然后离开。研究人员曾在马蹄与下肢不同位置放置惯性传感器，观察马在沙地、草地和硬地上常步、小跑时的信号，比较不同位置识别触地和离地的结果。读一条波形，先要知道它来自哪条腿、哪个位置。', '训练记录还可以按走过的距离重新排列。一项纯血马研究用训练中的步频、步幅和分段用时比较不同类型的赛马。门户中的训练规划演示采用同马前后两次训练，保留骑手、场地和课目的背景，让人能回到同一段直道，看看节奏在哪里变化。'],
        sourceIds: ['gait-sensors', 'training-strides'],
      },
    ],
    sources: [
      { id: 'naadam', label: '中国非物质文化遗产网 · 那达慕（锡林郭勒盟）', url: 'https://www.ihchina.cn/project_details/15006/' },
      { id: 'gait-sensors', label: 'PLOS ONE · 在不同地面以惯性传感器识别马蹄触地与离地', url: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0254813' },
      { id: 'training-strides', label: 'Animals · 纯血马训练中的步幅、步频及分段表现', url: 'https://doi.org/10.3390/ani12233269' },
      { id: 'disciplines', label: '国家体育总局 · 内蒙古自治区第十届少数民族传统体育运动会四子王旗分赛区', url: 'https://www.sport.gov.cn/n14471/n14476/n14513/c25765954/content.html' },
      { id: 'praise', label: '国家民委 · 民族马术', url: 'https://www.neac.gov.cn/seac/c102721/201905/1133433.shtml' },
      { id: 'hohhot', label: '中国马术协会 · 2025中国速度赛马冠军赛呼和浩特站赛报', url: 'https://www.cncea.cn/news-info-4206.html' },
      { id: 'pacing-plate', label: '美国国家美术馆 · 迈布里奇《动物运动》第591号图版', url: 'https://www.nga.gov/artworks/167010-plate-number-591-pronto-pacing-saddled' },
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
        body: ['白音锡勒牧场的工作人员介绍，当地人看到马臀上的太阳花形印记，就把这群马称为太阳花马。翻开锡林浩特的运动性能测试记录，又可以看到耐力型锡林郭勒马“太阳花”的写法。一个是牧场里口口相传的名字，一个说明了当地关注的运动用途。',
          '新疆农业大学的锡林郭勒马资料把时间追到1995年。那时，白音锡勒牧场开始引入纯血公马，与一部分锡林郭勒母马杂交配对，以适应骑乘用马的需求。作为母本的锡林郭勒马，已于1987年通过自治区验收命名。'],
        entries: [
          { term: '名字来源', detail: '马臀上的太阳花形印记，牧场里口口相传' },
          { term: '官方写法', detail: '耐力型锡林郭勒马“太阳花”，见于锡林浩特的运动性能测试记录' },
          { term: '母本', detail: '锡林郭勒马，1987年通过自治区验收命名' },
          { term: '引种起点', detail: '1995年白音锡勒牧场引入纯血公马，与部分锡林郭勒母马杂交' },
        ],
        sourceIds: ['sunflower-name', 'xilingol-history', 'sunflower-auction'],
      },
      {
        id: 'selection',
        title: '为什么把目光放到长途上',
        period: '草场选育',
        body: ['在白音锡勒，育种者要的马既要适应草场生活，又要在长距离里保持速度。锡林郭勒盟科技局的项目记录写到，育种人员除了引进种马，还观察后代的运动表现，考察饲养和调教对表现的影响。',
          '项目以锡林郭勒母马和英国纯血公马起步，前后约三十年。到2025年5月这份记录发布时，工作已进入第三个阶段：扩群繁育与后续新品种认定。'],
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
        body: ['2023年10月10日，白音锡勒牧场先举行运动性能测试，锡林浩特市的记录把参测对象称作耐力型锡林郭勒马“太阳花”。次日举办良种马专场拍卖，逐匹举牌竞价。',
          '上拍的142匹马分三个组别：一周岁公马55匹，两周岁公马57匹，成年母马30匹。市政府报道发稿时，已有50匹成交，成交总额200余万元。142匹是当次上拍规模，50匹是发稿时的交易进度。'],
        entries: [
          { term: '上拍规模', detail: '142匹良种马专场' },
          { term: '一周岁公马', detail: '55匹' },
          { term: '两周岁公马', detail: '57匹' },
          { term: '成年母马', detail: '30匹' },
          { term: '发稿时成交', detail: '50匹，总额200余万元' },
        ],
        sourceIds: ['sunflower-auction'],
      },
      {
        id: 'race-plan',
        title: '赛程单上的三岁马',
        period: '2025.06',
        body: ['太仆寺旗2025年的大赛马实施方案里，太阳花马单列一个组别：太阳花马争霸赛，括注锡林郭勒马，途程3400米，参赛马龄3岁、公母均可，计划地点在太仆寺旗文化旅游区马苑。',
          '同一份方案还给阿拉伯马安排了3400米的性能测定赛，年龄条件写的是两岁及以上。同样的距离由不同马群来跑，读赛程单时要把组名、马龄和途程放在一起看。'],
        entries: [
          { term: '组别', detail: '太阳花马争霸赛，括注锡林郭勒马' },
          { term: '途程', detail: '3400米' },
          { term: '马龄', detail: '3岁，公母均可' },
          { term: '地点', detail: '太仆寺旗文化旅游区马苑' },
          { term: '同场对照', detail: '阿拉伯马3400米性能测定赛，两岁及以上' },
        ],
        sourceIds: ['sunflower-plan'],
      },
      {
        id: 'research-yard',
        title: '白音锡勒有了科技小院',
        period: '2025.07.27',
        body: ['2025年7月27日，锡林郭勒太阳花马科技小院在白音锡勒牧场揭牌，仪式地点是内蒙古草原纯血马培育有限公司，当天还举行了专题座谈。',
          '揭牌报道列出的研究方向包括马匹遗传改良和健康养殖，小院依托中国农业大学的科研力量开展。此前靠拍卖吸引养马人前来的牧场，又多了一项围绕日常养殖的科研合作。'],
        entries: [
          { term: '时间地点', detail: '2025年7月27日，白音锡勒牧场（内蒙古草原纯血马培育有限公司）' },
          { term: '依托单位', detail: '中国农业大学' },
          { term: '研究方向', detail: '马匹遗传改良、健康养殖' },
        ],
        sourceIds: ['sunflower-yard'],
      },
      {
        id: 'winter-herd',
        title: '到白音锡勒选马驹的人',
        period: '2026.02',
        body: [
          '2026年春节期间，记者到白音锡勒牧场采访，在雪地里看见近百匹马。这群马体形比常见蒙古马高大，马臀上的花形印记也格外醒目。',
          '牧场工作人员王蕊香说，当时公司养着约一千匹马，一年售出的马驹有上百匹，买家中有人来自新疆、青海。她谈到，买家也看重这些马耐寒、好养的特点。',
        ],
        entries: [
          { term: '现场', detail: '2026年春节，雪地里近百匹马' },
          { term: '存栏', detail: '约一千匹' },
          { term: '年售马驹', detail: '上百匹' },
          { term: '买家', detail: '新疆、青海等地' },
        ],
        sourceIds: ['sunflower-name'],
      },
      {
        id: 'breeding-partnership',
        title: '种公马连接两处牧场',
        period: '2026.03',
        body: [
          '2026年3月，苏尼特左旗公布的另一起合作。当地的图木奈额河马业与内蒙古草原纯血马培育有限公司，也就是报道中的太阳花马场，围绕种公马“吉祥如意”开展跨场配种合作。',
          '这样的合作里，某一匹幼驹是不是“吉祥如意”的后代，要查这匹幼驹自己的出生登记，再对上父马、母马的个体标识。合作报道指明了要去哪里查。',
        ],
        entries: [
          { term: '时间', detail: '2026年3月' },
          { term: '合作双方', detail: '图木奈额河马业 × 内蒙古草原纯血马培育有限公司（太阳花马场）' },
          { term: '种公马', detail: '吉祥如意' },
          { term: '查证依据', detail: '幼驹出生登记与父母个体标识' },
        ],
        sourceIds: ['sunflower-partnership'],
      },
      {
        id: 'ten-kilometres',
        title: '在阿巴嘎旗，跑完一万米',
        period: '2026.07.05–06',
        body: [
          '2026年7月5日至6日，锡林郭勒盟在阿巴嘎旗举办马匹性能测试赛。太阳花马有自己的10000米测试项目，同场还安排了蒙古马、锡林郭勒马的5000米和10000米测试，七项性能测试在同一处完成。',
          '把这份现场记录和上一年太仆寺旗的3400米赛程单放在一起看，能看出这项运动在两年里的展开：先有组别与马龄的约定，再落到一万米的实际测试项目上。',
        ],
        entries: [
          { term: '时间地点', detail: '2026年7月5日至6日，阿巴嘎旗' },
          { term: '太阳花马项目', detail: '10000米' },
          { term: '同场项目', detail: '蒙古马、锡林郭勒马5000米与10000米' },
          { term: '项目总数', detail: '七项性能测试' },
        ],
        sourceIds: ['sunflower-test', 'sunflower-plan'],
      },
      {
        id: 'ancestry-study',
        title: '31匹太阳花马留下的祖源线索',
        period: '2026年学报第7期',
        body: [
          '郑皓文等研究者把三组马的遗传资料放在一起比较：31匹太阳花马、31匹蒙古马和32匹纯血马。论文报告，太阳花马样本整体上与纯血马遗传距离更近，同时仍保有蒙古马祖源的遗传片段。',
          '模型给出的76.5%，是这31匹太阳花马纯血马祖源比例的平均估计。它解释了群体层面的变化；某一匹幼驹的父母，仍要沿公母两系的登记页逐一核对。',
        ],
        entries: [
          { term: '样本', detail: '31匹太阳花马、31匹蒙古马、32匹纯血马' },
          { term: '纯血马祖源平均估计', detail: '76.5%' },
          { term: '结论', detail: '与纯血马遗传距离更近，同时保有蒙古马祖源片段' },
          { term: '出处', detail: '《中国农业大学学报》2026年第7期' },
        ],
        sourceIds: ['sunflower-ancestry'],
      },
      {
        id: 'khan-registry',
        title: '到可汗御马苑登记幼驹',
        period: '2017.03',
        body: [
          '2017年3月，中国纯血马登记管理委员会到场登记。可汗御马苑完成25匹幼驹、1匹种母马的登记。',
          '两家机构此次共登记54匹，其中可汗御马苑占26匹。登记把幼驹和种母马写进同一套公开名册，便于日后核对父母与出生年份。',
        ],
        entries: [
          { term: '时间', detail: '2017年3月' },
          { term: '可汗御马苑登记', detail: '25匹幼驹、1匹种母马' },
          { term: '当场合计', detail: '两家机构共54匹，可汗御马苑占26匹' },
        ],
        sourceIds: ['khan-registry'],
      },
      {
        id: 'khan-trade',
        title: '与太阳花马场一同上场交易',
        period: '2018.03–06',
        body: [
          '2018年3月至6月，可汗御马苑选出50余匹纯血马参与竞价。其与内蒙古草原纯血马培育有限责任公司合计成交127匹、1,130.55万元。',
          '交易环节包括马匹展示、勘验、登记、竞价和交接。同一场转让里，可汗御马苑与后来常被称作太阳花马场的这家培育公司并列入市。',
        ],
        entries: [
          { term: '可汗御马苑参与', detail: '选出50余匹纯血马' },
          { term: '合计成交', detail: '127匹，1,130.55万元' },
          { term: '同场单位', detail: '内蒙古草原纯血马培育有限责任公司' },
          { term: '环节', detail: '展示、勘验、登记、竞价、交接' },
        ],
        sourceIds: ['khan-trade'],
      },
      {
        id: 'khan-award',
        title: '年度优秀育马者',
        period: '2021.02',
        body: [
          '2021年2月，中国马会公布2020年度表彰名单，内蒙古可汗御马苑有限公司获评“2020中国优秀育马者”。',
          '这份名单把繁育单位写进公开表彰，读者可据此对照其后几年的登记、交易与种公马记录。',
        ],
        entries: [
          { term: '公布时间', detail: '2021年2月' },
          { term: '表彰年度', detail: '2020' },
          { term: '获奖单位', detail: '内蒙古可汗御马苑有限公司' },
          { term: '奖项', detail: '2020中国优秀育马者' },
        ],
        sourceIds: [],
      },
      {
        id: 'khan-breeds',
        title: '论文里记下的样本来源',
        period: '2022',
        body: [
          '《生物多样性》发表的研究列明，设特兰矮马和克莱斯戴尔马样本各5匹，均取自鄂尔多斯市可汗御马苑。',
          '这些数字只反映研究样本量，不代表场内存栏规模。读表时要把采样地与样本量放在一起看。',
        ],
        entries: [
          { term: '设特兰矮马', detail: '5匹，采样地为鄂尔多斯市可汗御马苑' },
          { term: '克莱斯戴尔马', detail: '5匹，采样地为鄂尔多斯市可汗御马苑' },
          { term: '说明', detail: '数字仅反映研究样本量' },
        ],
        sourceIds: ['khan-breeds'],
      },
      {
        id: 'khan-farrier',
        title: '钉蹄师现场考核',
        period: '2023.04.22',
        body: [
          '据活动报道，2023年4月22日，中国马会钉蹄师专业委员会在伊金霍洛旗可汗御马苑举行现场考核，内容包括蹄部护理与修蹄，7人通过。',
          '考核把修蹄操作写进公开认证流程，场址落在可汗御马苑，说明这里也承担行业技能核验。',
        ],
        entries: [
          { term: '时间地点', detail: '2023年4月22日，伊金霍洛旗可汗御马苑' },
          { term: '主办', detail: '中国马会钉蹄师专业委员会' },
          { term: '考核内容', detail: '蹄部护理与修蹄' },
          { term: '通过人数', detail: '7人' },
        ],
        sourceIds: ['khan-farrier'],
      },
      {
        id: 'khan-progeny',
        title: '种公马后代走上赛道',
        period: '2026.09.12',
        body: [
          '2021年公布的认证种公马名单在可汗御马苑名下列有“旭日噶”（Whip Rule）。',
          '其后代“东风快递”代表路优通马业出赛，在2026年玉龙常规赛第17赛日赢得1800米赛事。种公马名单、系谱与赛果要分开核对。',
        ],
        entries: [
          { term: '种公马', detail: '旭日噶（Whip Rule），列在可汗御马苑名下' },
          { term: '名单年份', detail: '2021年认证种公马名单' },
          { term: '后代', detail: '东风快递，马主路优通马业' },
          { term: '赛果', detail: '2026年玉龙常规赛第17赛日，1800米' },
        ],
        sourceIds: ['khan-sire-list'],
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
      { id: 'khan-registry', label: '新浪体育转载 · 中国纯血马登记管理委员会赴可汗御马苑登记', url: 'https://read01.com/ARdy35.html' },
      { id: 'khan-trade', label: 'e交易资讯 · 可汗御马苑与草原纯血马培育公司良种马转让案例', url: 'https://www.ejy365.com/news/9454.html' },
      { id: 'khan-breeds', label: '生物多样性 · 东亚家马遗传多样性评估（表1采样地）', url: 'https://www.biodiversity-science.net/CN/Y2022/V30/I5/21031' },
      { id: 'khan-farrier', label: '都市快报橙柿互动 · 2023年钉蹄师注册及等级认证（7人通过）', url: 'https://view.inews.qq.com/a/20230928A0ASRW00' },
      { id: 'khan-sire-list', label: '大陆赛马网 · 中国马主联盟认证种公马名单（可汗御马苑·Whip Rule）', url: 'http://www.daluma.com/static/zixun/c_22450.html' },
    ],
  },
]
