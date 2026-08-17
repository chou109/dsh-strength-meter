# ⚡ dsh-strength-meter —— DSH 模型使用统计

> **dsh-strength-meter**：为 DeepSeek Harness Web 打造的一款模型 token 用量统计插件 —— 在设置页提供完整的「使用统计」页面（指标卡、模型用量环形图、活跃热力图、按天趋势），全部数据来自本机会话日志，绝不上传。

| 语言 | 链接 |
| --- | --- |
| 中文 | 本文档 |
| English | [README.md](README.md) |

---

## 目录

- [如果你是人类请看](#如果你是人类请看)
  - [这个插件是干什么的](#这个插件是干什么的)
  - [手动部署](#手动部署)
  - [怎么让 AI 帮你部署](#怎么让-ai-帮你部署)
- [如果你是 AI 请看](#如果你是-ai-请看)
  - [部署步骤](#部署步骤)
  - [架构](#架构)
  - [调试指南](#调试指南)
  - [操作方法 / 扩展指南](#操作方法--扩展指南)
- [License](#license)

---

## 如果你是人类请看

### 这个插件是干什么的

插件在 **设置 → 使用统计** 新增一个完整统计页面，按以下板块分别展示：

**板块 1：六个指标卡**（顶部总览）

> 📸 截图位：把该板块截图保存为 `docs/screenshots/metrics.png` 后自动显示：
>
> ![指标卡](docs/screenshots/metrics.png)

- **tokens 用量**：所选时间范围内的总 token 消耗；
- **会话数量**：范围内活跃的会话数；
- **消息数量**：范围内的消息总数；
- **活跃天数**：范围内有活动的天数；
- **当前连续天数**：截至今天的连续活跃天数（GitHub 式 streak）；
- **最常用模型**：范围内消耗 token 最多的模型及其占比。

右上角提供 **时间范围切换**（最近 7 天 / 最近 30 天）和 **刷新** 按钮（强制重算，绕过缓存）。

**板块 2：模型用量**（按模型汇总）

> 📸 截图位：`docs/screenshots/model-usage.png`：
>
> ![模型用量](docs/screenshots/model-usage.png)

- **环形图**：范围内总 token 消耗；
- 右侧图例：每个模型的名字、tokens、占比（%），同名模型跨 provider 自动合并。

**板块 3：活跃热力图**

> 📸 截图位：`docs/screenshots/heatmap.png`：
>
> ![活跃热力图](docs/screenshots/heatmap.png)

- 近 **15 周 × 7 天**的活动矩阵（GitHub 贡献图风格）；
- 颜色深浅按**当天 token 用量相对历史峰值**分档：≥75% 最深、≥50% 次之、≥25% 中等、>0 浅蓝、无活动留白（图例「较少 → 较多」）。

**板块 4：按天 Token 趋势**

> 📸 截图位：`docs/screenshots/trend.png`：
>
> ![按天趋势](docs/screenshots/trend.png)

- 所选时间范围内的每日 token 柱状图（悬停可看当天数值），X 轴自动标注日期。

另外，**设置 → 插件 → dsh-strength-meter** 有一张与其他插件一致的精简开关卡（名称 + 一句描述 + 开关）。

> 📸 截图位：`docs/screenshots/plugin-card.png`：
>
> ![插件开关卡](docs/screenshots/plugin-card.png)

统计来自本机 DSH 的**持久化会话日志**（`~/.dsh/sessions`），完全本地、不上传。

### 手动部署

**前提检查**（全部满足再动手）：

1. 已安装 DSH Web（`dsh web` 能正常启动），浏览器可打开 `http://127.0.0.1:3080`；
2. 能找到 DSH 数据目录：Windows 为 `%USERPROFILE%\.dsh`，macOS / Linux 为 `~/.dsh`（下文统一写 `~/.dsh`）；
3. 网络可访问本仓库（或已有一份本地副本）。

**方式 A：一条命令安装（推荐，免编译免 npm）**

Windows（PowerShell）：

```powershell
powershell -ExecutionPolicy Bypass -Command "Invoke-WebRequest 'https://github.com/<you>/dsh-strength-meter/raw/main/install.ps1' -OutFile install.ps1; .\install.ps1"
```

macOS / Linux / WSL（bash）：

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/<you>/dsh-strength-meter/main/install.sh)
```

安装脚本自动完成三件事（幂等，重复运行安全）：

1. 把源码放到 `~/.dsh/plugins/dsh-strength-meter`（zip 下载或 git clone）；
2. 在 `~/.dsh/profiles/node_modules` 下创建 junction（Windows）/ 软链（macOS·Linux）指向源码；
3. 在 `~/.dsh/profiles/web/cordis.patch.yml` 注册 `dsh-strength-meter` 插件。

**方式 B：手动三步（离线环境 / 想了解原理）**

1. **获取源码**：`git clone https://github.com/<you>/dsh-strength-meter.git`（或下载 zip），放到任意位置，例如 `~/.dsh/plugins/dsh-strength-meter`；
2. **建立链接**（loader 的解析根是 `~/.dsh/profiles`）：
   ```powershell
   # Windows（junction，免管理员）
   New-Item -ItemType Junction -Path "$env:USERPROFILE\.dsh\profiles\node_modules\dsh-strength-meter" -Target "$env:USERPROFILE\.dsh\plugins\dsh-strength-meter"
   ```
   ```bash
   # macOS / Linux（软链）
   ln -s ~/.dsh/plugins/dsh-strength-meter ~/.dsh/profiles/node_modules/dsh-strength-meter
   ```
3. **注册插件**：编辑 `~/.dsh/profiles/web/cordis.patch.yml`，追加：
   ```yaml
   - insert:
       - id: dsh-strength-meter
         name: 'dsh-strength-meter'
   ```

**最后一步：重启 dsh web 进程**（新增插件必须重启，只刷新页面不够——旧页面不会加载新的 boot 清单）：

```bash
# Ctrl+C 停掉当前 dsh web，再重新运行（具体命令取决于你的启动方式）
dsh web
```

**验证安装成功**（重启后依次检查）：

1. 设置 → **使用统计**：左侧导航出现「使用统计」条目，页面显示六个指标卡 + 环形图 + 热力图 + 趋势图；
2. 设置 → **插件**：出现 `⚡ 模型用量` 精简开关卡；
3. 浏览器 F12 → Network：`/plugins/dsh-strength-meter/client.js` 与 `/plugins/dsh-strength-meter/usage.json` 均返回 200。

以上任一步没通过，先看「[如果你是 AI 请看](#如果你是-ai-请看)」的调试指南，或把截图发给帮你部署的 AI。

### 怎么让 AI 帮你部署

把仓库地址丢给 AI，然后说：

> 帮我安装 `<repo-url>` 这个 DSH 插件，然后检查它是否注册成功、`/plugins/dsh-strength-meter/usage.json` 是否返回数据。

或者直接把本文档下面的「[如果你是 AI 请看](#如果你是-ai-请看)」整段复制给它。AI 会替你完成下载、注册、校验三步，并告诉你何时需要重启。

---

## 如果你是 AI 请看

### 部署步骤

**1. 获取源码（二选一）**

```bash
git clone https://github.com/<you>/dsh-strength-meter.git ~/.dsh/plugins/dsh-strength-meter
# 或：直接复用 install 脚本（zip/软链/注册一体）
bash <(curl -fsSL https://raw.githubusercontent.com/<you>/dsh-strength-meter/main/install.sh)
```

**2. 链接到 profile 的 node_modules**（loader 的解析根是 `~/.dsh/profiles`）

```bash
# Windows（junction，免管理员）
New-Item -ItemType Junction -Path "$env:USERPROFILE\.dsh\profiles\node_modules\dsh-strength-meter" -Target "$env:USERPROFILE\.dsh\plugins\dsh-strength-meter"
# macOS / Linux（软链）
ln -s ~/.dsh/plugins/dsh-strength-meter ~/.dsh/profiles/node_modules/dsh-strength-meter
```

**3. 注册插件**（`~/.dsh/profiles/web/cordis.patch.yml` 追加，幂等）

```yaml
- insert:
    - id: dsh-strength-meter
      name: 'dsh-strength-meter'
```

**4. 重启 dsh web**。cordis 的 plugin 集合在启动时快照（client-modules 文档明确："plugin-set changes take effect on restart"），热刷新只对已注册插件的 bundle 内容生效。

**5. 验证**

- `GET http://127.0.0.1:3080/plugins/dsh-strength-meter/client.js` → 200，内容以 `window.__ModuleLoader__.load({` 开头；
- `GET http://127.0.0.1:3080/plugins/dsh-strength-meter/usage.json?days=30&force=1` → JSON，字段：`total / models[] / sessions / messages / activeDays / streak / topModel / byDay[] / heatmap[] / days`；
- 页面 `window.__DSH_BOOT__` 的 `entries` 数组应包含 `{ id: "dsh-strength-meter", ... }`。

### 架构

一个 cordis 插件，两个面（face）：

```
dsh-strength-meter/
├── lib/index.js      # Host 面（Node）：用量聚合 + web 路由
├── lib/fold.js       # 纯函数折叠器（可单测）：事件日志 → 按模型/按天统计
├── lib/client.js     # Client 面（浏览器，预构建产物，随仓库发布）
├── src/client/*.tsx  # Client 源码（esbuild 构建，见 scripts/build.mjs）
├── scripts/build.mjs # 自包含构建：esbuild(cjs) + __ModuleLoader__ 包装
├── install.ps1 / install.sh
└── tests/            # fold 单测 + host/bundle 冒烟测试
```

**Host 面（`lib/index.js`）**

- 依赖 `webServer`、`sessions`（entry `inject` 声明，平台标准做法），注册 **exact** 路由 `/plugins/dsh-strength-meter/usage.json`（exact 优先于 client-modules 的 `/plugins` 前缀路由，不冲突）。
- 数据源按可用性回退：
  - `ctx.sessionPersistence`（完整历史，可选）：`listSnapshots()` 返回 `{ header, revision }`（id 在 `header.id`）→ 冷会话按 `revision` 缓存折叠结果，只有变更的日志才重算；
  - `ctx.sessions`（兜底）：只统计内存中的活跃会话。
- 折叠规则（`lib/fold.js`，与 token-meter 语义对齐）：
  - `request/header` 的 `data.header.config.{provider,model}` 决定后续样本的归属（采样时记录，位置正确）；
  - 用量样本：`assistant/chunk` 中 `chunk.type === "usage"`，或 `assistant/message` 的 `usage` 字段；同一 `(turn,step)` 下 message 样本**替换** chunk 样本；
  - 求和口径：input + cacheRead + cacheWrite + output；按天（本地时区）与按模型双向聚合。
- 查询参数：`days=7|30` 在**样本级**过滤窗口（老数据不会漏进窗口），`force=1` 绕过 15 秒 TTL 缓存；
- 指标：tokens / sessions / messages / activeDays / streak（全量历史）/ topModel（含占比）/ byDay[] / heatmap[]（15 周 × 7 天，颜色按当天 token 相对历史峰值分档）。
- 响应带 `debug` 块（live/persisted 计数与错误列表），便于排查。

**Client 面（`src/client/`）**

- 入口 `inject: ['slots','locale','sessions']`，注册两个插槽：
  - `settings.plugin.item`（root 作用域）→ `UsageCard`：与其他插件一致的精简开关卡；
  - `settings.section`（root 作用域）→ `StatsSection`：完整「使用统计」页面（指标、环形图、热力图、趋势），label 来自 `nav.stats` 词条。
- 状态：模块级 `createSnapshotStore`（`prefsStore` 持久化到 localStorage `dsh-strength-meter.prefs.v1`，仅保留主开关）。
- 同名模型（跨 provider）在渲染前合并为一行，占比重算。

**Bundle 契约**（必须遵守，否则页面 boot 失败）

```js
window.__ModuleLoader__.load({ id: "dsh-strength-meter", factory: (require) => { /* CJS */ return module.exports } })
```

- 产物必须是**已构建**的（仓库自带 `lib/client.js`，安装端不需要构建）；
- 外部依赖只允许 `react`、`react/jsx-runtime` 与 `@deepseek-ai/*`（ModuleLoader 的 seed/static/factory 表解析），禁止打包平台代码；
- `package.json` 需要 `exports["./client"]` 与 `dsh.client` 声明（见本仓库 `package.json`，照抄即可）；
- bundle 的 ModuleLoader id 由构建脚本从 `package.json` 的 `name` 动态读取，改名不会脱节。

### 调试指南

| 症状 | 排查 |
| --- | --- |
| 设置里没有「使用统计」导航 | F12 看 `window.__DSH_BOOT__` 是否含 `dsh-strength-meter`；不含 → 没重启 / `cordis.patch.yml` 未注册。含 → 查 Network 里 `/plugins/dsh-strength-meter/client.js` 是否 200。 |
| 页面空白 / 指标全 0 | 先看 `usage.json` 响应里的 `debug`：`live`/`persisted` 是否为 0、`errors` 里有什么；`sessions:0` 时检查 host 是否重启（旧 host 代码返回的字段不完整）。 |
| `usage.json` 404 | Host 面没起来：检查 dsh 日志是否有 `dsh-strength-meter: usage route` 相关报错；确认 `webServer`/`sessions` 存在（web profile 必有）。 |
| 热力图全空白 | 确认 `usage.json` 的 `heatmap` 数组非空且 `level` 有非零值；页面侧需要硬刷新（Ctrl+Shift+R）加载新 bundle。 |
| bundle 语法错误导致白屏 | 自己改过 `lib/client.js`？重新 `pnpm install` 后 `npm run build`，或从仓库还原产物。 |

**重新构建客户端（改 `src/client` 后）**

```bash
cd dsh-strength-meter
pnpm install        # 首次（改名/移动目录后 junction 可能失效，重装一次）
node scripts/build.mjs
# 产物写入 lib/client.js（连同 source map，便于浏览器调试）
```

已注册插件改 bundle **不需要重启**：刷新页面即可（client-modules 按内容 hash 重新注入）。若本机有 `pnpm run dev:web` 的 watcher，则是即时热更新。**Host 面（`lib/`）改动则需要重启 dsh web。**

**测试**

```bash
node tests/fold.test.mjs      # 折叠/窗口/热力图单测（零依赖）
node tests/host.smoke.mjs     # 路由 + usage.json 冒烟
node tests/bundle.smoke.mjs   # bundle 契约冒烟（模拟 __ModuleLoader__）
```

### 操作方法 / 扩展指南

- **改文案**：`src/client/locales.ts`（中文为 key 源，en 必须与 zh 键集一致）。
- **改统计维度**：改 `lib/fold.js` 的折叠（事件类型看 `dsh-session` 的日志事件），再在 `StatsSection` 里渲染；接口字段同步更新本 README 的验证清单。
- **改热力图分档**：`lib/fold.js` 的 `levelOf`（当前按当天 token / 历史峰值比例分 4 档）。
- **新插槽**：在 `src/client/index.ts` 的 `ctx.slots.inject(...)` 里仿照现有注册加一块，组件 props 按 `{ t, ...注入面 }` 解构。
- **数据不上传**：聚合只发生在本机（Host 面读取 `~/.dsh/sessions` 的持久化日志）。

## License

MIT —— 见 [LICENSE](LICENSE)。
