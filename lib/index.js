/**
 * DshStrengthMeter — host face (DSH 0.2.x).
 *
 * Registers the exact web route `/plugins/dsh-strength-meter/usage.json` that
 * the Settings "usage stats" section fetches. The payload aggregates durable
 * session logs through the current unified query service:
 *
 * - `ctx.sessionQuery.listSessions()` gives the complete live-preferred corpus;
 * - `ctx.sessionQuery.readSession(id)` returns one replay-validated
 *   `{ session, inheritedEventCount, events }` log, live or persisted;
 * - `ctx.sessionPersistence.list()` supplies an opaque per-session revision used
 *   only as a derived-read-model cache key.
 *
 * Query params:
 * - `days=7|30` — scope totals to that rolling window; without it the payload
 *   covers all history.
 * - `force=1` — bypass the TTL cache (the Refresh button).
 */
import { aggregate, foldSession } from './fold.js'

export const name = 'dsh-strength-meter'
export const inject = ['webServer', 'sessionQuery']

const TTL_MS = 15_000
let cache = { at: 0, key: null, data: null }
/** Per-session fold cache keyed by the persistence revision. */
const perSession = new Map()
/** Upper bound on sessions folded per request, so one outlier set cannot hang the page. */
const MAX_SESSIONS = 400
const CONCURRENCY = 4

function sendJson(res, status, body) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  res.end(JSON.stringify(body))
}

function messageOf(error) {
  return error instanceof Error ? error.message : String(error)
}

/**
 * Collect the session corpus with optional persistence revisions.
 * @param ctx - host cordis context.
 * @returns `{ id, revision? }` rows, de-duplicated by id.
 */
async function listCorpus(ctx) {
  const rows = new Map()
  const persistence = ctx.get('sessionPersistence')
  if (persistence !== undefined && typeof persistence.list === 'function') {
    try {
      const snapshots = await persistence.list()
      for (const snapshot of snapshots) {
        const id = snapshot?.header?.id
        if (typeof id !== 'string') continue
        rows.set(id, { id, revision: String(snapshot.revision) })
      }
    } catch {
      /* listing is an optimization; folding still works without revisions */
    }
  }
  try {
    for (const session of ctx.sessions.list()) {
      const id = String(session.id)
      if (!rows.has(id)) rows.set(id, { id })
    }
  } catch {
    /* live list is optional */
  }
  return [...rows.values()]
}

/**
 * Aggregate usage across live + persisted sessions.
 * @param ctx - the host cordis context.
 * @param days - optional rolling-window size (7 or 30); all history when absent.
 * @returns the stats document from {@link aggregate}.
 */
async function computeUsage(ctx, days) {
  const debug = { corpus: 0, folded: 0, cached: 0, errors: [] }
  const corpus = (await listCorpus(ctx)).slice(0, MAX_SESSIONS)
  debug.corpus = corpus.length

  const results = []
  let cursor = 0
  const worker = async () => {
    while (cursor < corpus.length) {
      const item = corpus[cursor++]
      const cached = perSession.get(item.id)
      if (item.revision !== undefined && cached !== undefined && cached.revision === item.revision) {
        results.push(cached.result)
        debug.cached += 1
        continue
      }
      try {
        const snapshot = await ctx.sessionQuery.readSession(item.id)
        const result = foldSession(snapshot.events)
        if (item.revision !== undefined) perSession.set(item.id, { revision: item.revision, result })
        results.push(result)
        debug.folded += 1
      } catch (error) {
        debug.errors.push(`${item.id}: ${messageOf(error)}`)
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()))

  // Drop cache entries for sessions that no longer exist.
  const live = new Set(corpus.map((row) => row.id))
  for (const id of perSession.keys()) if (!live.has(id)) perSession.delete(id)

  const windowStartMs =
    days === 7 || days === 30
      ? Date.now() - days * 86_400_000
      : undefined
  return {
    ...aggregate(results, { windowStartMs }),
    days: windowStartMs === undefined ? 'all' : String(days),
    debug,
  }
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
      sendJson(res, 500, { ok: false, error: messageOf(error) })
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
