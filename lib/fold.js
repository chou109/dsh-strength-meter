/**
 * DshStrengthMeter host fold: turn a durable session event log into per-model
 * token usage plus day-granular activity.
 *
 * Pure and dependency-free so it can be unit-tested outside the harness.
 *
 * Fold rules (mirroring the durable log's semantics):
 * - Use the settled model source when available, otherwise the request header.
 * - Each retry attempt owns its last stream usage. A final message's usage
 *   supersedes its stream sample and any legacy chunk for the same step.
 * - Prefer provider totals, falling back to the four token buckets.
 * - Day keys are local-time `YYYY-MM-DD` strings; event `time` is ms since epoch.
 */

/** One usage sample in provider units. */
export function sampleTokens(usage) {
  if (usage === null || typeof usage !== 'object') return 0
  if (Number.isFinite(usage.totalTokens) && usage.totalTokens >= 0) return usage.totalTokens
  const input = usage.inputTokens ?? 0
  const output = usage.outputTokens ?? 0
  const cacheRead = usage.cacheReadTokens ?? 0
  const cacheWrite = usage.cacheWriteTokens ?? 0
  const n =
    (Number.isFinite(input) ? input : 0) +
    (Number.isFinite(output) ? output : 0) +
    (Number.isFinite(cacheRead) ? cacheRead : 0) +
    (Number.isFinite(cacheWrite) ? cacheWrite : 0)
  return n > 0 ? n : 0
}

/** Local-time day key for an epoch-ms timestamp. */
export function dayKeyOf(time) {
  const d = new Date(time)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/**
 * Fold one session's durable event log.
 * @param events - the session's event list (live `Session.events` or persisted `inspect().events`).
 * @returns a per-session usage result.
 */
export function foldSession(events) {
  let current = null // { provider, model } from the latest request/header
  const samples = new Map() // step or individual retry -> { usage, model, time }
  let userMessages = 0
  let assistantMessages = 0
  const turns = new Set()
  const byDay = new Map() // dayKey -> { tokens, messages }
  let firstTime = null
  let lastTime = null

  const noteTime = (time) => {
    if (!Number.isFinite(time)) return
    if (firstTime === null || time < firstTime) firstTime = time
    if (lastTime === null || time > lastTime) lastTime = time
  }
  const noteMessage = (time) => {
    if (!Number.isFinite(time)) return
    const key = dayKeyOf(time)
    let row = byDay.get(key)
    if (row === undefined) { row = { tokens: 0, messages: 0 }; byDay.set(key, row) }
    row.messages += 1
  }

  for (const ev of events ?? []) {
    if (ev === null || typeof ev !== 'object') continue
    const type = ev.type
    const d = ev.data
    noteTime(ev.time)
    if (d === null || typeof d !== 'object') continue
    if (type === 'request/header') {
      const c = d.header?.config
      if (
        c !== null && typeof c === 'object' &&
        typeof c.provider === 'string' && c.provider.length > 0 &&
        typeof c.model === 'string' && c.model.length > 0
      ) {
        current = { provider: c.provider, model: c.model }
      }
    } else if (type === 'assistant/chunk') {
      const usage = d.chunk?.usage
      if (usage !== undefined && Number.isInteger(d.turn) && Number.isInteger(d.step)) {
        samples.set(`${d.turn}:${d.step}`, { usage, model: current, time: ev.time })
      }
    } else if (type === 'assistant/message' || type === 'assistant/attempt') {
      const usage = d.usage ?? d.stream?.findLast(entry => entry.type === 'chunk' && entry.chunk.type === 'usage')?.chunk.usage
      if (usage != null && Number.isInteger(d.turn) && Number.isInteger(d.step)) {
        const source = d.message?.source
        const model = source?.kind === 'model' && source.provider && source.model ? source : current
        const key = type === 'assistant/attempt' ? Symbol() : `${d.turn}:${d.step}`
        samples.set(key, { usage, model, time: ev.time })
      }
      if (type === 'assistant/message') {
        assistantMessages += 1
        noteMessage(ev.time)
      }
    } else if (type === 'user/message' && (d.source ?? d.message?.source)?.kind === 'user') {
      userMessages += 1
      noteMessage(ev.time)
    } else if (type === 'turn/start' && Number.isInteger(d.turn)) {
      turns.add(d.turn)
    }
  }

  const byModel = new Map() // `${provider}/${model}` -> { provider, model, tokens }
  const byDayModel = new Map() // dayKey -> Map<modelKey, tokens> (window-scoped model totals)
  let tokens = 0
  for (const { usage, model, time } of samples.values()) {
    const n = sampleTokens(usage)
    if (n <= 0) continue
    tokens += n
    const provider = model?.provider ?? 'unknown'
    const modelName = model?.model ?? 'unknown'
    const key = `${provider}/${modelName}`
    let row = byModel.get(key)
    if (row === undefined) {
      row = { provider, model: modelName, tokens: 0 }
      byModel.set(key, row)
    }
    row.tokens += n
    if (Number.isFinite(time)) {
      const day = dayKeyOf(time)
      let drow = byDay.get(day)
      if (drow === undefined) { drow = { tokens: 0, messages: 0 }; byDay.set(day, drow) }
      drow.tokens += n
      let dm = byDayModel.get(day)
      if (dm === undefined) { dm = new Map(); byDayModel.set(day, dm) }
      dm.set(key, (dm.get(key) ?? 0) + n)
    }
  }

  return {
    tokens,
    byModel,
    byDay,
    byDayModel,
    userMessages,
    assistantMessages,
    turns: turns.size,
    firstTime,
    lastTime,
  }
}

/**
 * Aggregate per-session folds into one stats document.
 * @param results - array of {@link foldSession} results.
 * @param opts - `{ windowStartMs, nowMs }`: when `windowStartMs` is set, all
 *   totals (tokens, models, messages, sessions, active days, top model) are
 *   scoped to events at/after it; the heatmap and streak always use the full
 *   history so the 15-week matrix and "current streak" stay stable.
 * @returns the JSON-able usage stats document.
 */
export function aggregate(results, opts = {}) {
  const { windowStartMs, nowMs } = opts
  const inWindow = (r) => windowStartMs === undefined || ((r.lastTime ?? 0) >= windowStartMs)

  const byModel = new Map()
  const byDayAll = new Map() // full-history day aggregation
  const byDayWin = new Map() // window-scoped day aggregation
  let total = 0
  let userMessages = 0
  let assistantMessages = 0
  let turns = 0
  let sessions = 0
  const dayFloor = windowStartMs === undefined ? null : dayKeyOf(windowStartMs)

  const mergeModel = (key, provider, modelName, tokens) => {
    const existing = byModel.get(key)
    if (existing === undefined) {
      byModel.set(key, { provider, model: modelName, tokens })
    } else {
      existing.tokens += tokens
    }
    total += tokens
  }

  for (const r of results) {
    if (!inWindow(r)) continue
    sessions += 1
    userMessages += r.userMessages
    assistantMessages += r.assistantMessages
    turns += r.turns
    if (dayFloor === null) {
      // Full history: the session's per-model totals are already complete.
      for (const row of r.byModel.values()) {
        mergeModel(`${row.provider}/${row.model}`, row.provider, row.model, row.tokens)
      }
    } else {
      // Windowed: rebuild per-model totals from the day-scoped detail so old
      // samples never leak into the window (day keys sort lexicographically).
      for (const [day, dm] of r.byDayModel) {
        if (day < dayFloor) continue
        for (const [key, tokens] of dm) {
          const [provider, modelName] = key.split('/')
          mergeModel(key, provider, modelName, tokens)
        }
      }
    }
    for (const [day, row] of r.byDay) {
      const all = byDayAll.get(day)
      if (all === undefined) { byDayAll.set(day, { ...row }); continue }
      all.tokens += row.tokens
      all.messages += row.messages
    }
    for (const [day, row] of r.byDay) {
      if (dayFloor !== null && day < dayFloor) continue
      const w = byDayWin.get(day)
      if (w === undefined) { byDayWin.set(day, { ...row }); continue }
      w.tokens += row.tokens
      w.messages += row.messages
    }
  }

  const byDay = [...byDayWin.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1))
  const activeDays = byDay.filter(([, row]) => row.tokens > 0 || row.messages > 0).length

  const models = [...byModel.values()]
    .sort((a, b) => b.tokens - a.tokens)
    .map((m) => ({
      provider: m.provider,
      model: m.model,
      tokens: m.tokens,
      pct: total > 0 ? Number(((m.tokens / total) * 100).toFixed(1)) : 0,
    }))
  const topModel = models[0] ?? null

  const now = nowMs ?? Date.now()
  let streak = 0
  {
    const probe = new Date(now)
    for (let i = 0; i < 4000; i += 1) {
      const key = dayKeyOf(probe.getTime())
      const row = byDayAll.get(key)
      if (row === undefined || (row.tokens === 0 && row.messages === 0)) break
      streak += 1
      probe.setDate(probe.getDate() - 1)
    }
  }

  return {
    total,
    models,
    sessions,
    userMessages,
    assistantMessages,
    turns,
    messages: userMessages + assistantMessages,
    activeDays,
    streak,
    topModel,
    byDay: byDay.map(([day, row]) => ({ day, tokens: row.tokens, messages: row.messages })),
    heatmap: heatmapOf(byDayAll, now),
  }
}

/**
 * Build a GitHub-style 15-week activity matrix ending today.
 * Cell levels are token-relative: the single highest-token day in the whole
 * history sets the top bucket, and each day is bucketed by its share of that
 * maximum (≥75% → 4, ≥50% → 3, ≥25% → 2, >0 → 1, none → 0). A day with only
 * messages (no provider usage) still counts as level 1.
 * @param byDay - full-history day aggregation.
 * @param nowMs - reference time.
 * @returns weeks from oldest to newest, each with 7 day cells.
 */
export function heatmapOf(byDay, nowMs) {
  const weeks = []
  const days = 15 * 7
  const probe = new Date(nowMs)
  probe.setHours(0, 0, 0, 0)
  const end = probe.getTime()
  const start = end - (days - 1) * 86_400_000
  let maxTokens = 0
  for (const row of byDay.values()) {
    if (row.tokens > maxTokens) maxTokens = row.tokens
  }
  for (let w = 0; w < 15; w += 1) {
    const cells = []
    for (let d = 0; d < 7; d += 1) {
      const t = start + ((w * 7) + d) * 86_400_000
      const key = dayKeyOf(t)
      const row = byDay.get(key)
      cells.push({ day: key, level: levelOf(row, maxTokens) })
    }
    weeks.push({ weekStart: dayKeyOf(start + w * 7 * 86_400_000), days: cells })
  }
  return weeks
}

/** Token-relative activity bucket 0..4 (see {@link heatmapOf}). */
function levelOf(row, maxTokens) {
  if (row === undefined) return 0
  const tokens = row.tokens
  if (tokens <= 0) return row.messages > 0 ? 1 : 0
  if (maxTokens <= 0) return 4
  const ratio = tokens / maxTokens
  if (ratio >= 0.75) return 4
  if (ratio >= 0.5) return 3
  if (ratio >= 0.25) return 2
  return 1
}
