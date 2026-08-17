window.__ModuleLoader__.load({
	id: "dsh-strength-meter",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.ts
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);

// src/client/locales.ts
var NS = "dsh-strength-meter";
var zh = {
  "usage.title": "\u6A21\u578B\u7528\u91CF",
  "usage.description": "\u6309\u6A21\u578B\u7EDF\u8BA1\u7684\u5386\u53F2 token \u6D88\u8017",
  "usage.enable": "\u5F00\u542F",
  "usage.disable": "\u5173\u95ED",
  "usage.refresh": "\u5237\u65B0",
  "usage.loading": "\u6B63\u5728\u7EDF\u8BA1\u2026",
  "usage.error": "\u7528\u91CF\u7EDF\u8BA1\u52A0\u8F7D\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5",
  "usage.tokens": "tokens",
  "usage.total": "\u603B\u7528\u91CF",
  "usage.cached": "\uFF08\u7F13\u5B58\uFF09",
  "nav.stats": "\u4F7F\u7528\u7EDF\u8BA1",
  "stats.subtitle": "\u5E94\u7528\u7528\u91CF",
  "stats.range7": "\u6700\u8FD1 7 \u5929",
  "stats.range30": "\u6700\u8FD1 30 \u5929",
  "stats.metric.tokens": "tokens \u7528\u91CF",
  "stats.metric.sessions": "\u4F1A\u8BDD\u6570\u91CF",
  "stats.metric.messages": "\u6D88\u606F\u6570\u91CF",
  "stats.metric.activeDays": "\u6D3B\u8DC3\u5929\u6570",
  "stats.metric.streak": "\u5F53\u524D\u8FDE\u7EED\u5929\u6570",
  "stats.metric.topModel": "\u6700\u5E38\u7528\u6A21\u578B",
  "stats.metric.share": "\u5360\u6BD4 {pct}%",
  "stats.modelUsage": "\u6A21\u578B\u7528\u91CF",
  "stats.heatmap": "\u6D3B\u8DC3\u70ED\u529B\u56FE",
  "stats.heatmap.less": "\u8F83\u5C11",
  "stats.heatmap.more": "\u8F83\u591A",
  "stats.trend": "\u6309\u5929 Token \u8D8B\u52BF",
  "stats.loading": "\u6B63\u5728\u7EDF\u8BA1\u2026",
  "stats.error": "\u7EDF\u8BA1\u52A0\u8F7D\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5",
  "stats.empty": "\u8BE5\u65F6\u95F4\u8303\u56F4\u5185\u6682\u65E0\u7528\u91CF\u6570\u636E",
  "stats.unknownModel": "\u672A\u77E5"
};
var en = {
  "usage.title": "Model usage",
  "usage.description": "Per-model token usage across history",
  "usage.enable": "On",
  "usage.disable": "Off",
  "usage.refresh": "Refresh",
  "usage.loading": "Counting\u2026",
  "usage.error": "Failed to load usage stats, try again",
  "usage.tokens": "tokens",
  "usage.total": "Total",
  "usage.cached": "(cached)",
  "nav.stats": "Usage stats",
  "stats.subtitle": "App usage",
  "stats.range7": "Last 7 days",
  "stats.range30": "Last 30 days",
  "stats.metric.tokens": "tokens used",
  "stats.metric.sessions": "Sessions",
  "stats.metric.messages": "Messages",
  "stats.metric.activeDays": "Active days",
  "stats.metric.streak": "Current streak",
  "stats.metric.topModel": "Top model",
  "stats.metric.share": "{pct}% share",
  "stats.modelUsage": "Model usage",
  "stats.heatmap": "Activity heatmap",
  "stats.heatmap.less": "Less",
  "stats.heatmap.more": "More",
  "stats.trend": "Daily token trend",
  "stats.loading": "Counting\u2026",
  "stats.error": "Failed to load stats, try again",
  "stats.empty": "No usage data in this range",
  "stats.unknownModel": "Unknown"
};

// src/client/state.ts
var import_client = require("@deepseek-ai/dsh-client-runtime/client");
var PREFS_KEY = "dsh-strength-meter.prefs.v1";
function defaultPrefs() {
  return { enabled: true };
}
function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      return { enabled: parsed.enabled !== false };
    }
  } catch {
  }
  return defaultPrefs();
}
var prefsStore = (0, import_client.createSnapshotStore)(loadPrefs());
function persistPrefs(next) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  } catch {
  }
}
var smStyles = `
.sm-plugin-card{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);border-radius:12px;flex-direction:column;padding:16px;display:flex}
.sm-plugin-card-head{justify-content:space-between;align-items:center;gap:16px;display:flex}
.sm-plugin-card-text{flex-direction:column;gap:2px;min-width:0;display:flex}
.sm-plugin-card-title{color:var(--dsw-alias-label-primary);font-size:14px;font-weight:500;line-height:22px;align-items:center;gap:6px;display:inline-flex}
.sm-plugin-card-desc{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}
.sm-stats{flex-direction:column;gap:16px;display:flex}
.sm-stats-head{justify-content:space-between;align-items:center;gap:16px;display:flex}
.sm-stats-title{color:var(--dsw-alias-label-primary);font-size:16px;font-weight:600;line-height:24px;align-items:center;gap:6px;display:inline-flex}
.sm-stats-sub{color:var(--dsw-alias-label-caption);font-size:12px;line-height:18px}
.sm-stats-actions{flex:none;align-items:center;gap:8px;display:flex}
.sm-stats-empty{color:var(--dsw-alias-label-tertiary);text-align:center;padding:24px 0;font-size:13px;line-height:20px}
.sm-stats-error{background:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dsw-alias-state-error-primary);border-radius:8px;padding:8px 10px;font-size:12px;line-height:18px}
.sm-metrics{grid-template-columns:repeat(3,1fr);gap:10px;display:grid}
.sm-metric{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);border-radius:12px;flex-direction:column;gap:4px;padding:14px 16px;display:flex;min-width:0}
.sm-metric-label{color:var(--dsw-alias-label-caption);font-size:12px;line-height:18px}
.sm-metric-value{color:var(--dsw-alias-label-primary);font-size:22px;font-weight:700;line-height:28px;font-variant-numeric:tabular-nums;text-overflow:ellipsis;white-space:nowrap;overflow:hidden}
.sm-metric-sub{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}
.sm-seg{background:var(--dsw-alias-interactive-bg-hover);border-radius:9px;flex:none;padding:2px;display:inline-flex}
.sm-seg button{border:none;cursor:pointer;background:0 0;color:var(--dsw-alias-label-secondary);border-radius:7px;height:24px;padding:0 10px;font-size:12px;line-height:18px}
.sm-seg button[aria-pressed=true]{background:var(--dsw-specific-input-major);color:var(--dsw-alias-label-primary);box-shadow:var(--dsw-shadow-lv1)}
.sm-icon-btn{border:1px solid var(--dsw-alias-border-l2);width:28px;height:28px;color:var(--dsw-alias-label-secondary);cursor:pointer;background:var(--dsw-alias-bg-base);border-radius:8px;place-items:center;display:grid}
.sm-icon-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.sm-icon-btn:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}
.sm-hint{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}
.sm-toggle{border:1px solid var(--dsw-alias-border-l2);height:28px;color:var(--dsw-alias-label-primary);cursor:pointer;background:0 0;border-radius:14px;flex:none;align-items:center;gap:6px;padding:0 10px 0 6px;font-size:12px;line-height:18px;display:inline-flex}
.sm-toggle:hover{background:var(--dsw-alias-interactive-bg-hover)}
.sm-toggle[aria-pressed=true]{background:var(--dsw-alias-state-business-tertiary);color:var(--dsw-alias-state-business-primary);border-color:transparent}
.sm-toggle .sm-toggle-check{place-items:center;width:16px;height:16px;display:inline-flex}
.sm-bolt{color:var(--dsw-static-deepseek-500);flex:none;display:inline-flex}
.sm-card{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);border-radius:12px;flex-direction:column;gap:14px;padding:16px;display:flex}
.sm-card-head{justify-content:space-between;align-items:center;gap:16px;display:flex}
.sm-card-title{color:var(--dsw-alias-label-primary);font-size:14px;font-weight:600;line-height:22px}
.sm-donut-wrap{justify-content:center;align-items:center;gap:24px;display:flex}
.sm-donut{position:relative;flex:none;width:132px;height:132px}
.sm-donut svg{width:100%;height:100%;transform:rotate(-90deg)}
.sm-donut-center{position:absolute;inset:0;flex-direction:column;justify-content:center;align-items:center;display:flex}
.sm-donut-total{color:var(--dsw-alias-label-primary);font-size:22px;font-weight:700;line-height:28px;font-variant-numeric:tabular-nums}
.sm-donut-unit{color:var(--dsw-alias-label-caption);font-size:11px;line-height:16px}
.sm-legend{flex-direction:column;gap:8px;min-width:0;flex:1;display:flex}
.sm-legend-row{min-width:0;align-items:center;gap:8px;display:flex}
.sm-legend-dot{border-radius:50%;flex:none;width:10px;height:10px}
.sm-legend-name{text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;overflow:hidden}
.sm-legend-value{color:var(--dsw-alias-label-primary);flex:none;font-size:12px;font-weight:500;line-height:18px;font-variant-numeric:tabular-nums}
.sm-legend-pct{color:var(--dsw-alias-label-caption);flex:none;font-size:11px;line-height:18px}
.sm-heat{grid-template-columns:repeat(15,1fr);grid-auto-rows:14px;gap:3px;display:grid}
.sm-heat-cell{border-radius:3px;background:var(--dsw-alias-interactive-bg-hover)}
.sm-heat-l1{background:#bfdbfe}
.sm-heat-l2{background:#93c5fd}
.sm-heat-l3{background:#60a5fa}
.sm-heat-l4{background:#3b82f6}
.sm-heat-legend{flex:none;align-items:center;gap:4px;display:flex}
.sm-trend{width:100%;flex-direction:column;gap:6px;display:flex}
.sm-trend svg{width:100%;height:120px;display:block}
.sm-trend-labels{justify-content:space-between;color:var(--dsw-alias-label-caption);font-size:11px;line-height:16px;display:flex}
`;

// src/client/UsageCard.tsx
var import_react = require("react");
var import_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");

// src/client/icons.tsx
var import_jsx_runtime = require("react/jsx-runtime");
function BoltGlyph({ size = 14, className = "sm-bolt" }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    "svg",
    {
      className,
      width: size,
      height: size,
      viewBox: "0 0 16 16",
      fill: "currentColor",
      "aria-hidden": "true",
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M9.3 1.2a.55.55 0 0 1 .5.8L7.9 6.2h4.1a.55.55 0 0 1 .45.85l-6 8.6a.55.55 0 0 1-.98-.42l1.3-4.08H3a.55.55 0 0 1-.49-.73l3.1-8.4a.55.55 0 0 1 .5-.36h2.9a.55.55 0 0 1 .28.08Z" })
    }
  );
}

// src/client/UsageCard.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
function UsageCard({ t }) {
  const prefs = (0, import_react.useSyncExternalStore)(prefsStore.subscribe, prefsStore.getSnapshot);
  const toggleEnabled = () => {
    const next = { ...prefs, enabled: !prefs.enabled };
    prefsStore.set(next);
    persistPrefs(next);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { className: "sm-plugin-card", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "sm-plugin-card-head", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "sm-plugin-card-text", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "sm-plugin-card-title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(BoltGlyph, { size: 14 }),
        t("usage.title")
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "sm-plugin-card-desc", children: t("usage.description") })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
      "button",
      {
        type: "button",
        className: "sm-toggle",
        "aria-pressed": prefs.enabled,
        onClick: toggleEnabled,
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "sm-toggle-check", children: prefs.enabled && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.IconCheckOutline16, {}) }),
          prefs.enabled ? t("usage.enable") : t("usage.disable")
        ]
      }
    )
  ] }) });
}

// src/client/StatsSection.tsx
var import_react2 = require("react");
var import_dsh_client_ui_primitives2 = require("@deepseek-ai/dsh-client-ui-primitives");

// src/client/model.ts
function formatTokens(n) {
  if (n >= 1e8) return `${(n / 1e8).toFixed(1).replace(/\.0$/, "")}\u4EBF`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1).replace(/\.0$/, "")}K`;
  return String(Math.round(n));
}
function formatTokensLocale(n, locale) {
  if (locale.startsWith("zh")) return formatTokens(n);
  if (n >= 1e9) return `${(n / 1e9).toFixed(2).replace(/\.?0+$/, "")}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(2).replace(/\.?0+$/, "")}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1).replace(/\.0$/, "")}K`;
  return String(Math.round(n));
}

// src/client/StatsSection.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
var PALETTE = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444", "#06b6d4", "#ec4899", "#84cc16", "#f97316", "#6366f1"];
var DAY_MS = 864e5;
function dayKeyOf(time) {
  const d = new Date(time);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function shortDay(day, locale) {
  const [, m, d] = day.split("-").map(Number);
  if (locale.startsWith("zh")) return `${m}\u6708${d}\u65E5`;
  return `${m}/${d}`;
}
function StatsSection({ t }) {
  const [days, setDays] = (0, import_react2.useState)(30);
  const [data, setData] = (0, import_react2.useState)(null);
  const [status, setStatus] = (0, import_react2.useState)("loading");
  const [refreshing, setRefreshing] = (0, import_react2.useState)(false);
  const seq = (0, import_react2.useRef)(0);
  const load = (0, import_react2.useCallback)(async (windowDays, force) => {
    const mySeq = ++seq.current;
    if (force) setRefreshing(true);
    else setStatus("loading");
    try {
      const res = await fetch(`/plugins/dsh-strength-meter/usage.json?days=${windowDays}${force ? "&force=1" : ""}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (mySeq !== seq.current) return;
      setData(json);
      setStatus("ready");
    } catch {
      if (mySeq !== seq.current) return;
      setStatus("error");
    } finally {
      if (mySeq === seq.current) setRefreshing(false);
    }
  }, []);
  (0, import_react2.useEffect)(() => {
    load(days, false).catch(() => {
    });
  }, [days, load]);
  const locale = typeof navigator !== "undefined" ? navigator.language ?? "en" : "en";
  const total = data?.total ?? 0;
  const models = mergeModels(data?.models ?? []);
  const topModel = models[0] ?? null;
  const byDay = data?.byDay ?? [];
  const maxTokens = byDay.reduce((m, row) => Math.max(m, row.tokens), 0);
  const trendDays = (0, import_react2.useRef)([]);
  trendDays.current = (() => {
    const filled = [];
    if (data === null) return filled;
    const end = /* @__PURE__ */ new Date();
    const start = end.getTime() - (days - 1) * DAY_MS;
    const byDayMap = new Map(byDay.map((row) => [row.day, row]));
    for (let i = 0; i < days; i += 1) {
      const key = dayKeyOf(start + i * DAY_MS);
      const row = byDayMap.get(key);
      filled.push(row ?? { day: key, tokens: 0, messages: 0 });
    }
    return filled;
  })();
  const labelStep = Math.max(1, Math.ceil(trendDays.current.length / 6));
  const trendLabels = trendDays.current.map((row, i) => i % labelStep === 0 || i === trendDays.current.length - 1 ? row : null).filter((row) => row !== null);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "sm-stats", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "sm-stats-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "sm-stats-title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(BoltGlyph, { size: 18 }),
        t("nav.stats"),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "sm-stats-sub", children: t("stats.subtitle") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "sm-stats-actions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "sm-seg", role: "group", "aria-label": "range", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", "aria-pressed": days === 7, onClick: () => setDays(7), children: t("stats.range7") }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", "aria-pressed": days === 30, onClick: () => setDays(30), children: t("stats.range30") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          "button",
          {
            type: "button",
            className: "sm-icon-btn",
            "aria-label": t("usage.refresh"),
            disabled: status === "loading" || refreshing,
            onClick: () => {
              load(days, true).catch(() => {
              });
            },
            children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives2.IconRefreshOutline16, {})
          }
        )
      ] })
    ] }),
    status === "loading" && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "sm-stats-empty", children: t("stats.loading") }),
    status === "error" && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "sm-stats-error", children: t("stats.error") }),
    status === "ready" && data !== null && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "sm-metrics", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Metric, { label: t("stats.metric.tokens"), value: formatTokensLocale(total, locale) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Metric, { label: t("stats.metric.sessions"), value: String(data.sessions) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Metric, { label: t("stats.metric.messages"), value: String(data.messages) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Metric, { label: t("stats.metric.activeDays"), value: String(data.activeDays) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Metric, { label: t("stats.metric.streak"), value: String(data.streak) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          Metric,
          {
            label: t("stats.metric.topModel"),
            value: topModel?.model ?? t("stats.unknownModel"),
            sub: topModel === null ? void 0 : t("stats.metric.share", { pct: String(topModel.pct) })
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "sm-card", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "sm-card-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "sm-card-title", children: t("stats.modelUsage") }),
          data.fromCache === true && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "sm-hint", style: { fontSize: 11 }, children: t("usage.cached") })
        ] }),
        models.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "sm-stats-empty", children: t("stats.empty") }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "sm-donut-wrap", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "sm-donut", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("svg", { viewBox: "0 0 120 120", role: "img", "aria-label": t("usage.total"), children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "60", cy: "60", r: "48", fill: "none", stroke: "var(--dsw-alias-border-l2)", strokeWidth: "14" }),
              donutSegments(models, total).map((seg, i) => {
                const C = 2 * Math.PI * 48;
                const len = seg.frac * C;
                return len <= 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "circle",
                  {
                    cx: "60",
                    cy: "60",
                    r: "48",
                    fill: "none",
                    stroke: seg.color,
                    strokeWidth: "14",
                    strokeDasharray: `${len} ${C - len}`,
                    strokeDashoffset: -seg.offset * C
                  },
                  i
                );
              })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "sm-donut-center", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "sm-donut-total", children: formatTokensLocale(total, locale) }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "sm-donut-unit", children: t("usage.tokens") })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "sm-legend", children: models.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "sm-legend-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "sm-legend-dot", style: { background: PALETTE[i % PALETTE.length] } }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "sm-legend-name", children: m.model }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "sm-legend-value", children: formatTokensLocale(m.tokens, locale) }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "sm-legend-pct", children: [
              m.pct,
              "%"
            ] })
          ] }, `${m.provider}/${m.model}`)) })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "sm-card", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "sm-card-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "sm-card-title", children: t("stats.heatmap") }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "sm-heat-legend", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "sm-hint", style: { fontSize: 11 }, children: t("stats.heatmap.less") }),
            [0, 1, 2, 3, 4].map((level) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: `sm-heat-cell sm-heat-l${level}`, style: { width: 12, height: 12 } }, level)),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "sm-hint", style: { fontSize: 11 }, children: t("stats.heatmap.more") })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "sm-heat", children: data.heatmap.flatMap((week) => week.days.map((cell) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          "span",
          {
            className: `sm-heat-cell sm-heat-l${Math.min(4, Math.max(0, cell.level))}`,
            title: cell.day
          },
          cell.day
        ))) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "sm-card", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "sm-card-head", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "sm-card-title", children: t("stats.trend") }) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "sm-trend", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("svg", { viewBox: "0 0 100 44", preserveAspectRatio: "none", role: "img", "aria-label": t("stats.trend"), children: trendDays.current.map((row, i) => {
            const n = trendDays.current.length;
            const h = maxTokens > 0 ? Math.max(1, row.tokens / maxTokens * 40) : 0;
            const x = i / n * 100;
            const w = Math.max(0.8, 100 / n - 1.2);
            return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "rect",
              {
                x,
                y: 44 - h,
                width: w,
                height: h,
                rx: "0.6",
                fill: "var(--dsw-static-deepseek-500)",
                opacity: row.tokens > 0 ? 1 : 0.25,
                children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("title", { children: `${shortDay(row.day, locale)} \xB7 ${formatTokensLocale(row.tokens, locale)} tokens` })
              },
              row.day
            );
          }) }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "sm-trend-labels", children: trendLabels.map((row) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: shortDay(row.day, locale) }, row.day)) })
        ] })
      ] })
    ] })
  ] });
}
function Metric({ label, value, sub }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "sm-metric", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "sm-metric-label", children: label }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "sm-metric-value", children: value }),
    sub !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "sm-metric-sub", children: sub })
  ] });
}
function mergeModels(list) {
  const byName = /* @__PURE__ */ new Map();
  for (const m of list) {
    const existing = byName.get(m.model);
    if (existing === void 0) {
      byName.set(m.model, { ...m });
    } else {
      existing.tokens += m.tokens;
    }
  }
  const merged = [...byName.values()].sort((a, b) => b.tokens - a.tokens);
  const sum = merged.reduce((acc, m) => acc + m.tokens, 0);
  return merged.map((m) => ({
    ...m,
    pct: sum > 0 ? Number((m.tokens / sum * 100).toFixed(1)) : 0
  }));
}
function donutSegments(models, total) {
  let acc = 0;
  return models.map((m, i) => {
    const frac = total > 0 ? m.tokens / total : 0;
    const segment = { color: PALETTE[i % PALETTE.length], frac, offset: acc };
    acc += frac;
    return segment;
  });
}

// src/client/index.ts
var inject = ["slots", "locale", "sessions"];
function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), "dsh-strength-meter: dictionaries");
  const t = ctx.locale.bind(NS);
  ctx.effect(() => {
    const style = document.createElement("style");
    style.dataset.plugin = "dsh-strength-meter";
    style.dataset.pluginCss = "dsh-strength-meter/all";
    style.textContent = smStyles;
    document.head.appendChild(style);
    return () => {
      style.remove();
    };
  }, "dsh-strength-meter: styles");
  ctx.slots.inject("settings.plugin.item", () => ctx.slots.register({
    name: "settings.plugin.item",
    id: "dsh-strength-meter",
    order: 5,
    locale: NS,
    inject: () => ({})
  }, UsageCard));
  ctx.slots.inject("settings.section", () => ctx.slots.register({
    name: "settings.section",
    id: "dsh-strength-meter",
    order: 20,
    label: () => t("nav.stats"),
    locale: NS,
    inject: () => ({})
  }, StatsSection));
}
//# sourceMappingURL=client.js.map

		return module.exports;
	}
});
