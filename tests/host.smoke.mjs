/**
 * StrengthMeter host-face smoke test — imports the built `lib/index.js`, drives
 * `apply` with a fake cordis context, and asserts the usage route registers.
 *
 * Run with: `node tests/host.smoke.mjs`.
 */
import { createRequire } from 'node:module'
import { strict as assert } from 'node:assert'

const require = createRequire(import.meta.url)
const { apply, inject, name } = require('../lib/index.js')

assert.equal(name, 'strength-meter')
assert.ok(Array.isArray(inject) && inject.includes('webServer') && inject.includes('sessions'))

let route = null
const ctx = {
  webServer: {
    register: (r) => { route = r; return () => {} },
  },
  sessions: { list: () => [] }, // replaced below with the fixture
  get: () => undefined,
  effect: (fn) => { const dispose = fn(); if (typeof dispose === 'function') dispose() },
}
apply(ctx)

assert.ok(route !== null, 'expected a webServer route registration')
assert.equal(route.kind, 'exact')
assert.equal(route.path, '/plugins/strength-meter/usage.json')
assert.equal(typeof route.handler, 'function')

// Drive the handler with a fake response + a fake live session log.
const fakeSession = {
  id: 's1',
  events: [
    { type: 'request/header', data: { header: { config: { provider: 'opencodego', model: 'deepseek-v4-flash' } } } },
    { type: 'assistant/chunk', data: { turn: 0, step: 0, chunk: { type: 'usage', usage: { inputTokens: 100, outputTokens: 20 } } } },
  ],
}
ctx.sessions = { list: () => [fakeSession] }

let status = 0
let body = ''
const res = {
  writeHead: (s) => { status = s },
  end: (b) => { body = b },
}
await route.handler({ url: '/plugins/strength-meter/usage.json?force=1' }, res)

assert.equal(status, 200)
const parsed = JSON.parse(body)
assert.equal(parsed.total, 120)
assert.equal(parsed.models[0].model, 'deepseek-v4-flash')
assert.equal(parsed.sessions, 1)

console.log('[strength-meter] host smoke test passed — route registered and usage.json computed')
