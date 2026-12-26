# dsh-strength-meter —— DSH 0.3.0 模型使用统计

> 为 DeepSeek Harness 设置页提供本地 token 用量统计：指标卡、模型用量环形图、15 周活跃热力图、按天 token 趋势。全部数据通过当前 `sessionQuery` 服务从**本机会话日志**折叠得出，绝不上传。

> English: [README.md](README.md)

| 项目 | 说明 |
|---|---|
| 插件 | `dsh-strength-meter` 3.0.0 |
| 宿主 | DeepSeek Harness **0.3.0-rc.1 – 0.3.0-rc.5**（桌面版或 `dsh web`） |
| 层级 | 宿主路由 + 设置页客户端分区 |
| 许可 | MIT |

## 3.0.0 更新

- 只将来源为 `user` 的输入计入用户消息，排除系统注入和自动重试。
- 优先采用服务商的 `totalTokens`，没有总数时才合计输入、输出和缓存读写。
- 每次 `assistant/attempt` 单独计入最后一条流式用量。`assistant/message` 优先取最终用量，缺失时取流内用量，避免重复相加。
- 模型归属优先取回复来源，缺失时沿用请求头。刷新时重新读取活跃会话，避免持久化版本尚未变化时看到旧数据。

## 安装

已核对 DSH `0.3.0-rc.1` 至 `rc.5` 的接口，在 `rc.5` 上完成 Web 安装与加载验证。仍用 0.2.x 时请保留插件 2.0.0。

### 插件管理器（桌面版）

把本目录作为 bundle 安装，启用 `dsh-strength-meter`。

### 命令行

从仓库根目录执行。桌面版将 `web` 改为 `desktop`。请保留链接的源码目录，升级时沿用原安装方式，避免重复注册。

```bash
dsh plugin --profile web add .
```

### 手动

把包链接进 profile 的 `node_modules`，再在 `cordis.patch.yml` 追加：

如果文件仅有注释和空数组 `[]`，用下方内容替换空数组。

```yaml
- insert:
    - id: dsh-strength-meter
      name: 'dsh-strength-meter'
```

刷新页面即可，不需要修改 Harness 任何文件。

## 使用

打开 **设置 → 使用统计**（位于内置分区之后）。可切换**最近 7 天 / 最近 30 天**，刷新按钮会绕过 15 秒响应缓存。首次读取会以 8 并发处理会话。仅复用持久化版本未变的非活跃会话结果。

### 路由

`GET /plugins/dsh-strength-meter/usage.json?days=7|30&force=1`

返回 `total`、`models[]`、`sessions`、`messages`、`activeDays`、`streak`、`topModel`、`byDay[]`、`heatmap[][]`，以及含 `corpus`/`folded`/`cached`/`failed` 的 `debug`。

## 验证

```bash
npm test
# → 折叠测试、宿主冒烟测试、bundle 冒烟测试
```

实机检查：打开统计页，有历史数据的 profile 应显示非零指标，热力图应有 15 列。

## 限制

- **响应缓存** 15 秒，`force=1` 可绕过。
- **语料上限** 每次请求最多 400 个会话。
- **不依赖投影**：插件直接折叠原始日志，不注册 `sessionStats` 投影，因此在任何组合下都能工作。

## 许可证

MIT。
