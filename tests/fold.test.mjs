/**
 * DshStrengthMeter fold unit tests — run with `node tests/fold.test.mjs`.
 */
import { strict as assert } from 'node:assert'
import { foldSession, aggregate, sampleTokens, dayKeyOf, heatmapOf } from '../lib/fold.js'

const DAY = 86_400_000
const NOW = Date.UTC(2026, 7, 17, 6, 0, 0) // 2026-08-17

const header = (provider, model, extra = {}) => ({
  type: 'request/header',
  data: { header: { config: { provider, model, ...extra } } },
})
const chunkUsage = (turn, step, usage, time = NOW) => ({
  type: 'assistant/chunk',
  data: { turn, step, chunk: { type: 'usage', usage } },
  time,
})
const messageUsage = (turn, step, usage, time = NOW) => ({
  type: 'assistant/message',
  data: { turn, step, usage, message: { id: `m${turn}-${step}`, role: 'assistant', source: { kind: 'model', provider: 'opencodego', model: 'deepseek-v4-flash' }, content: [] } },
  time,
})
const userMessage = (time = NOW) => ({ type: 'user/message', data: { id: 'u', role: 'user', source: { kind: 'user' }, content: [] }, time })
const turnStart = (turn) => ({ type: 'turn/start', data: { turn } })

// sampleTokens -----------------------------------------------------------------
assert.equal(sampleTokens({ inputTokens: 10, outputTokens: 5 }), 15)
assert.equal(sampleTokens({ inputTokens: 10, outputTokens: 5, cacheReadTokens: 3, cacheWriteTokens: 2 }), 20)
assert.equal(sampleTokens(null), 0)
assert.equal(sampleTokens({ inputTokens: -1, outputTokens: 0 }), 0)

// DSH 0.3 records one final usage per attempt, including retries of a step.
{
  const stream = [3, 12].map(totalTokens => ({ type: 'chunk', chunk: { type: 'usage', usage: { totalTokens } } }))
  const retry = { type: 'assistant/attempt', data: { turn: 1, step: 1, stream }, time: NOW }
  const final = messageUsage(1, 1, { totalTokens: 40, inputTokens: 20, outputTokens: 10 })
  final.data.stream = stream
  const r = foldSession([header('p', 'fallback'), retry, final])
  assert.equal(r.tokens, 52)
  assert.equal(r.byModel.get('p/fallback').tokens, 12)
  assert.equal(r.byModel.get('opencodego/deepseek-v4-flash').tokens, 40)
  assert.equal(r.assistantMessages, 1)
  delete final.data.usage
  assert.equal(foldSession([final]).tokens, 12)
}

// dayKeyOf ---------------------------------------------------------------------
assert.equal(dayKeyOf(NOW), '2026-08-17')
assert.equal(dayKeyOf(NOW - DAY), '2026-08-16')

// single model, chunk + replaced message sample -------------------------------
{
  const events = [
    header('opencodego', 'deepseek-v4-flash'),
    userMessage(),
    { type: 'user/message', data: { source: { kind: 'plugin' } }, time: NOW },
    { type: 'user/message', data: { source: { kind: 'retry' } }, time: NOW },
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
  assert.equal(r.byDay.get('2026-08-17').tokens, 280)
  assert.equal(r.byDay.get('2026-08-17').messages, 2)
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
  const r = foldSession([chunkUsage(0, 0, { inputTokens: 42, outputTokens: 0 })])
  assert.equal(r.tokens, 42)
  assert.equal(r.byModel.get('unknown/unknown').tokens, 42)
}

// aggregate: window + day series + streak + top model --------------------------
{
  const a = foldSession([
    header('opencodego', 'deepseek-v4-flash'),
    chunkUsage(0, 0, { inputTokens: 100, outputTokens: 0 }, NOW - 20 * DAY), // 20 days ago
    chunkUsage(1, 0, { inputTokens: 50, outputTokens: 50 }, NOW - DAY),
    userMessage(NOW - DAY),
    turnStart(0),
    turnStart(1),
  ])
  const b = foldSession([
    header('opencodego', 'deepseek-v4-flash'),
    chunkUsage(0, 0, { inputTokens: 200, outputTokens: 0 }, NOW), // today
    userMessage(NOW),
  ])
  const c = foldSession([header('pi', 'kimi-k3'), chunkUsage(0, 0, { inputTokens: 500, outputTokens: 0 }, NOW - 5 * DAY)])

  const all = aggregate([a, b, c], { nowMs: NOW })
  assert.equal(all.total, 900)
  assert.equal(all.sessions, 3)
  assert.equal(all.turns, 2) // only session a carries turn/start events
  assert.equal(all.messages, 2) // one user message in a, one in b
  assert.equal(all.activeDays, 4) // 7-28, 8-12, 8-16, 8-17
  assert.equal(all.models.length, 2)
  assert.equal(all.models[0].tokens, 500)
  assert.ok(Math.abs(all.models[0].pct - 55.6) < 0.1)
  assert.equal(all.topModel.provider, 'pi')
  assert.equal(all.byDay.length, 4)
  assert.equal(all.heatmap.length, 15)
  assert.equal(all.heatmap[14].days.length, 7)
  // streak: today (8-17) active, 8-16 active, 8-15..8-13 inactive -> 2
  assert.equal(all.streak, 2)

  const win = aggregate([a, b, c], { windowStartMs: NOW - 6 * DAY, nowMs: NOW })
  assert.equal(win.total, 800) // the 20-day-old sample falls out of the window
  assert.equal(win.sessions, 3) // every session still has at least one in-window event
  assert.equal(win.models.length, 2)
  assert.equal(win.models[0].model, 'kimi-k3') // 500 in-window tokens
  assert.equal(win.models[0].tokens, 500)
  assert.equal(win.models[1].model, 'deepseek-v4-flash')
  assert.equal(win.models[1].tokens, 300) // the 20-day-old 100 tokens excluded
  assert.equal(win.topModel.model, 'kimi-k3')
  assert.equal(win.activeDays, 3)
  assert.equal(win.byDay.length, 3)
  assert.equal(win.streak, 2) // streak always uses full history
}

// heatmap levels ---------------------------------------------------------------
{
  const byDay = new Map([
    ['2026-08-17', { tokens: 1, messages: 12 }],
    ['2026-08-16', { tokens: 1, messages: 2 }],
    ['2026-08-15', { tokens: 1, messages: 1 }],
    ['2026-08-14', { tokens: 0, messages: 0 }],
    ['2026-08-13', { tokens: 500, messages: 0 }],
  ])
  const hm = heatmapOf(byDay, NOW)
  const lastWeek = hm[14]
  assert.equal(lastWeek.days[6].day, '2026-08-17')
  assert.equal(lastWeek.days[6].level, 1) // 1/500 tokens -> level 1, even with 12 messages
  assert.equal(lastWeek.days[5].level, 1)
  assert.equal(lastWeek.days[4].level, 1)
  assert.equal(lastWeek.days[3].level, 0)
  assert.equal(lastWeek.days[2].level, 4) // the 500-token peak day
}

// a day with messages but no provider usage still shows as level 1 ---------
{
  const byDay = new Map([['2026-08-17', { tokens: 0, messages: 5 }]])
  const hm = heatmapOf(byDay, NOW)
  assert.equal(hm[14].days[6].level, 1)
}

// garbage events never throw --------------------------------------------------
{
  const r = foldSession([null, 'nope', { type: 'request/header', data: { header: { config: {} } } }, {}, undefined])
  assert.equal(r.tokens, 0)
  assert.equal(r.byModel.size, 0)
}

console.log('[dsh-strength-meter] fold tests passed')
