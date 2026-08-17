/**
 * StrengthMeter fold unit tests — run with `node tests/fold.test.mjs`.
 */
import { strict as assert } from 'node:assert'
import { foldSession, aggregate, sampleTokens } from '../lib/fold.js'

const header = (provider, model, extra = {}) => ({
  type: 'request/header',
  data: { header: { config: { provider, model, ...extra } } },
})
const chunkUsage = (turn, step, usage) => ({
  type: 'assistant/chunk',
  data: { turn, step, chunk: { type: 'usage', usage } },
})
const messageUsage = (turn, step, usage) => ({
  type: 'assistant/message',
  data: { turn, step, usage, message: { id: `m${turn}-${step}`, role: 'assistant', source: { kind: 'model', provider: 'p', model: 'm' }, content: [] } },
})
const userMessage = () => ({ type: 'user/message', data: { message: { id: 'u', role: 'user', source: { kind: 'user' }, content: [] } } })
const turnStart = (turn) => ({ type: 'turn/start', data: { turn } })

// sampleTokens -----------------------------------------------------------------
assert.equal(sampleTokens({ inputTokens: 10, outputTokens: 5 }), 15)
assert.equal(sampleTokens({ inputTokens: 10, outputTokens: 5, cacheReadTokens: 3, cacheWriteTokens: 2 }), 20)
assert.equal(sampleTokens(null), 0)
assert.equal(sampleTokens({ inputTokens: -1, outputTokens: 0 }), 0)

// single model, chunk + replaced message sample -------------------------------
{
  const events = [
    header('opencodego', 'deepseek-v4-flash'),
    userMessage(),
    turnStart(0),
    chunkUsage(0, 0, { inputTokens: 100, outputTokens: 50, cacheReadTokens: 30 }),
    messageUsage(0, 0, { inputTokens: 200, outputTokens: 80 }), // replaces the chunk sample
  ]
  const r = foldSession(events)
  assert.equal(r.tokens, 280)
  assert.equal(r.userMessages, 1)
  assert.equal(r.assistantMessages, 1)
  assert.equal(r.turns, 1)
  assert.equal(r.byModel.size, 1)
  assert.deepEqual([...r.byModel.values()][0], { provider: 'opencodego', model: 'deepseek-v4-flash', tokens: 280 })
}

// model switch mid-session: usage after the second header bills to it ---------
{
  const events = [
    header('opencodego', 'deepseek-v4-flash'),
    chunkUsage(0, 0, { inputTokens: 100, outputTokens: 0 }),
    header('opencodego', 'deepseek-v4-pro'),
    chunkUsage(1, 0, { inputTokens: 300, outputTokens: 100 }),
  ]
  const r = foldSession(events)
  assert.equal(r.tokens, 500)
  assert.equal(r.byModel.size, 2)
  assert.equal(r.byModel.get('opencodego/deepseek-v4-flash').tokens, 100)
  assert.equal(r.byModel.get('opencodego/deepseek-v4-pro').tokens, 400)
}

// usage before any header lands in the unknown bucket -------------------------
{
  const events = [chunkUsage(0, 0, { inputTokens: 42, outputTokens: 0 })]
  const r = foldSession(events)
  assert.equal(r.tokens, 42)
  assert.equal(r.byModel.get('unknown/unknown').tokens, 42)
}

// aggregate -------------------------------------------------------------------
{
  const a = foldSession([
    header('opencodego', 'deepseek-v4-flash'),
    chunkUsage(0, 0, { inputTokens: 100, outputTokens: 0 }),
    turnStart(0),
    userMessage(),
  ])
  const b = foldSession([
    header('opencodego', 'deepseek-v4-flash'),
    chunkUsage(0, 0, { inputTokens: 50, outputTokens: 50 }),
    chunkUsage(1, 0, { inputTokens: 200, outputTokens: 0 }),
    turnStart(0),
    turnStart(1),
  ])
  const c = foldSession([header('pi', 'kimi-k3'), chunkUsage(0, 0, { inputTokens: 500, outputTokens: 0 })])
  const agg = aggregate([a, b, c])
  assert.equal(agg.total, 900)
  assert.equal(agg.sessions, 3)
  assert.equal(agg.turns, 3)
  assert.equal(agg.userMessages, 1)
  assert.equal(agg.models.length, 2)
  assert.equal(agg.models[0].provider, 'pi')
  assert.equal(agg.models[0].tokens, 500)
  assert.ok(Math.abs(agg.models[0].pct - 55.6) < 0.1)
  assert.equal(agg.models[1].model, 'deepseek-v4-flash')
  assert.equal(agg.models[1].tokens, 400)
}

// garbage events never throw --------------------------------------------------
{
  const r = foldSession([null, 'nope', { type: 'request/header', data: { header: { config: {} } } }, {}, undefined])
  assert.equal(r.tokens, 0)
  assert.equal(r.byModel.size, 0)
}

console.log('[strength-meter] fold tests passed')
