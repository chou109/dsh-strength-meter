/**
 * StrengthMeter host fold: turn a durable session event log into per-model token usage.
 *
 * Pure and dependency-free so it can be unit-tested outside the harness.
 *
 * Fold rules (mirroring the durable log's semantics):
 * - `request/header` events carry `data.header.config.{provider,model}` — the
 *   last one seen before a usage sample is the model that sample is billed to
 *   (sessions almost never switch models mid-flight, so the last header wins).
 * - A usage sample is either an `assistant/chunk` whose chunk type is `usage`,
 *   or the `usage` field of an `assistant/message`. A message usage for the
 *   same `(turn, step)` REPLACES the chunk sample (the token-meter contract).
 * - Tokens are summed across input, cache-read, cache-write and output.
 */

/** One usage sample in provider units. */
export function sampleTokens(usage) {
  if (usage === null || typeof usage !== 'object') return 0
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

/**
 * Fold one session's durable event log.
 * @param events - the session's event list (live `Session.events` or persisted `inspect().events`).
 * @returns a per-session usage result.
 */
export function foldSession(events) {
  let current = null // { provider, model } from the latest request/header
  const samples = new Map() // `${turn}:${step}` -> { usage, model } (model recorded at sample time)
  let userMessages = 0
  let assistantMessages = 0
  const turns = new Set()

  for (const ev of events ?? []) {
    if (ev === null || typeof ev !== 'object') continue
    const type = ev.type
    const d = ev.data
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
        samples.set(`${d.turn}:${d.step}`, { usage, model: current })
      }
    } else if (type === 'assistant/message') {
      if (d.usage !== undefined && Number.isInteger(d.turn) && Number.isInteger(d.step)) {
        samples.set(`${d.turn}:${d.step}`, { usage: d.usage, model: current }) // replaces the chunk sample
      }
      assistantMessages += 1
    } else if (type === 'user/message') {
      userMessages += 1
    } else if (type === 'turn/start' && Number.isInteger(d.turn)) {
      turns.add(d.turn)
    }
  }

  const byModel = new Map() // `${provider}/${model}` -> { provider, model, tokens }
  let tokens = 0
  for (const { usage, model } of samples.values()) {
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
  }

  return { tokens, byModel, userMessages, assistantMessages, turns: turns.size }
}

/**
 * Aggregate per-session fold results into one stats payload.
 * @param results - array of {@link foldSession} results.
 * @returns the JSON-able usage stats document.
 */
export function aggregate(results) {
  const byModel = new Map()
  let total = 0
  let userMessages = 0
  let assistantMessages = 0
  let turns = 0
  for (const r of results) {
    userMessages += r.userMessages
    assistantMessages += r.assistantMessages
    turns += r.turns
    for (const row of r.byModel.values()) {
      const key = `${row.provider}/${row.model}`
      const existing = byModel.get(key)
      if (existing === undefined) {
        byModel.set(key, { provider: row.provider, model: row.model, tokens: row.tokens })
      } else {
        existing.tokens += row.tokens
      }
      total += row.tokens
    }
  }
  const models = [...byModel.values()]
    .sort((a, b) => b.tokens - a.tokens)
    .map((m) => ({
      provider: m.provider,
      model: m.model,
      tokens: m.tokens,
      pct: total > 0 ? Number(((m.tokens / total) * 100).toFixed(1)) : 0,
    }))
  return {
    total,
    models,
    sessions: results.length,
    userMessages,
    assistantMessages,
    turns,
    updatedAt: Date.now(),
  }
}
