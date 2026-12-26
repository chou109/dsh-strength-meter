/**
 * DshStrengthMeter host-face smoke test — imports the built `lib/index.js`,
 * drives `apply` with a fake cordis context, and asserts the usage route
 * registers and folds one session log through the 0.3.0 query service.
 *
 * Run with: `node tests/host.smoke.mjs`.
 */
import { createRequire } from 'node:module'
import { strict as assert } from 'node:assert'

const require = createRequire(import.meta.url)
const { apply, inject, name } = require('../lib/index.js')

assert.equal(name, 'dsh-strength-meter')
assert.ok(Array.isArray(inject) && inject.includes('webServer') && inject.includes('sessionQuery'))

let route = null
const events = [
  { type: 'request/header', data: { header: { config: { provider: 'opencodego', model: 'deepseek-v4-flash' } } }, time: Date.now() },
  { type: 'assistant/chunk', data: { turn: 0, step: 0, chunk: { type: 'usage', usage: { inputTokens: 100, outputTokens: 20 } } }, time: Date.now() },
]
const ctx = {
  webServer: {
    register: (r) => { route = r; return () => {} },
  },
  sessions: { list: () => [{ id: 's1' }] },
  sessionQuery: {
    listSessions: async () => [{ header: { id: 's1', createdAt: Date.now() }, live: true, persisted: true, formatStatus: 'current' }],
    readSession: async (id) => {
      assert.equal(id, 's1')
      return { session: { id }, events }
    },
  },
  get: () => ({ list: async () => [{ header: { id: 's1' }, revision: 1 }] }),
  effect: (fn) => { const dispose = fn(); if (typeof dispose === 'function') dispose() },
}
apply(ctx)

assert.ok(route !== null, 'expected a webServer route registration')
assert.equal(route.kind, 'exact')
assert.equal(route.path, '/plugins/dsh-strength-meter/usage.json')
assert.equal(typeof route.handler, 'function')

let status = 0
let body = ''
const res = {
  writeHead: (s) => { status = s },
  end: (b) => { body = b },
}
await route.handler({ url: '/plugins/dsh-strength-meter/usage.json?force=1' }, res)

assert.equal(status, 200)
const parsed = JSON.parse(body)
assert.equal(parsed.total, 120)
assert.equal(parsed.models[0].model, 'deepseek-v4-flash')
assert.equal(parsed.sessions, 1)
assert.equal(parsed.messages, 0)
assert.equal(parsed.byDay.length, 1)
assert.equal(parsed.heatmap.length, 15)
assert.equal(parsed.topModel.model, 'deepseek-v4-flash')
assert.equal(parsed.days, 'all')
assert.equal(typeof parsed.debug.folded, 'number')

// The windowed variant scopes the totals but keeps the heatmap full-history.
await route.handler({ url: '/plugins/dsh-strength-meter/usage.json?force=1&days=30' }, res)
const windowed = JSON.parse(body)
assert.equal(windowed.days, '30')
assert.equal(windowed.heatmap.length, 15)
assert.equal(windowed.total, 120)

// A live session can grow before its persisted revision advances.
events.push({ type: 'assistant/message', time: Date.now(), data: { turn: 1, step: 0, usage: { totalTokens: 8 } } })
await route.handler({ url: '/plugins/dsh-strength-meter/usage.json?force=1' }, res)
assert.equal(JSON.parse(body).total, 128)

console.log('[dsh-strength-meter] host smoke test passed — route registered and usage.json computed')
