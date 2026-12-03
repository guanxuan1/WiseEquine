import type { FoalForecast, HorseProfile } from './horseIndustry'
import { MORE_GENES } from './horseGenesMore'
import { NEXT_GENES } from './horseGenesNext'
import { buildDenseWave } from './horseWave'
import { buildSecondWave } from './horseWave2'

/** 在核心档案之外补一批演示马。品种、体高、用途和基因按同一条规则对齐。 */

type Sex = '公马' | '母马'
type Group =
  | 'short'
  | 'mid'
  | 'barrel'
  | 'trad'
  | 'endurance'
  | 'gait'
  | 'jump'
  | 'utility'
  | 'milk'
  | 'show'

interface Spec {
  id: string
  name: string
  sex: Sex
  group: Group
  breed: string
  discipline: string
  category: string
  coat: string
  age: number
  height: number
  origin: string
  stud: string
  place: string
  genes: string[]
}

const GENE_LABEL: Record<string, string> = {
  'g-sprint': '疾风肌核',
  'g-mstnt': '长程肌核',
  'g-pdk4': '脂氧开关',
  'g-o2': '瀚海氧脉',
  'g-winter': '慢肌织网',
  'g-mir': '慢肌微调',
  'g-gait': '对侧走韵',
  'g-stride': '阔步覆盖',
  'g-frame': '轩昂体尺',
  'g-zfat': '体高锚点',
  'g-fiber': '雷霆快肌',
  'g-mylk2': '肌丝轻链',
  'g-g6pc': '糖原调动',
  'g-hoof': '磷酸肌能',
  'g-ckmt': '线粒肌能',
  'g-lactate': '乳酸阈值',
  'g-acss': '乙酸供能',
  'g-acn': '乙酸代谢',
  'g-cox': '细胞色素',
  'g-foxo': '代谢节制',
  'g-trap': '线粒体应激',
  'g-slc25': '尿素循环',
  'g-prkg': '血管张力',
  'g-hdac': '训练适应',
  'g-ktn': '肌节连结',
  'g-ntm': '神经黏附',
  'g-synd': '突触分化',
  'g-sgcd': '肌膜稳定',
  'g-thsd': '运动体轴',
  'g-opcml': '协同神经',
  'g-cntn': '肢体协同',
  'g-nipa': '神经发育',
  'g-dcc': '奖赏成熟',
  'g-shank': '名次突触',
  'g-isca': '铁硫组装',
  'g-night': '兴奋稳定',
  'g-foxp': '动作学习',
  'g-lasp': '骨架衔接',
  'g-joint': '关节润泽',
  'g-bone': '铁蹄骨相',
  'g-tendon': '流云腱弹',
  'g-recover': '回春酶盾',
  'g-guard': '草原卫戍',
  'g-heart': '天驷心泵',
  'g-mind': '静岳神经',
  'g-sheen': '汗血金辉',
  'g-mc1r': '栗毛延伸',
  'g-milk': '乳白乳糖',
  'g-dam': '酪乳κ链',
  'g-csn': '酪乳丰度',
  'g-ltf': '乳铁护卫',
  'g-dgat': '乳脂合成',
  'g-lep': '能量平衡',
  'g-ppara': '脂氧受体',
  'g-vegf': '微血管网',
  'g-hif': '低氧应答',
  'g-ampd': '疲劳门槛',
  'g-tnnc': '快肌钙调',
  'g-myod': '成肌开关',
  'g-ghr': '生长激素',
  'g-igf2': '生长印记',
  'g-slc6': '血清素转运',
  'g-comt': '应激代谢',
  'g-nos': '血管舒张',
  'g-aqp': '肌内水分',
  'g-kit': '白斑位点',
  'g-cream': '奶油毛色',
  'g-gray': '青毛灰变',
  'g-scd': '乳脂去饱和',
}

const HEIGHT_RANGE: Record<string, [number, number]> = {
  蒙古马: [134, 150],
  三河马: [146, 162],
  纯血马: [156, 172],
  温血马: [162, 174],
  阿拉伯马: [145, 156],
  夸特马: [148, 162],
  阿哈尔捷金马: [148, 162],
  乌珠穆沁走马: [138, 152],
  百岔铁蹄马: [140, 154],
}

function spec(
  id: string,
  name: string,
  sex: Sex,
  group: Group,
  breed: string,
  discipline: string,
  category: string,
  coat: string,
  age: number,
  height: number,
  origin: string,
  stud: string,
  place: string,
  genes: string[],
): Spec {
  return { id, name, sex, group, breed, discipline, category, coat, age, height, origin, stud, place, genes }
}

const wave = buildDenseWave()
const wave2 = buildSecondWave()

const SPECS: Spec[] = [
  spec('h-beiji', '北戟', '公马', 'short', '纯血马', '平地短途', '赛马', '骝毛', 6, 164, '呼和浩特市', '呼和浩特赛马场', '呼和浩特', ['g-sprint', 'g-fiber', 'g-mind', 'g-recover']),
  spec('h-qingbiao', '青骠', '公马', 'short', '纯血马', '平地短途', '赛马', '黑骝', 5, 161, '包头市', '包头黄河马术园', '包头', ['g-sprint', 'g-fiber', 'g-mind', 'g-tendon']),
  spec('h-liefeng', '烈风', '公马', 'short', '阿拉伯马', '平地短途', '赛马', '黑骝', 7, 152, '巴彦淖尔市', '河套阿拉伯马场', '巴彦淖尔', ['g-sprint', 'g-fiber', 'g-sheen', 'g-mind']),
  spec('h-zhuri', '追日', '公马', 'mid', '纯血马', '平地中距离', '赛马', '栗毛', 7, 168, '呼和浩特市', '呼和浩特赛马场', '呼和浩特', ['g-sprint', 'g-o2', 'g-lactate', 'g-heart']),
  spec('h-zidian', '紫电', '公马', 'mid', '纯血马', '平地中距离', '赛马', '青毛', 6, 166, '包头市', '包头黄河马术园', '包头', ['g-o2', 'g-heart', 'g-lactate', 'g-stride']),
  spec('h-jinghong', '惊鸿', '公马', 'barrel', '夸特马', '绕桶速度赛', '赛马', '栗毛', 6, 154, '鄂尔多斯市', '鄂尔多斯西部马术俱乐部', '鄂尔多斯', ['g-sprint', 'g-fiber', 'g-tendon', 'g-mind']),
  spec('h-wulan', '乌兰', '公马', 'trad', '蒙古马', '传统赛马', '赛马', '骝毛', 8, 144, '锡林郭勒盟', '东乌珠穆沁旗牧户联营马群', '东乌旗', ['g-sprint', 'g-o2', 'g-heart', 'g-guard']),
  spec('h-hari', '哈日', '公马', 'trad', '蒙古马', '传统赛马', '赛马', '青毛', 9, 142, '呼伦贝尔市', '新巴尔虎右旗牧户马群', '新右旗', ['g-o2', 'g-heart', 'g-guard', 'g-winter']),
  spec('h-aoyun', '敖云', '公马', 'trad', '蒙古马', '传统赛马', '赛马', '黑毛', 7, 140, '鄂尔多斯市', '鄂托克旗牧马点', '鄂托克旗', ['g-sprint', 'g-heart', 'g-guard', 'g-lactate']),
  spec('h-mingdi', '鸣镝', '公马', 'trad', '蒙古马', '传统赛马', '赛马', '栗毛', 8, 143, '赤峰市', '克什克腾旗牧户马群', '克什克腾', ['g-sprint', 'g-o2', 'g-heart', 'g-winter']),
  spec('h-temur', '特木尔', '公马', 'endurance', '蒙古马', '草原耐力', '赛马', '骝毛', 11, 146, '锡林郭勒盟', '锡林浩特耐力马场', '锡林浩特', ['g-o2', 'g-heart', 'g-winter', 'g-hoof']),
  spec('h-baoyin', '宝音', '公马', 'endurance', '蒙古马', '草原耐力', '赛马', '青毛', 10, 141, '兴安盟', '阿尔山牧户马群', '阿尔山', ['g-o2', 'g-heart', 'g-guard', 'g-recover']),
  spec('h-nashun', '那顺', '公马', 'endurance', '蒙古马', '草原耐力', '赛马', '栗毛', 12, 138, '阿拉善盟', '阿拉善左旗牧户马群', '阿左旗', ['g-o2', 'g-heart', 'g-winter', 'g-night']),
  spec('h-shazhou', '沙舟', '公马', 'endurance', '蒙古马', '草原耐力', '赛马', '兔褐', 9, 140, '巴彦淖尔市', '乌拉特后旗牧户马群', '乌后旗', ['g-heart', 'g-guard', 'g-hoof', 'g-joint']),
  spec('h-chagan', '查干', '公马', 'gait', '乌珠穆沁走马', '传统走马', '赛马', '青白', 8, 146, '锡林郭勒盟', '东乌珠穆沁旗走马户', '东乌旗', ['g-gait', 'g-mind', 'g-hoof', 'g-night']),
  spec('h-gangsu', '钢苏', '公马', 'gait', '百岔铁蹄马', '传统走马', '赛马', '黑毛', 7, 148, '赤峰市', '克什克腾旗百岔马保种户', '克什克腾', ['g-gait', 'g-mind', 'g-tendon', 'g-hoof']),
  spec('h-chaoke', '朝克', '公马', 'gait', '乌珠穆沁走马', '传统走马', '赛马', '骝毛', 6, 144, '锡林郭勒盟', '西乌珠穆沁旗走马户', '西乌旗', ['g-gait', 'g-hoof', 'g-night', 'g-bone']),
  spec('h-yuanshan', '远山', '公马', 'jump', '温血马', '场地障碍', '赛马', '骝毛', 8, 170, '通辽市', '通辽马术训练中心', '通辽', ['g-tendon', 'g-bone', 'g-frame', 'g-joint']),
  spec('h-shuangren', '霜刃', '公马', 'jump', '温血马', '场地障碍', '赛马', '青毛', 7, 172, '呼和浩特市', '呼和浩特马术公园', '呼和浩特', ['g-tendon', 'g-frame', 'g-stride', 'g-joint']),
  spec('h-baishi', '白狮', '公马', 'jump', '温血马', '场地障碍', '赛马', '栗毛', 9, 168, '赤峰市', '赤峰马术俱乐部', '赤峰', ['g-bone', 'g-frame', 'g-joint', 'g-mind']),
  spec('h-jinan', '金鞍', '公马', 'utility', '三河马', '挽乘兼用', '役用马', '骝毛', 8, 156, '呼伦贝尔市', '额尔古纳三河马场', '额尔古纳', ['g-bone', 'g-frame', 'g-heart', 'g-hoof']),
  spec('h-hehe', '黑河', '公马', 'utility', '三河马', '挽乘兼用', '役用马', '黑毛', 9, 154, '兴安盟', '扎赉特旗役用马户', '扎赉特旗', ['g-frame', 'g-heart', 'g-hoof', 'g-guard']),
  spec('h-jinbo', '金波', '公马', 'show', '阿哈尔捷金马', '盛装展示', '礼仪马', '金银棕', 7, 158, '呼和浩特市', '敕勒川马术俱乐部', '呼和浩特', ['g-sheen', 'g-frame', 'g-mind', 'g-stride']),
  spec('h-liujin', '流金', '公马', 'show', '阿拉伯马', '盛装展示', '礼仪马', '骝毛', 6, 153, '鄂尔多斯市', '康巴什马术园', '鄂尔多斯', ['g-sheen', 'g-mind', 'g-stride', 'g-tendon']),

  spec('h-shiguang', '拾光', '母马', 'short', '纯血马', '平地短途', '赛马', '栗毛', 5, 160, '呼和浩特市', '呼和浩特赛马场', '呼和浩特', ['g-sprint', 'g-fiber', 'g-mind', 'g-recover']),
  spec('h-zhaoye', '照夜', '母马', 'short', '纯血马', '平地短途', '赛马', '黑毛', 6, 162, '包头市', '包头黄河马术园', '包头', ['g-sprint', 'g-fiber', 'g-mind', 'g-tendon']),
  spec('h-shuying', '疏影', '母马', 'short', '阿拉伯马', '平地短途', '赛马', '骝毛', 6, 150, '阿拉善盟', '阿拉善汗血马苑', '阿左旗', ['g-sprint', 'g-fiber', 'g-sheen', 'g-mind']),
  spec('h-huanyue', '浣月', '母马', 'short', '阿拉伯马', '平地短途', '赛马', '银骢', 5, 148, '巴彦淖尔市', '河套阿拉伯马场', '巴彦淖尔', ['g-sprint', 'g-fiber', 'g-tendon', 'g-sheen']),
  spec('h-qingshang', '清商', '母马', 'mid', '纯血马', '平地中距离', '赛马', '栗毛', 7, 164, '锡林郭勒盟', '锡林浩特赛马训练点', '锡林浩特', ['g-sprint', 'g-o2', 'g-lactate', 'g-heart']),
  spec('h-xiaoman', '小满', '母马', 'mid', '纯血马', '平地中距离', '赛马', '骝毛', 6, 163, '呼和浩特市', '呼和浩特赛马场', '呼和浩特', ['g-o2', 'g-heart', 'g-lactate', 'g-stride']),
  spec('h-qinghe', '清河', '母马', 'short', '阿拉伯马', '平地短途', '赛马', '栗毛', 5, 151, '鄂尔多斯市', '康巴什马术园', '鄂尔多斯', ['g-sprint', 'g-fiber', 'g-mind', 'g-sheen']),
  spec('h-suying', '素影', '母马', 'show', '阿哈尔捷金马', '盛装展示', '礼仪马', '金银棕', 7, 158, '呼和浩特市', '呼和浩特礼仪马苑', '呼和浩特', ['g-sheen', 'g-frame', 'g-mind', 'g-stride']),
  spec('h-jinduan', '锦缎', '母马', 'show', '阿拉伯马', '盛装展示', '礼仪马', '骝毛', 6, 152, '鄂尔多斯市', '康巴什马术园', '鄂尔多斯', ['g-sheen', 'g-mind', 'g-stride', 'g-tendon']),
  spec('h-liusu', '流苏', '母马', 'show', '阿哈尔捷金马', '盛装展示', '礼仪马', '金银棕', 8, 160, '呼和浩特市', '敕勒川马术俱乐部', '呼和浩特', ['g-sheen', 'g-frame', 'g-mind', 'g-recover']),
  spec('h-yinchuan', '银川', '母马', 'endurance', '蒙古马', '草原耐力', '赛马', '青毛', 9, 142, '锡林郭勒盟', '阿巴嘎旗牧户马群', '阿巴嘎旗', ['g-o2', 'g-heart', 'g-winter', 'g-hoof']),
  spec('h-tingfeng', '听风', '母马', 'endurance', '蒙古马', '草原耐力', '赛马', '骝毛', 8, 140, '兴安盟', '科右前旗牧户马群', '科右前旗', ['g-o2', 'g-heart', 'g-guard', 'g-recover']),
  spec('h-guimu', '归牧', '母马', 'endurance', '蒙古马', '草原耐力', '赛马', '栗毛', 10, 144, '呼伦贝尔市', '陈巴尔虎旗牧户马群', '陈旗', ['g-o2', 'g-heart', 'g-winter', 'g-night']),
  spec('h-baiwei', '白苇', '母马', 'endurance', '蒙古马', '草原耐力', '赛马', '白青', 11, 136, '阿拉善盟', '额济纳旗牧户马群', '额济纳', ['g-heart', 'g-guard', 'g-hoof', 'g-joint']),
  spec('h-wanchao', '晚潮', '母马', 'endurance', '蒙古马', '草原耐力', '赛马', '青毛', 8, 139, '巴彦淖尔市', '乌拉特中旗牧户马群', '乌中旗', ['g-o2', 'g-heart', 'g-guard', 'g-winter']),
  spec('h-yuanxi', '远溪', '母马', 'endurance', '蒙古马', '草原耐力', '赛马', '青毛', 9, 141, '锡林郭勒盟', '苏尼特右旗牧户马群', '西苏旗', ['g-o2', 'g-heart', 'g-hoof', 'g-recover']),
  spec('h-songsha', '松沙', '母马', 'endurance', '蒙古马', '草原耐力', '赛马', '兔褐', 10, 137, '阿拉善盟', '阿拉善右旗牧户马群', '阿右旗', ['g-heart', 'g-guard', 'g-winter', 'g-hoof']),
  spec('h-ruanbu', '软步', '母马', 'gait', '乌珠穆沁走马', '传统走马', '赛马', '青毛', 7, 145, '锡林郭勒盟', '东乌珠穆沁旗走马户', '东乌旗', ['g-gait', 'g-mind', 'g-hoof', 'g-night']),
  spec('h-xile', '细勒', '母马', 'gait', '百岔铁蹄马', '传统走马', '赛马', '黑毛', 6, 146, '赤峰市', '克什克腾旗百岔马保种户', '克什克腾', ['g-gait', 'g-mind', 'g-tendon', 'g-hoof']),
  spec('h-tage', '踏歌', '母马', 'gait', '乌珠穆沁走马', '传统走马', '赛马', '骝毛', 8, 143, '锡林郭勒盟', '西乌珠穆沁旗走马户', '西乌旗', ['g-gait', 'g-hoof', 'g-night', 'g-bone']),
  spec('h-xiuchun', '绣春', '母马', 'gait', '乌珠穆沁走马', '传统走马', '赛马', '栗毛', 5, 141, '锡林郭勒盟', '阿巴嘎旗走马户', '阿巴嘎旗', ['g-gait', 'g-mind', 'g-hoof', 'g-tendon']),
  spec('h-jinlv', '金缕', '母马', 'jump', '温血马', '场地障碍', '赛马', '栗毛', 7, 166, '通辽市', '通辽马术训练中心', '通辽', ['g-tendon', 'g-bone', 'g-frame', 'g-joint']),
  spec('h-lingbo', '凌波', '母马', 'jump', '温血马', '场地障碍', '赛马', '骝毛', 8, 168, '赤峰市', '赤峰马术俱乐部', '赤峰', ['g-tendon', 'g-frame', 'g-stride', 'g-joint']),
  spec('h-feibai', '飞白', '母马', 'jump', '温血马', '场地障碍', '赛马', '青白', 6, 165, '呼和浩特市', '呼和浩特马术公园', '呼和浩特', ['g-bone', 'g-frame', 'g-joint', 'g-mind']),
  spec('h-ruquan', '乳泉', '母马', 'milk', '蒙古马', '乳用性能', '乳用马', '青毛', 8, 140, '锡林郭勒盟', '正蓝旗马奶合作社', '正蓝旗', ['g-milk', 'g-dam', 'g-guard', 'g-frame']),
  spec('h-ganlin', '甘霖', '母马', 'milk', '蒙古马', '乳用性能', '乳用马', '栗毛', 9, 142, '呼伦贝尔市', '新巴尔虎左旗马奶户', '新左旗', ['g-milk', 'g-dam', 'g-winter', 'g-heart']),
  spec('h-chenlu', '晨露', '母马', 'milk', '三河马', '乳用性能', '乳用马', '骝毛', 7, 152, '呼伦贝尔市', '额尔古纳三河马场', '额尔古纳', ['g-milk', 'g-dam', 'g-guard', 'g-bone']),
  spec('h-nuanzhang', '暖帐', '母马', 'milk', '蒙古马', '乳用性能', '乳用马', '青白', 10, 138, '锡林郭勒盟', '东乌珠穆沁旗牧户', '东乌旗', ['g-milk', 'g-dam', 'g-winter', 'g-frame']),
  spec('h-chili', '赤骊', '母马', 'trad', '蒙古马', '传统赛马', '赛马', '栗毛', 7, 141, '鄂尔多斯市', '伊金霍洛旗牧户马群', '伊金霍洛', ['g-sprint', 'g-o2', 'g-heart', 'g-guard']),
  spec('h-qingluan', '青鸾', '母马', 'trad', '蒙古马', '传统赛马', '赛马', '青毛', 8, 143, '赤峰市', '阿鲁科尔沁旗牧户马群', '阿鲁旗', ['g-o2', 'g-heart', 'g-guard', 'g-winter']),
  spec('h3-poxiao', '破晓', '公马', 'short', '纯血马', '平地短途', '赛马', '骝毛', 6, 165, '呼和浩特市', '呼和浩特赛马场', '呼和浩特', ['g-sprint', 'g-fiber', 'g-tnnc', 'g-myod']),
  spec('h3-zhufeng', '逐风', '公马', 'short', '纯血马', '平地短途', '赛马', '栗毛', 5, 162, '包头市', '包头黄河马术园', '包头', ['g-sprint', 'g-tnnc', 'g-ampd', 'g-mind']),
  spec('h3-chijiang', '赤缰', '公马', 'short', '阿拉伯马', '平地短途', '赛马', '黑骝', 7, 151, '鄂尔多斯市', '康巴什马术园', '鄂尔多斯', ['g-sprint', 'g-fiber', 'g-tnnc', 'g-sheen']),
  spec('h3-xianri', '衔日', '公马', 'mid', '纯血马', '平地中距离', '赛马', '青毛', 7, 169, '呼和浩特市', '呼和浩特赛马场', '呼和浩特', ['g-pdk4', 'g-mstnt', 'g-ppara', 'g-vegf', 'g-gray']),
  spec('h3-pingchuan', '平川', '公马', 'mid', '纯血马', '平地中距离', '赛马', '骝毛', 8, 167, '锡林郭勒盟', '锡林浩特赛马训练点', '锡林浩特', ['g-mstnt', 'g-ppara', 'g-lactate', 'g-heart']),
  spec('h3-shantong', '闪桶', '公马', 'barrel', '夸特马', '绕桶速度赛', '赛马', '栗毛', 6, 155, '鄂尔多斯市', '鄂尔多斯西部马术俱乐部', '鄂尔多斯', ['g-sprint', 'g-fiber', 'g-tnnc', 'g-ampd']),
  spec('h3-zhexian', '折线', '公马', 'barrel', '夸特马', '绕桶速度赛', '赛马', '骝毛', 5, 152, '巴彦淖尔市', '河套速度马场', '巴彦淖尔', ['g-sprint', 'g-tnnc', 'g-ampd', 'g-mind']),
  spec('h3-batu', '巴图', '公马', 'trad', '蒙古马', '传统赛马', '赛马', '骝毛', 8, 145, '锡林郭勒盟', '西乌珠穆沁旗牧户马群', '西乌旗', ['g-mstnt', 'g-o2', 'g-hif', 'g-nos']),
  spec('h3-huhe', '呼和', '公马', 'trad', '蒙古马', '传统赛马', '赛马', '青毛', 9, 142, '呼伦贝尔市', '陈巴尔虎旗牧户马群', '陈旗', ['g-o2', 'g-hif', 'g-heart', 'g-guard', 'g-gray']),
  spec('h3-ala', '阿拉', '公马', 'trad', '蒙古马', '传统赛马', '赛马', '栗毛', 7, 140, '赤峰市', '阿鲁科尔沁旗牧户马群', '阿鲁旗', ['g-mstnt', 'g-hif', 'g-nos', 'g-winter']),
  spec('h3-nari', '那日', '公马', 'trad', '蒙古马', '传统赛马', '赛马', '黑毛', 10, 143, '兴安盟', '科右中旗牧户马群', '科右中旗', ['g-o2', 'g-heart', 'g-hif', 'g-guard']),
  spec('h3-changge', '长歌', '公马', 'endurance', '蒙古马', '草原耐力', '赛马', '骝毛', 11, 145, '锡林郭勒盟', '苏尼特左旗牧户马群', '东苏旗', ['g-ppara', 'g-hif', 'g-vegf', 'g-aqp']),
  spec('h3-muye', '牧野', '公马', 'endurance', '蒙古马', '草原耐力', '赛马', '青毛', 10, 141, '呼伦贝尔市', '鄂温克旗牧户马群', '鄂温克', ['g-ppara', 'g-vegf', 'g-nos', 'g-winter', 'g-gray']),
  spec('h3-shuofeng', '朔风', '公马', 'endurance', '蒙古马', '草原耐力', '赛马', '兔褐', 12, 138, '阿拉善盟', '阿拉善右旗牧户马群', '阿右旗', ['g-hif', 'g-aqp', 'g-heart', 'g-guard']),
  spec('h3-qingyuan', '青原', '公马', 'endurance', '蒙古马', '草原耐力', '赛马', '青毛', 9, 144, '兴安盟', '阿尔山牧户马群', '阿尔山', ['g-ppara', 'g-vegf', 'g-o2', 'g-winter']),
  spec('h3-buyun', '步云', '公马', 'gait', '乌珠穆沁走马', '传统走马', '赛马', '青白', 8, 147, '锡林郭勒盟', '东乌珠穆沁旗走马户', '东乌旗', ['g-gait', 'g-mind', 'g-slc6', 'g-hoof']),
  spec('h3-duiwu', '对舞', '公马', 'gait', '乌珠穆沁走马', '传统走马', '赛马', '骝毛', 7, 144, '锡林郭勒盟', '西乌珠穆沁旗走马户', '西乌旗', ['g-gait', 'g-slc6', 'g-comt', 'g-mind']),
  spec('h3-yinling', '银铃', '公马', 'gait', '百岔铁蹄马', '传统走马', '赛马', '黑毛', 6, 146, '赤峰市', '克什克腾旗百岔马保种户', '克什克腾', ['g-gait', 'g-comt', 'g-hoof', 'g-tendon']),
  spec('h3-yueling', '越岭', '公马', 'jump', '温血马', '场地障碍', '赛马', '骝毛', 8, 171, '通辽市', '通辽马术训练中心', '通辽', ['g-tendon', 'g-frame', 'g-ghr', 'g-joint']),
  spec('h3-tengkong', '腾空', '公马', 'jump', '温血马', '场地障碍', '赛马', '栗毛', 7, 169, '赤峰市', '赤峰马术俱乐部', '赤峰', ['g-frame', 'g-ghr', 'g-igf2', 'g-bone']),
  spec('h3-yuexi', '跃溪', '公马', 'jump', '温血马', '场地障碍', '赛马', '青毛', 9, 167, '呼和浩特市', '呼和浩特马术公园', '呼和浩特', ['g-tendon', 'g-igf2', 'g-joint', 'g-mind']),
  spec('h3-yuanmen', '辕门', '公马', 'utility', '三河马', '挽乘兼用', '役用马', '骝毛', 8, 157, '呼伦贝尔市', '额尔古纳三河马场', '额尔古纳', ['g-ghr', 'g-frame', 'g-bone', 'g-heart']),
  spec('h3-taojiang', '套缰', '公马', 'utility', '三河马', '挽乘兼用', '役用马', '黑毛', 9, 154, '兴安盟', '扎赉特旗役用马户', '扎赉特旗', ['g-ghr', 'g-igf2', 'g-hoof', 'g-frame']),
  spec('h3-wanche', '挽车', '公马', 'utility', '三河马', '挽乘兼用', '役用马', '青毛', 10, 155, '呼伦贝尔市', '陈巴尔虎旗三河马户', '陈旗', ['g-frame', 'g-ghr', 'g-bone', 'g-heart']),
  spec('h3-jinan2', '锦鞍', '公马', 'show', '阿哈尔捷金马', '盛装展示', '礼仪马', '金银棕', 7, 159, '呼和浩特市', '敕勒川马术俱乐部', '呼和浩特', ['g-sheen', 'g-cream', 'g-frame', 'g-mind']),
  spec('h3-jinpei', '金辔', '公马', 'show', '阿拉伯马', '盛装展示', '礼仪马', '银骢', 6, 153, '鄂尔多斯市', '康巴什马术园', '鄂尔多斯', ['g-sheen', 'g-cream', 'g-stride', 'g-mind']),
  spec('h3-xiaoyue', '晓月', '母马', 'short', '纯血马', '平地短途', '赛马', '栗毛', 5, 160, '呼和浩特市', '呼和浩特赛马场', '呼和浩特', ['g-sprint', 'g-fiber', 'g-tnnc', 'g-mind']),
  spec('h3-qingchen', '轻尘', '母马', 'short', '纯血马', '平地短途', '赛马', '骝毛', 6, 161, '包头市', '包头黄河马术园', '包头', ['g-sprint', 'g-tnnc', 'g-ampd', 'g-recover']),
  spec('h3-chenxing', '晨星', '母马', 'short', '阿拉伯马', '平地短途', '赛马', '黑骝', 5, 149, '阿拉善盟', '阿拉善汗血马苑', '阿左旗', ['g-sprint', 'g-fiber', 'g-tnnc', 'g-sheen']),
  spec('h3-chengkong', '澄空', '母马', 'mid', '纯血马', '平地中距离', '赛马', '青毛', 7, 165, '呼和浩特市', '呼和浩特赛马场', '呼和浩特', ['g-pdk4', 'g-ppara', 'g-vegf', 'g-heart', 'g-gray']),
  spec('h3-yuandeng', '远灯', '母马', 'mid', '纯血马', '平地中距离', '赛马', '栗毛', 6, 163, '锡林郭勒盟', '锡林浩特赛马训练点', '锡林浩特', ['g-mstnt', 'g-ppara', 'g-lactate', 'g-o2']),
  spec('h3-raohua', '绕花', '母马', 'barrel', '夸特马', '绕桶速度赛', '赛马', '栗毛', 5, 150, '鄂尔多斯市', '鄂尔多斯西部马术俱乐部', '鄂尔多斯', ['g-sprint', 'g-tnnc', 'g-ampd', 'g-mind']),
  spec('h3-jixian', '急弦', '母马', 'barrel', '夸特马', '绕桶速度赛', '赛马', '骝毛', 6, 153, '巴彦淖尔市', '河套速度马场', '巴彦淖尔', ['g-fiber', 'g-tnnc', 'g-ampd', 'g-tendon']),
  spec('h3-saren', '萨仁', '母马', 'trad', '蒙古马', '传统赛马', '赛马', '骝毛', 8, 142, '锡林郭勒盟', '东乌珠穆沁旗牧户马群', '东乌旗', ['g-mstnt', 'g-o2', 'g-hif', 'g-guard']),
  spec('h3-naren', '娜仁', '母马', 'trad', '蒙古马', '传统赛马', '赛马', '青毛', 7, 140, '呼伦贝尔市', '新巴尔虎左旗牧户马群', '新左旗', ['g-o2', 'g-hif', 'g-nos', 'g-heart']),
  spec('h3-suri', '苏日', '母马', 'trad', '蒙古马', '传统赛马', '赛马', '栗毛', 9, 143, '赤峰市', '巴林右旗牧户马群', '巴林右旗', ['g-mstnt', 'g-hif', 'g-winter', 'g-guard']),
  spec('h3-wuyun', '乌云', '母马', 'trad', '蒙古马', '传统赛马', '赛马', '黑毛', 8, 141, '兴安盟', '科右前旗牧户马群', '科右前旗', ['g-o2', 'g-nos', 'g-heart', 'g-winter']),
  spec('h3-qiucao', '秋草', '母马', 'endurance', '蒙古马', '草原耐力', '赛马', '青毛', 10, 140, '锡林郭勒盟', '阿巴嘎旗牧户马群', '阿巴嘎旗', ['g-ppara', 'g-hif', 'g-vegf', 'g-winter']),
  spec('h3-yuanpo', '远坡', '母马', 'endurance', '蒙古马', '草原耐力', '赛马', '骝毛', 9, 142, '兴安盟', '扎赉特旗牧户马群', '扎赉特旗', ['g-ppara', 'g-aqp', 'g-nos', 'g-heart']),
  spec('h3-baiyuan', '白原', '母马', 'endurance', '蒙古马', '草原耐力', '赛马', '白青', 11, 137, '阿拉善盟', '额济纳旗牧户马群', '额济纳', ['g-hif', 'g-aqp', 'g-guard', 'g-winter']),
  spec('h3-manxi', '慢溪', '母马', 'endurance', '蒙古马', '草原耐力', '赛马', '青毛', 8, 139, '巴彦淖尔市', '乌拉特中旗牧户马群', '乌中旗', ['g-ppara', 'g-vegf', 'g-o2', 'g-hoof']),
  spec('h3-xibu', '细步', '母马', 'gait', '乌珠穆沁走马', '传统走马', '赛马', '青毛', 7, 143, '锡林郭勒盟', '东乌珠穆沁旗走马户', '东乌旗', ['g-gait', 'g-slc6', 'g-mind', 'g-hoof']),
  spec('h3-yunti', '匀蹄', '母马', 'gait', '百岔铁蹄马', '传统走马', '赛马', '黑毛', 6, 145, '赤峰市', '克什克腾旗百岔马保种户', '克什克腾', ['g-gait', 'g-comt', 'g-hoof', 'g-tendon']),
  spec('h3-ruanchen', '软尘', '母马', 'gait', '乌珠穆沁走马', '传统走马', '赛马', '栗毛', 8, 142, '锡林郭勒盟', '阿巴嘎旗走马户', '阿巴嘎旗', ['g-gait', 'g-slc6', 'g-comt', 'g-mind']),
  spec('h3-qingyue', '轻跃', '母马', 'jump', '温血马', '场地障碍', '赛马', '骝毛', 7, 166, '通辽市', '通辽马术训练中心', '通辽', ['g-tendon', 'g-ghr', 'g-frame', 'g-joint']),
  spec('h3-guolan', '过栏', '母马', 'jump', '温血马', '场地障碍', '赛马', '栗毛', 8, 168, '赤峰市', '赤峰马术俱乐部', '赤峰', ['g-frame', 'g-ghr', 'g-igf2', 'g-bone']),
  spec('h3-shiji', '拾级', '母马', 'jump', '温血马', '场地障碍', '赛马', '青毛', 6, 165, '呼和浩特市', '呼和浩特马术公园', '呼和浩特', ['g-tendon', 'g-igf2', 'g-joint', 'g-mind']),
  spec('h3-ruxi', '乳溪', '母马', 'milk', '蒙古马', '乳用性能', '乳用马', '青毛', 8, 139, '锡林郭勒盟', '正镶白旗马奶合作社', '正镶白旗', ['g-milk', 'g-dam', 'g-scd', 'g-frame']),
  spec('h3-ganquan', '甘泉', '母马', 'milk', '蒙古马', '乳用性能', '乳用马', '栗毛', 9, 141, '呼伦贝尔市', '新巴尔虎右旗马奶户', '新右旗', ['g-milk', 'g-dam', 'g-scd', 'g-frame']),
  spec('h3-subai', '酥白', '母马', 'milk', '三河马', '乳用性能', '乳用马', '青白', 7, 151, '呼伦贝尔市', '额尔古纳三河马场', '额尔古纳', ['g-milk', 'g-dam', 'g-scd', 'g-frame']),
  spec('h3-duanguang', '缎光', '母马', 'show', '阿哈尔捷金马', '盛装展示', '礼仪马', '金银棕', 7, 157, '呼和浩特市', '呼和浩特礼仪马苑', '呼和浩特', ['g-sheen', 'g-cream', 'g-frame', 'g-mind']),
  spec('h3-jinbu', '金步', '母马', 'show', '阿拉伯马', '盛装展示', '礼仪马', '银骢', 6, 151, '鄂尔多斯市', '康巴什马术园', '鄂尔多斯', ['g-sheen', 'g-cream', 'g-kit', 'g-stride']),
  ...wave.specs,
  ...wave2.specs,
]

const PAIRS: [string, string][] = [
  ['h-beiji', 'h-shiguang'],
  ['h-beiji', 'h-zhaoye'],
  ['h-qingbiao', 'h-shuying'],
  ['h-qingbiao', 'h-huanyue'],
  ['h-liefeng', 'h-qinghe'],
  ['h-liefeng', 'h-zhaoye'],
  ['h-zhuri', 'h-qingshang'],
  ['h-zhuri', 'h-xiaoman'],
  ['h-zidian', 'h-xiaoman'],
  ['h-zidian', 'h-qingshang'],
  ['h-jinghong', 'h-huanyue'],
  ['h-jinghong', 'h-qinghe'],
  ['h-wulan', 'h-chili'],
  ['h-wulan', 'h-qingluan'],
  ['h-hari', 'h-chili'],
  ['h-hari', 'h-yinchuan'],
  ['h-aoyun', 'h-qingluan'],
  ['h-aoyun', 'h-tingfeng'],
  ['h-mingdi', 'h-guimu'],
  ['h-mingdi', 'h-baiwei'],
  ['h-temur', 'h-yinchuan'],
  ['h-temur', 'h-wanchao'],
  ['h-baoyin', 'h-tingfeng'],
  ['h-baoyin', 'h-wanchao'],
  ['h-nashun', 'h-baiwei'],
  ['h-nashun', 'h-guimu'],
  ['h-shazhou', 'h-yuanxi'],
  ['h-shazhou', 'h-songsha'],
  ['h-chagan', 'h-ruanbu'],
  ['h-chagan', 'h-tage'],
  ['h-gangsu', 'h-xile'],
  ['h-gangsu', 'h-xiuchun'],
  ['h-chaoke', 'h-ruanbu'],
  ['h-chaoke', 'h-xile'],
  ['h-yuanshan', 'h-jinlv'],
  ['h-yuanshan', 'h-lingbo'],
  ['h-shuangren', 'h-feibai'],
  ['h-shuangren', 'h-jinlv'],
  ['h-baishi', 'h-lingbo'],
  ['h-baishi', 'h-feibai'],
  ['h-jinan', 'h-chenlu'],
  ['h-jinan', 'h-ganlin'],
  ['h-hehe', 'h-ruquan'],
  ['h-hehe', 'h-nuanzhang'],
  ['h-jinbo', 'h-suying'],
  ['h-jinbo', 'h-liusu'],
  ['h-liujin', 'h-jinduan'],
  ['h-liujin', 'h-suying'],
  ['h3-poxiao', 'h3-xiaoyue'],
  ['h3-poxiao', 'h3-qingchen'],
  ['h3-zhufeng', 'h3-qingchen'],
  ['h3-zhufeng', 'h3-chenxing'],
  ['h3-chijiang', 'h3-chenxing'],
  ['h3-chijiang', 'h3-xiaoyue'],
  ['h3-xianri', 'h3-chengkong'],
  ['h3-xianri', 'h3-yuandeng'],
  ['h3-pingchuan', 'h3-yuandeng'],
  ['h3-pingchuan', 'h3-chengkong'],
  ['h3-shantong', 'h3-raohua'],
  ['h3-shantong', 'h3-jixian'],
  ['h3-zhexian', 'h3-jixian'],
  ['h3-zhexian', 'h3-raohua'],
  ['h3-batu', 'h3-saren'],
  ['h3-batu', 'h3-naren'],
  ['h3-huhe', 'h3-naren'],
  ['h3-huhe', 'h3-suri'],
  ['h3-ala', 'h3-suri'],
  ['h3-ala', 'h3-wuyun'],
  ['h3-nari', 'h3-wuyun'],
  ['h3-nari', 'h3-saren'],
  ['h3-changge', 'h3-qiucao'],
  ['h3-changge', 'h3-yuanpo'],
  ['h3-muye', 'h3-yuanpo'],
  ['h3-muye', 'h3-baiyuan'],
  ['h3-shuofeng', 'h3-baiyuan'],
  ['h3-shuofeng', 'h3-manxi'],
  ['h3-qingyuan', 'h3-manxi'],
  ['h3-qingyuan', 'h3-qiucao'],
  ['h3-buyun', 'h3-xibu'],
  ['h3-buyun', 'h3-ruanchen'],
  ['h3-duiwu', 'h3-ruanchen'],
  ['h3-duiwu', 'h3-yunti'],
  ['h3-yinling', 'h3-yunti'],
  ['h3-yinling', 'h3-xibu'],
  ['h3-yueling', 'h3-qingyue'],
  ['h3-yueling', 'h3-guolan'],
  ['h3-tengkong', 'h3-guolan'],
  ['h3-tengkong', 'h3-shiji'],
  ['h3-yuexi', 'h3-shiji'],
  ['h3-yuexi', 'h3-qingyue'],
  ['h3-yuanmen', 'h3-ruxi'],
  ['h3-yuanmen', 'h3-ganquan'],
  ['h3-taojiang', 'h3-ganquan'],
  ['h3-taojiang', 'h3-subai'],
  ['h3-wanche', 'h3-subai'],
  ['h3-wanche', 'h3-ruxi'],
  ['h3-jinan2', 'h3-duanguang'],
  ['h3-jinan2', 'h3-jinbu'],
  ['h3-jinpei', 'h3-jinbu'],
  ['h3-jinpei', 'h3-duanguang'],
  ...wave.pairs,
  ...wave2.pairs,
]

const NOTE: Record<string, (name: string, discipline: string) => string> = {
  'g-sprint': (n, d) => `${n}做${d}时后程还能再提一次速，不是只靠起跑把位置占住。`,
  'g-o2': (n, d) => `${n}在${d}的上坡和沙地段换气平稳，配速很少忽然乱掉。`,
  'g-bone': (n, d) => `${n}完成${d}后管骨和蹄系无明显发热，第二天快步仍然齐整。`,
  'g-heart': (n, d) =>
    /耐力|役用|挽|乳|走马|展示/.test(d)
      ? `${n}做完${d}后心率回落快，缓步一会儿就能接着走。`
      : `${n}在${d}后段心率回落快，冲刺之后很快能接着慢步。`,
  'g-tendon': (n, d) => `${n}做${d}时着地有弹性，连续转向或起跳后球节不发软。`,
  'g-mind': (n, d) => `${n}进入${d}场地后不盯着别的马，备鞍和入闸都比较安静。`,
  'g-gait': (n, d) => `${n}的${d}能维持对侧步，速度加上去也不轻易破成跑步。`,
  'g-recover': (n, d) => `${n}一天里若连着两场${d}，第二天清晨肌肉也不发硬。`,
  'g-guard': (n, d) => `${n}转场去参加${d}之后，食欲和被毛一两天内就能稳住。`,
  'g-frame': (n, d) => `${n}的体高和胸深够用，${d}里步幅和力量都不显小。`,
  'g-fiber': (n, d) => `${n}做${d}的启动很干净，前三步不拖，变向也不绕大圈。`,
  'g-sheen': (n, d) => `${n}出汗后被毛仍均匀，${d}出场时皮相亮，不像虚汗马。`,
  'g-winter': (n, d) => `${n}的慢肌比例更像耐力蒙古马，${d}后程不容易先垮掉。`,
  'g-hoof': (n, d) => `${n}做${d}时磷酸肌酸缓冲够用，反复发力后不容易一下子空掉。`,
  'g-stride': (n, d) => `${n}做${d}时单步覆盖够，同样步频下不容易缺步。`,
  'g-lactate': (n, d) => `${n}的${d}中后程还能守住配速，不是前半段就把劲用尽。`,
  'g-joint': (n, d) => `${n}连续完成${d}后，第二天关节不发僵，快步仍舒展。`,
  'g-dam': (n, d) => `${n}的κ-酪蛋白表达稳，${d}测定里乳蛋白不容易忽高忽低。`,
  'g-milk': (n, d) => `${n}的α-乳白蛋白和乳糖合成更稳，${d}期间奶量回落慢。`,
  'g-night': (n, d) => `${n}做${d}时神经兴奋收得住，启动快但不乱踩。`,
  'g-mstnt': (n, d) => `${n}的肌生成抑制素是耐力型，${d}比短途更合适。`,
  'g-pdk4': (n, d) => `${n}做${d}时更早改用脂肪酸供能，后程不容易断粮。`,
  'g-mir': (n, d) => `${n}的慢肌调节和耐力蒙古马一个方向，${d}能多守一段。`,
  'g-zfat': (n, d) => `${n}的体高上限清楚，${d}不显得骨架小。`,
  'g-mylk2': (n, d) => `${n}做${d}时肌丝收缩利落，前几步不拖。`,
  'g-g6pc': (n, d) => `${n}做高强度${d}时糖原调用更快。`,
  'g-ckmt': (n, d) => `${n}的有氧供能和${d}中段接得上，不是只靠冲刺。`,
  'g-acss': (n, d) => `${n}的长距离代谢更偏有氧，${d}后程还能守配速。`,
  'g-acn': (n, d) => `${n}做${d}时乙酸代谢这条路是加分项，不单独决定名次。`,
  'g-cox': (n, d) => `${n}的有氧呼吸链更跟得上${d}的持续输出。`,
  'g-foxo': (n, d) => `${n}做${d}会省着用力，不在前半段把劲用尽。`,
  'g-trap': (n, d) => `${n}连续做${d}之后，肌肉的应激小一些。`,
  'g-slc25': (n, d) => `${n}长时间做${d}时氮代谢更顺。`,
  'g-prkg': (n, d) => `${n}持续做${d}时血流调节更稳。`,
  'g-hdac': (n, d) => `${n}经过调教后，${d}的肌肉适应更快。`,
  'g-ktn': (n, d) => `${n}做${d}时肌节连接紧，高强度收缩不易散。`,
  'g-ntm': (n, d) => `${n}做${d}时神经和肌肉配合干净。`,
  'g-synd': (n, d) => `${n}学${d}的路线比较快，但不能单靠这一点预测赛绩。`,
  'g-sgcd': (n, d) => `${n}反复着地做${d}后，肌膜仍比较完整。`,
  'g-thsd': (n, d) => `${n}的体型和${d}能力是一起看的，不是只看毛色。`,
  'g-opcml': (n, d) => `${n}做${d}时肢体配合更整齐。`,
  'g-cntn': (n, d) => `${n}的${d}步态转换比较顺，四肢不容易各走各的。`,
  'g-nipa': (n, d) => `${n}在${d}上的神经发育标记只作候选，不代替赛程基因。`,
  'g-dcc': (n, d) => `${n}做${d}时注意力更能留在路线上。`,
  'g-shank': (n, d) => `${n}的${d}名次比较稳，但不保证每一场都是冠军。`,
  'g-isca': (n, d) => `${n}做${d}时线粒体组装更完整，适合把距离拉长。`,
  'g-foxp': (n, d) => `${n}记${d}的路线和口令比较牢。`,
  'g-lasp': (n, d) => `${n}做${d}时骨架衔接够用，步幅不发飘。`,
  'g-mc1r': (n, d) => `${n}的栗毛来自延伸位点，这只解释毛色，不解释${d}的名次。`,
  'g-csn': (n, d) => `${n}的αs1-酪蛋白有基础，${d}的乳蛋白更稳。`,
  'g-ltf': (n, d) => `${n}泌乳期乳铁蛋白更高，${d}期间乳汁保护更好。`,
  'g-dgat': (n, d) => `${n}的乳脂合成更稳，${d}测定里乳脂不容易大起大落。`,
  'g-lep': (n, d) => `${n}做${d}或带驹时不那么容易突然掉膘。`,
  'g-ppara': (n, d) => `${n}做${d}时脂肪酸氧化更跟得上，后程不容易断。`,
  'g-vegf': (n, d) => `${n}持续做${d}时肌肉供血更跟得上。`,
  'g-hif': (n, d) => `${n}在上坡和缺氧段做${d}，代谢切换比较稳。`,
  'g-ampd': (n, d) => `${n}反复加速做${d}后，不容易一下子没劲。`,
  'g-tnnc': (n, d) => `${n}做${d}的前几步收缩利落。`,
  'g-myod': (n, d) => `${n}调教之后，${d}需要的肌肉更跟得上。`,
  'g-ghr': (n, d) => `${n}的骨架够${d}用，胸深不显小。`,
  'g-igf2': (n, d) => `${n}幼驹期架子打开得整齐，${d}不显得发育晚。`,
  'g-slc6': (n, d) => `${n}做${d}时情绪稳，不容易被场地带跑。`,
  'g-comt': (n, d) => `${n}进${d}场地前不那么容易出虚汗。`,
  'g-nos': (n, d) => `${n}把${d}拉长时，配速段的血流更顺。`,
  'g-aqp': (n, d) => `${n}热天做${d}不太容易早早抽筋。`,
  'g-kit': (n, d) => `${n}身上的白斑来自白斑位点，这不解释${d}。`,
  'g-cream': (n, d) => `${n}的浅色被毛来自奶油稀释，和${d}的名次无关。`,
  'g-gray': (n, d) => `${n}会随年龄变灰，这只是毛色，不影响${d}。`,
  'g-scd': (n, d) => `${n}的乳脂组成比较稳，${d}测定不容易大起大落。`,
}

for (const g of [...MORE_GENES, ...NEXT_GENES]) {
  GENE_LABEL[g.id] = g.name
  NOTE[g.id] = (n, d) => `${n}做${d}时，${g.name}记在这份档案上。${g.effect}`
}

const RESULT_CYCLE = ['冠军', '亚军', '季军', '分组第一', '完赛前六']

function competitions(s: Spec, index: number): { event: string; result: string }[] {
  const at = (offset: number) => RESULT_CYCLE[(index + offset) % RESULT_CYCLE.length]
  if (s.group === 'milk') {
    return [
      { event: `${s.place}马奶测定`, result: index % 2 === 0 ? '高产组第一' : '高产组前三' },
      { event: '泌乳期体况评定', result: index % 3 === 0 ? '优良' : '良好' },
    ]
  }
  if (s.group === 'utility') {
    return [
      { event: `${s.place}役用性能测定`, result: index % 2 === 0 ? '一级' : '二级' },
      { event: '速步与挽力综合评定', result: '达标' },
    ]
  }
  if (s.group === 'show') {
    return [
      { event: `${s.place}马术展示`, result: index % 3 === 0 ? '展示组第一' : '展示组前三' },
      { event: '盛装步伐评定', result: '步态整齐' },
    ]
  }
  const rows: { event: string; result: string }[] = []
  if (s.group === 'short') {
    rows.push({ event: `${s.place}速度赛 1000米`, result: at(0) })
    rows.push({ event: `${s.place}速度赛 1200米`, result: at(2) })
  } else if (s.group === 'mid') {
    rows.push({ event: `${s.place}速度赛 1600米`, result: at(1) })
    rows.push({ event: `${s.place}速度赛 1800米`, result: at(3) })
  } else if (s.group === 'barrel') {
    rows.push({ event: `${s.place}绕桶公开赛`, result: at(0) })
    rows.push({ event: '盟市绕桶邀请赛', result: at(2) })
  } else if (s.group === 'trad') {
    rows.push({ event: `${s.place}那达慕传统赛马`, result: at(0) })
    rows.push({ event: `${s.place}草原速度赛 5000米`, result: at(2) })
  } else if (s.group === 'endurance') {
    rows.push({ event: `${s.place}耐力赛 40公里`, result: at(1) })
    rows.push({ event: `${s.place}耐力赛 60公里`, result: at(4) })
  } else if (s.group === 'gait') {
    rows.push({ event: `${s.place}走马赛`, result: at(0) })
    rows.push({ event: `${s.place}那达慕走马`, result: at(3) })
  } else {
    rows.push({ event: `${s.place}场地障碍 1.10米`, result: at(1) })
    rows.push({ event: `${s.place}场地障碍 1.20米`, result: at(3) })
  }
  if (s.age >= 8) {
    rows.push({ event: s.group === 'endurance' ? '跨盟耐力联赛' : '盟市成年马组', result: at(4) })
  }
  return rows
}

function achievements(s: Spec, rows: { result: string }[]): string[] {
  const best = rows[0]?.result ?? '完赛'
  const season =
    s.group === 'milk' || s.group === 'utility' || s.group === 'show'
      ? '档案测定记录完整'
      : s.age >= 8
        ? '成马连续参赛未停赛'
        : '年轻马赛季完赛完整'
  const trait: Record<Group, string> = {
    short: '闸前气质评定优良',
    mid: '中后程配速稳定',
    barrel: '绕桶转向少碰杆',
    trad: '那达慕末段仍有余速',
    endurance: '长距离后肢蹄完好',
    gait: '对侧步能持续不破步',
    jump: '障碍线路拒跳少',
    utility: '役用后恢复快',
    milk: '泌乳期体况稳定',
    show: '出场被毛与步态整齐',
  }
  return [`${s.place}${s.discipline}${best}`, trait[s.group], season]
}

function summaryOf(s: Spec, best: string): string {
  const role = s.sex === '公马' ? '种公马' : '基础母马'
  return `${s.origin}${s.breed}，主攻${s.discipline}，${s.age}岁，体高${s.height}厘米。场上突出成绩是${best}，可作${role}档案。`
}

function assertSpec(s: Spec) {
  const range = HEIGHT_RANGE[s.breed]
  if (!range) throw new Error(`未知品种 ${s.breed}`)
  if (s.height < range[0] || s.height > range[1]) throw new Error(`${s.name} 体高 ${s.height} 与 ${s.breed} 不符`)
  if (s.age < 4 || s.age > 14) throw new Error(`${s.name} 年龄不合理`)
  if (s.name.length > 4) throw new Error(`${s.name} 名字过长`)
  if (s.sex === '公马' && s.genes.includes('g-milk')) throw new Error(`${s.name} 公马不应带泌乳位点`)
  const milkOnly = ['g-milk', 'g-dam', 'g-csn', 'g-ltf', 'g-dgat', 'g-scd', 'g-csn2', 'g-lpl', 'g-fasn', 'g-prl', 'g-stat5', 'g-csn1s2', 'g-prlr', 'g-b4galt', 'g-abcg']
  if (s.group !== 'milk' && s.genes.some((id) => milkOnly.includes(id))) {
    throw new Error(`${s.name} 非乳用马不应带乳蛋白位点`)
  }
  if ((s.group === 'short' || s.group === 'barrel') && s.genes.includes('g-mstnt')) {
    throw new Error(`${s.name} 短途马不应标耐力型 MSTN`)
  }
  if (s.group === 'gait' && (s.genes.includes('g-sprint') || s.genes.includes('g-mstnt'))) {
    throw new Error(`${s.name} 走马不应标速度型肌核`)
  }
  if (s.group !== 'gait' && s.genes.includes('g-gait')) throw new Error(`${s.name} 非走马不应带对侧走韵`)
  if (s.group === 'gait' && !s.genes.includes('g-gait')) throw new Error(`${s.name} 走马应带对侧走韵`)
  if ((s.group === 'milk') !== s.genes.includes('g-milk')) throw new Error(`${s.name} 泌乳位点与用途不符`)
  for (const id of s.genes) {
    if (!GENE_LABEL[id]) throw new Error(`${s.name} 未知基因 ${id}`)
  }
}

const EXTRA_BY_GROUP: Record<Group, string[]> = {
  short: ['g-tnnc', 'g-myod', 'g-ampd', 'g-mylk2', 'g-g6pc', 'g-night', 'g-hdac', 'g-ktn', 'g-ntm', 'g-synd'],
  mid: ['g-ppara', 'g-vegf', 'g-pdk4', 'g-mstnt', 'g-ckmt', 'g-shank', 'g-cox', 'g-isca', 'g-lactate'],
  barrel: ['g-tnnc', 'g-ampd', 'g-mylk2', 'g-g6pc', 'g-night', 'g-hdac'],
  trad: ['g-hif', 'g-nos', 'g-mstnt', 'g-winter', 'g-cntn', 'g-dcc', 'g-foxp', 'g-nipa', 'g-lep'],
  endurance: ['g-ppara', 'g-hif', 'g-vegf', 'g-aqp', 'g-nos', 'g-mstnt', 'g-winter', 'g-pdk4', 'g-foxo', 'g-ckmt', 'g-acss', 'g-isca', 'g-mir', 'g-cox', 'g-acn', 'g-trap', 'g-slc25', 'g-prkg', 'g-lactate', 'g-lep'],
  gait: ['g-slc6', 'g-comt', 'g-cntn', 'g-opcml', 'g-dcc', 'g-nipa'],
  jump: ['g-ghr', 'g-igf2', 'g-thsd', 'g-zfat', 'g-opcml', 'g-shank', 'g-sgcd', 'g-lasp', 'g-joint'],
  utility: ['g-ghr', 'g-igf2', 'g-thsd', 'g-zfat', 'g-winter', 'g-lasp'],
  milk: ['g-scd', 'g-csn', 'g-ltf', 'g-dgat', 'g-lep'],
  show: ['g-cream', 'g-kit', 'g-zfat', 'g-opcml', 'g-thsd', 'g-mc1r'],
}

function extrasFor(group: Group, index: number): string[] {
  const pool = EXTRA_BY_GROUP[group]
  const take = Math.min(4, pool.length)
  const out: string[] = []
  for (let k = 0; k < take; k++) out.push(pool[(index + k) % pool.length]!)
  return [...new Set(out)]
}

function toHorse(s: Spec, index: number): HorseProfile {
  const genes = [...s.genes]
  for (const id of extrasFor(s.group, index)) {
    if (!genes.includes(id)) genes.push(id)
  }
  if (s.coat.includes('栗') && !genes.includes('g-mc1r')) genes.push('g-mc1r')
  const merged = { ...s, genes }
  assertSpec(merged)
  const rows = competitions(merged, index)
  const geneNotes: Record<string, string> = {}
  for (const id of genes) {
    const write = NOTE[id]
    geneNotes[id] = write ? write(s.name, s.discipline) : `${s.name}在${s.discipline}上携带${GENE_LABEL[id]}。`
  }
  return {
    id: s.id,
    name: s.name,
    sex: s.sex,
    category: s.category,
    breed: s.breed,
    discipline: s.discipline,
    coat: s.coat,
    age: `${s.age}岁`,
    height: `${s.height} cm`,
    origin: s.origin,
    stud: s.stud,
    geneIds: genes,
    geneNotes,
    competitions: rows,
    achievements: achievements(merged, rows),
    summary: summaryOf(merged, rows[0]?.result ?? '完赛'),
  }
}

const QUALITY: Record<Group, string[]> = {
  short: ['闸门启动快', '末段还能加速', '入闸后安静', '短途后恢复快', '前肢出发干净'],
  mid: ['中后程配速稳', '直道能再提一次', '上坡换气平', '中距离不太前空', '赛后心率回落快'],
  barrel: ['绕桶转向紧', '杆前减速干净', '启动不拖沓', '连续转向球节稳', '场地里不看别的马'],
  trad: ['五公里末段有余速', '转场后状态稳', '配速能守住', '沙土地不太掉速', '那达慕锣鼓下不炸'],
  endurance: ['长距离心肺稳', '冬毛季节少掉膘', '冻土路蹄匣完整', '第二天还能走', '换盟后食欲恢复快'],
  gait: ['对侧步能持续', '快步不破成跑步', '夜场步伐不乱', '蹄壁磨损慢', '入场不盯着别的马'],
  jump: ['起跳点稳定', '连续障碍后不发僵', '腾空步幅够', '拒跳少', '落地球节有弹性'],
  utility: ['套车后恢复快', '步幅和胸深够用', '役用肢蹄结实', '带驹时脾气稳', '转场不太掉膘'],
  milk: ['泌乳期体况稳', '带驹不炸群', '转场后奶量回落慢', '冬春少掉膘', '人靠近时安静'],
  show: ['被毛日照下发亮', '盛装步幅整齐', '出场不紧张', '步伐覆盖够', '皮相出汗后仍匀'],
}

function aptitudeOf(stallion: Group, mare: Group): string {
  if (stallion === 'gait') return '传统走马'
  if (stallion === 'jump') return '场地障碍'
  if (stallion === 'barrel') return '绕桶速度赛'
  if (stallion === 'show') return '盛装展示'
  if (stallion === 'utility') return '役用带驹'
  if (stallion === 'endurance' && mare === 'endurance') return '草原耐力'
  if (stallion === 'endurance' || mare === 'endurance') return '传统赛马 / 耐力'
  if (stallion === 'mid') return '平地中距离'
  if (stallion === 'trad') return '传统赛马'
  return '平地短途'
}

function blendCoat(a: string, b: string): string {
  if (a === b) return a
  const left = a.replace(/毛$/, '')
  const right = b.replace(/毛$/, '')
  const mixed = `${left}${right}`
  return mixed.length <= 4 ? mixed : a
}

function pickQualities(group: Group, salt: number): string[] {
  const bank = QUALITY[group]
  const start = salt % bank.length
  const picked: string[] = []
  for (let i = 0; i < 4; i++) picked.push(bank[(start + i * 2) % bank.length])
  return [...new Set(picked)]
}

function cm(height: string): string {
  return height.replace(' cm', '')
}

export function createExtraHorses(): HorseProfile[] {
  const ids = new Set<string>()
  const names = new Set<string>()
  const groupIndex: Record<string, number> = {}
  return SPECS.map((s) => {
    if (ids.has(s.id) || names.has(s.name)) throw new Error(`重复档案 ${s.name}`)
    ids.add(s.id)
    names.add(s.name)
    const index = groupIndex[s.group] ?? 0
    groupIndex[s.group] = index + 1
    return toHorse(s, index)
  })
}

export function createExtraFoals(horses: HorseProfile[]): FoalForecast[] {
  const byId = new Map(horses.map((h) => [h.id, h]))
  const groupOf = new Map(SPECS.map((s) => [s.id, s.group]))
  const mareUses = new Map<string, number>()

  return PAIRS.map(([stallionId, mareId], index) => {
    const sire = byId.get(stallionId)
    const dam = byId.get(mareId)
    const sg = groupOf.get(stallionId)
    const mg = groupOf.get(mareId)
    if (!sire || !dam || !sg || !mg) throw new Error(`选配缺失 ${stallionId} × ${mareId}`)
    if (sire.sex !== '公马' || dam.sex !== '母马') throw new Error(`选配性别错误 ${sire.name} × ${dam.name}`)
    mareUses.set(mareId, (mareUses.get(mareId) ?? 0) + 1)
    if ((mareUses.get(mareId) ?? 0) > 2) throw new Error(`${dam.name} 被选配超过两次`)

    const shared = sire.geneIds.filter((id) => dam.geneIds.includes(id))
    if (shared.length === 0) throw new Error(`${sire.name} × ${dam.name} 没有重合基因`)
    const ordered = [...shared, ...sire.geneIds, ...dam.geneIds]
    const geneNames: string[] = []
    for (const id of ordered) {
      const name = GENE_LABEL[id]
      if (name && !geneNames.includes(name)) geneNames.push(name)
      if (geneNames.length === 4) break
    }
    const aptitude = aptitudeOf(sg, mg)
    const coat = blendCoat(sire.coat, dam.coat)
    let score = 86 + shared.length * 2
    if (sire.breed === dam.breed) score += 3
    if (sire.discipline === dam.discipline) score += 3
    score = Math.min(96, score)
    const lead = shared.slice(0, 2).map((id) => GENE_LABEL[id]).join('、')
    const title = aptitude.includes('驹') ? `${coat}${aptitude}` : `${coat}${aptitude}驹`
    return {
      stallionId,
      mareId,
      score,
      title,
      coat,
      aptitude,
      qualities: pickQualities(sg, index),
      genes: geneNames,
      narrative: `${sire.name}主攻${sire.discipline}，${dam.name}主攻${dam.discipline}。两边都带${lead}，后代更可能走「${aptitude}」。体高会落在父母${cm(sire.height)}厘米与${cm(dam.height)}厘米之间，毛色多半接近${coat}。`,
    }
  })
}
