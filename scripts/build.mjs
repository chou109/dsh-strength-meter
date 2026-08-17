/**
 * DshStrengthMeter client build — self-contained, no monorepo preset required.
 *
 * Bundles `src/client/index.ts` with esbuild (cjs format, external
 * `react`/`react/jsx-runtime` and every `@deepseek-ai/*` module), then wraps
 * the output in the DSH web shell's module contract:
 *
 *   window.__ModuleLoader__.load({ id, factory: (require) => { ...; return module.exports } })
 *
 * The produced `lib/client.js` (+ source map) is committed to the repo so
 * installs never need to build.
 */
import { build } from 'esbuild'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const outFile = join(root, 'lib', 'client.js')
const mapFile = join(root, 'lib', 'client.js.map')

const result = await build({
  entryPoints: [join(root, 'src', 'client', 'index.ts')],
  outfile: outFile,
  bundle: true,
  format: 'cjs',
  platform: 'browser',
  target: 'es2020',
  jsx: 'automatic',
  external: ['react', 'react/jsx-runtime', 'react/jsx-dev-runtime', '@deepseek-ai/*'],
  write: false,
  minify: false,
  sourcemap: true,
  logLevel: 'info',
})

const code = result.outputFiles.find((f) => f.path.endsWith('.js'))?.text ?? ''
const map = result.outputFiles.find((f) => f.path.endsWith('.map'))?.text

if (code.length === 0) throw new Error('esbuild produced no JS output')

// The ModuleLoader entry id must equal the package name (the loader resolves
// /plugins/<name>/client.js from it) — read it from package.json so a rename
// cannot silently desync the bundle.
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const pluginId = pkg.name

const wrapped = `window.__ModuleLoader__.load({
\tid: "${pluginId}",
\tfactory: (require) => {
\t\tvar module = { exports: {} };
\t\tvar exports = module.exports;
${code}
\t\treturn module.exports;
\t}
});
`

mkdirSync(dirname(outFile), { recursive: true })
writeFileSync(outFile, wrapped)
if (map !== undefined) writeFileSync(mapFile, map)

// Sanity checks on the produced artifact.
const text = readFileSync(outFile, 'utf8')
if (!text.includes('window.__ModuleLoader__.load')) throw new Error('build artifact missing the ModuleLoader header')
if (!text.includes('return module.exports')) throw new Error('build artifact missing the module.exports return')
if (!text.includes('module.exports = __toCommonJS(')) throw new Error('build artifact missing the exports assignment')
if (!/apply:\s*\(\)\s*=>\s*apply/.test(text)) throw new Error('build artifact missing the apply export')
console.log(`[dsh-strength-meter] wrote ${outFile} (${(text.length / 1024).toFixed(1)} KiB)` + (map ? ` + map (${(map.length / 1024).toFixed(1)} KiB)` : ''))
