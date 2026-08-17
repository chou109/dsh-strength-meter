/**
 * StatsSection — the `settings.section` entry: a full "Usage stats" page in
 * the Settings shell, following the reference design:
 * - header: title + "App usage" subtitle, Last-7/30-days switch, Refresh
 * - six metric cards: tokens used, sessions, messages, active days, current
 *   streak, top model (with share %)
 * - model usage block: donut of total tokens + per-model breakdown
 * - activity heatmap: 15 weeks × 7 days
 * - daily token trend: bar chart over the selected window
 *
 * Data comes from `/plugins/dsh-strength-meter/usage.json?days=<7|30>`.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { IconRefreshOutline16 } from '@deepseek-ai/dsh-client-ui-primitives'
import { formatTokensLocale } from './model'
import { BoltGlyph } from './icons'

type T = (key: string, params?: Record<string, string>) => string

interface StatsSectionProps {
  t: T
}

export interface UsageModel {
  provider: string
  model: string
  tokens: number
  pct: number
}

export interface UsageData {
  total: number
  models: UsageModel[]
  sessions: number
  messages: number
  turns: number
  activeDays: number
  streak: number
  topModel: UsageModel | null
  byDay: Array<{ day: string; tokens: number; messages: number }>
  heatmap: Array<{ weekStart: string; days: Array<{ day: string; level: number }> }>
  days: string
  updatedAt: number
  fromCache?: boolean
}

/** Donut palette — readable on both light and dark surfaces. */
const PALETTE = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899', '#84cc16', '#f97316', '#6366f1']
const DAY_MS = 86_400_000

function dayKeyOf(time: number): string {
  const d = new Date(time)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function shortDay(day: string, locale: string): string {
  const [, m, d] = day.split('-').map(Number)
  if (locale.startsWith('zh')) return `${m}月${d}日`
  return `${m}/${d}`
}

export function StatsSection({ t }: StatsSectionProps) {
  const [days, setDays] = useState<7 | 30>(30)
  const [data, setData] = useState<UsageData | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [refreshing, setRefreshing] = useState(false)
  const seq = useRef(0)

  const load = useCallback(async (windowDays: 7 | 30, force: boolean) => {
    const mySeq = ++seq.current
    if (force) setRefreshing(true)
    else setStatus('loading')
    try {
      const res = await fetch(`/plugins/dsh-strength-meter/usage.json?days=${windowDays}${force ? '&force=1' : ''}`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = (await res.json()) as UsageData
      if (mySeq !== seq.current) return
      setData(json)
      setStatus('ready')
    } catch {
      if (mySeq !== seq.current) return
      setStatus('error')
    } finally {
      if (mySeq === seq.current) setRefreshing(false)
    }
  }, [])

  useEffect(() => { load(days, false).catch(() => {}) }, [days, load])

  const locale = typeof navigator !== 'undefined' ? (navigator.language ?? 'en') : 'en'
  const total = data?.total ?? 0
  // Merge same-named models across providers (one row per model name, like the
  // reference design); shares are recomputed against the merged total.
  const models = mergeModels(data?.models ?? [])
  const topModel = models[0] ?? null
  const byDay = data?.byDay ?? []
  const maxTokens = byDay.reduce((m, row) => Math.max(m, row.tokens), 0)

  // Fill the window with zero days so the trend axis is continuous.
  const trendDays = useRef<Array<{ day: string; tokens: number; messages: number }>>([])
  trendDays.current = (() => {
    const filled: Array<{ day: string; tokens: number; messages: number }> = []
    if (data === null) return filled
    const end = new Date()
    const start = end.getTime() - (days - 1) * DAY_MS
    const byDayMap = new Map(byDay.map((row) => [row.day, row]))
    for (let i = 0; i < days; i += 1) {
      const key = dayKeyOf(start + i * DAY_MS)
      const row = byDayMap.get(key)
      filled.push(row ?? { day: key, tokens: 0, messages: 0 })
    }
    return filled
  })()

  const labelStep = Math.max(1, Math.ceil(trendDays.current.length / 6))
  const trendLabels = trendDays.current
    .map((row, i) => (i % labelStep === 0 || i === trendDays.current.length - 1 ? row : null))
    .filter((row): row is { day: string; tokens: number; messages: number } => row !== null)

  return (
    <div className="sm-stats">
      <div className="sm-stats-head">
        <div className="sm-stats-title">
          <BoltGlyph size={18} />
          {t('nav.stats')}
          <span className="sm-stats-sub">{t('stats.subtitle')}</span>
        </div>
        <div className="sm-stats-actions">
          <div className="sm-seg" role="group" aria-label="range">
            <button type="button" aria-pressed={days === 7} onClick={() => setDays(7)}>
              {t('stats.range7')}
            </button>
            <button type="button" aria-pressed={days === 30} onClick={() => setDays(30)}>
              {t('stats.range30')}
            </button>
          </div>
          <button
            type="button"
            className="sm-icon-btn"
            aria-label={t('usage.refresh')}
            disabled={status === 'loading' || refreshing}
            onClick={() => { load(days, true).catch(() => {}) }}
          >
            <IconRefreshOutline16 />
          </button>
        </div>
      </div>

      {status === 'loading' && <div className="sm-stats-empty">{t('stats.loading')}</div>}
      {status === 'error' && <div className="sm-stats-error">{t('stats.error')}</div>}

      {status === 'ready' && data !== null && (
        <>
          <div className="sm-metrics">
            <Metric label={t('stats.metric.tokens')} value={formatTokensLocale(total, locale)} />
            <Metric label={t('stats.metric.sessions')} value={String(data.sessions)} />
            <Metric label={t('stats.metric.messages')} value={String(data.messages)} />
            <Metric label={t('stats.metric.activeDays')} value={String(data.activeDays)} />
            <Metric label={t('stats.metric.streak')} value={String(data.streak)} />
            <Metric
              label={t('stats.metric.topModel')}
              value={topModel?.model ?? t('stats.unknownModel')}
              sub={topModel === null ? undefined : t('stats.metric.share', { pct: String(topModel.pct) })}
            />
          </div>

          <section className="sm-card">
            <div className="sm-card-head">
              <div className="sm-card-title">{t('stats.modelUsage')}</div>
              {data.fromCache === true && <span className="sm-hint" style={{ fontSize: 11 }}>{t('usage.cached')}</span>}
            </div>
            {models.length === 0 ? (
              <div className="sm-stats-empty">{t('stats.empty')}</div>
            ) : (
              <div className="sm-donut-wrap">
                <div className="sm-donut">
                  <svg viewBox="0 0 120 120" role="img" aria-label={t('usage.total')}>
                    <circle cx="60" cy="60" r="48" fill="none" stroke="var(--dsw-alias-border-l2)" strokeWidth="14" />
                    {donutSegments(models, total).map((seg, i) => {
                      const C = 2 * Math.PI * 48
                      const len = seg.frac * C
                      return len <= 0 ? null : (
                        <circle
                          key={i}
                          cx="60"
                          cy="60"
                          r="48"
                          fill="none"
                          stroke={seg.color}
                          strokeWidth="14"
                          strokeDasharray={`${len} ${C - len}`}
                          strokeDashoffset={-seg.offset * C}
                        />
                      )
                    })}
                  </svg>
                  <div className="sm-donut-center">
                    <span className="sm-donut-total">{formatTokensLocale(total, locale)}</span>
                    <span className="sm-donut-unit">{t('usage.tokens')}</span>
                  </div>
                </div>
                <div className="sm-legend">
                  {models.map((m, i) => (
                    <div key={`${m.provider}/${m.model}`} className="sm-legend-row">
                      <span className="sm-legend-dot" style={{ background: PALETTE[i % PALETTE.length] }} />
                      <span className="sm-legend-name">{m.model}</span>
                      <span className="sm-legend-value">{formatTokensLocale(m.tokens, locale)}</span>
                      <span className="sm-legend-pct">{m.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className="sm-card">
            <div className="sm-card-head">
              <div className="sm-card-title">{t('stats.heatmap')}</div>
              <div className="sm-heat-legend">
                <span className="sm-hint" style={{ fontSize: 11 }}>{t('stats.heatmap.less')}</span>
                {[0, 1, 2, 3, 4].map((level) => (
                  <span key={level} className={`sm-heat-cell sm-heat-l${level}`} style={{ width: 12, height: 12 }} />
                ))}
                <span className="sm-hint" style={{ fontSize: 11 }}>{t('stats.heatmap.more')}</span>
              </div>
            </div>
            <div className="sm-heat">
              {data.heatmap.flatMap((week) => week.days.map((cell) => (
                <span
                  key={cell.day}
                  className={`sm-heat-cell sm-heat-l${Math.min(4, Math.max(0, cell.level))}`}
                  title={cell.day}
                />
              )))}
            </div>
          </section>

          <section className="sm-card">
            <div className="sm-card-head">
              <div className="sm-card-title">{t('stats.trend')}</div>
            </div>
            <div className="sm-trend">
              <svg viewBox="0 0 100 44" preserveAspectRatio="none" role="img" aria-label={t('stats.trend')}>
                {trendDays.current.map((row, i) => {
                  const n = trendDays.current.length
                  const h = maxTokens > 0 ? Math.max(1, (row.tokens / maxTokens) * 40) : 0
                  const x = (i / n) * 100
                  const w = Math.max(0.8, 100 / n - 1.2)
                  return (
                    <rect
                      key={row.day}
                      x={x}
                      y={44 - h}
                      width={w}
                      height={h}
                      rx="0.6"
                      fill="var(--dsw-static-deepseek-500)"
                      opacity={row.tokens > 0 ? 1 : 0.25}
                    >
                      <title>{`${shortDay(row.day, locale)} · ${formatTokensLocale(row.tokens, locale)} tokens`}</title>
                    </rect>
                  )
                })}
              </svg>
              <div className="sm-trend-labels">
                {trendLabels.map((row) => (
                  <span key={row.day}>{shortDay(row.day, locale)}</span>
                ))}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  )
}

function Metric({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="sm-metric">
      <span className="sm-metric-label">{label}</span>
      <span className="sm-metric-value">{value}</span>
      {sub !== undefined && <span className="sm-metric-sub">{sub}</span>}
    </div>
  )
}

/** Merge same-named models across providers and recompute shares. */
function mergeModels(list: UsageModel[]): UsageModel[] {
  const byName = new Map<string, UsageModel>()
  for (const m of list) {
    const existing = byName.get(m.model)
    if (existing === undefined) {
      byName.set(m.model, { ...m })
    } else {
      existing.tokens += m.tokens
    }
  }
  const merged = [...byName.values()].sort((a, b) => b.tokens - a.tokens)
  const sum = merged.reduce((acc, m) => acc + m.tokens, 0)
  return merged.map((m) => ({
    ...m,
    pct: sum > 0 ? Number(((m.tokens / sum) * 100).toFixed(1)) : 0,
  }))
}

function donutSegments(models: UsageModel[], total: number): Array<{ color: string; frac: number; offset: number }> {
  let acc = 0
  return models.map((m, i) => {
    const frac = total > 0 ? m.tokens / total : 0
    const segment = { color: PALETTE[i % PALETTE.length], frac, offset: acc }
    acc += frac
    return segment
  })
}
