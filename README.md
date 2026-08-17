# ⚡ StrengthMeter — Model-Strength Quick Controller for DSH Web

> **StrengthMeter**: a two-in-one plugin for the DeepSeek Harness Web UI — ① a **model-strength quick controller** right in the conversation input bar (Simple / Advanced modes, switchable anytime); ② **per-model token usage statistics** in Settings (donut chart, share breakdown, one-click refresh).

| Language | Link |
| --- | --- |
| English | This document |
| 中文 | [README.zh.md](README.zh.md) |

---

## Table of Contents

- [If you are a human, read this](#if-you-are-a-human-read-this)
  - [What this plugin does](#what-this-plugin-does)
  - [Manual install](#manual-install)
  - [Let an AI deploy it for you](#let-an-ai-deploy-it-for-you)
- [If you are an AI, read this](#if-you-are-an-ai-read-this)
  - [Deployment](#deployment)
  - [Architecture](#architecture)
  - [Debugging](#debugging)
  - [Operating / extending](#operating--extending)
- [Project name & bilingual intro](#project-name--bilingual-intro)
- [License](#license)

---

## If you are a human, read this

### What this plugin does

Inspired by the Codex "⚡ strength controller" and "usage statistics" designs, StrengthMeter brings both into the DSH web UI:

**1. Strength quick controller in the input bar** (right end of the composer tool row, left of the send button)

- **Simple mode** — click the `⚡ 6.0 Sol · High` chip and a slider pops up: **drag to change the strength**. The 0–10 slider maps onto the current model's own reasoning levels (off / low / medium / high… as declared by the provider) and takes effect immediately (250 ms debounce).
- **Advanced mode** — the panel turns into the three-row menu from the reference design:
  - **Model**: pick a model from the provider-grouped catalog;
  - **Effort**: fine-tune the reasoning level offered by the current model;
  - **Speed**: Fast / Balanced / Deep presets, one click applies the matching effort.
- **Switch modes anytime** — the `Simple | Advanced` segmented control at the top of the panel; your choice is remembered.
- Don't want it? A master switch in Settings hides the chip entirely.

**2. A dedicated "Usage stats" page in Settings** (Settings → Usage stats)

- Header: **time-range switch** (Last 7 days / Last 30 days) + **Refresh** (forces a fresh recomputation, bypassing the cache);
- Six metric cards: **tokens used / Sessions / Messages / Active days / Current streak / Top model** (with share %);
- **Model usage** block: donut of total tokens plus per-model tokens and share (%);
- **Activity heatmap**: a 15-week × 7-day matrix in GitHub-contribution style;
- **Daily token trend**: a bar chart of tokens per day within the window.

Settings → Plugins → StrengthMeter keeps only a compact card (name + one-line description + master switch), matching the other plugin cards.

Statistics are computed from your **local persisted session logs** (`~/.dsh/sessions`) — nothing is uploaded.

### Manual install

Prerequisites: a working DSH Web (`dsh web`) reachable at `127.0.0.1:3080`.

**Windows (PowerShell, no npm, no build)**

```powershell
powershell -ExecutionPolicy Bypass -Command "Invoke-WebRequest 'https://github.com/<you>/strength-meter/raw/main/install.ps1' -OutFile install.ps1; .\install.ps1"
```

Install from a local directory (handy during development):

```powershell
.\install.ps1 -Source 'D:\path\to\strength-meter'
```

**macOS / Linux / WSL (bash)**

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/<you>/strength-meter/main/install.sh)
# or from a local checkout
bash install.sh --source /path/to/strength-meter
```

The installer does three things:

1. puts the source into `~/.dsh/plugins/strength-meter` (zip download or git clone);
2. creates a junction / symlink in `~/.dsh/profiles/node_modules`;
3. registers the `strength-meter` entry in `~/.dsh/profiles/web/cordis.patch.yml` (idempotent — safe to re-run).

**Last step: restart**

A page refresh is usually not enough — a *newly added* plugin requires restarting the dsh web process (the plugin set is snapshotted at boot):

```bash
# restart dsh web (Ctrl+C, then run again)
dsh web
```

After the restart, open a conversation: the `⚡ … Sol` chip appears at the right end of the input bar, and the StrengthMeter card shows up under Settings → Plugins.

### Let an AI deploy it for you

Point your AI assistant at this repository and say:

> Please install the DSH plugin at `<repo-url>`, verify it registered, and check that `/plugins/strength-meter/usage.json` returns data.

…or just paste the entire "[If you are an AI, read this](#if-you-are-an-ai-read-this)" section. The AI will fetch, register and verify, and tell you when a restart is required.

---

## If you are an AI, read this

### Deployment

**1. Get the source**

```bash
git clone https://github.com/<you>/strength-meter.git ~/.dsh/plugins/strength-meter
# or use the installer (zip + symlink + registration in one shot)
bash <(curl -fsSL https://raw.githubusercontent.com/<you>/strength-meter/main/install.sh)
```

**2. Link it into the profile's node_modules** (the loader resolves plugins from `~/.dsh/profiles`)

```bash
# Windows (junction, no admin rights)
New-Item -ItemType Junction -Path "$env:USERPROFILE\.dsh\profiles\node_modules\strength-meter" -Target "$env:USERPROFILE\.dsh\plugins\strength-meter"
# macOS / Linux (symlink)
ln -s ~/.dsh/plugins/strength-meter ~/.dsh/profiles/node_modules/strength-meter
```

**3. Register the plugin** (append to `~/.dsh/profiles/web/cordis.patch.yml`, idempotent)

```yaml
- insert:
    - id: strength-meter
      name: 'strength-meter'
```

**4. Restart dsh web.** The cordis plugin set is snapshotted at startup (per client-modules: "plugin-set changes take effect on restart"); HMR only refreshes bundle *content* of already-registered plugins.

**5. Verify**

- `GET http://127.0.0.1:3080/plugins/strength-meter/client.js` → 200, body starts with `window.__ModuleLoader__.load({`;
- `GET http://127.0.0.1:3080/plugins/strength-meter/usage.json?force=1` → JSON with `total / models[] / sessions / userMessages / assistantMessages / turns / updatedAt`;
- `window.__DSH_BOOT__.entries` on the page contains `{ id: "strength-meter", ... }`.

### Architecture

One cordis plugin, two faces:

```
strength-meter/
├── lib/index.js      # Host face (Node): usage aggregation + web route
├── lib/fold.js       # Pure fold (unit-testable): event log → per-model tokens
├── lib/client.js     # Client face (browser), pre-built, committed to the repo
├── src/client/*.tsx  # Client sources (esbuild build, see scripts/build.mjs)
├── scripts/build.mjs # Self-contained build: esbuild(cjs) + __ModuleLoader__ wrapper
├── install.ps1 / install.sh
└── tests/            # fold unit tests + bundle smoke test
```

**Host face (`lib/index.js`)**

- Depends on `webServer`; registers an **exact** route `/plugins/strength-meter/usage.json` (exact routes win over client-modules' `/plugins` prefix route, so no conflict).
- Data sources, best-effort:
  - `ctx.sessionPersistence` (full history): `listSnapshots()` yields a rev per log → cold sessions are cached by rev, only changed logs are re-folded;
  - `ctx.sessions` (fallback): live sessions only.
- Fold rules (`lib/fold.js`, aligned with token-meter semantics):
  - `request/header` `data.header.config.{provider,model}` decides billing for subsequent samples (recorded at sample time, positionally correct);
  - usage samples: `assistant/chunk` with `chunk.type === "usage"`, or the `usage` field of `assistant/message`; a message sample for the same `(turn, step)` **replaces** the chunk sample;
  - sum = input + cacheRead + cacheWrite + output.
- 15 s TTL cache; `?force=1` bypasses it.

**Client face (`src/client/`)**

- Entry `inject: ['slots','locale','sessions']`; slot registrations are nested inside `ctx.inject(['modelDirectories'], …)` (the per-session model directory service from `ui-model-selection`; no own catalog).
- Registered slots:
  - `conversation.input.right` (session scope, list) → `StrengthChip`: `⚡ {sol} Sol · {label}` chip that opens the self-contained `StrengthPanel` (absolute-positioned above the chip, same interaction pattern as the platform's ModelSelect);
  - `settings.plugin.item` (root scope) → `UsageCard`: compact plugin card with the master switch;
  - `settings.section` (root scope) → `StatsSection`: the full "Usage stats" page (metrics, donut, heatmap, trend).
- State: module-level `createSnapshotStore` (`prefsStore` persisted to localStorage `strength-meter.prefs.v1`; `panelStore` tracks which session's panel is open).
- Model/effort data all comes from the directory snapshot: `groups[].models[].reasoning.efforts` (provider-declared levels) and `current`. Strength 0–10 → `efforts[round(strength/10*(n-1))]`, submitted via `directory.select({provider, model, reasoningEffort})` (250 ms debounce).
- Speed presets: Fast = lowest level, Balanced = omit (follow model default), Deep = highest level.

**Bundle contract** (mandatory, or the page boot fails)

```js
window.__ModuleLoader__.load({ id: "strength-meter", factory: (require) => { /* CJS */ return module.exports } })
```

- The artifact must be **pre-built** (the repo ships `lib/client.js`; installs never build);
- Externals are limited to `react`, `react/jsx-runtime` and `@deepseek-ai/*` (resolved by the ModuleLoader's seed/static/factory tables); never bundle platform code;
- `package.json` needs `exports["./client"]` and the `dsh.client` declaration (copy from this repo's `package.json`).

### Debugging

| Symptom | Check |
| --- | --- |
| No `⚡` chip on the page | Inspect `window.__DSH_BOOT__` — if `strength-meter` is absent: not restarted, or not registered in `cordis.patch.yml`. If present: look at Network for `/plugins/strength-meter/client.js` (should be 200). |
| Chip shows, panel empty / levels greyed | The current model has no `reasoning` metadata (provider declares none), or the `session.models` directory failed to load (see the RPC in Network). |
| `usage.json` 404 | Host face didn't start: check the dsh log for errors around `strength-meter: usage route`; confirm `webServer` exists (it always does in the web profile). |
| Strength changes don't stick | Watch the `session.selectModel` RPC: is it sent with the right `reasoningEffort`? When `adapterDefaults.reasoningEffort === true`, the provider ignores explicit effort (platform behavior, not a bug). |
| White screen after editing the bundle | Rebuilt `lib/client.js` yourself? Run `pnpm install` then `node scripts/build.mjs`, or restore the committed artifact. |

**Rebuilding the client (after touching `src/client`)**

```bash
cd strength-meter
pnpm install        # first time only
node scripts/build.mjs
# writes lib/client.js (+ source map, handy for browser debugging)
```

Changing a *registered* plugin's bundle does **not** need a restart — a page refresh suffices (client-modules re-injects by content hash). If a `pnpm run dev:web` watcher is running on this machine, updates are hot.

**Tests**

```bash
node tests/fold.test.mjs      # fold/aggregate unit tests (zero deps)
node tests/bundle.smoke.mjs   # bundle-contract smoke test (mocks __ModuleLoader__)
```

### Operating / extending

- **Copy**: `src/client/locales.ts` (Chinese is the key-set source of truth; `en` must match the key set).
- **Slider mapping**: `effortIdAtStrength` in `src/client/model.ts`.
- **New slots**: add another `ctx.slots.inject(...)` registration in `src/client/index.ts`; component props are `{ t, ...injectedFace }`.
- **New stat dimensions**: extend the fold in `lib/fold.js` (event types come from the `dsh-session` log vocabulary), then render in `UsageCard`.
- **Pin an effort per model**: set `reasoningEffort` in the model config in `settings.yaml` (platform capability, unrelated to StrengthMeter).

---

## Project name & bilingual intro

**Why "StrengthMeter"?** *Strength* — the input-bar chip controls reasoning strength; *Meter* — the Settings card measures token usage. One name says both jobs of the plugin; the ⚡ glyph ties it together. See the name, know the plugin.

**One-liner (EN + ZH combined ≤ 200 characters)**

> ⚡ StrengthMeter: model-strength controller for DSH Web — drag to tune reasoning, simple/advanced modes, per-model token stats in Settings.
> ⚡ 强度表：DSH 模型强度控制器，拖动即调推理强度，简单/高级双模式，设置页统计模型 token 用量。

**Standard intro (EN + ZH combined ≤ 350 characters)**

> StrengthMeter: a DSH Web plugin. The ⚡ chip tunes reasoning strength — Simple: drag a slider; Advanced: model, effort and speed presets, anytime. Settings shows per-model token usage (donut), from local logs. One command, restart.
>
> 强度表是 DSH Web 开源插件：输入框 ⚡ 芯片调推理强度，简单模式拖滑块即用，高级模式换模型、调强度、套速度预设，随时切换；设置页按模型统计 token 用量（环形图），数据仅来自本地日志。一条命令安装，重启即用。

## License

MIT — see [LICENSE](LICENSE).
