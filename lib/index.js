/**
 * StrengthMeter — host face.
 *
 * Registers the exact web route `/plugins/strength-meter/usage.json` that the
 * settings usage card fetches. The payload is a per-model token-usage
 * aggregation over every durable session log (live sessions read in-memory,
 * cold sessions read through the persistence seam, each folded with
 * {@link foldSession}).
 *
 * Service access follows the platform convention: the required services are
 * declared in the entry `inject` list (`webServer`, `sessions`) and used
 * through the accessors on `ctx`; `sessionPersistence` is optional and
 * resolved lazily, so the route still works (live-only) without it.
 */
import { aggregate, foldSession } from './fold.js'

export const name = 'strength-meter'
export const inject = ['webServer', 'sessions']

/** Response cache TTL; the client's Refresh button bypasses it with `?force=1`. */
const TTL_MS = 15_000
let cache = { at: 0, data: null }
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
 * @returns the stats document from {@link aggregate}.
 */
async function computeUsage(ctx) {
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
      ids = snapshots.map((s) => s.id)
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
    const rev = snapshots?.find((s) => s.id === id)?.rev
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
  return { ...aggregate(results), debug }
}

function handler(ctx) {
  return async (req, res) => {
    try {
      const url = new URL(req.url ?? '/', 'http://localhost')
      const force = url.searchParams.get('force') === '1'
      const now = Date.now()
      if (!force && cache.data !== null && now - cache.at < TTL_MS) {
        sendJson(res, 200, { ...cache.data, fromCache: true })
        return
      }
      const data = await computeUsage(ctx)
      cache = { at: now, data }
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
    path: '/plugins/strength-meter/usage.json',
    handler: handler(ctx),
  }), 'strength-meter: usage route')
}
