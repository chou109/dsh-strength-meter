/**
 * DshStrengthMeter — host face.
 *
 * Registers the exact web route `/plugins/dsh-strength-meter/usage.json` that the
 * Settings "usage stats" page fetches. The payload aggregates durable session
 * logs (live sessions read in-memory, cold sessions read through the
 * persistence seam, each folded with {@link foldSession}).
 *
 * Query params:
 * - `days=7|30` — scope totals to that rolling window (the reference design's
 *   最近 7 天 / 最近 30 天); without it the payload covers all history.
 * - `force=1` — bypass the TTL cache (the Refresh button).
 *
 * Service access follows the platform convention: required services are
 * declared in the entry `inject` list (`webServer`, `sessions`) and used
 * through accessors on `ctx`; `sessionPersistence` is optional and resolved
 * lazily, so the route still works (live-only) without it.
 */
import { aggregate, foldSession } from './fold.js'

export const name = 'dsh-strength-meter'
export const inject = ['webServer', 'sessions']

/** Response cache TTL; the client's Refresh button bypasses it with `?force=1`. */
const TTL_MS = 15_000
let cache = { at: 0, key: null, data: null }
/** Per-session fold cache keyed by the persistence revision (cold sessions only). */
const perSession = new Map()

function sendJson(res, status, body) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  res.end(JSON.stringify(body))
}

/**
 * Aggregate usage across live + persisted sessions.
 * @param ctx - the host cordis context (webServer + sessions injected).
 * @param days - optional rolling-window size (7 or 30); all history when absent.
 * @returns the stats document from {@link aggregate}.
 */
async function computeUsage(ctx, days) {
  const debug = { live: 0, persisted: 0, persistenceAvailable: false, errors: [] }

  // Live sessions (in-memory, always available through the injected service).
  const live = ctx.sessions?.list?.() ?? []
  debug.live = live.length
  const liveById = new Map(live.map((s) => [s.id, s]))

  // Cold sessions through the optional persistence seam.
  const persistence = ctx.get('sessionPersistence')
  let ids = []
  let snapshots = null
  if (persistence !== undefined) {
    debug.persistenceAvailable = true
    try {
      snapshots = await persistence.listSnapshots()
      // Each snapshot is { header: SessionHeader, revision } — the session id
      // lives on the header, the cache key is `revision`.
      ids = snapshots.map((s) => s.header?.id).filter((id) => typeof id === 'string' && id.length > 0)
      debug.persisted = ids.length
    } catch (error) {
      debug.errors.push(`listSnapshots: ${error instanceof Error ? error.message : String(error)}`)
      snapshots = null
    }
  }
  if (ids.length === 0) ids = [...liveById.keys()]

  const results = []
  for (const id of ids) {
    // Live sessions: fold the in-memory log (always fresh, never cached).
    const liveSession = liveById.get(id)
    if (liveSession !== undefined) {
      results.push(foldSession(liveSession.events))
      continue
    }
    // Cold sessions: reuse the fold while the persistence revision is unchanged.
    const snap = snapshots?.find((s) => s.header?.id === id)
    const rev = snap?.revision
    const cached = perSession.get(id)
    if (cached !== undefined && rev !== undefined && cached.rev === rev) {
      results.push(cached.result)
      continue
    }
    if (persistence === undefined) continue
    try {
      const inspected = await persistence.inspect(id)
      const result = foldSession(inspected.events)
      perSession.set(id, { rev, result })
      results.push(result)
    } catch (error) {
      // A corrupt / unreadable session must not break the whole page.
      debug.errors.push(`inspect ${id}: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  const windowStartMs =
    days === 7 || days === 30
      ? Date.now() - days * 86_400_000
      : undefined
  return { ...aggregate(results, { windowStartMs }), days: windowStartMs === undefined ? 'all' : String(days), debug }
}

function handler(ctx) {
  return async (req, res) => {
    try {
      const url = new URL(req.url ?? '/', 'http://localhost')
      const force = url.searchParams.get('force') === '1'
      const daysParam = url.searchParams.get('days')
      const days = daysParam === null ? undefined : Number(daysParam)
      const cacheKey = days === 7 || days === 30 ? String(days) : 'all'
      const now = Date.now()
      if (!force && cache.data !== null && cache.key === cacheKey && now - cache.at < TTL_MS) {
        sendJson(res, 200, { ...cache.data, fromCache: true })
        return
      }
      const data = await computeUsage(ctx, days)
      cache = { at: now, key: cacheKey, data }
      sendJson(res, 200, { ...data, fromCache: false })
    } catch (error) {
      sendJson(res, 500, {
        ok: false,
        error: error instanceof Error ? error.message : String(error),
      })
    }
  }
}

export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/plugins/dsh-strength-meter/usage.json',
    handler: handler(ctx),
  }), 'dsh-strength-meter: usage route')
}
