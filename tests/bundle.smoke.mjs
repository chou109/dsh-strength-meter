/**
 * DshStrengthMeter bundle smoke test — executes the built `lib/client.js` in a sandbox
 * that mimics the DSH web shell (window.__ModuleLoader__ + document +
 * localStorage + stub platform modules), then drives the entry's
 * `inject`/`apply` and asserts the three slot registrations happen.
 *
 * Run with: `node tests/bundle.smoke.mjs` (after `node scripts/build.mjs`).
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const code = readFileSync(join(root, 'lib', 'client.js'), 'utf8')

// ---- minimal platform stubs --------------------------------------------------
function createSnapshotStore(init) {
  let state = init
  const subs = new Set()
  return {
    getSnapshot: () => state,
    subscribe: (fn) => { subs.add(fn); return () => { subs.delete(fn) } },
    update: (mutator) => { state = mutator(state); subs.forEach((fn) => fn()) },
    set: (next) => { state = next; subs.forEach((fn) => fn()) },
  }
}

const stubComponent = () => null
const stubIcons = new Proxy({}, { get: () => stubComponent })

const platformModules = {
  '@deepseek-ai/dsh-client-runtime/client': { createSnapshotStore, defineStore: () => ({}) },
  '@deepseek-ai/dsh-client-ui-primitives': stubIcons,
  'react': { useSyncExternalStore: () => undefined, useEffect: () => undefined, useRef: () => ({ current: null }), useState: () => [undefined, () => undefined], useMemo: () => undefined, useCallback: () => undefined },
  'react/jsx-runtime': { jsx: stubComponent, jsxs: stubComponent, Fragment: 'div' },
}

const storage = new Map()
const localStorageStub = {
  getItem: (k) => (storage.has(k) ? storage.get(k) : null),
  setItem: (k, v) => { storage.set(k, String(v)) },
  removeItem: (k) => { storage.delete(k) },
}

const listeners = []
const documentStub = {
  createElement: (tag) => ({ tag, dataset: {}, textContent: '', remove: () => {} }),
  head: { appendChild: () => {} },
  addEventListener: (name, fn) => { listeners.push({ name, fn }) },
  removeEventListener: () => {},
}

let factory = null
const windowStub = {
  __ModuleLoader__: { load: (handoff) => { factory = handoff.factory } },
}

// ---- execute the bundle -------------------------------------------------------
new Function('window', 'document', 'localStorage', 'navigator', code)(windowStub, documentStub, localStorageStub, { language: 'en' })
if (factory === null) throw new Error('bundle did not register a factory via __ModuleLoader__')

const require = (spec) => {
  const mod = platformModules[spec]
  if (mod === undefined) throw new Error(`unexpected require("${spec}") — missing stub`)
  return mod
}
const exports = factory(require)
if (typeof exports.apply !== 'function') throw new Error('entry does not export apply')
if (!Array.isArray(exports.inject)) throw new Error('entry does not export inject')

// ---- drive apply() and assert slot registrations ------------------------------
const registered = []
const modelDirectories = {
  directoryFor: () => ({
    available: () => true,
    load: async () => {},
    select: async () => {},
    subscribe: () => () => {},
    getSnapshot: () => ({ current: { provider: 'opencodego', model: 'deepseek-v4-flash' }, routable: true, groups: [], failures: [], status: 'ready', error: null }),
  }),
}
const ctx = {
  effect: (fn) => { const dispose = fn(); if (typeof dispose === 'function') dispose() },
  locale: {
    register: (ns, dict) => { if (!dict.zh || !dict.en) throw new Error('locale dictionaries missing') },
    bind: () => () => '',
  },
  inject: (names, cb) => {
    if (!names.includes('modelDirectories')) throw new Error('expected modelDirectories injection')
    cb({ modelDirectories })
  },
  slots: {
    inject: (name, cb) => { registered.push(name); cb() },
    register: () => {},
  },
}
exports.apply(ctx)

const expected = new Set(['conversation.input.right', 'settings.plugin.item', 'settings.section'])
for (const name of expected) {
  if (!registered.includes(name)) throw new Error(`slot "${name}" was not registered (got: ${registered.join(', ')})`)
}
console.log(`[dsh-strength-meter] bundle smoke test passed — slot registrations: ${registered.join(', ')}`)
