export const ISSUER_KINDS = [
  ['enterprise', '企业'],
  ['government', '政府部门'],
  ['park', '园区运营方'],
  ['coop', '合作社'],
] as const

export const BIZ_TYPES = [
  ['service', '服务'],
  ['procure', '采购'],
  ['sales', '销售'],
  ['intern', '见习实训'],
] as const

export type IssuerKind = (typeof ISSUER_KINDS)[number][0]
export type BizType = (typeof BIZ_TYPES)[number][0]

const ISSUER_SET = new Set(ISSUER_KINDS.map(([id]) => id))
const BIZ_SET = new Set(BIZ_TYPES.map(([id]) => id))

export function bizTypeOf(raw?: string | null): BizType {
  const t = String(raw || '')
  if (t === 'guided' || t === 'intern') return 'intern'
  if (t === 'procure') return 'procure'
  if (t === 'sales') return 'sales'
  return 'service'
}

export function issuerKindOf(demanderKind?: string | null, orderType?: string | null): IssuerKind {
  const d = String(demanderKind || '')
  if (ISSUER_SET.has(d as IssuerKind)) return d as IssuerKind
  const t = String(orderType || '')
  if (t === 'government' || t === 'guided' || t === 'intern') return 'government'
  if (t === 'park') return 'park'
  if (t === 'coop') return 'coop'
  return 'enterprise'
}

export function issuerLabel(id?: string | null): string {
  return ISSUER_KINDS.find(([x]) => x === id)?.[1] || ''
}

export function bizLabel(id?: string | null): string {
  const biz = BIZ_SET.has(id as BizType) ? (id as BizType) : bizTypeOf(id)
  return BIZ_TYPES.find(([x]) => x === biz)?.[1] || '服务'
}

export function orderClassLabel(orderType?: string | null, demanderKind?: string | null): string {
  const issuer = issuerLabel(issuerKindOf(demanderKind, orderType))
  const biz = bizLabel(orderType)
  return issuer ? `${issuer} · ${biz}` : biz
}
