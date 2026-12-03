export type CommandLayer = 'orders' | 'people' | 'training' | 'industry' | 'parts' | 'alerts'

export type CommandTrainingRecord = {
  course: string
  skill: string
  hours: number
  mode: string
  date: string
  period: string
  org: string
  venue: string
  instructor: string
  score: number
  certNo: string
  certificate: string
  result: '优秀' | '合格' | '在训'
  related?: boolean
}

export type CommandPerson = {
  id: string
  name: string
  region: string
  skills: string[]
  creditScore: number
  status: string
  trainings?: CommandTrainingRecord[]
}

export type CommandOrder = {
  id: string
  title: string
  orderKind: string
  issuerKind?: string
  publishUnit: string
  status: string
  skills: string[]
  nodeId: string
  description: string
}

export type CommandNode = {
  id: string
  name: string
  kind: string
  flow: number
  companies: number
  output_yi: number
  orderCount: number
  peopleCount: number
  trainingCount?: number
  creditAvg?: number
  overtime?: number
  industries?: { name: string; share: number }[]
  buildingCount?: number
}

export type CommandPart = {
  id: string
  kind: string
  node_id: string
  org: string
  status: string
}

export type CommandAlert = {
  id: string
  level: string
  title: string
  nodeId: string
  orderId: string
}

export type CommandPenetrate = {
  source: string
  kind: string
  issuerKind?: string
  order: CommandOrder
  person: CommandPerson | null
  training: {
    course: string
    gap: string[]
    status: string
    records?: CommandTrainingRecord[]
  }
  credit: { score: number | null; hint: string }
  fulfill: { stage: string; note: string }
}

export type CommandSnapshot = {
  nodes: CommandNode[]
  parts: CommandPart[]
  orders: CommandOrder[]
  persons: CommandPerson[]
  kpis: {
    orders: number
    people: number
    training: number
    creditAvg: number
    companies: number
    output: number
    alerts: number
    overtime: number
  }
  alerts: CommandAlert[]
  penetrate: Record<string, CommandPenetrate>
}

export type TwinBuilding = {
  id: string
  x: number
  z: number
  w: number
  d: number
  rot: number
  h: number
  floors: number
  nodeId: string
}

export type TwinPayload = {
  source: string
  origin: [number, number]
  sceneScale: number
  spanMeters: number
  buildingCount: number
  nodes: { id: string; name: string; color: string; kind: string }[]
  buildings: TwinBuilding[]
}
