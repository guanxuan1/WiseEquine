import type { BaseRecord, BreedingSnapshot, Horse, Sex, Verification } from './types'

const portraitCount = 30
const photos = [
  1, 2, 3, 4, 5, 7, 8, 9, 10, 12, 13, 15, 16, 17, 18, 19, 20, 21, 22, 23, 25, 27, 29, 30, 32, 33, 34, 35, 36, 40,
  6, 11, 14, 24, 26, 28, 31, 37, 38, 39, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 58, 59, 60,
  61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80,
].map(index => `/media/horses/horse-${String(index).padStart(2, '0')}.webp`)

type HorseRow = [
  string,
  string,
  Sex,
  string | null,
  string,
  string | null,
  Verification,
  string | null,
  Verification,
  Horse['status'],
  string | null,
  string,
]

const rows: HorseRow[] = [
  ['SHM-0001', '昭昭', 'mare', '2019-04-12', 'base-xilin', 'SHM-0004', 'verified', 'SHM-0005', 'verified', 'active', '骝', '2026-12-01'],
  ['SHM-0002', '阿木古楞', 'stallion', '2018-05-03', 'base-xilin', 'SHM-0012', 'verified', 'SHM-0007', 'verified', 'active', '黑骝', '2026-12-01'],
  ['SHM-0003', '苏日娜', 'mare', '2020-06-18', 'base-chahar', 'SHM-0004', 'verified', 'SHM-0007', 'verified', 'active', '栗', '2026-12-01'],
  ['SHM-0004', '朝鲁', 'stallion', '2014-03-21', 'base-xilin', 'SHM-0008', 'verified', 'SHM-0009', 'verified', 'active', '青', '2026-12-01'],
  ['SHM-0005', '娜仁', 'mare', '2015-04-02', 'base-xilin', 'SHM-0010', 'verified', 'SHM-0011', 'verified', 'active', '骝', '2026-12-01'],
  ['SHM-0006', '巴特尔', 'stallion', '2013-05-11', 'base-hulun', 'SHM-0012', 'verified', 'SHM-0013', 'verified', 'active', '黑', '2026-12-01'],
  ['SHM-0007', '梅花', 'mare', '2013-04-30', 'base-chahar', 'SHM-0010', 'verified', 'SHM-0013', 'verified', 'active', '花', '2026-12-01'],
  ['SHM-0008', '阿尔斯楞', 'stallion', '2008-05-01', 'base-xilin', 'SHM-0031', 'pending', 'SHM-0032', 'pending', 'active', '青', '2026-12-01'],
  ['SHM-0009', '乌兰', 'mare', '2009-06-12', 'base-xilin', 'SHM-0033', 'pending', 'SHM-0034', 'pending', 'active', '栗', '2026-12-01'],
  ['SHM-0010', '巴雅尔', 'stallion', '2007-04-08', 'base-hulun', 'SHM-0037', 'pending', 'SHM-0038', 'pending', 'active', '骝', '2026-12-01'],
  ['SHM-0011', '其其格', 'mare', '2010-03-19', 'base-hulun', 'SHM-0039', 'pending', 'SHM-0040', 'pending', 'active', '黑', '2026-12-01'],
  ['SHM-0012', '诺敏', 'stallion', '2006-05-22', 'base-chahar', 'SHM-0041', 'pending', 'SHM-0042', 'pending', 'archived', '青', '2024-10-01'],
  ['SHM-0013', '萨仁', 'mare', '2008-04-14', 'base-chahar', 'SHM-0035', 'pending', 'SHM-0036', 'pending', 'active', '花', '2026-12-01'],
  ['SHM-0014', '哈达', 'stallion', '2017-07-09', 'base-xilin', 'SHM-0004', 'verified', 'SHM-0011', 'verified', 'active', '骝', '2026-12-01'],
  ['SHM-0015', '托娅', 'mare', '2019-08-21', 'base-chahar', 'SHM-0006', 'verified', 'SHM-0005', 'verified', 'active', '栗', '2026-12-01'],
  ['SHM-0016', '锡林', 'gelding', '2012-02-11', 'base-hulun', 'SHM-0010', 'verified', 'SHM-0036', 'pending', 'transferred', '青', '2025-03-01'],
  ['SHM-0017', '敖云', 'mare', '2021-03-30', 'base-xilin', null, 'missing', 'SHM-0005', 'pending', 'active', '骝', '2026-12-01'],
  ['SHM-0018', '满都', 'stallion', '2011-11-02', 'base-chahar', 'SHM-0012', 'verified', 'SHM-0013', 'verified', 'active', '黑', '2026-12-01'],
  ['SHM-0019', '额尔登', 'stallion', '2018-05-16', 'base-hulun', 'SHM-0037', 'pending', 'SHM-0038', 'pending', 'active', null, '2026-12-01'],
  ['SHM-0020', '晨光', 'stallion', '2024-04-02', 'base-xilin', 'SHM-0002', 'pending', 'SHM-0001', 'pending', 'active', '骝', '2026-12-01'],
  ['SHM-0021', '青禾', 'mare', '2023-05-16', 'base-xilin', 'SHM-0002', 'verified', 'SHM-0011', 'verified', 'active', '栗', '2026-12-01'],
  ['SHM-0022', '那日苏', 'stallion', '2016-09-01', 'base-hulun', 'SHM-0008', 'verified', 'SHM-0011', 'verified', 'active', '青', '2026-12-01'],
  ['SHM-0023', '春英', 'mare', '2022-04-18', 'base-xilin', 'SHM-0004', 'verified', 'SHM-0007', 'verified', 'active', '花', '2026-12-01'],
  ['SHM-0024', '巴图', 'stallion', '2015-12-12', 'base-chahar', 'SHM-0041', 'pending', 'SHM-0036', 'pending', 'archived', '骝', '2024-08-08'],
  ['SHM-0025', '乌云', 'mare', '2018-01-20', 'base-hulun', 'SHM-0010', 'verified', 'SHM-0013', 'verified', 'active', '黑', '2026-12-01'],
  ['SHM-0026', '阿尔山', 'gelding', '2014-06-06', 'base-xilin', 'SHM-0012', 'verified', 'SHM-0009', 'verified', 'active', '青', '2026-12-01'],
  ['SHM-0027', '苏和', 'stallion', '2019-04-02', 'base-chahar', 'SHM-0004', 'pending', 'SHM-0007', 'pending', 'active', null, '2026-12-01'],
  ['SHM-0028', '其木格', 'mare', '2021-10-05', 'base-hulun', 'SHM-0002', 'pending', null, 'missing', 'active', '栗', '2026-12-01'],
  ['SHM-0029', '道尔基', 'stallion', '2009-09-09', 'base-xilin', 'SHM-0033', 'pending', 'SHM-0034', 'pending', 'transferred', '骝', '2023-05-05'],
  ['SHM-0030', '娜木吉拉', 'mare', '2017-02-28', 'base-chahar', 'SHM-0008', 'verified', 'SHM-0013', 'verified', 'active', '花', '2026-12-01'],
  ['SHM-0031', '巴根', 'stallion', '1996-04-02', 'base-xilin', 'SHM-0043', 'pending', 'SHM-0044', 'pending', 'archived', '青', '2025-12-01'],
  ['SHM-0032', '塔娜', 'mare', '1998-05-18', 'base-xilin', 'SHM-0045', 'pending', 'SHM-0046', 'pending', 'archived', '栗', '2025-12-01'],
  ['SHM-0033', '哈斯', 'stallion', '1995-03-11', 'base-xilin', 'SHM-0047', 'pending', 'SHM-0048', 'pending', 'archived', '骝', '2025-12-01'],
  ['SHM-0034', '斯琴', 'mare', '1997-06-09', 'base-xilin', 'SHM-0043', 'pending', 'SHM-0049', 'pending', 'archived', '黑', '2025-12-01'],
  ['SHM-0035', '孟克', 'stallion', '1994-04-21', 'base-chahar', 'SHM-0047', 'pending', 'SHM-0050', 'pending', 'archived', '青', '2025-12-01'],
  ['SHM-0036', '敖登', 'mare', '1996-07-14', 'base-chahar', 'SHM-0045', 'pending', 'SHM-0046', 'pending', 'archived', '花', '2025-12-01'],
  ['SHM-0037', '宝音', 'stallion', '1993-02-08', 'base-hulun', 'SHM-0043', 'pending', 'SHM-0048', 'pending', 'archived', '骝', '2025-12-01'],
  ['SHM-0038', '花拉', 'mare', '1995-08-19', 'base-hulun', 'SHM-0045', 'pending', 'SHM-0049', 'pending', 'archived', '栗', '2025-12-01'],
  ['SHM-0039', '吉日嘎拉', 'stallion', '1992-05-03', 'base-hulun', 'SHM-0047', 'pending', 'SHM-0050', 'pending', 'archived', '黑', '2025-12-01'],
  ['SHM-0040', '乌云花', 'mare', '1994-09-27', 'base-hulun', 'SHM-0043', 'pending', 'SHM-0044', 'pending', 'archived', '青', '2025-12-01'],
  ['SHM-0041', '特木尔', 'stallion', '1991-03-16', 'base-chahar', 'SHM-0043', 'pending', 'SHM-0049', 'pending', 'archived', '骝', '2025-12-01'],
  ['SHM-0042', '娜日', 'mare', '1993-11-02', 'base-chahar', 'SHM-0045', 'pending', 'SHM-0050', 'pending', 'archived', '栗', '2025-12-01'],
  ['SHM-0043', '钢苏和', 'stallion', '1984-04-12', 'base-xilin', null, 'missing', null, 'missing', 'archived', '青', '2025-12-01'],
  ['SHM-0044', '白音', 'mare', '1986-06-21', 'base-xilin', null, 'missing', null, 'missing', 'archived', '花', '2025-12-01'],
  ['SHM-0045', '那顺', 'stallion', '1983-03-08', 'base-xilin', null, 'missing', null, 'missing', 'archived', '骝', '2025-12-01'],
  ['SHM-0046', '翠花', 'mare', '1985-08-15', 'base-xilin', null, 'missing', null, 'missing', 'archived', '栗', '2025-12-01'],
  ['SHM-0047', '呼和', 'stallion', '1982-05-19', 'base-hulun', null, 'missing', null, 'missing', 'archived', '黑', '2025-12-01'],
  ['SHM-0048', '金花', 'mare', '1984-09-03', 'base-hulun', null, 'missing', null, 'missing', 'archived', '青', '2025-12-01'],
  ['SHM-0049', '萨日朗', 'mare', '1985-04-28', 'base-chahar', null, 'missing', null, 'missing', 'archived', '骝', '2025-12-01'],
  ['SHM-0050', '阿茹娜', 'mare', '1986-07-11', 'base-chahar', null, 'missing', null, 'missing', 'archived', '黑', '2025-12-01'],
  ['SHM-0051', '巴彦', 'stallion', '2022-07-15', 'base-xilin', 'SHM-0002', 'verified', 'SHM-0036', 'pending', 'active', '骝', '2026-12-01'],
  ['SHM-0052', '塔拉', 'mare', '2020-06-15', 'base-chahar', 'SHM-0004', 'verified', 'SHM-0042', 'pending', 'active', '黑骝', '2026-12-01'],
  ['SHM-0053', '额吉', 'stallion', '2019-05-06', 'base-hulun', 'SHM-0006', 'verified', 'SHM-0013', 'verified', 'active', '栗', '2026-12-01'],
  ['SHM-0054', '阿尔泰', 'mare', '2022-04-02', 'base-horqin', 'SHM-0008', 'verified', 'SHM-0030', 'verified', 'active', '青', '2026-12-01'],
  ['SHM-0055', '浩特', 'gelding', '2023-12-06', 'base-xilin', 'SHM-0010', 'verified', 'SHM-0003', 'verified', 'active', '花', '2026-12-01'],
  ['SHM-0056', '察干', 'mare', '2019-06-15', 'base-chahar', 'SHM-0012', 'verified', 'SHM-0005', 'verified', 'active', '黑', '2026-12-01'],
  ['SHM-0057', '莫尔格', 'stallion', '2021-03-25', 'base-hulun', 'SHM-0014', 'verified', 'SHM-0040', 'pending', 'active', '骝', '2026-12-01'],
  ['SHM-0058', '阿拉坦', 'mare', '2014-12-21', 'base-horqin', 'SHM-0010', 'verified', 'SHM-0011', 'verified', 'archived', '黑骝', '2024-10-01'],
  ['SHM-0059', '苏尼特', 'stallion', '2020-03-31', 'base-xilin', 'SHM-0022', 'verified', 'SHM-0038', 'pending', 'active', '栗', '2026-12-01'],
  ['SHM-0060', '库伦', 'mare', '2021-01-29', 'base-chahar', 'SHM-0008', 'verified', 'SHM-0058', 'pending', 'active', '青', '2026-12-01'],
  ['SHM-0061', '陶力', 'gelding', '2023-06-12', 'base-hulun', 'SHM-0029', 'verified', 'SHM-0001', 'verified', 'active', '花', '2026-12-01'],
  ['SHM-0062', '宝力格', 'stallion', '2019-08-08', 'base-horqin', 'SHM-0031', 'pending', 'SHM-0007', 'verified', 'active', null, '2026-12-01'],
  ['SHM-0063', '乌日罕', 'stallion', '2023-12-07', 'base-xilin', 'SHM-0033', 'pending', 'SHM-0015', 'verified', 'active', '骝', '2026-12-01'],
  ['SHM-0064', '萨其拉', 'mare', '2024-11-06', 'base-chahar', 'SHM-0035', 'pending', 'SHM-0028', 'verified', 'active', '黑骝', '2026-12-01'],
  ['SHM-0065', '呼斯楞', 'stallion', '2014-05-12', 'base-hulun', 'SHM-0037', 'pending', 'SHM-0009', 'verified', 'active', '栗', '2026-12-01'],
  ['SHM-0066', '娜布其', 'mare', '2024-05-16', 'base-horqin', 'SHM-0039', 'pending', 'SHM-0017', 'verified', 'archived', '青', '2024-10-01'],
  ['SHM-0067', '阿迪雅', 'gelding', '2014-04-06', 'base-xilin', 'SHM-0041', 'pending', 'SHM-0011', 'verified', 'active', '花', '2026-12-01'],
  ['SHM-0068', '德力格', 'mare', '2022-07-19', 'base-chahar', 'SHM-0006', 'verified', 'SHM-0007', 'verified', 'active', '黑', '2026-12-01'],
  ['SHM-0069', '得力图', 'stallion', '2022-09-08', 'base-hulun', 'SHM-0002', 'verified', 'SHM-0032', 'pending', 'active', '骝', '2026-12-01'],
  ['SHM-0070', '腾格里', 'mare', '2017-10-05', 'base-horqin', 'SHM-0006', 'verified', 'SHM-0013', 'verified', 'active', '黑骝', '2026-12-01'],
  ['SHM-0071', '额尔敦', 'stallion', '2021-11-13', 'base-hulun', 'SHM-0037', 'pending', 'SHM-0049', 'pending', 'active', '骝', '2026-12-01'],
  ['SHM-0072', '萨仁高娃', 'mare', '2023-06-04', 'base-hulun', 'SHM-0035', 'pending', 'SHM-0036', 'pending', 'active', '骝', '2026-12-01'],
  ['SHM-0073', '巴特尔图', 'mare', '2019-06-04', 'base-horqin', 'SHM-0010', 'verified', 'SHM-0046', 'pending', 'active', '黑', '2026-12-01'],
  ['SHM-0074', '浩特勒', 'gelding', '2022-09-19', 'base-chahar', 'SHM-0043', 'pending', 'SHM-0044', 'pending', 'active', '栗', '2026-12-01'],
  ['SHM-0075', '敖其尔', 'stallion', '2020-10-24', 'base-chahar', 'SHM-0029', 'verified', 'SHM-0032', 'pending', 'active', '骝', '2026-12-01'],
  ['SHM-0076', '乌恩奇', 'mare', '2019-04-05', 'base-horqin', 'SHM-0039', 'pending', 'SHM-0040', 'pending', 'active', '花毛', '2026-12-01'],
  ['SHM-0077', '斯琴巴', 'mare', '2019-02-26', 'base-chahar', 'SHM-0004', 'verified', 'SHM-0044', 'pending', 'active', '骝', '2026-12-01'],
  ['SHM-0078', '图门仓', 'stallion', '2021-12-04', 'base-horqin', 'SHM-0041', 'pending', 'SHM-0046', 'pending', 'active', '栗', '2026-12-01'],
  ['SHM-0079', '纳森', 'stallion', '2022-03-13', 'base-xilin', 'SHM-0012', 'verified', 'SHM-0044', 'pending', 'active', '花毛', '2026-12-01'],
  ['SHM-0080', '宝音德', 'stallion', '2020-03-14', 'base-horqin', 'SHM-0039', 'pending', 'SHM-0044', 'pending', 'active', '沙毛', '2026-12-01'],
  ['SHM-0081', '格日勒图', 'mare', '2022-06-17', 'base-chahar', 'SHM-0029', 'verified', 'SHM-0050', 'pending', 'active', '黑骝', '2026-12-01'],
  ['SHM-0082', '苏米雅', 'stallion', '2020-03-19', 'base-hulun', 'SHM-0006', 'verified', 'SHM-0044', 'pending', 'archived', '栗', '2024-10-01'],
  ['SHM-0083', '阿拉腾', 'stallion', '2019-09-10', 'base-xilin', 'SHM-0043', 'pending', 'SHM-0046', 'pending', 'active', '栗', '2026-12-01'],
  ['SHM-0084', '孟克图', 'stallion', '2020-07-15', 'base-hulun', 'SHM-0043', 'pending', 'SHM-0042', 'pending', 'active', '青', '2026-12-01'],
  ['SHM-0085', '娜仁花', 'stallion', '2022-07-17', 'base-hulun', 'SHM-0065', 'pending', 'SHM-0044', 'pending', 'active', '沙毛', '2026-12-01'],
  ['SHM-0086', '塔米尔', 'mare', '2019-01-06', 'base-chahar', 'SHM-0006', 'verified', 'SHM-0034', 'pending', 'active', '黑', '2026-12-01'],
  ['SHM-0087', '朝格图', 'stallion', '2022-07-22', 'base-horqin', 'SHM-0035', 'pending', 'SHM-0046', 'pending', 'active', '栗', '2026-12-01'],
  ['SHM-0088', '萨如拉', 'mare', '2023-11-19', 'base-hulun', 'SHM-0031', 'pending', 'SHM-0046', 'pending', 'active', '黑骝', '2026-12-01'],
  ['SHM-0089', '恩和', 'stallion', '2019-04-24', 'base-xilin', 'SHM-0024', 'verified', 'SHM-0050', 'pending', 'active', '沙毛', '2026-12-01'],
  ['SHM-0090', '乌云其其格', 'mare', '2023-11-17', 'base-horqin', 'SHM-0037', 'pending', 'SHM-0013', 'verified', 'active', '栗', '2026-12-01'],
  ['SHM-0091', '特日格勒', 'mare', '2019-03-05', 'base-chahar', 'SHM-0045', 'pending', 'SHM-0050', 'pending', 'active', '花毛', '2026-12-01'],
  ['SHM-0092', '哈那提', 'stallion', '2020-07-12', 'base-horqin', 'SHM-0012', 'verified', 'SHM-0046', 'pending', 'active', '花毛', '2026-12-01'],
  ['SHM-0093', '阿木尔图', 'gelding', '2019-04-07', 'base-xilin', 'SHM-0043', 'pending', 'SHM-0038', 'pending', 'active', '黑骝', '2026-12-01'],
  ['SHM-0094', '赛音', 'mare', '2023-12-07', 'base-horqin', 'SHM-0047', 'pending', 'SHM-0034', 'pending', 'active', '青', '2026-12-01'],
  ['SHM-0095', '胡日查', 'stallion', '2021-06-04', 'base-hulun', 'SHM-0029', 'verified', 'SHM-0042', 'pending', 'active', '黑', '2026-12-01'],
  ['SHM-0096', '达尔汗', 'mare', '2019-02-24', 'base-hulun', 'SHM-0018', 'verified', 'SHM-0038', 'pending', 'archived', '栗', '2024-10-01'],
  ['SHM-0097', '苏和巴', 'mare', '2021-03-16', 'base-hulun', 'SHM-0033', 'pending', 'SHM-0032', 'pending', 'active', '黑骝', '2026-12-01'],
  ['SHM-0098', '吉格尔', 'stallion', '2020-06-06', 'base-hulun', 'SHM-0039', 'pending', 'SHM-0048', 'pending', 'active', '黑', '2026-12-01'],
  ['SHM-0099', '包勒德', 'gelding', '2023-11-03', 'base-xilin', 'SHM-0018', 'verified', 'SHM-0044', 'pending', 'active', '黑', '2026-12-01'],
  ['SHM-0100', '塔本', 'stallion', '2019-01-05', 'base-xilin', 'SHM-0018', 'verified', 'SHM-0048', 'pending', 'active', '栗', '2026-12-01'],
]

export function sceneBeside(photo: string) {
  const index = photos.indexOf(photo)
  if (index < 0) return photos[portraitCount] ?? photos[0]
  return photos[(index + portraitCount) % photos.length] ?? photo
}

export function sparePhoto(seed: string) {
  const pool = photos.slice(portraitCount)
  const n = [...seed].reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return pool[n % pool.length] ?? photos[0]
}

const stallionNames = ['巴雅尔图', '朝克图', '特古斯', '乌力吉', '宝力道', '青格乐', '额尔敦图', '那木斯来', '满达呼', '阿尤尔', '道布钦', '苏乙拉图', '呼日勒', '那仁朝克', '孟和巴雅尔', '诺尔布', '额日和', '巴图孟和', '乌恩其', '斯日古楞', '哈斯巴根', '特木勒', '阿日嘎', '宝音贺希格', '吉呼郎', '达日玛', '乌日根', '毕力格', '高力套', '额尔德尼', '阿拉坦', '包金钢', '旺楚格', '普日布', '策登', '达木丁', '官布', '扎木苏', '青巴特尔', '呼和巴雅尔']
const mareNames = ['斯琴高娃', '乌云其其格', '娜仁高娃', '托娅拉', '敖登格日勒', '萨仁其其格', '白音高娃', '金高娃', '花日娜', '其其格玛', '春梅', '苏布达', '格日乐', '其木格玛', '娜日娜', '乌兰其其格', '塔娜其其格', '宝音高娃', '哈斯高娃', '诺敏其其格', '额尔敦其其格', '吉日嘎拉玛', '阿茹罕', '斯琴格日勒', '乌云格日勒', '娜仁托娅', '苏日高娃', '青格勒', '巴达玛', '满达日娃', '道日娜', '乌日罕', '格根塔娜', '苏伦高娃', '扎娜', '米娜', '伊拉图雅', '阿丽玛', '那日斯', '呼和其其格']
const ancestorCoats = ['青', '骝', '栗', '黑', '花']

function ancestorHash(seed: string) {
  let n = 0
  for (const char of seed) n = (n * 33 + char.charCodeAt(0)) >>> 0
  return n
}

function ancestorChildId(id: string) {
  if (!id.startsWith('P')) return null
  const body = id.slice(1)
  const sideChar = body.at(-1)
  if (sideChar !== 'S' && sideChar !== 'D') return null
  const parent = body.slice(0, -1)
  if (!/^\d+[SD]*$/.test(parent)) return null
  return /[SD]/.test(parent) ? `P${parent}` : `SHM-${parent}`
}

function ancestorId(childId: string, side: 'sire' | 'dam') {
  const stem = childId.startsWith('SHM-') ? childId.slice(4) : childId.startsWith('P') ? childId.slice(1) : childId
  return `P${stem}${side === 'sire' ? 'S' : 'D'}`
}

function yearOf(horse: Horse) {
  const year = Number(horse.birth_date?.slice(0, 4))
  return Number.isFinite(year) && year > 1850 ? year : 1990
}

function makeAncestor(child: Horse, side: 'sire' | 'dam'): Horse {
  const horse_id = ancestorId(child.horse_id, side)
  const n = ancestorHash(horse_id)
  const names = side === 'sire' ? stallionNames : mareNames
  const year = yearOf(child) - 8 - (n % 5)
  const month = String((n % 12) + 1).padStart(2, '0')
  const day = String((n % 27) + 1).padStart(2, '0')
  return {
    id: horse_id,
    horse_id,
    name: names[n % names.length] ?? names[0],
    sex: side === 'sire' ? 'stallion' : 'mare',
    birth_date: `${year}-${month}-${day}`,
    breed_id: 'sunflower',
    coat_color: ancestorCoats[n % ancestorCoats.length] ?? '青',
    photo: sparePhoto(horse_id),
    base_id: child.base_id,
    sire_horse_id: null,
    dam_horse_id: null,
    sire_verification: 'missing',
    dam_verification: 'missing',
    status: 'active',
    updated_at: '2025-12-01',
    isDemo: true,
  }
}

export function withAncestors(horses: readonly Horse[], centerId: string, depth: number): Horse[] {
  const byId = new Map(horses.map(horse => [horse.horse_id, horse]))

  function resolve(id: string): Horse | null {
    const found = byId.get(id)
    if (found) return found
    const childId = ancestorChildId(id)
    if (!childId) return null
    const child = resolve(childId)
    if (!child) return null
    const side = id.endsWith('S') ? 'sire' : 'dam'
    const horse = makeAncestor(child, side)
    byId.set(horse.horse_id, horse)
    return horse
  }

  function fill(id: string, left: number) {
    const horse = resolve(id)
    if (!horse || left <= 1) return
    let next = horse
    if (!next.sire_horse_id) {
      const sire = makeAncestor(next, 'sire')
      byId.set(sire.horse_id, sire)
      next = { ...next, sire_horse_id: sire.horse_id, sire_verification: 'pending' }
    }
    if (!next.dam_horse_id) {
      const dam = makeAncestor(next, 'dam')
      byId.set(dam.horse_id, dam)
      next = { ...next, dam_horse_id: dam.horse_id, dam_verification: 'pending' }
    }
    if (next !== horse) byId.set(next.horse_id, next)
    if (next.sire_horse_id) fill(next.sire_horse_id, left - 1)
    if (next.dam_horse_id) fill(next.dam_horse_id, left - 1)
  }

  if (!resolve(centerId)) return [...horses]
  fill(centerId, depth)
  return [...byId.values()]
}

function horses(): Horse[] {
  return rows.map((row, index) => ({
    id: row[0],
    horse_id: row[0],
    name: row[1],
    sex: row[2],
    birth_date: row[3],
    breed_id: 'sunflower',
    coat_color: row[10],
    photo: photos[index % photos.length] ?? photos[0],
    base_id: row[4],
    sire_horse_id: row[5],
    sire_verification: row[6],
    dam_horse_id: row[7],
    dam_verification: row[8],
    status: row[9],
    updated_at: row[11],
    isDemo: true,
  }))
}

const bases: BaseRecord[] = [
  {
    base_id: 'base-xilin',
    name: '锡林郭勒种马场',
    region: '锡林郭勒',
    location: '演示草场',
    description: '演示用基地，用来说明马匹当前所在的管理位置，不是在册经营主体。',
  },
  {
    base_id: 'base-chahar',
    name: '察哈尔育种点',
    region: '乌兰察布',
    location: '演示育种点',
    description: '演示用育种点。页面中的马匹与该地点的对应关系仅用于串联样例。',
  },
  {
    base_id: 'base-hulun',
    name: '呼伦贝尔合作点',
    region: '呼伦贝尔',
    location: '演示合作点',
    description: '演示用合作点，不代表已签署的场间合作。',
  },
]

export function createBreedingSnapshot(): BreedingSnapshot {
  return {
    horses: horses(),
    bases,
    tests: [
      {
        test_id: 'GT-0001',
        horse_id: 'SHM-0001',
        sample_date: '2026-06-18',
        sample_type: '毛样',
        institution: '演示检测室',
        method: '实验室记录的标记位点分型',
        report_id: 'DEMO-RPT-0001',
        results: [
          { item: 'MSTN 标记位点', raw: 'C/T', institution_note: '机构原文：仅作实验室记录，未给出性状判断。' },
          { item: '样本对照', raw: '通过', institution_note: '机构原文：对照符合本次实验记录，不代表个体评定。' },
        ],
        review_status: 'approved',
        visibility: 'staff',
        attachment_name: 'DEMO-RPT-0001.txt',
        isDemo: true,
      },
      {
        test_id: 'GT-0002',
        horse_id: 'SHM-0001',
        sample_date: '2025-11-03',
        sample_type: '血样',
        institution: '演示检测室',
        method: '待补充的复核实验',
        report_id: 'DEMO-RPT-0002',
        results: [
          { item: '复核项目', raw: '未完成', institution_note: '机构原文：报告退回，等待补样，不能据此作比较。' },
        ],
        review_status: 'returned',
        visibility: 'restricted',
        attachment_name: null,
        isDemo: true,
      },
      {
        test_id: 'GT-0003',
        horse_id: 'SHM-0002',
        sample_date: '2026-07-21',
        sample_type: '毛样',
        institution: '演示检测室',
        method: '实验室记录的标记位点分型',
        report_id: 'DEMO-RPT-0003',
        results: [
          { item: 'MSTN 标记位点', raw: 'T/T', institution_note: '机构原文：结果待审核，页面不生成遗传结论。' },
        ],
        review_status: 'pending',
        visibility: 'staff',
        attachment_name: null,
        isDemo: true,
      },
    ],
    growth: [
      record('GR-01', 'SHM-0001', '2025-06-02', 'height', 154),
      record('GR-02', 'SHM-0001', '2025-12-01', 'height', 155),
      record('GR-03', 'SHM-0001', '2026-06-02', 'height', 156),
      record('GR-04', 'SHM-0001', '2026-09-15', 'height', 156),
      record('GR-05', 'SHM-0001', '2025-12-01', 'weight', 418, 'kg'),
      record('GR-06', 'SHM-0001', '2026-06-02', 'weight', 426, 'kg'),
      record('GR-07', 'SHM-0001', '2026-09-15', 'weight', 431, 'kg'),
      record('GR-08', 'SHM-0001', '2026-06-02', 'girth', 178),
      record('GR-09', 'SHM-0001', '2026-09-15', 'girth', 180),
      record('GR-10', 'SHM-0001', '2026-09-15', 'length', 158),
      record('GR-11', 'SHM-0002', '2025-08-12', 'height', 158),
      record('GR-12', 'SHM-0002', '2026-04-16', 'height', 160),
      record('GR-13', 'SHM-0002', '2026-09-02', 'height', 160),
      record('GR-14', 'SHM-0002', '2026-04-16', 'weight', 486, 'kg'),
      record('GR-15', 'SHM-0002', '2026-09-02', 'weight', 492, 'kg'),
      record('GR-16', 'SHM-0002', '2026-09-02', 'girth', 188),
      record('GR-17', 'SHM-0021', '2026-05-20', 'height', 142),
      record('GR-18', 'SHM-0021', '2026-09-20', 'height', 146),
    ],
    health: [
      {
        record_id: 'HH-0001',
        horse_id: 'SHM-0001',
        record_date: '2026-08-12',
        record_type: '例行检查',
        item: '精神、食欲与步态观察',
        result: '演示记录：当日观察未见需要立即处理的情况。',
        treatment: '继续按牧场日程观察',
        recorder: '演示记录员',
        review_status: 'approved',
        attachment_name: null,
        isDemo: true,
      },
      {
        record_id: 'HH-0002',
        horse_id: 'SHM-0001',
        record_date: '2026-03-18',
        record_type: '蹄部观察',
        item: '左前蹄',
        result: '演示记录：蹄角有轻微裂痕，已登记待修蹄。',
        treatment: '安排修蹄，不代表临床诊断',
        recorder: '演示记录员',
        review_status: 'approved',
        attachment_name: '蹄部观察说明.txt',
        isDemo: true,
      },
      {
        record_id: 'HH-0003',
        horse_id: 'SHM-0002',
        record_date: '2026-07-02',
        record_type: '出赛前观察',
        item: '四肢与呼吸',
        result: '演示记录：观察结果尚未审核。',
        treatment: '待审核后决定是否补充',
        recorder: '演示记录员',
        review_status: 'pending',
        attachment_name: null,
        isDemo: true,
      },
      {
        record_id: 'HH-0004',
        horse_id: 'SHM-0003',
        record_date: '2025-11-20',
        record_type: '转场观察',
        item: '运输后状态',
        result: '演示记录：到达察哈尔育种点后食欲恢复。',
        treatment: '继续观察两日',
        recorder: '演示记录员',
        review_status: 'approved',
        attachment_name: null,
        isDemo: true,
      },
      {
        record_id: 'HH-0005',
        horse_id: 'SHM-0020',
        record_date: '2026-05-02',
        record_type: '幼驹检查',
        item: '站立与吃奶',
        result: '演示记录：幼驹档案刚建立，检查内容待核验。',
        treatment: '随母马观察',
        recorder: '演示记录员',
        review_status: 'pending',
        attachment_name: null,
        isDemo: true,
      },
    ],
    breedings: [
      {
        breeding_id: 'BR-2022-004',
        sire_id: 'SHM-0002',
        dam_id: 'SHM-0011',
        date: '2022-06-10',
        method: '本交',
        operator: '演示配种员',
        base_id: 'base-xilin',
        status: 'completed',
        notes: '演示记录。已有产驹登记，不表示配种成功率。',
        isDemo: true,
      },
      {
        breeding_id: 'BR-2023-008',
        sire_id: 'SHM-0002',
        dam_id: 'SHM-0001',
        date: '2023-05-20',
        method: '人工授精',
        operator: '演示配种员',
        base_id: 'base-xilin',
        status: 'completed',
        notes: '演示记录。幼驹父母关系仍待核验。',
        isDemo: true,
      },
      {
        breeding_id: 'BR-2026-002',
        sire_id: 'SHM-0002',
        dam_id: 'SHM-0015',
        date: '2026-04-11',
        method: '本交',
        operator: '演示配种员',
        base_id: 'base-chahar',
        status: 'monitoring',
        notes: '演示记录。检查结果不确定，不能写成已妊娠。',
        isDemo: true,
      },
      {
        breeding_id: 'BR-2026-011',
        sire_id: 'SHM-0006',
        dam_id: 'SHM-0003',
        date: '2026-12-20',
        method: '人工授精',
        operator: '演示配种员',
        base_id: 'base-hulun',
        status: 'planned',
        notes: '计划日期，尚未执行。',
        isDemo: true,
      },
    ],
    checks: [
      check('PC-01', 'BR-2022-004', '2022-08-02', '直肠检查', 'positive', '继续观察', 'approved'),
      check('PC-02', 'BR-2022-004', '2022-11-16', '直肠检查', 'positive', '准备产驹登记', 'approved'),
      check('PC-03', 'BR-2023-008', '2023-07-14', '直肠检查', 'positive', '继续观察', 'approved'),
      check('PC-04', 'BR-2023-008', '2024-01-09', '直肠检查', 'positive', '临近预产期', 'approved'),
      check('PC-05', 'BR-2026-002', '2026-06-03', '直肠检查', 'uncertain', '一个月后复查', 'pending'),
    ],
    foalings: [
      {
        foaling_id: 'FL-2023-001',
        breeding_id: 'BR-2022-004',
        dam_id: 'SHM-0011',
        foaling_date: '2023-05-16',
        foaling_status: 'normal',
        offspring_horse_id: 'SHM-0021',
        notes: '演示记录。父母关系已核验。',
        isDemo: true,
      },
      {
        foaling_id: 'FL-2024-002',
        breeding_id: 'BR-2023-008',
        dam_id: 'SHM-0001',
        foaling_date: '2024-04-02',
        foaling_status: 'assisted',
        offspring_horse_id: 'SHM-0020',
        notes: '演示记录。幼驹已建档，父母关系待核验。',
        isDemo: true,
      },
    ],
    competitions: [
      {
        record_id: 'CP-0001',
        horse_id: 'SHM-0002',
        date: '2024-08-16',
        event_name: '演示那达慕速度赛',
        class_name: '1000 米',
        result_summary: '1:12.4（演示摘录，不是赛事系统发布的成绩）',
        rank: '第 2',
        status: 'excerpt',
        isDemo: true,
      },
    ],
    trades: [
      {
        transaction_id: 'TR-0001',
        horse_id: 'SHM-0001',
        date: '2025-04-02',
        trade_type: '场内流转',
        price_summary: null,
        region: '锡林郭勒',
        authorization_status: 'restricted',
        isDemo: true,
      },
    ],
    audits: [],
  }
}

function record(
  growth_id: string,
  horse_id: string,
  record_date: string,
  metric_code: 'height' | 'weight' | 'girth' | 'length',
  value: number,
  unit = 'cm',
): BreedingSnapshot['growth'][number] {
  return {
    growth_id,
    horse_id,
    record_date,
    metric_code,
    value,
    unit,
    method: '演示测杖',
    device: '演示尺',
    recorder: '演示记录员',
    isDemo: true,
  }
}

function check(
  check_id: string,
  breeding_id: string,
  check_date: string,
  method: string,
  result: 'positive' | 'negative' | 'uncertain' | 'pending',
  next_action: string,
  review_status: 'approved' | 'pending',
): BreedingSnapshot['checks'][number] {
  return {
    check_id,
    breeding_id,
    check_date,
    method,
    result,
    next_action,
    reviewer: '演示记录员',
    review_status,
    isDemo: true,
  }
}
