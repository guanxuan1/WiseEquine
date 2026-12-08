import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { media } from '../../content/home'
import {
  MARKET_AS_OF,
  currentPrice,
  describeChange,
  formatYuan,
  marketRoles,
  marketSexLabel,
  marketSources,
  matchMarketHorses,
  pageMarketHorses,
  readMarketQuery,
  recentMonth,
  recentQuarter,
  summarize,
} from '../../content/market'
import { HorseStage } from './HorseStage'
import { useMarketRise } from './MarketRise'
import { MarketPulse, MarketQuoteStats, rememberMarketHorse, takeMarketFocus } from './MarketPulse'
import { RevealSpark } from './PriceSpark'
import './market-board.css'

function MarketHero() {
  return <section className="market-hero" aria-labelledby="market-hero-title">
    <img
      className="market-hero__still"
      src={media.marketCatalogue}
      alt="示意图：场上马匹与报价册页，不对应某一匹演示马"
    />
    <div className="market-hero__copy">
      <p className="market-kicker">产业市场</p>
      <h1 id="market-hero-title">从报价读懂一匹马</h1>
      <p>演示马匹给出近月涨跌与当前报价。能对照的写出来，正式挂牌与成交仍待产销服务。</p>
      <div className="market-hero__actions">
        <a className="market-button" href="#market-listing-title">查看马匹报价</a>
        <a className="market-button market-button--ghost" href="#market-pulse">各用途报价</a>
      </div>
    </div>
  </section>
}

export function MarketBoard() {
  const [params, setParams] = useSearchParams()
  const query = readMarketQuery(params)
  const [draft, setDraft] = useState(query.q)
  const pendingFocus = useRef<string | null>(null)
  const matched = matchMarketHorses(query)
  const result = pageMarketHorses(matched, query.page)
  const roles = marketRoles()
  const sources = marketSources()
  const filtering = Boolean(query.q || query.sex || query.role || query.source)

  useEffect(() => { setDraft(query.q) }, [query.q])

  useEffect(() => {
    if (draft === query.q) return
    const timer = window.setTimeout(() => patch({ q: draft, page: '' }), 300)
    return () => window.clearTimeout(timer)
  }, [draft, query.q])

  useEffect(() => {
    const id = takeMarketFocus()
    if (id) pendingFocus.current = id
  }, [])

  useEffect(() => {
    if (query.page === result.page) return
    const next = new URLSearchParams(params)
    if (result.page <= 1) next.delete('page')
    else next.set('page', String(result.page))
    setParams(next, { replace: true, preventScrollReset: true })
  }, [query.page, result.page, params, setParams])

  useEffect(() => {
    const id = pendingFocus.current
    if (!id) return
    const index = matched.findIndex(horse => horse.id === id)
    if (index < 0) {
      pendingFocus.current = null
      return
    }
    const target = Math.floor(index / 10) + 1
    if (target !== result.page) {
      const next = new URLSearchParams(params)
      if (target <= 1) next.delete('page')
      else next.set('page', String(target))
      setParams(next, { replace: true, preventScrollReset: true })
      return
    }
    const row = document.getElementById(`market-${id}`)
    if (!row) return
    row.focus()
    pendingFocus.current = null
  }, [matched, result.page, params, setParams])

  function patch(changes: Record<string, string>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    if (!('page' in changes)) next.delete('page')
    setParams(next, { replace: true, preventScrollReset: true })
  }

  function goPage(page: number) {
    patch({ page: page <= 1 ? '' : String(page) })
  }

  function clearFilters() {
    setDraft('')
    patch({ q: '', sex: '', role: '', source: '', page: '' })
  }

  const listQuery = params.toString()
  const introRef = useMarketRise<HTMLElement>()
  const listingRef = useMarketRise<HTMLElement>()

  return <main className="market" id="market-board" tabIndex={-1}>
    <MarketHero />
    <div className="market-wrap">
      <header ref={introRef} className="market-intro market-rise">
        <div className="market-intro__row">
          <h2>产业市场一览</h2>
          <p className="market-asof">
            <time dateTime={MARKET_AS_OF}>报价日 {MARKET_AS_OF}</time>
          </p>
        </div>
      </header>
      <MarketPulse />

      <section ref={listingRef} className="market-listing market-rise" aria-labelledby="market-listing-title" style={{ '--d': '.08s' } as CSSProperties}>
      <h2 id="market-listing-title">马匹报价</h2>
      <MarketQuoteStats />
      <form className="market-filters" role="search" onSubmit={event => event.preventDefault()}>
        <label className="market-field">马名
          <input value={draft} onChange={event => setDraft(event.target.value)} placeholder="例如 昭昭" autoComplete="off" />
        </label>
        <label className="market-field">公母
          <select value={query.sex} onChange={event => patch({ sex: event.target.value })}>
            <option value="">全部</option>
            <option value="stallion">公马</option>
            <option value="mare">母马</option>
            <option value="gelding">骟马</option>
          </select>
        </label>
        <label className="market-field">用途
          <select value={query.role} onChange={event => patch({ role: event.target.value })}>
            <option value="">全部</option>
            {roles.map(role => <option key={role} value={role}>{role}</option>)}
          </select>
        </label>
        <label className="market-field">马匹来源
          <select value={query.source} onChange={event => patch({ source: event.target.value })}>
            <option value="">全部</option>
            {sources.map(source => <option key={source} value={source}>{source}</option>)}
          </select>
        </label>
        <label className="market-field">排序
          <select value={query.sort} onChange={event => patch({ sort: event.target.value === 'price' ? '' : event.target.value })}>
            <option value="price">按当前报价</option>
            <option value="change">较上月涨跌</option>
          </select>
        </label>
        {filtering ? <button type="button" className="market-clear" onClick={clearFilters}>清空筛选</button> : null}
      </form>

      {result.total === 0 ? <div className="market-empty">
        <p>没有符合条件的马匹。</p>
        <button type="button" className="market-clear" onClick={clearFilters}>清空筛选</button>
      </div> : <>
        <div className="market-columns" aria-hidden="true">
          <span>马匹</span>
          <span>近一季度价格</span>
          <span>当前报价</span>
        </div>
        <ol className="market-list" id="market-results">
          {result.items.map((horse, index) => {
            const quarter = recentQuarter(horse)
            const month = recentMonth(horse)
            const price = currentPrice(horse)
            const change = describeChange(summarize(month))
            const quarterHigh = summarize(quarter).high
            const detail = new URLSearchParams(listQuery)
            detail.set('span', '90')
            const href = `/market/${horse.id}?${detail}`
            return <li key={horse.id}>
              <Link id={`market-${horse.id}`} className="market-row" to={href}
                onClick={() => rememberMarketHorse(horse.id)}>
                <span className="market-row__identity">
                  <img className="market-row__photo" src={horse.photo} alt="" width="144" height="96" loading={index < 4 ? 'eager' : 'lazy'} />
                  <span className="market-row__namewrap">
                    <span className="market-row__name">{horse.name}</span>
                    <span className="market-row__meta">{marketSexLabel[horse.sex]} · {horse.coat} · {horse.role} · {horse.source}</span>
                    <span className="market-preview" aria-hidden="true">
                      <span className="market-preview__panel">
                        <HorseStage photo={horse.photo} alt="" />
                        <span className="market-preview__body">
                          <span className="market-preview__kicker">档案</span>
                          <span className="market-preview__title">{horse.name}</span>
                          <span className="market-preview__line"><span>编号</span><strong>{horse.id}</strong></span>
                          <span className="market-preview__line"><span>出生</span><strong>{horse.birth ? `${horse.birth.slice(0, 4)} 年` : '待补充'}</strong></span>
                          <span className="market-preview__line"><span>所在</span><strong>{horse.base}</strong></span>
                          <span className="market-preview__line"><span>{horse.status === 'paused' ? '当前' : '近季最高'}</span><strong>{horse.status === 'paused' ? '报价暂停' : quarterHigh == null ? '—' : formatYuan(quarterHigh)}</strong></span>
                          <span className="market-tags">{horse.tags.map(tag => <span key={tag}>{tag}</span>)}</span>
                          <span className="market-preview__hint">点击查看价格走势</span>
                        </span>
                      </span>
                    </span>
                  </span>
                </span>
                <span className="market-row__spark">
                  {quarter.length ? <RevealSpark points={quarter} /> : <span className="market-row__quiet">无近期报价</span>}
                  <span className="sr-only">{horse.status === 'paused' ? '近一季度价格没有报价' : '近一季度价格走势'}</span>
                </span>
                <RowQuote price={price} percent={change.percent} tone={change.tone} paused={horse.leaveLabel} quoting={horse.status === 'quoting'} />
              </Link>
            </li>
          })}
        </ol>
      </>}
      <div className="market-foot">
        <p className="market-result" role="status">共 {result.total} 匹{result.pages > 1 ? `，第 ${result.page} / ${result.pages} 页` : ''}</p>
        {result.pages > 1 ? <nav className="market-pager" aria-label="报价分页">
          <button type="button" onClick={() => goPage(result.page - 1)} disabled={result.page <= 1}>上一页</button>
          {Array.from({ length: result.pages }, (_, index) => index + 1).map(page => <button
            key={page}
            type="button"
            aria-current={page === result.page ? 'page' : undefined}
            onClick={() => goPage(page)}
          >{page}</button>)}
          <button type="button" onClick={() => goPage(result.page + 1)} disabled={result.page >= result.pages}>下一页</button>
        </nav> : null}
      </div>
      </section>
    </div>
  </main>
}

function prefersStill() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function useEntered(ref: RefObject<HTMLElement | null>) {
  const [active, setActive] = useState(false)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (node.classList.contains('is-in')) {
      setActive(true)
      return
    }
    const observer = new MutationObserver(() => {
      if (!node.classList.contains('is-in')) return
      observer.disconnect()
      setActive(true)
    })
    observer.observe(node, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [ref])
  return active
}

function useCount(target: number, active: boolean) {
  const [value, setValue] = useState(() => prefersStill() ? target : 0)
  useEffect(() => {
    if (!active) return
    if (prefersStill()) {
      setValue(target)
      return
    }
    let frame = 0
    const started = performance.now()
    const duration = 1100
    const step = (now: number) => {
      const progress = Math.min(1, (now - started) / duration)
      const eased = 1 - (1 - progress) ** 3
      setValue(progress === 1 ? target : target * eased)
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [active, target])
  return value
}

function formatCountPercent(value: number) {
  const rounded = Math.round(value * 10) / 10
  return `${rounded > 0 ? '+' : ''}${rounded.toFixed(1)}%`
}

function percentNumber(text: string) {
  if (!text.endsWith('%')) return null
  const value = Number(text.replace('%', ''))
  return Number.isFinite(value) ? value : null
}

function RowQuote({ price, percent, tone, paused, quoting }: {
  price: number | null
  percent: string
  tone: string
  paused: string | null
  quoting: boolean
}) {
  const ref = useMarketRise<HTMLSpanElement>()
  const active = useEntered(ref)
  const yuan = useCount(price ?? 0, active && price != null)
  const ratio = percentNumber(percent)
  const shownRatio = useCount(ratio ?? 0, active && ratio != null)
  const yuanText = price == null ? '报价暂停' : formatYuan(Math.round(active || prefersStill() ? yuan : 0))
  const percentText = ratio == null ? percent : formatCountPercent(active || prefersStill() ? shownRatio : 0)
  return <span ref={ref} className="market-row__price">
    <span className="sr-only">当前报价</span>
    <strong aria-label={price == null ? '报价暂停' : formatYuan(price)}>{yuanText}</strong>
    {quoting
      ? <span className="market-delta" data-tone={tone}><span className="market-delta__base">较上月</span><span aria-label={percent}>{percentText}</span></span>
      : <span className="market-delta" data-tone="none">{paused}</span>}
  </span>
}
