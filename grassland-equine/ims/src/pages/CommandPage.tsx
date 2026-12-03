import { Component, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CommandParkScene, industryColor, industryPieBackground, type CommandLayer } from '@/components/command/CommandParkScene'
import { BackToEntry } from '@/components/entry/BackToEntry'
import { orderClassLabel } from '@/utils/orderClassify'
import { attachTrainings, buildPersonTrainings, markRelatedTrainings, summarizeTrainings } from '@/utils/commandTraining'
import type {
  CommandNode,
  CommandOrder,
  CommandPart,
  CommandPenetrate,
  CommandPerson,
  CommandSnapshot,
  CommandTrainingRecord,
  TwinPayload,
} from '@/types/command'

const LAYER_OPTS: { id: CommandLayer; label: string }[] = [
  { id: 'orders', label: '订单' },
  { id: 'people', label: '人员' },
  { id: 'training', label: '培训' },
  { id: 'industry', label: '产业' },
  { id: 'parts', label: '部件' },
  { id: 'alerts', label: '预警' },
]

const FULFILL: Record<string, string> = {
  bidding: '待匹配',
  fulfilling: '履约中',
  accepted: '已承接',
  settled: '已结算',
}

const NODE_BANNER: Record<string, string> = {
  'n-factory': 'linear-gradient(135deg, #062034 0%, #0a4a6e 55%, #1a8ec4 100%)',
  'n-ecom': 'linear-gradient(135deg, #051c30 0%, #0a5570 55%, #2aa8d4 100%)',
  'n-east': 'linear-gradient(135deg, #041824 0%, #0d4a62 55%, #2498c4 100%)',
  'n-tour': 'linear-gradient(135deg, #071e32 0%, #125a78 55%, #3ecbff 100%)',
}

function overlap(a: string[], b: string[]) {
  return a.filter((s) => b.includes(s))
}

function synthesizePen(order: CommandOrder, persons: CommandPerson[], cached?: CommandPenetrate): CommandPenetrate {
  const ranked = [...persons]
    .map((p) => ({ p, n: overlap(p.skills, order.skills).length }))
    .sort((a, b) => b.n - a.n || b.p.creditScore - a.p.creditScore)
  const picked = cached?.person ?? (ranked[0]?.n ? ranked[0].p : ranked[0]?.p ?? null)
  const person = picked ? (persons.find((p) => p.id === picked.id) ?? picked) : null
  const gap = person ? order.skills.filter((s) => !person.skills.includes(s)) : order.skills
  const records = person
    ? markRelatedTrainings(person.trainings?.length ? person.trainings : buildPersonTrainings(person, order.skills), order.skills)
    : []
  const related = records.filter((r) => r.related)
  const inTrain = records.find((r) => r.result === '在训')
  return {
    source: cached?.source || order.publishUnit,
    kind: cached?.kind || order.orderKind,
    issuerKind: cached?.issuerKind || order.issuerKind,
    order: cached?.order || order,
    person,
    training: {
      course: related[0]?.course || inTrain?.course || records[0]?.course || (gap[0] ? `${gap[0]}专项实训` : '岗位技能巩固'),
      gap: cached?.training?.gap?.length ? cached.training.gap : gap,
      status:
        cached?.training?.status ||
        (person?.status === '见习中' ? '见习中，结业后可转正式单' : gap.length ? '需补训后派单' : '技能匹配，可直接派单'),
      records,
    },
    credit: cached?.credit ?? {
      score: person?.creditScore ?? null,
      hint: !person ? '尚未匹配人员' : (person.creditScore ?? 0) < 70 ? '信用偏低，派单需先培训' : '信用正常，优先派单',
    },
    fulfill: cached?.fulfill ?? {
      stage: FULFILL[order.status] || order.status,
      note: order.description,
    },
  }
}

function refreshKpis(data: CommandSnapshot): CommandSnapshot {
  const alerts = [
    ...data.parts
      .filter((p) => p.status !== '正常' && p.status !== '已转单')
      .map((p) => ({
        id: `a-${p.id}`,
        level: 'warn',
        title: `${p.kind}异常，待转入政务工单`,
        nodeId: p.node_id,
        orderId: data.orders.find((o) => o.nodeId === p.node_id && o.title.includes(p.kind))?.id || '',
      })),
    ...data.persons
      .filter((p) => p.creditScore < 70)
      .map((p) => ({
        id: `a-${p.id}`,
        level: 'info',
        title: `${p.name}信用偏低，派单需先培训`,
        nodeId: data.nodes.find((n) => p.region.includes(n.name.replace('节点', '')) || n.name.includes(p.region))?.id || '',
        orderId: '',
      })),
    ...data.orders
      .filter((o) => o.status === 'fulfilling')
      .map((o) => ({
        id: `a-${o.id}`,
        level: 'warn',
        title: `履约中：${o.title}`,
        nodeId: o.nodeId,
        orderId: o.id,
      })),
  ]
  const nodes = data.nodes.map((n) => {
    const orders = data.orders.filter((o) => o.nodeId === n.id)
    const people = data.persons.filter((p) => p.region.includes(n.name.replace('节点', '')) || n.name.includes(p.region))
    return {
      ...n,
      orderCount: orders.length,
      peopleCount: people.length,
      trainingCount: people.reduce((s, p) => s + (p.trainings?.length || 0), 0),
      creditAvg: people.length ? Math.round(people.reduce((s, p) => s + p.creditScore, 0) / people.length) : n.creditAvg,
      overtime: orders.filter((o) => o.status === 'fulfilling').length,
    }
  })
  return {
    ...data,
    nodes,
    alerts,
    kpis: {
      orders: data.orders.length,
      people: data.persons.length,
      training: data.persons.reduce((s, p) => s + (p.trainings?.length || 0), 0),
      creditAvg: Math.round(data.persons.reduce((s, p) => s + p.creditScore, 0) / Math.max(1, data.persons.length)),
      companies: nodes.reduce((s, n) => s + Number(n.companies || 0), 0),
      output: Number(nodes.reduce((s, n) => s + Number(n.output_yi || 0), 0).toFixed(1)),
      alerts: alerts.length,
      overtime: data.orders.filter((o) => o.status === 'fulfilling').length,
    },
  }
}

export function CommandPage() {
  const [params] = useSearchParams()
  const [data, setData] = useState<CommandSnapshot | null>(null)
  const [twin, setTwin] = useState<TwinPayload | null>(null)
  const [layers, setLayers] = useState<Record<CommandLayer, boolean>>({
    orders: true,
    people: false,
    training: false,
    industry: true,
    parts: true,
    alerts: true,
  })
  const [selNodeId, setSelNodeId] = useState<string | null>(null)
  const [pen, setPen] = useState<CommandPenetrate | null>(null)
  const [msg, setMsg] = useState('')
  const [tab, setTab] = useState<'node' | 'orders' | 'people' | 'pen'>('node')
  const [penFocus, setPenFocus] = useState<PenStepKey | 'all' | null>(null)
  const [opcPerson, setOpcPerson] = useState<CommandPerson | null>(null)
  const [alertPartId, setAlertPartId] = useState<string | null>(null)
  const [industryOpen, setIndustryOpen] = useState(false)
  const labelLayer = useRef<HTMLDivElement>(null)
  const lastPick = useRef({ id: '', t: 0 })

  const pickNode = (id: string | null, opts?: { force?: boolean }) => {
    if (!id) {
      setSelNodeId(null)
      setIndustryOpen(false)
      return
    }
    const nowPick = performance.now()
    if (!opts?.force && lastPick.current.id === id && nowPick - lastPick.current.t < 120) return
    lastPick.current = { id, t: nowPick }
    const next = !opts?.force && selNodeId === id ? null : id
    setSelNodeId(next)
    setTab('node')
    if (!next) setIndustryOpen(false)
  }

  const openIndustry = (id: string) => {
    pickNode(id, { force: true })
    setIndustryOpen(true)
  }

  useEffect(() => {
    let alive = true
    Promise.all([
      fetch('/data/command.json').then((r) => r.json() as Promise<CommandSnapshot>),
      fetch('/data/geo/weixian-buildings.json').then((r) => r.json() as Promise<TwinPayload>),
    ])
      .then(([snapshot, geo]) => {
        if (!alive) return
        const counts = geo.buildings.reduce<Record<string, number>>((acc, b) => {
          acc[b.nodeId] = (acc[b.nodeId] || 0) + 1
          return acc
        }, {})
        const withCounts: CommandSnapshot = {
          ...snapshot,
          persons: attachTrainings(snapshot.persons),
          nodes: snapshot.nodes.map((n) => ({ ...n, buildingCount: counts[n.id] || 0 })),
        }
        setData(refreshKpis(withCounts))
        setTwin(geo)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  const openOrder = (id: string) => {
    const order = data?.orders.find((o) => o.id === id)
    if (!order || !data) {
      setMsg('这张订单暂时查不到穿透信息')
      return
    }
    setPen(synthesizePen(order, data.persons, data.penetrate?.[id]))
    setOpcPerson(null)
    setPenFocus('all')
  }

  useEffect(() => {
    const oid = params.get('order')
    if (oid && data) openOrder(oid)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, data])

  const openAlert = (id: string) => {
    if (!data) return
    const part = data.parts.find((p) => p.id === id)
    if (!part) return
    if (part.status === '正常') {
      setMsg(`${part.kind}运行正常，无预警`)
      return
    }
    pickNode(part.node_id, { force: true })
    setAlertPartId(id)
    setOpcPerson(null)
    setPenFocus(null)
    setLayers((s) => ({ ...s, alerts: true }))
  }

  const turnPart = (id: string) => {
    if (!data) return
    const part = data.parts.find((p) => p.id === id)
    if (!part) return
    if (part.status === '正常') {
      setMsg(`${part.kind}运行正常，无需转单`)
      setLayers((s) => ({ ...s, parts: true }))
      return
    }
    if (part.status === '已转单') {
      setMsg(`${part.kind}已转入维修工单`)
      setLayers((s) => ({ ...s, parts: true, orders: true }))
      return
    }
    const orderId = `o-ticket-${id}`
    const existing = data.orders.find((o) => o.id === orderId)
    const ticket: CommandOrder = existing ?? {
      id: orderId,
      title: `${part.kind}维修工单`,
      orderKind: 'government',
      issuerKind: 'government',
      publishUnit: part.org,
      status: 'bidding',
      skills: ['设备维护'],
      nodeId: part.node_id,
      description: `${part.kind}异常，由调度大厅转入 OPC 政务工单`,
    }
    const next = refreshKpis({
      ...data,
      parts: data.parts.map((p) => (p.id === id ? { ...p, status: '已转单' } : p)),
      orders: existing ? data.orders : [...data.orders, ticket],
    })
    setData(next)
    setMsg(`已转入维修工单 ${orderId}`)
    setLayers((s) => ({ ...s, parts: true, orders: true }))
    setPen(synthesizePen(ticket, next.persons))
    setTab('pen')
    setPenFocus('all')
  }

  const selNode = data?.nodes.find((n) => n.id === selNodeId) ?? null
  const alertPart = data?.parts.find((p) => p.id === alertPartId) ?? null
  const visibleOrders = useMemo(() => {
    if (!data) return []
    if (!selNode) return data.orders
    return data.orders.filter((o) => o.nodeId === selNode.id)
  }, [data, selNode])
  const visiblePeople = useMemo(() => {
    if (!data || !selNode) return data?.persons ?? []
    return data.persons.filter((p) => p.region.includes(selNode.name.replace('节点', '')) || selNode.name.includes(p.region))
  }, [data, selNode])

  const projectSkills = useMemo(() => pen?.order?.skills ?? [], [pen])

  const mix = useMemo(() => {
    const acc = new Map<string, number>()
    for (const n of data?.nodes ?? []) {
      for (const i of n.industries || []) acc.set(i.name, (acc.get(i.name) || 0) + i.share)
    }
    const entries = [...acc.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4)
    const sum = entries.reduce((s, [, v]) => s + v, 0) || 1
    return entries.map(([name, v]) => ({ name, share: Math.round((v / sum) * 100) }))
  }, [data])

  if (!data || !twin) {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-[#070d18] text-cyan-200/80">
        <p className="hud-kicker">魏县OPC智能管理服务系统·调度大厅</p>
        <p className="mt-3 text-sm tracking-[0.28em] text-white/70">数字孪生同步中</p>
        <span className="hud-pulse mt-4 h-px w-32 bg-cyan-400" />
      </div>
    )
  }

  const leftKpis: [string, string | number, string][] = [
    ['在场订单', data.kpis.orders, '单'],
    ['可调度人员', data.kpis.people, '人'],
    ['培训档案', data.kpis.training, '门'],
    ['信用均值', data.kpis.creditAvg, '分'],
  ]
  const cityKpis: [string, string | number, string][] = [
    ['企业', data.kpis.companies, '家'],
    ['产值', data.kpis.output, '亿'],
    ['告警', data.kpis.alerts, '起'],
    ['白模', twin.buildingCount, '栋'],
  ]
  const donut = mix
    .map((_, i) => `${['#3ecbff', '#2aa8d4', '#67e8f9', '#155e75'][i]} ${mix.slice(0, i).reduce((s, x) => s + x.share, 0)}% ${mix.slice(0, i + 1).reduce((s, x) => s + x.share, 0)}%`)
    .join(', ')

  return (
    <div className="hud-root relative isolate h-full overflow-hidden bg-[#070d18]">
      <div className="absolute inset-0 z-0 isolate overflow-hidden">
        <SceneBoundary>
          <CommandParkScene
            buildings={twin.buildings}
            nodes={data.nodes}
            orders={data.orders}
            parts={data.parts}
            layers={layers}
            selectedId={selNodeId}
            focusPartId={alertPartId}
            htmlPortal={labelLayer}
            onSelectNode={(id) => pickNode(id)}
            onOpenIndustry={openIndustry}
            onSelectOrder={openOrder}
            onSelectPart={turnPart}
            onSelectAlert={openAlert}
          />
        </SceneBoundary>
      </div>

      <div className="pointer-events-none absolute inset-0 z-50">
        <header className="hud-topbar pointer-events-auto relative grid grid-cols-[1fr_auto_1fr] items-center px-5">
          <nav className="flex items-center justify-self-start gap-2 text-[12px] tracking-[0.18em]">
            <BackToEntry />
          </nav>
          <h1 className="text-center text-[18px] font-light tracking-[0.08em] text-white [text-indent:0.08em]">
            魏县OPC智能管理服务系统·调度大厅
          </h1>
          <div className="justify-self-end">
            <HudClock />
          </div>
        </header>

        <aside className="pointer-events-auto absolute left-3 top-[calc(50%+24px)] z-10 flex w-[268px] max-h-[calc(100%-6.5rem)] -translate-y-1/2 flex-col gap-2 overflow-y-auto scrollbar-hud">
          <HudBox className="p-3">
            <p className="hud-kicker mb-2">指挥态势总览</p>
            <div className="grid grid-cols-2 gap-2">
              {leftKpis.map(([k, v, unit]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    if (k === '在场订单') setTab('orders')
                    else if (k === '可调度人员') setTab('people')
                    else if (k === '培训档案') {
                      setLayers((s) => ({ ...s, training: true }))
                      setTab('people')
                    } else setTab('node')
                  }}
                  className="min-h-[54px] px-1.5 py-1.5 text-left hover:bg-cyan-400/10"
                >
                  <p className="text-[10px] text-cyan-100/45">{k}</p>
                  <p className="hud-num text-[20px] text-[#3ecbff]">
                    {v}
                    <span className="ml-1 text-[10px] text-cyan-100/35">{unit}</span>
                  </p>
                </button>
              ))}
            </div>
          </HudBox>
          <HudBox className="p-3">
            <p className="hud-kicker mb-2">全市运行指标</p>
            <div className="grid grid-cols-2 gap-2">
              {cityKpis.map(([k, v, unit]) => (
                <div key={k}>
                  <p className="text-[10px] text-cyan-100/45">{k}</p>
                  <p className="hud-num text-[16px] text-cyan-50">
                    {v}
                    <span className="ml-1 text-[10px] text-cyan-100/35">{unit}</span>
                  </p>
                </div>
              ))}
            </div>
          </HudBox>
          <HudBox className="p-3">
            <p className="hud-kicker">区域产业分布</p>
            <div className="mt-3 flex items-center gap-3">
              <div
                className="size-[72px] shrink-0 rounded-full"
                style={{
                  boxShadow: '0 0 16px rgba(62,203,255,0.2)',
                  background: mix.length ? `conic-gradient(${donut})` : 'conic-gradient(#3ecbff 0 100%)',
                }}
              >
                <div className="m-[8px] flex size-[56px] items-center justify-center rounded-full bg-[#051018] text-center text-[9px] leading-tight text-cyan-100/70">
                  企业
                  <br />
                  <span className="hud-num text-[12px] text-[#3ecbff]">{data.kpis.companies}</span>
                </div>
              </div>
              <div className="min-w-0 space-y-1">
                {mix.map((m, i) => (
                  <p key={m.name} className="truncate text-[10px] text-cyan-50/70">
                    <span
                      className="mr-1 inline-block size-1.5 rounded-full"
                      style={{ background: ['#3ecbff', '#2aa8d4', '#67e8f9', '#155e75'][i] }}
                    />
                    {m.name} {m.share}%
                  </p>
                ))}
              </div>
            </div>
          </HudBox>
          {data.alerts.slice(0, 4).map((a) => (
            <button
              key={a.id}
              type="button"
              className="pointer-events-auto"
              onClick={() => {
                const part = data.parts.find((p) => `a-${p.id}` === a.id)
                if (part && part.status !== '正常') {
                  openAlert(part.id)
                  return
                }
                if (a.nodeId) pickNode(a.nodeId, { force: true })
                if (a.orderId) openOrder(a.orderId)
              }}
            >
              <HudBox className="px-3 py-2 text-left text-[11px] text-cyan-50">
                <p className="hud-kicker">实时预警</p>
                <p className="mt-0.5 leading-snug">{a.title}</p>
              </HudBox>
            </button>
          ))}
        </aside>

        <aside className="pointer-events-none absolute bottom-5 right-3 top-16 flex w-[300px] flex-col gap-2">
          <HudBox className="shrink-0 p-3">
            <p className="hud-kicker mb-2">图层开关</p>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
              {LAYER_OPTS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => {
                    setLayers((s) => ({ ...s, [l.id]: !s[l.id] }))
                    if (l.id === 'training' && !layers.training) setTab('people')
                  }}
                  className="flex items-center justify-between text-[11px] text-cyan-50/80"
                >
                  {l.label}
                  <span className={`hud-led ${layers[l.id] ? 'is-on' : ''}`}>
                    <span />
                  </span>
                </button>
              ))}
            </div>
          </HudBox>
          <HudBox className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <div className="flex shrink-0 gap-0.5 border-b border-cyan-400/15 px-1 pt-1">
              {(
                [
                  ['node', '节点档案'],
                  ['orders', '在场订单'],
                  ['people', '可调度人员'],
                  ['pen', '全景穿透'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`hud-tab shrink-0 px-2 py-2 text-[10px] ${tab === id ? 'is-on' : 'hover:text-cyan-100'}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="scrollbar-hud min-h-0 flex-1 overflow-auto p-3">
              {tab === 'node' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1">
                    {data.nodes.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => pickNode(n.id)}
                        className={`border px-2 py-1 text-[10px] tracking-wide ${
                          selNodeId === n.id
                            ? 'border-cyan-300/70 bg-cyan-400/15 text-cyan-50'
                            : 'border-cyan-400/20 text-cyan-100/55 hover:border-cyan-300/40 hover:text-cyan-50'
                        }`}
                      >
                        {n.name.replace('节点', '')}
                      </button>
                    ))}
                  </div>
                  {selNode ? (
                    <>
                      <div
                        className="flex h-20 w-full flex-col justify-end p-3"
                        style={{ background: NODE_BANNER[selNode.id] }}
                      >
                        <p className="hud-kicker text-white/70">流量节点</p>
                        <h2 className="text-base tracking-wide text-white">{selNode.name}</h2>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <Stat k="流量" v={selNode.flow.toLocaleString()} />
                        <Stat k="企业" v={`${selNode.companies}家`} />
                        <Stat k="产值" v={`${selNode.output_yi}亿`} />
                      </div>
                      <div>
                        <p className="hud-kicker">对照 OPC 侧数据</p>
                        <div className="mt-2 grid grid-cols-3 gap-2">
                          <button type="button" onClick={() => setTab('orders')} className="text-left">
                            <Stat k="本节点订单" v={`${visibleOrders.length}单`} />
                          </button>
                          <button type="button" onClick={() => setTab('people')} className="text-left">
                            <Stat k="可调度人员" v={`${visiblePeople.length}人`} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setLayers((s) => ({ ...s, training: true }))
                              setTab('people')
                            }}
                            className="text-left"
                          >
                            <Stat
                              k="培训课程"
                              v={`${visiblePeople.reduce((s, p) => s + (p.trainings?.length || 0), 0)}门`}
                            />
                          </button>
                        </div>
                      </div>
                      <div>
                        <div className="mb-1.5 flex items-center justify-between">
                          <p className="hud-kicker">OPC 订单</p>
                          <button type="button" onClick={() => setTab('orders')} className="text-[10px] text-cyan-200/55">
                            全部
                          </button>
                        </div>
                        <div className="space-y-1.5">
                          {visibleOrders.slice(0, 3).map((o) => (
                            <button
                              key={o.id}
                              type="button"
                              onClick={() => openOrder(o.id)}
                              className="block w-full border border-cyan-400/12 bg-cyan-400/[0.03] px-2.5 py-2 text-left hover:border-cyan-300/40"
                            >
                              <p className="truncate text-[12px] text-white">{o.title}</p>
                              <p className="text-[10px] text-cyan-100/40">
                                {orderClassLabel(o.orderKind, o.issuerKind)} · {FULFILL[o.status] || o.status}
                              </p>
                            </button>
                          ))}
                          {!visibleOrders.length && <p className="text-[11px] text-cyan-100/35">本节点暂无在场订单</p>}
                        </div>
                      </div>
                      <div>
                        <div className="mb-1.5 flex items-center justify-between">
                          <p className="hud-kicker">可调度人员</p>
                          <button type="button" onClick={() => setTab('people')} className="text-[10px] text-cyan-200/55">
                            全部
                          </button>
                        </div>
                        <div className="space-y-1.5">
                          {visiblePeople.slice(0, 3).map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => {
                                setPenFocus(null)
                                setOpcPerson(p)
                              }}
                              className="block w-full border border-cyan-400/12 bg-cyan-400/[0.03] px-2.5 py-2 text-left hover:border-cyan-300/40"
                            >
                              <p className="text-[12px] text-white">{p.name}</p>
                              <p className="truncate text-[10px] text-cyan-100/40">
                                {p.skills.join('/')} · 信用 {p.creditScore} · 培训 {p.trainings?.length || 0}门 · {p.status}
                              </p>
                            </button>
                          ))}
                          {!visiblePeople.length && <p className="text-[11px] text-cyan-100/35">本节点暂无可调度人员</p>}
                        </div>
                      </div>
                      {msg && <p className="text-xs text-cyan-200">{msg}</p>}
                      {(selNode.industries || []).length > 0 && (
                        <div>
                          <p className="hud-kicker">产业构成</p>
                          <button
                            type="button"
                            onClick={() => setIndustryOpen(true)}
                            className="mt-2 flex w-full items-center gap-3 text-left"
                          >
                            <div
                              className="size-[72px] shrink-0 rounded-full"
                              style={{
                                boxShadow: '0 0 16px rgba(62,203,255,0.2)',
                                background: industryPieBackground(selNode.industries || []),
                              }}
                            >
                              <div className="m-[8px] flex size-[56px] items-center justify-center rounded-full bg-[#051018] text-center text-[9px] leading-tight text-cyan-100/70">
                                产业
                                <br />
                                <span className="hud-num text-[11px] text-[#3ecbff]">{selNode.industries?.length ?? 0}</span>
                              </div>
                            </div>
                            <div className="min-w-0 flex-1 space-y-1">
                              {(selNode.industries || []).map((ind, i) => (
                                <p key={ind.name} className="flex items-center justify-between gap-2 text-[10px] text-cyan-50/70">
                                  <span className="truncate">
                                    <span
                                      className="mr-1 inline-block size-1.5 rounded-full"
                                      style={{ background: industryColor(ind.name, i) }}
                                    />
                                    {ind.name}
                                  </span>
                                  <span className="hud-num shrink-0">{ind.share}%</span>
                                </p>
                              ))}
                            </div>
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-sm text-cyan-100/40">点选图上流量节点，查看该节点流量、企业数量、产值规模，并对照 OPC 订单与人员。</p>
                  )}
                </div>
              )}

              {tab === 'orders' && (
                <div className="space-y-2">
                  {visibleOrders.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => openOrder(o.id)}
                      className="block w-full border border-cyan-400/15 bg-cyan-400/[0.03] px-3 py-2.5 text-left transition hover:border-cyan-300/45"
                    >
                      <p className="text-sm text-white">{o.title}</p>
                      <p className="mt-1 text-[11px] text-cyan-100/45">
                        {orderClassLabel(o.orderKind, o.issuerKind)} · {o.publishUnit} · {FULFILL[o.status] || o.status}
                      </p>
                    </button>
                  ))}
                </div>
              )}

              {tab === 'people' && (
                <div className="space-y-2">
                  {visiblePeople.map((p) => {
                    const recs = markRelatedTrainings(p.trainings ?? [], projectSkills)
                    const showAll = layers.training || Boolean(pen?.person?.id === p.id)
                    const shown = showAll ? recs : recs.slice(0, 3)
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setPenFocus(null)
                          setOpcPerson(p)
                        }}
                        className="block w-full border border-cyan-400/15 bg-cyan-400/[0.03] px-3 py-2.5 text-left transition hover:border-cyan-300/45"
                      >
                        <p className="text-sm text-white">{p.name}</p>
                        <p className="text-[11px] text-cyan-100/45">
                          {p.region} · {p.skills.join('/')} · 信用 {p.creditScore} · {p.status}
                        </p>
                        <p className="mt-1.5 text-[10px] tracking-wide text-cyan-200/40">
                          培训档案 {recs.length}门
                          {projectSkills.length ? ` · 本项目相关 ${recs.filter((r) => r.related).length}门` : ''}
                        </p>
                        <div className="mt-1.5 space-y-1">
                          {shown.map((r) => (
                            <p
                              key={`${p.id}-${r.course}-${r.date}`}
                              className={`text-[11px] leading-snug ${
                                r.related ? 'font-bold text-white' : 'font-normal text-cyan-100/55'
                              }`}
                            >
                              {r.related ? '★ ' : ''}
                              {r.course}
                              <span className="ml-1 font-normal text-cyan-100/35">
                                {r.hours}学时 · {r.result} · {r.date}
                              </span>
                            </p>
                          ))}
                          {!showAll && recs.length > 3 && (
                            <p className="text-[10px] text-cyan-200/40">其余 {recs.length - 3} 门见培训图层或穿透详情</p>
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}

              {tab === 'pen' && !pen?.order && (
                <p className="text-sm text-cyan-100/40">点选订单，沿来源 → 订单 → OPC画像 → 培训 → 信用 → 履约穿透。点击环节可弹出详情。</p>
              )}
              {tab === 'pen' && pen?.order && (
                <PenetratePanel pen={pen} nodes={data.nodes} onOpenStep={(k) => setPenFocus(k)} />
              )}
            </div>
          </HudBox>
        </aside>
      </div>
      <div ref={labelLayer} className="pointer-events-none absolute inset-0 z-30" />
      {pen && penFocus && (
        <PenetrateDialog
          pen={pen}
          nodes={data.nodes}
          focus={penFocus}
          onFocus={setPenFocus}
          onClose={() => setPenFocus(null)}
        />
      )}
      {opcPerson && (
        <OpcPersonDialog
          person={opcPerson}
          projectSkills={projectSkills}
          onClose={() => setOpcPerson(null)}
        />
      )}
      {industryOpen && selNode && (selNode.industries || []).length > 0 && (
        <IndustryPieDialog node={selNode} onClose={() => setIndustryOpen(false)} />
      )}
      {alertPart && (
        <AlertInfoCard
          part={alertPart}
          nodeName={data.nodes.find((n) => n.id === alertPart.node_id)?.name ?? '属地园区'}
          onClose={() => setAlertPartId(null)}
          onDispatch={() => {
            const id = alertPart.id
            setAlertPartId(null)
            turnPart(id)
          }}
        />
      )}
    </div>
  )
}

function HudClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  const week = ['日', '一', '二', '三', '四', '五', '六'][now.getDay()]
  const clock = `${now.getFullYear()}年${String(now.getMonth() + 1).padStart(2, '0')}月${String(now.getDate()).padStart(2, '0')}日 周${week}  ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
  return <p className="hud-num ml-auto text-[11px] text-cyan-100/70">{clock}</p>
}

function SceneBoundary({ children }: { children: ReactNode }) {
  return <SceneBoundaryInner>{children}</SceneBoundaryInner>
}

class SceneBoundaryInner extends Component<{ children: ReactNode }, { crashed: boolean; n: number }> {
  state = { crashed: false, n: 0 }
  static getDerivedStateFromError() {
    return { crashed: true }
  }
  render() {
    if (this.state.crashed) {
      return (
        <div className="flex h-full flex-col items-center justify-center gap-3 bg-[#070e1a]">
          <p className="text-sm text-cyan-100/70">三维场景未显示</p>
          <button
            type="button"
            className="rounded-xl border border-cyan-400/45 px-4 py-2 text-[13px] text-white hover:bg-cyan-400/10"
            onClick={() => this.setState((s) => ({ crashed: false, n: s.n + 1 }))}
          >
            点击恢复调度大厅
          </button>
        </div>
      )
    }
    return (
      <div key={this.state.n} className="h-full w-full">
        {this.props.children}
      </div>
    )
  }
}

function HudBox({ className = '', children }: { className?: string; children: ReactNode }) {
  return <div className={`hud-panel pointer-events-auto ${className}`}>{children}</div>
}

function donutSlicePath(cx: number, cy: number, r: number, ir: number, a0: number, a1: number) {
  const large = a1 - a0 > Math.PI ? 1 : 0
  const x0 = cx + Math.cos(a0) * r
  const y0 = cy + Math.sin(a0) * r
  const x1 = cx + Math.cos(a1) * r
  const y1 = cy + Math.sin(a1) * r
  const ix0 = cx + Math.cos(a1) * ir
  const iy0 = cy + Math.sin(a1) * ir
  const ix1 = cx + Math.cos(a0) * ir
  const iy1 = cy + Math.sin(a0) * ir
  return `M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} L ${ix0} ${iy0} A ${ir} ${ir} 0 ${large} 0 ${ix1} ${iy1} Z`
}

function IndustryPieDialog({
  node,
  onClose,
}: {
  node: CommandNode
  onClose: () => void
}) {
  const [hover, setHover] = useState<string | null>(null)
  const mix = node.industries || []
  const R = 86
  const IR = 48
  const CX = 130
  const CY = 130
  const total = mix.reduce((s, m) => s + m.share, 0) || 1
  let start = -Math.PI / 2
  const wedges = mix.map((m, i) => {
    const angle = (m.share / total) * Math.PI * 2
    const a0 = start
    const a1 = start + angle
    start = a1
    const mid = a0 + angle / 2
    return {
      ...m,
      color: industryColor(m.name, i),
      a0,
      a1,
      mid,
      d: donutSlicePath(CX, CY, R, IR, a0, a1),
      lx: CX + Math.cos(mid) * (R + 28),
      ly: CY + Math.sin(mid) * (R + 28),
    }
  })
  const drawn = hover ? [...wedges.filter((w) => w.name !== hover), ...wedges.filter((w) => w.name === hover)] : wedges

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="pointer-events-auto absolute inset-0 z-[80] flex items-center justify-center bg-[#020814]/72"
      onClick={onClose}
    >
      <div
        className="hud-panel mx-4 flex max-h-[82vh] w-[min(520px,92vw)] flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-cyan-400/15 px-5 py-3">
          <div>
            <p className="hud-kicker">产业构成</p>
            <h3 className="mt-0.5 text-base tracking-wide text-white">{node.name}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border border-cyan-400/25 px-2.5 py-1 text-[11px] text-cyan-100/70 hover:border-cyan-300/50 hover:text-white"
          >
            关闭
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-auto px-5 py-4">
          <svg viewBox="-16 -16 292 292" className="mx-auto block h-[280px] w-[280px] overflow-visible">
            {drawn.map((w) => {
              const on = hover === w.name
              return (
                <path
                  key={w.name}
                  d={w.d}
                  fill={w.color}
                  opacity={hover && !on ? 0.55 : 0.95}
                  onMouseEnter={() => setHover(w.name)}
                  onMouseLeave={() => setHover(null)}
                  style={{
                    cursor: 'pointer',
                    transformOrigin: `${CX}px ${CY}px`,
                    transform: on
                      ? `translate(${Math.cos(w.mid) * 8}px, ${Math.sin(w.mid) * 8}px) scale(1.1)`
                      : 'translate(0px, 0px) scale(1)',
                    filter: on ? `drop-shadow(0 0 14px ${w.color})` : 'none',
                    transition: 'transform 180ms ease, filter 180ms ease, opacity 180ms ease',
                  }}
                />
              )
            })}
            <circle cx={CX} cy={CY} r={IR - 1} fill="#051018" />
            <text x={CX} y={CY - 4} textAnchor="middle" fill="rgba(186,230,253,0.7)" fontSize="11">
              产业
            </text>
            <text x={CX} y={CY + 14} textAnchor="middle" fill="#3ecbff" fontSize="16">
              {mix.length}
            </text>
            {wedges.map((w) => (
              <text
                key={`${w.name}-l`}
                x={w.lx}
                y={w.ly}
                textAnchor="middle"
                fill={hover === w.name ? '#fff' : '#e0f2fe'}
                fontSize={hover === w.name ? 12 : 10}
                style={{ pointerEvents: 'none', transition: 'font-size 180ms ease' }}
              >
                {w.share}%
              </text>
            ))}
          </svg>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {wedges.map((w) => {
              const on = hover === w.name
              return (
                <button
                  key={w.name}
                  type="button"
                  onMouseEnter={() => setHover(w.name)}
                  onMouseLeave={() => setHover(null)}
                  className={`flex items-center justify-between gap-2 rounded-lg px-1.5 py-1 text-[12px] transition ${
                    on ? 'bg-white/8 text-white' : 'text-cyan-50/80'
                  }`}
                >
                  <span className="truncate">
                    <span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: w.color }} />
                    {w.name}
                  </span>
                  <span className="hud-num shrink-0 text-cyan-100">{w.share}%</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

function AlertInfoCard({
  part,
  nodeName,
  onClose,
  onDispatch,
}: {
  part: CommandPart
  nodeName: string
  onClose: () => void
  onDispatch: () => void
}) {
  const rows: [string, string][] = [
    ['预警事项', `${part.kind}异常`],
    ['所属园区', nodeName],
    ['主管单位', part.org],
    ['部件编号', part.id],
    ['当前状态', part.status],
    ['处置建议', part.status === '已转单' ? '已转入维修工单，持续跟踪履约' : '立即转入 OPC 政务工单，调度人员现场处置'],
  ]

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="pointer-events-none absolute bottom-6 right-[312px] z-[70] px-2">
      <div
        className="hud-panel pointer-events-auto w-[min(360px,92vw)] overflow-hidden border-orange-400/40 shadow-[0_0_28px_rgba(255,90,30,0.22)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-orange-400/20 px-4 py-2.5">
          <div>
            <p className="hud-kicker text-orange-200/80">实时预警</p>
            <h3 className="mt-0.5 text-[15px] tracking-wide text-white">{part.kind}异常 · 已定位</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border border-orange-400/30 px-2.5 py-1 text-[11px] text-orange-100/70 hover:border-orange-300/60 hover:text-white"
          >
            关闭
          </button>
        </div>
        <div className="space-y-2 px-4 py-3">
          {rows.map(([k, v]) => (
            <div key={k} className="border border-orange-400/12 bg-orange-500/[0.05] px-3 py-1.5">
              <p className="hud-kicker text-orange-200/55">{k}</p>
              <p className="mt-0.5 text-[13px] text-orange-50">{v}</p>
            </div>
          ))}
          {part.status !== '已转单' && (
            <button
              type="button"
              onClick={onDispatch}
              className="mt-1 w-full border border-orange-300/50 bg-orange-500/15 py-2 text-[12px] tracking-wide text-orange-50 hover:bg-orange-500/28"
            >
              转入维修工单
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function Stat({ k, v }: { k: string; v: string | number }) {
  return (
    <div className="border border-cyan-400/12 bg-cyan-400/[0.04] px-2.5 py-2">
      <p className="hud-kicker">{k}</p>
      <p className="hud-num mt-0.5 text-sm text-cyan-100">{v}</p>
    </div>
  )
}

function TrainingArchive({ records }: { records: CommandTrainingRecord[] }) {
  if (!records.length) {
    return <p className="text-[12px] text-cyan-100/40">该 OPC 暂无培训档案</p>
  }
  return (
    <div className="space-y-2">
      <p className="hud-kicker">全部已训课程 · 加粗为本项目相关</p>
      {records.map((r) => (
        <div
          key={`${r.course}-${r.date}-${r.certNo}`}
          className={`border px-3 py-2.5 ${
            r.related ? 'border-cyan-300/45 bg-cyan-400/[0.08]' : 'border-cyan-400/12 bg-cyan-400/[0.03]'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <p className={`text-sm leading-snug ${r.related ? 'font-bold text-white' : 'font-normal text-cyan-50'}`}>
              {r.related ? '★ ' : ''}
              {r.course}
            </p>
            <span
              className={`shrink-0 text-[10px] ${
                r.result === '在训' ? 'text-amber-200' : r.result === '优秀' ? 'text-cyan-200' : 'text-cyan-100/45'
              }`}
            >
              {r.result}
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-cyan-100/50">
            技能 {r.skill} · {r.hours}学时 · {r.mode} · 成绩 {r.score || '—'}
          </p>
          <p className="text-[11px] leading-relaxed text-cyan-100/40">
            {r.period} · {r.org} · {r.venue}
          </p>
          <p className="text-[11px] leading-relaxed text-cyan-100/40">
            讲师 {r.instructor} · {r.certificate}
            {r.certNo !== '—' ? ` · ${r.certNo}` : ''}
          </p>
        </div>
      ))}
    </div>
  )
}

type PenStepKey = '来源' | '订单' | 'OPC画像' | '培训' | 'OPC信用' | '履约'

function buildPenSteps(pen: CommandPenetrate, nodes: CommandNode[]) {
  const nodeName = nodes.find((n) => n.id === pen.order.nodeId)?.name || pen.order.nodeId
  const sum = summarizeTrainings(pen.training.records ?? [])
  return [
    {
      k: '来源' as const,
      v: pen.source,
      s: orderClassLabel(pen.kind, pen.issuerKind),
      rows: [
        ['发布单位', pen.source],
        ['订单类型', orderClassLabel(pen.kind, pen.issuerKind)],
        ['所属节点', nodeName],
        ['签发方', pen.issuerKind === 'government' ? '政务' : pen.issuerKind === 'park' ? '园区' : pen.issuerKind === 'coop' ? '合作社' : '企业'],
      ],
      note: '订单从发布单位进入调度大厅，按节点归档后对照 OPC 侧人员。',
    },
    {
      k: '订单' as const,
      v: pen.order.title,
      s: `${nodeName} · ${FULFILL[pen.order.status] || pen.order.status}`,
      rows: [
        ['标题', pen.order.title],
        ['节点', nodeName],
        ['状态', FULFILL[pen.order.status] || pen.order.status],
        ['技能', pen.order.skills.join(' / ')],
        ['工单号', pen.order.id],
      ],
      note: pen.order.description,
    },
    {
      k: 'OPC画像' as const,
      v: pen.person ? pen.person.name : '待匹配',
      s: pen.person ? `${pen.person.region} · ${pen.person.skills.join('/')}` : '尚未锁定人员',
      rows: pen.person
        ? [
            ['姓名', pen.person.name],
            ['属地', pen.person.region],
            ['技能', pen.person.skills.join(' / ')],
            ['状态', pen.person.status],
            ['人员编号', pen.person.id],
          ]
        : [['匹配', '尚未锁定可调度人员']],
      note: pen.person ? '按技能重合与信用排序锁定的首选画像。' : '可在可调度人员中继续比选。',
    },
    {
      k: '培训' as const,
      v: `${sum.total}门课`,
      s: sum.related ? `本项目相关 ${sum.related}门 · ${sum.hours}学时` : `${sum.hours}学时 · ${pen.training.status}`,
      rows: [
        ['培训档案', `共 ${sum.total} 门 · 累计 ${sum.hours} 学时`],
        ['本项目相关', sum.related ? `${sum.related}门（加粗展示）` : '无直接相关课'],
        ['技能缺口', pen.training.gap.length ? pen.training.gap.join('、') : '无'],
        ['派单研判', pen.training.status],
      ],
      note: pen.training.gap.length
        ? '下列为该 OPC 全部已训课程，与本项目技能相关的已加粗；缺口课补训完成前不转入正式履约。'
        : '下列为该 OPC 全部已训课程，与本项目技能相关的已加粗。',
    },
    {
      k: 'OPC信用' as const,
      v: String(pen.credit.score ?? '—'),
      s: pen.credit.hint,
      rows: [
        ['OPC信用分', String(pen.credit.score ?? '—')],
        ['研判', pen.credit.hint],
      ],
      note: (pen.credit.score ?? 0) < 70 ? '信用偏低，建议见习或培训后再派正式单。' : '信用正常，可优先派单。',
    },
    {
      k: '履约' as const,
      v: pen.fulfill.stage,
      s: pen.fulfill.note,
      rows: [
        ['阶段', pen.fulfill.stage],
        ['说明', pen.fulfill.note],
        ['订单状态', FULFILL[pen.order.status] || pen.order.status],
      ],
      note: '履约进度随现场回传更新，异常可转政务工单。',
    },
  ]
}

function PenetratePanel({
  pen,
  nodes,
  onOpenStep,
}: {
  pen: CommandPenetrate
  nodes: CommandNode[]
  onOpenStep: (k: PenStepKey) => void
}) {
  const steps = buildPenSteps(pen, nodes)
  return (
    <div>
      <p className="mb-2 text-[10px] tracking-wide text-cyan-200/40">点击环节弹出详情</p>
      <PenChain steps={steps} onStep={onOpenStep} />
    </div>
  )
}

function PenChain({
  steps,
  onStep,
  activeKey,
}: {
  steps: { k: PenStepKey; v: string; s: string }[]
  onStep?: (k: PenStepKey) => void
  activeKey?: PenStepKey | null
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const uid = useId().replace(/:/g, '')
  const [geom, setGeom] = useState({ w: 0, xs: [] as number[] })

  useLayoutEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const measure = () => {
      const box = el.getBoundingClientRect()
      const xs = [...el.querySelectorAll<HTMLElement>('[data-pen-node]')].map((n) => {
        const b = n.getBoundingClientRect()
        return b.left + b.width / 2 - box.left
      })
      setGeom({ w: box.width, xs })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [steps.length])

  const y = 20
  const path =
    geom.xs.length > 1 ? `M ${geom.xs.map((x) => `${x} ${y}`).join(' L ')}` : ''
  const gid = `pen-chain-g-${uid}`
  const fid = `pen-chain-f-${uid}`

  return (
    <div ref={wrapRef} className="relative">
      {path && (
        <svg
          className="pointer-events-none absolute left-0 top-0 z-0 overflow-visible"
          width={Math.max(1, geom.w)}
          height={40}
        >
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#2eb8ee" stopOpacity="0.25" />
              <stop offset="18%" stopColor="#7ee0ff" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#e8fbff" stopOpacity="1" />
              <stop offset="82%" stopColor="#7ee0ff" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#2eb8ee" stopOpacity="0.25" />
            </linearGradient>
            <filter id={fid} x="-12%" y="-180%" width="124%" height="460%">
              <feGaussianBlur stdDeviation="3.2" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path d={path} fill="none" stroke="rgba(46,184,238,0.35)" strokeWidth="8" strokeLinecap="round" />
          <path
            d={path}
            fill="none"
            stroke="#3ecbff"
            strokeWidth="6"
            strokeLinecap="round"
            opacity="0.7"
            filter={`url(#${fid})`}
          />
          <path
            d={path}
            fill="none"
            stroke={`url(#${gid})`}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            className="pen-chain-dash"
            d={path}
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeDasharray="14 16"
            filter={`url(#${fid})`}
          />
        </svg>
      )}

      <div className="relative z-10 flex gap-1.5">
        {steps.map((st, i) => {
          const isActive = activeKey === st.k
          return (
            <button
              key={st.k}
              type="button"
              onClick={() => onStep?.(st.k)}
              className="group flex min-w-0 flex-1 flex-col items-center gap-2 text-left"
            >
              <span
                data-pen-node
                className={`relative flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full border text-[12px] font-semibold tracking-tight transition-all duration-200 ${
                  isActive
                    ? 'border-cyan-200 bg-cyan-400/30 text-white shadow-[0_0_18px_rgba(80,220,255,0.7)]'
                    : 'pen-chain-node border-cyan-300/55 bg-[#071526] text-cyan-100 group-hover:border-cyan-200/80 group-hover:bg-cyan-400/18 group-hover:text-white'
                }`}
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <div
                className={`w-full min-w-0 rounded-md border px-1.5 py-2 transition-all duration-200 ${
                  isActive
                    ? 'border-cyan-300/50 bg-cyan-400/[0.08]'
                    : 'border-cyan-400/12 bg-cyan-400/[0.02] group-hover:border-cyan-300/35 group-hover:bg-cyan-400/[0.06]'
                }`}
              >
                <p className="hud-kicker truncate text-center text-[10px]">{st.k}</p>
                <p className="mt-0.5 truncate text-center text-[11px] text-white" title={st.v}>
                  {st.v}
                </p>
                <p className="truncate text-center text-[9px] text-cyan-100/45" title={st.s}>
                  {st.s}
                </p>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function PenetrateDialog({
  pen,
  nodes,
  focus,
  onFocus,
  onClose,
}: {
  pen: CommandPenetrate
  nodes: CommandNode[]
  focus: PenStepKey | 'all'
  onFocus: (k: PenStepKey | 'all') => void
  onClose: () => void
}) {
  const steps = buildPenSteps(pen, nodes)
  const active = focus === 'all' ? null : steps.find((s) => s.k === focus)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="pointer-events-auto absolute inset-0 z-[80] flex items-center justify-center bg-[#020814]/72"
      onClick={onClose}
    >
      <div
        className={`hud-panel mx-4 flex max-h-[82vh] flex-col overflow-hidden ${
          focus === '培训' ? 'w-[min(760px,94vw)]' : 'w-[min(560px,92vw)]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-cyan-400/15 px-5 py-3">
          <div>
            <p className="hud-kicker">全景穿透</p>
            <h3 className="mt-0.5 text-base tracking-wide text-white">{focus === 'all' ? pen.order.title : `${active?.k ?? ''}详情`}</h3>
          </div>
          <button type="button" onClick={onClose} className="border border-cyan-400/25 px-2.5 py-1 text-[11px] text-cyan-100/70 hover:border-cyan-300/50 hover:text-white">
            关闭
          </button>
        </div>
        <div className="scrollbar-hud min-h-0 flex-1 overflow-auto p-5">
          {focus === 'all' ? (
            <div>
              <p className="mb-4 text-[12px] leading-relaxed text-cyan-100/55">{pen.order.description}</p>
              <PenChain steps={steps} onStep={onFocus} />
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-1">
                {steps.map((st, i) => (
                  <div key={st.k} className="flex items-center">
                    <button
                      type="button"
                      onClick={() => onFocus(st.k)}
                      className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[10px] transition ${
                        st.k === focus
                          ? 'border-cyan-300/70 bg-cyan-400/15 text-white shadow-[0_0_8px_rgba(80,220,255,0.35)]'
                          : 'border-cyan-400/20 text-cyan-100/50 hover:border-cyan-300/40 hover:text-cyan-100'
                      }`}
                    >
                      <span className="text-[9px] text-cyan-300/50">{String(i + 1).padStart(2, '0')}</span>
                      {st.k}
                    </button>
                    {i < steps.length - 1 && <span className="mx-0.5 text-cyan-400/30">→</span>}
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                {(active?.rows ?? []).map(([k, v]) => (
                  <div key={k} className="border border-cyan-400/12 bg-cyan-400/[0.03] px-3 py-2">
                    <p className="hud-kicker">{k}</p>
                    <p className="mt-0.5 text-sm text-cyan-50">{v}</p>
                  </div>
                ))}
              </div>
              {focus === '培训' && <TrainingArchive records={pen.training.records ?? []} />}
              {active?.note && <p className="text-[12px] leading-relaxed text-cyan-100/50">{active.note}</p>}
              <button type="button" onClick={() => onFocus('all')} className="text-[11px] text-cyan-200/60 hover:text-cyan-100">
                返回全链路
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function OpcPersonDialog({
  person,
  projectSkills,
  onClose,
}: {
  person: CommandPerson
  projectSkills: string[]
  onClose: () => void
}) {
  const recs = markRelatedTrainings(person.trainings ?? [], projectSkills)
  const sum = summarizeTrainings(recs)
  const rows: [string, string][] = [
    ['姓名', person.name],
    ['属地', person.region],
    ['技能', person.skills.join(' / ')],
    ['OPC信用', String(person.creditScore)],
    ['状态', person.status],
    ['人员编号', person.id],
    ['培训档案', `共 ${sum.total} 门 · 累计 ${sum.hours} 学时`],
  ]

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="pointer-events-auto absolute inset-0 z-[80] flex items-center justify-center bg-[#020814]/72"
      onClick={onClose}
    >
      <div className="hud-panel mx-4 flex max-h-[82vh] w-[min(560px,92vw)] flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex shrink-0 items-center justify-between border-b border-cyan-400/15 px-5 py-3">
          <div>
            <p className="hud-kicker">OPC 画像</p>
            <h3 className="mt-0.5 text-base tracking-wide text-white">{person.name}</h3>
          </div>
          <button type="button" onClick={onClose} className="border border-cyan-400/25 px-2.5 py-1 text-[11px] text-cyan-100/70 hover:border-cyan-300/50 hover:text-white">
            关闭
          </button>
        </div>
        <div className="scrollbar-hud min-h-0 flex-1 space-y-3 overflow-auto p-5">
          {rows.map(([k, v]) => (
            <div key={k} className="border border-cyan-400/12 bg-cyan-400/[0.03] px-3 py-2">
              <p className="hud-kicker">{k}</p>
              <p className="mt-0.5 text-sm text-cyan-50">{v}</p>
            </div>
          ))}
          <TrainingArchive records={recs} />
        </div>
      </div>
    </div>
  )
}
