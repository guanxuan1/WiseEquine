/** OPC 头像池：男女分池，按 ID/姓名稳定分配 */
import { OPC_AVATARS } from './opcMediaAssets'

const MALE_AVATARS = [
  OPC_AVATARS[0],
  OPC_AVATARS[2],
  OPC_AVATARS[4],
  OPC_AVATARS[5],
  OPC_AVATARS[7],
  OPC_AVATARS[9],
]

const FEMALE_AVATARS = [
  OPC_AVATARS[1],
  OPC_AVATARS[3],
  OPC_AVATARS[6],
  OPC_AVATARS[8],
]

/** 预置 10 位演示 OPC 的固定头像（与 entrepreneurs.json 一致） */
export const OPC_KNOWN_AVATARS: Record<string, string> = {
  'ent-001': MALE_AVATARS[0],
  'ent-002': FEMALE_AVATARS[0],
  'ent-003': MALE_AVATARS[1],
  'ent-004': FEMALE_AVATARS[1],
  'ent-005': MALE_AVATARS[2],
  'ent-006': MALE_AVATARS[3],
  'ent-007': FEMALE_AVATARS[2],
  'ent-008': MALE_AVATARS[4],
  'ent-009': FEMALE_AVATARS[3],
  'ent-010': MALE_AVATARS[5],
}

function hashId(id: string): number {
  return id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
}

/** 根据中文名粗略推断性别（演示数据足够用） */
export function inferOpcGender(name: string): 'male' | 'female' {
  const given = name.length > 1 ? name.slice(1) : name
  if (/[芳丽婷悦娜敏秀英梅兰霞红静玉凤萍莉琳佳慧婧瑶涵]/.test(given)) return 'female'
  return 'male'
}

export function resolveOpcAvatar(entrepreneurId: string, name?: string): string {
  if (OPC_KNOWN_AVATARS[entrepreneurId]) return OPC_KNOWN_AVATARS[entrepreneurId]
  const female = name ? inferOpcGender(name) === 'female' : hashId(entrepreneurId) % 2 === 1
  const pool = female ? FEMALE_AVATARS : MALE_AVATARS
  return pool[hashId(entrepreneurId) % pool.length]
}
