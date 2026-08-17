# ⚡ dsh-strength-meter —— DSH 模型强度快捷控制器

> **dsh-strength-meter（强度表）**：为 DeepSeek Harness Web 打造的一款双功能插件 —— ① 对话输入框内的**模型使用强度快捷控制器**（简单/高级双模式，随时切换）；② 设置页中的**按模型 token 用量统计**（指标卡 + 环形图 + 热力图 + 趋势图）。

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
- [项目名与双语简介](#项目名与双语简介)
- [License](#license)

---

## 如果你是人类请看

### 这个插件是干什么的

参考 Codex 的「⚡ 强度控制器」与「用量统计」设计，dsh-strength-meter 把两样东西带进 DSH 的 Web 界面：

**1. 输入框强度快捷控制器**（聊天输入框右下角，发送按钮左侧）

> 📸 截图位：把实际截图保存为 `docs/screenshots/input-chip.png`、`docs/screenshots/strength-panel.png` 后，下方占位图会自动显示。

| 简单模式（滑块） | 高级模式（面板） |
| --- | --- |
| ![简单模式](docs/screenshots/input-chip.png) | ![高级模式](docs/screenshots/strength-panel.png) |

- **简单模式**：点一下 `⚡ 6.0 Sol · 高` 芯片，弹出滑块，**直接拖动即可更改强度**。滑块 0–10 会自动映射到当前模型支持的推理等级（off / low / medium / high …由模型自身声明），改动即时生效（防抖 250ms）。
- **高级模式**：面板切换为三行菜单，与参考设计一致：
  - **模型**：在 provider 分组的模型列表里更换模型；
  - **推理强度**：按当前模型提供的等级细选；
  - **速度**：快速 / 平衡 / 深度 三档预设，一键套用对应的推理等级。
- **两种模式随时切换**：面板顶部的「简单 | 高级」分段开关，选择会被记住。
- 不想用了？设置页里有一键总开关，随时关掉芯片。

**2. 设置页「使用统计」独立页面**（设置 → 使用统计）

- 顶部：**时间范围切换**（最近 7 天 / 最近 30 天）+ **刷新** 按钮（强制重算，绕过缓存）；
- 六个指标卡：**tokens 用量 / 会话数量 / 消息数量 / 活跃天数 / 当前连续天数 / 最常用模型**（含占比）；
- **模型用量**区块：环形图（总 tokens）+ 每个模型的 tokens 与占比（%）；
- **活跃热力图**：近 15 周 × 7 天的活动矩阵（GitHub 贡献图风格，颜色深浅按当天 token 用量相对历史峰值分档）；
- **按天 Token 趋势**：窗口内的每日 token 柱状图。

> 📸 截图位：把「使用统计」页面截图保存为 `docs/screenshots/usage-stats.png` 后自动显示：
>
> ![使用统计页](docs/screenshots/usage-stats.png)

设置 → 插件 → dsh-strength-meter 只保留与其他插件一致的**精简开关卡**（名称 + 一句描述 + 开关）：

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

1. 打开任意会话：输入框右下角（发送按钮左侧）出现 `⚡ 6.0 Sol · 高` 芯片；
2. 设置 → **使用统计**：出现完整统计页（六个指标卡 + 环形图 + 热力图 + 趋势图）；
3. 设置 → **插件**：出现 `⚡ 模型用量` 精简开关卡；
4. 浏览器 F12 → Network：`/plugins/dsh-strength-meter/client.js` 与 `/plugins/dsh-strength-meter/usage.json` 均返回 200。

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
├── lib/fold.js       # 纯函数折叠器（可单测）：事件日志 → 按模型 token
├── lib/client.js     # Client 面（浏览器，预构建产物，随仓库发布）
├── src/client/*.tsx  # Client 源码（esbuild 构建，见 scripts/build.mjs）
├── scripts/build.mjs # 自包含构建：esbuild(cjs) + __ModuleLoader__ 包装
├── install.ps1 / install.sh
└── tests/            # fold 单测 + bundle 冒烟测试
```

**Host 面（`lib/index.js`）**

- 依赖 `webServer`，注册 **exact** 路由 `/plugins/dsh-strength-meter/usage.json`（exact 优先于 client-modules 的 `/plugins` 前缀路由，不冲突）。
- 数据源按可用性回退：
  - `ctx.sessionPersistence`（完整历史）：`listSnapshots()` 拿每个日志的 rev → 冷会话按 rev 缓存折叠结果，只有变更的日志才重算；
  - `ctx.sessions`（兜底）：只统计内存中的活跃会话。
- 折叠规则（`lib/fold.js`，与 token-meter 语义对齐）：
  - `request/header` 的 `data.header.config.{provider,model}` 决定后续样本的归属（采样时记录，位置正确）；
  - 用量样本：`assistant/chunk` 中 `chunk.type === "usage"`，或 `assistant/message` 的 `usage` 字段；同一 `(turn,step)` 下 message 样本**替换** chunk 样本；
  - 求和口径：input + cacheRead + cacheWrite + output。
- 15 秒 TTL 缓存；`?force=1` 绕过。

**Client 面（`src/client/`）**

- 入口 `inject: ['slots','locale','sessions']`，并在 `ctx.inject(['modelDirectories'], …)` 内注册插槽（`ui-model-selection` 提供的按会话模型目录服务，无自有目录）。
- 注册的插槽：
  - `conversation.input.right`（session 作用域、list 类型）→ `StrengthChip`：`⚡ {sol} Sol · {label}` 芯片，点击展开 `StrengthPanel`（自包含浮层，绝对定位在芯片上方，复用 ModelSelect 的交互模式）；
  - `settings.plugin.item`（root 作用域）→ `UsageCard`：与其他插件一致的精简开关卡；
  - `settings.section`（root 作用域）→ `StatsSection`：完整「使用统计」页面（指标、环形图、热力图、趋势）。
- 状态：模块级 `createSnapshotStore`（`prefsStore` 持久化到 localStorage `dsh-strength-meter.prefs.v1`，`panelStore` 记录哪个会话的面板开着）。
- 模型/推理强度数据全部来自目录快照：`groups[].models[].reasoning.efforts`（provider 声明的等级）与 `current`。强度滑块 0–10 → `efforts[round(strength/10*(n-1))]`，经 `directory.select({provider, model, reasoningEffort})` 提交（250ms 防抖）。
- 速度预设：快速 = 最低等级、平衡 = 不传（跟随模型默认）、深度 = 最高等级。

**Bundle 契约**（必须遵守，否则页面 boot 失败）

```js
window.__ModuleLoader__.load({ id: "dsh-strength-meter", factory: (require) => { /* CJS */ return module.exports } })
```

- 产物必须是**已构建**的（仓库自带 `lib/client.js`，安装端不需要构建）；
- 外部依赖只允许 `react`、`react/jsx-runtime` 与 `@deepseek-ai/*`（ModuleLoader 的 seed/static/factory 表解析），禁止打包平台代码；
- `package.json` 需要 `exports["./client"]` 与 `dsh.client` 声明（见本仓库 `package.json`，照抄即可）。

### 调试指南

| 症状 | 排查 |
| --- | --- |
| 页面无 `⚡` 芯片 | F12 看 `window.__DSH_BOOT__` 是否含 `dsh-strength-meter`；不含 → 没重启 / `cordis.patch.yml` 未注册。含 → 查 Network 里 `/plugins/dsh-strength-meter/client.js` 是否 200。 |
| 芯片在但面板空/等级灰 | 当前模型无 `reasoning` 元数据（provider 未声明等级）；或 `session.models` 目录加载失败（看 Network 的 RPC）。 |
| `usage.json` 404 | Host 面没起来：检查 dsh 日志是否有 `dsh-strength-meter: usage route` 相关报错；确认 `webServer` 存在（web profile 必有）。 |
| 改强度不生效 | 看 Network 的 `session.selectModel` RPC 是否发出且 `reasoningEffort` 正确；`adapterDefaults.reasoningEffort === true` 时 provider 会忽略显式 effort（平台行为，非 bug）。 |
| bundle 语法错误导致白屏 | 自己改过 `lib/client.js`？重新 `pnpm install` 后 `npm run build`，或从仓库还原产物。 |

**重新构建客户端（改 `src/client` 后）**

```bash
cd dsh-strength-meter
pnpm install        # 首次
node scripts/build.mjs
# 产物写入 lib/client.js（连同 source map，便于浏览器调试）
```

已注册插件改 bundle **不需要重启**：刷新页面即可（client-modules 按内容 hash 重新注入）。若本机有 `pnpm run dev:web` 的 watcher，则是即时热更新。

**测试**

```bash
node tests/fold.test.mjs      # 折叠/聚合单测（零依赖）
node tests/bundle.smoke.mjs   # bundle 契约冒烟（模拟 __ModuleLoader__）
```

### 操作方法 / 扩展指南

- **改文案**：`src/client/locales.ts`（中文为 key 源，en 必须与 zh 键集一致）。
- **改滑块映射**：`src/client/model.ts` 的 `effortIdAtStrength`。
- **加新插槽**：在 `src/client/index.ts` 的 `ctx.slots.inject(...)` 里仿照现有两个注册加一块，组件 props 按 `{ t, ...注入面 }` 解构。
- **加统计维度**：改 `lib/fold.js` 的折叠（事件类型看 `dsh-session` 的日志事件），再在 `UsageCard` 里渲染。
- **给某个模型固定等级**：也可以在 `settings.yaml` 的模型配置里写死 `reasoningEffort`（平台能力，与 dsh-strength-meter 无关）。

---

## 项目名与双语简介

**为什么叫 dsh-strength-meter？** `dsh-` 前缀遵循 DSH 插件生态的命名惯例（如 dsh-archives、dsh-msgrail），一眼即知是 DSH 插件；`strength`（强度）—— 输入栏里控制的就是推理强度；`meter`（计量表）—— 设置页里统计的就是 token 用量。中文叫「强度表」，见名知意。

**一句话简介（中英合计 ≤ 200 字）**

> ⚡ 强度表：DSH 模型强度控制器，拖动即调推理强度，简单/高级双模式，设置页统计模型 token 用量。
> ⚡ dsh-strength-meter: model-strength controller for DSH Web — drag to tune reasoning, simple/advanced modes, per-model token stats in Settings.

**标准简介（中英合计 ≤ 350 字）**

> 强度表是 DSH Web 开源插件：输入框 ⚡ 芯片调推理强度，简单模式拖滑块即用，高级模式换模型、调强度、套速度预设，随时切换；设置页按模型统计 token 用量（环形图、热力图、趋势），数据仅来自本地日志。一条命令安装，重启即用。
>
> dsh-strength-meter: a DSH plugin. The ⚡ chip tunes reasoning — Simple: drag; Advanced: model/effort/speed, anytime. Settings shows per-model token usage (donut, heatmap, trend), local logs. One command, restart.

## License

MIT —— 见 [LICENSE](LICENSE)。
