/**
 * UsageCard — the `settings.plugin.item` card: master enable toggle plus the
 * per-model token-usage donut (total, per-model breakdown with percentage,
 * session/message/turn counts) fetched from the host route
 * `/plugins/strength-meter/usage.json` (`?force=1` bypasses the host's TTL cache).
 */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { IconCheckOutline16, IconRefreshOutline16 } from '@deepseek-ai/dsh-client-ui-primitives'
import { formatTokensLocale } from './model'
import { prefsStore, persistPrefs, type SmPrefs } from './state'

type T = (key: string, params?: Record<string, string>) => string

interface UsageCardProps {
  t: T
}

interface UsageModel {
  provider: string
  model: string
  tokens: number
  pct: number
}

interface UsageData {
  total: number
  models: UsageModel[]
  sessions: number
  userMessages: number
  assistantMessages: number
  turns: number
  updatedAt: number
  fromCache?: boolean
}

/** Donut palette — readable on both light and dark surfaces. */
const PALETTE = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899', '#84cc16', '#f97316', '#6366f1']

function donutSegments(models: UsageModel[], total: number): Array<{ color: string; frac: number; offset: number }> {
  let acc = 0
  return models.map((m, i) => {
    const frac = total > 0 ? m.tokens / total : 0
    const segment = { color: PALETTE[i % PALETTE.length], frac, offset: acc }
    acc += frac
    return segment
  })
}

export function UsageCard({ t }: UsageCardProps) {
  const prefs = useSyncExternalStore(prefsStore.subscribe, prefsStore.getSnapshot) as SmPrefs
  const [data, setData] = useState<UsageData | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [refreshing, setRefreshing] = useState(false)
  const seq = useRef(0)

  const load = useCallback(async (force: boolean) => {
    const mySeq = ++seq.current
    if (force) setRefreshing(true)
    try {
      const res = await fetch(`/plugins/strength-meter/usage.json${force ? '?force=1' : ''}`)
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

  useEffect(() => { load(false).catch(() => {}) }, [load])

  const toggleEnabled = (): void => {
    const next = { ...prefs, enabled: !prefs.enabled }
    prefsStore.set(next)
    persistPrefs(next)
  }

  const locale = (typeof navigator !== 'undefined' ? (navigator.language ?? 'en') : 'en')
  const segments = data === null ? [] : donutSegments(data.models, data.total)
  const total = data?.total ?? 0
  const models = data?.models ?? []

  return (
    <li className="strength-meter-card">
      <div className="strength-meter-card-head">
        <div className="strength-meter-card-title">
          <BoltGlyph16 />
          {t('usage.title')}
        </div>
        <div className="strength-meter-card-actions">
          <span className="strength-meter-hint" style={{ fontSize: 11 }}>
            {t('usage.description')}
          </span>
          <button
            type="button"
            className="strength-meter-toggle"
            aria-pressed={prefs.enabled}
            onClick={toggleEnabled}
          >
            <span className="strength-meter-toggle-check">
              {prefs.enabled && <IconCheckOutline16 />}
            </span>
            {prefs.enabled ? t('usage.enable') : t('usage.disable')}
          </button>
          <button
            type="button"
            className="strength-meter-icon-btn"
            aria-label={t('usage.refresh')}
            disabled={status === 'loading' || refreshing}
            onClick={() => { load(true).catch(() => {}) }}
          >
            <IconRefreshOutline16 />
          </button>
        </div>
      </div>

      {status === 'loading' && <div className="strength-meter-card-empty">{t('usage.loading')}</div>}
      {status === 'error' && <div className="strength-meter-card-error">{t('usage.error')}</div>}

      {status === 'ready' && data !== null && (
        <>
          {models.length === 0 ? (
            <div className="strength-meter-card-empty">{t('usage.empty')}</div>
          ) : (
            <div className="strength-meter-donut-wrap">
              <div className="strength-meter-donut">
                <svg viewBox="0 0 120 120" role="img" aria-label={t('usage.total')}>
                  <circle cx="60" cy="60" r="48" fill="none" stroke="var(--dsw-alias-border-l2)" strokeWidth="14" />
                  {segments.map((seg, i) => {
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
                        strokeLinecap="butt"
                      />
                    )
                  })}
                </svg>
                <div className="strength-meter-donut-center">
                  <span className="strength-meter-donut-total">{formatTokensLocale(total, locale)}</span>
                  <span className="strength-meter-donut-unit">{t('usage.tokens')}</span>
                </div>
              </div>
              <div className="strength-meter-legend">
                {models.map((m, i) => (
                  <div key={`${m.provider}/${m.model}`} className="strength-meter-legend-row">
                    <span className="strength-meter-legend-dot" style={{ background: PALETTE[i % PALETTE.length] }} />
                    <span className="strength-meter-legend-name">{m.model}</span>
                    <span className="strength-meter-legend-value">{formatTokensLocale(m.tokens, locale)}</span>
                    <span className="strength-meter-legend-pct">{m.pct}%</span>
                  </div>
                ))}
                {data.fromCache === true && <div className="strength-meter-hint" style={{ fontSize: 11 }}>{t('usage.cached')}</div>}
              </div>
            </div>
          )}
          <div className="strength-meter-card-stats">
            <div className="strength-meter-stat">
              <span className="strength-meter-stat-num">{data.sessions}</span>
              <span className="strength-meter-stat-label">{t('usage.sessions')}</span>
            </div>
            <div className="strength-meter-stat">
              <span className="strength-meter-stat-num">{data.userMessages + data.assistantMessages}</span>
              <span className="strength-meter-stat-label">{t('usage.messages')}</span>
            </div>
            <div className="strength-meter-stat">
              <span className="strength-meter-stat-num">{data.turns}</span>
              <span className="strength-meter-stat-label">{t('usage.turns')}</span>
            </div>
          </div>
        </>
      )}
    </li>
  )
}

/** Small bolt icon for the card title. */
function BoltGlyph16() {
  return (
    <svg className="strength-meter-bolt" width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M9.3 1.2a.55.55 0 0 1 .5.8L7.9 6.2h4.1a.55.55 0 0 1 .45.85l-6 8.6a.55.55 0 0 1-.98-.42l1.3-4.08H3a.55.55 0 0 1-.49-.73l3.1-8.4a.55.55 0 0 1 .5-.36h2.9a.55.55 0 0 1 .28.08Z" />
    </svg>
  )
}
