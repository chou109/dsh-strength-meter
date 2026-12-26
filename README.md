# dsh-strength-meter — Model Usage Stats for DSH 0.3.0

> A local token-usage statistics section for the DeepSeek Harness Settings panel: metric cards, per-model donut, a 15-week activity heatmap, and a daily token trend. Everything is folded from your **local** session logs through the current `sessionQuery` service; nothing is uploaded.

> 中文文档见 [README.zh.md](README.zh.md)。

| | |
|---|---|
| Plugin | `dsh-strength-meter` 3.0.0 |
| Harness | DeepSeek Harness **0.3.0-rc.1 – 0.3.0-rc.5** (Desktop or `dsh web`) |
| Layer | Host route + Settings client section |
| License | MIT |

## Changes in 3.0.0

- Count only inputs from `user` in the user message total, excluding injected context and retries.
- Prefer the provider's `totalTokens`, falling back to input, output and cache buckets.
- Count each `assistant/attempt` using its last stream usage. For `assistant/message`, use final usage or the last stream sample, never both.
- Use the reply's model with a request-header fallback. Refresh reads live sessions even when the persisted revision has yet to change.

## Install

Checked DSH APIs from `0.3.0-rc.1` through `rc.5` and verified installation and loading on Web `rc.5`. Keep plugin 2.0.0 for DSH 0.2.x.

### Plugin Manager (Desktop)

Install this folder as a bundle and enable `dsh-strength-meter`.

### CLI

Run from this checkout. Replace `web` with `desktop` for Desktop. Keep the linked folder in place. Upgrade using the original installation method to avoid duplicate registrations.

```bash
dsh plugin --profile web add .
```

### Manual

Link the package into the profile's `node_modules`, then add to `cordis.patch.yml`:

If the file contains only comments and an empty array `[]`, replace the array with the block below.

```yaml
- insert:
    - id: dsh-strength-meter
      name: 'dsh-strength-meter'
```

Reload the page. No Harness file is patched.

## Use

Open **Settings → Usage stats** (the section sits after the built-in sections).
Pick **Last 7 days** / **Last 30 days**, or press the refresh button to bypass the
15 s response cache. The first read folds the whole corpus with a concurrency of
8. Only inactive sessions with unchanged persistence revisions reuse prior results.

### Route

`GET /plugins/dsh-strength-meter/usage.json?days=7|30&force=1`

The payload contains `total`, `models[]`, `sessions`, `messages`, `activeDays`,
`streak`, `topModel`, `byDay[]`, `heatmap[][]`, and a `debug` block with
`corpus`/`folded`/`cached`/`failed`.

## Verify

```bash
npm test
# → fold tests, host smoke test, bundle smoke test
```

Live check: open the stats section; the metric cards must show non-zero totals
for a profile with history, and the heatmap must render 15 columns.

## Limits

- **Response cache** — 15 seconds unless `force=1`.
- **Bounded corpus** — at most 400 sessions per request.
- **No projection dependency** — the plugin deliberately folds raw logs instead
  of registering a `sessionStats` projection, so it works in any composition.

## License

MIT.
