window.__ModuleLoader__.load({
	id: "strength-meter",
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
var NS = "strength-meter";
var zh = {
  "chip.selectModel": "\u9009\u62E9\u6A21\u578B",
  "chip.aria": "\u6A21\u578B\u5F3A\u5EA6\uFF1A{sol} Sol\uFF0C{effort}\uFF1B\u70B9\u51FB\u6253\u5F00",
  "panel.title": "\u6A21\u578B\u5F3A\u5EA6",
  "panel.modeSimple": "\u7B80\u5355",
  "panel.modeAdvanced": "\u9AD8\u7EA7",
  "panel.close": "\u5173\u95ED",
  "mode.simple.desc": "\u62D6\u52A8\u6ED1\u5757\u76F4\u63A5\u8C03\u6574\u63A8\u7406\u5F3A\u5EA6",
  "mode.advanced.desc": "\u5207\u6362\u6A21\u578B\u3001\u63A8\u7406\u5F3A\u5EA6\u4E0E\u901F\u5EA6",
  "model.label": "\u6A21\u578B",
  "effort.label": "\u63A8\u7406\u5F3A\u5EA6",
  "speed.label": "\u901F\u5EA6",
  "speed.fast": "\u5FEB\u901F",
  "speed.balanced": "\u5E73\u8861",
  "speed.deep": "\u6DF1\u5EA6",
  "speed.fast.desc": "\u4F7F\u7528\u6700\u4F4E\u63A8\u7406\u7B49\u7EA7\uFF0C\u54CD\u5E94\u66F4\u5FEB",
  "speed.balanced.desc": "\u8DDF\u968F\u6A21\u578B\u9ED8\u8BA4\u63A8\u7406\u7B49\u7EA7",
  "speed.deep.desc": "\u4F7F\u7528\u6700\u9AD8\u63A8\u7406\u7B49\u7EA7\uFF0C\u601D\u8003\u66F4\u6DF1",
  "effort.providerDefault": "\u9ED8\u8BA4",
  "noEffort": "\u5F53\u524D\u6A21\u578B\u672A\u63D0\u4F9B\u63A8\u7406\u5F3A\u5EA6\u7B49\u7EA7",
  "noModel": "\u5C1A\u672A\u9009\u62E9\u6A21\u578B",
  "footer.hint": "\u5F3A\u5EA6\u8D8A\u9AD8\uFF0C\u63A8\u7406\u8D8A\u6DF1\uFF0C\u6D88\u8017\u989D\u5EA6\u4E5F\u8D8A\u5FEB",
  "panel.loading": "\u6B63\u5728\u5237\u65B0\u6A21\u578B\u5217\u8868\u2026",
  "panel.retry": "\u91CD\u65B0\u52A0\u8F7D",
  "panel.error": "\u64CD\u4F5C\u5931\u8D25\uFF1A{message}",
  "usage.title": "\u6A21\u578B\u7528\u91CF",
  "usage.description": "\u6309\u6A21\u578B\u7EDF\u8BA1\u7684\u5386\u53F2 token \u6D88\u8017",
  "usage.enable": "\u5F00\u542F",
  "usage.disable": "\u5173\u95ED",
  "usage.refresh": "\u5237\u65B0",
  "usage.refreshing": "\u5237\u65B0\u4E2D\u2026",
  "usage.loading": "\u6B63\u5728\u7EDF\u8BA1\u7528\u91CF\u2026",
  "usage.error": "\u7528\u91CF\u7EDF\u8BA1\u52A0\u8F7D\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5",
  "usage.empty": "\u6682\u65E0\u7528\u91CF\u6570\u636E",
  "usage.tokens": "tokens",
  "usage.total": "\u603B\u7528\u91CF",
  "usage.sessions": "\u4F1A\u8BDD\u6570\u91CF",
  "usage.messages": "\u6D88\u606F\u6570\u91CF",
  "usage.turns": "\u8F6E\u6B21\u6570",
  "usage.cached": "\uFF08\u7F13\u5B58\uFF09"
};
var en = {
  "chip.selectModel": "Select model",
  "chip.aria": "Model strength: {sol} Sol, {effort}; click to open",
  "panel.title": "Model strength",
  "panel.modeSimple": "Simple",
  "panel.modeAdvanced": "Advanced",
  "panel.close": "Close",
  "mode.simple.desc": "Drag the slider to tune reasoning strength",
  "mode.advanced.desc": "Switch model, reasoning strength and speed",
  "model.label": "Model",
  "effort.label": "Effort",
  "speed.label": "Speed",
  "speed.fast": "Fast",
  "speed.balanced": "Balanced",
  "speed.deep": "Deep",
  "speed.fast.desc": "Lowest reasoning level, quicker replies",
  "speed.balanced.desc": "Follows the model default reasoning level",
  "speed.deep.desc": "Highest reasoning level, deeper thinking",
  "effort.providerDefault": "Default",
  "noEffort": "This model exposes no reasoning effort levels",
  "noModel": "No model selected yet",
  "footer.hint": "Higher strength means deeper reasoning and faster quota burn",
  "panel.loading": "Refreshing model list\u2026",
  "panel.retry": "Reload",
  "panel.error": "Operation failed: {message}",
  "usage.title": "Model usage",
  "usage.description": "Per-model token usage across history",
  "usage.enable": "On",
  "usage.disable": "Off",
  "usage.refresh": "Refresh",
  "usage.refreshing": "Refreshing\u2026",
  "usage.loading": "Counting usage\u2026",
  "usage.error": "Failed to load usage stats, try again",
  "usage.empty": "No usage data yet",
  "usage.tokens": "tokens",
  "usage.total": "Total",
  "usage.sessions": "Sessions",
  "usage.messages": "Messages",
  "usage.turns": "Turns",
  "usage.cached": "(cached)"
};

// src/client/state.ts
var import_client = require("@deepseek-ai/dsh-client-runtime/client");
var PREFS_KEY = "strength-meter.prefs.v1";
function defaultPrefs() {
  return { enabled: true, mode: "simple", strength: 6, speed: "balanced" };
}
function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      return {
        enabled: parsed.enabled !== false,
        mode: parsed.mode === "advanced" ? "advanced" : "simple",
        strength: typeof parsed.strength === "number" ? Math.min(10, Math.max(0, parsed.strength)) : 6,
        speed: parsed.speed === "fast" || parsed.speed === "deep" ? parsed.speed : "balanced"
      };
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
var panelStore = (0, import_client.createSnapshotStore)({ open: false, sessionId: null });
var smStyles = `
[data-sm-chip]{position:relative;display:inline-flex}
[data-sm-chip]>button{min-width:0;max-width:240px;height:28px;color:var(--dsw-alias-label-secondary);cursor:pointer;background:0 0;border:none;border-radius:24px;outline:none;align-items:center;gap:5px;padding:0 8px 0 6px;font-size:13px;font-weight:500;line-height:20px;display:inline-flex}
[data-sm-chip]>button:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}
[data-sm-chip]>button:focus-visible{box-shadow:0 0 0 2px var(--dsw-alias-border-l3)}
[data-sm-chip]>button:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}
.sm-bolt{color:var(--dsw-static-deepseek-500);flex:none;display:inline-flex}
.sm-chip-sol{font-variant-numeric:tabular-nums;flex:none}
.sm-chip-label{color:var(--dsw-alias-label-caption);text-overflow:ellipsis;white-space:nowrap;min-width:0;overflow:hidden}
.sm-chip-chev{color:var(--dsw-alias-label-caption);flex:none;display:inline-flex;transition:transform .12s}
.sm-chip-chev.open{transform:rotate(180deg)}
.sm-panel{position:absolute;z-index:30;bottom:calc(100% + 10px);right:0;width:min(420px,calc(100vw - 32px));border:1px solid var(--dsw-alias-border-inverted);background:var(--dsw-specific-menu);box-shadow:var(--dsw-shadow-lv3);color:var(--dsw-alias-label-primary);--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2);border-radius:14px;flex-direction:column;padding:10px;display:flex;overflow:hidden}
.sm-panel-head{align-items:center;gap:8px;display:flex}
.sm-panel-title{color:var(--dsw-alias-label-primary);font-size:14px;font-weight:600;line-height:22px;flex:1;min-width:0;align-items:center;gap:6px;display:inline-flex}
.sm-seg{background:var(--dsw-alias-interactive-bg-hover);border-radius:9px;flex:none;padding:2px;display:inline-flex}
.sm-seg button{border:none;cursor:pointer;background:0 0;color:var(--dsw-alias-label-secondary);border-radius:7px;height:24px;padding:0 10px;font-size:12px;line-height:18px}
.sm-seg button[aria-pressed=true]{background:var(--dsw-specific-input-major);color:var(--dsw-alias-label-primary);box-shadow:var(--dsw-shadow-lv1)}
.sm-close{border:none;cursor:pointer;background:0 0;color:var(--dsw-alias-label-tertiary);border-radius:8px;width:26px;height:26px;flex:none;place-items:center;display:grid}
.sm-close:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.sm-body{flex-direction:column;gap:12px;margin-top:10px;display:flex}
.sm-slider-row{flex-direction:column;gap:6px;display:flex}
.sm-slider-meta{justify-content:space-between;align-items:center;gap:8px;display:flex}
.sm-slider-value{color:var(--dsw-alias-label-primary);font-size:20px;font-weight:600;line-height:26px;font-variant-numeric:tabular-nums}
.sm-slider-label{color:var(--dsw-alias-state-business-primary);font-size:13px;font-weight:500;line-height:20px}
.sm-slider{width:100%;accent-color:var(--dsw-static-deepseek-500);cursor:pointer}
.sm-hint{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}
.sm-rows{flex-direction:column;gap:1px;display:flex}
.sm-row{width:100%;min-height:36px;color:var(--dsw-alias-label-primary);text-align:left;cursor:pointer;background:0 0;border:none;border-radius:8px;align-items:center;gap:10px;padding:0 6px 0 10px;font-size:13px;line-height:20px;display:flex}
.sm-row:hover{background:var(--dsw-alias-interactive-bg-hover)}
.sm-row-label{color:var(--dsw-alias-label-secondary);flex:none}
.sm-row-value{color:var(--dsw-alias-label-primary);text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;text-align:right;overflow:hidden}
.sm-row-chev{color:var(--dsw-alias-label-caption);flex:none;display:inline-flex}
.sm-submenu{position:absolute;z-index:31;top:0;right:calc(100% + 6px);width:min(300px,calc(100vw - 64px));border:1px solid var(--dsw-alias-border-inverted);background:var(--dsw-specific-menu);box-shadow:var(--dsw-shadow-lv3);color:var(--dsw-alias-label-primary);border-radius:12px;flex-direction:column;padding:4px;display:flex;max-height:min(360px,60vh);overflow-y:auto}
.sm-submenu-title{color:var(--dsw-alias-label-caption);padding:6px 10px 4px;font-size:11px;line-height:16px}
.sm-submenu-item{width:100%;min-height:32px;color:var(--dsw-alias-label-primary);text-align:left;cursor:pointer;background:0 0;border:none;border-radius:7px;align-items:center;gap:8px;padding:0 8px;font-size:13px;line-height:20px;display:flex}
.sm-submenu-item:hover{background:var(--dsw-alias-interactive-bg-hover)}
.sm-submenu-item .sm-submenu-name{text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;overflow:hidden}
.sm-submenu-item .sm-submenu-detail{color:var(--dsw-alias-label-caption);text-overflow:ellipsis;white-space:nowrap;font-size:11px;line-height:16px;overflow:hidden}
.sm-submenu-check{color:var(--dsw-alias-state-business-primary);flex:none;display:inline-flex}
.sm-submenu-disabled{color:var(--dsw-alias-label-dimmed);cursor:default;font-size:12px;line-height:18px;padding:8px 10px}
.sm-footer{color:var(--dsw-alias-label-caption);border-top:1px solid var(--dsw-alias-border-l1);margin-top:4px;padding-top:8px;font-size:11px;line-height:16px}
.sm-card{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);border-radius:12px;flex-direction:column;padding:16px;display:flex;gap:14px}
.sm-card-head{justify-content:space-between;align-items:center;gap:16px;display:flex}
.sm-card-title{color:var(--dsw-alias-label-primary);font-size:14px;font-weight:600;line-height:22px;align-items:center;gap:6px;display:inline-flex}
.sm-card-actions{flex:none;align-items:center;gap:8px;display:flex}
.sm-toggle{border:1px solid var(--dsw-alias-border-l2);height:28px;color:var(--dsw-alias-label-primary);cursor:pointer;background:0 0;border-radius:14px;flex:none;align-items:center;gap:6px;padding:0 10px 0 6px;font-size:12px;line-height:18px;display:inline-flex}
.sm-toggle:hover{background:var(--dsw-alias-interactive-bg-hover)}
.sm-toggle[aria-pressed=true]{background:var(--dsw-alias-state-business-tertiary);color:var(--dsw-alias-state-business-primary);border-color:transparent}
.sm-toggle .sm-toggle-check{place-items:center;width:16px;height:16px;display:inline-flex}
.sm-icon-btn{border:1px solid var(--dsw-alias-border-l2);width:28px;height:28px;color:var(--dsw-alias-label-secondary);cursor:pointer;background:var(--dsw-alias-bg-base);border-radius:8px;place-items:center;display:grid}
.sm-icon-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.sm-icon-btn:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}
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
.sm-card-empty{color:var(--dsw-alias-label-tertiary);text-align:center;padding:18px 0;font-size:13px;line-height:20px}
.sm-card-error{background:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dsw-alias-state-error-primary);border-radius:8px;padding:8px 10px;font-size:12px;line-height:18px}
.sm-card-stats{grid-template-columns:repeat(3,1fr);gap:8px;border-top:1px solid var(--dsw-alias-border-l1);padding-top:10px;display:grid}
.sm-stat{flex-direction:column;gap:2px;display:flex}
.sm-stat-num{color:var(--dsw-alias-label-primary);font-size:16px;font-weight:600;line-height:22px;font-variant-numeric:tabular-nums}
.sm-stat-label{color:var(--dsw-alias-label-caption);font-size:11px;line-height:16px}
`;

// src/client/StrengthChip.tsx
var import_react2 = require("react");
var import_dsh_client_ui_primitives2 = require("@deepseek-ai/dsh-client-ui-primitives");

// src/client/model.ts
function currentReasoning(snapshot) {
  const current = snapshot.current;
  if (current === null) return void 0;
  for (const group of snapshot.groups) {
    if (group.id !== current.provider) continue;
    const model = group.models.find((m) => m.id === current.model);
    if (model?.reasoning !== void 0) return model.reasoning;
  }
  return void 0;
}
function effectiveEffortId(snapshot) {
  const current = snapshot.current;
  if (current === null) return void 0;
  if (current.reasoningEffort !== void 0) return current.reasoningEffort;
  return currentReasoning(snapshot)?.defaultEffort;
}
function currentModel(snapshot) {
  const current = snapshot.current;
  if (current === null) return void 0;
  for (const group of snapshot.groups) {
    if (group.id !== current.provider) continue;
    return group.models.find((m) => m.id === current.model);
  }
  return void 0;
}
function effortIdAtStrength(snapshot, strength) {
  const reasoning = currentReasoning(snapshot);
  if (reasoning === void 0 || reasoning.efforts.length === 0) return void 0;
  const n = reasoning.efforts.length;
  const index = Math.min(n - 1, Math.max(0, Math.round(strength / 10 * (n - 1))));
  return reasoning.efforts[index].id;
}
function effortLabel(snapshot, id) {
  const reasoning = currentReasoning(snapshot);
  if (reasoning === void 0) return void 0;
  return reasoning.efforts.find((e) => e.id === id)?.name ?? id;
}
var SPEED_PRESETS = [
  { id: "fast", pick: (r) => r.efforts[0]?.id },
  { id: "balanced", pick: () => void 0 },
  { id: "deep", pick: (r) => r.efforts[r.efforts.length - 1]?.id }
];
function speedEffortId(snapshot, speed) {
  const reasoning = currentReasoning(snapshot);
  if (reasoning === void 0 || reasoning.efforts.length === 0) return void 0;
  const preset = SPEED_PRESETS.find((p) => p.id === speed);
  return preset === void 0 ? void 0 : preset.pick(reasoning);
}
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

// src/client/StrengthPanel.tsx
var import_react = require("react");
var import_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
var import_jsx_runtime2 = require("react/jsx-runtime");
function NOOP_SUBSCRIBE() {
  return () => void 0;
}
function StrengthPanel({ sessionId, directory, t }) {
  const prefs = (0, import_react.useSyncExternalStore)(prefsStore.subscribe, prefsStore.getSnapshot);
  const [pane, setPane] = (0, import_react.useState)("root");
  const [error, setError] = (0, import_react.useState)(null);
  const rootRef = (0, import_react.useRef)(null);
  const applyTimer = (0, import_react.useRef)(void 0);
  const snapshot = (0, import_react.useSyncExternalStore)(
    directory === void 0 ? NOOP_SUBSCRIBE : directory.subscribe,
    directory === void 0 ? () => null : directory.getSnapshot
  );
  const setPrefs = (next) => {
    const merged = { ...prefs, ...next };
    prefsStore.set(merged);
    persistPrefs(merged);
  };
  (0, import_react.useEffect)(() => {
    if (directory !== void 0 && directory.available()) {
      directory.load().catch(() => {
      });
    }
    return () => {
      if (applyTimer.current !== void 0) clearTimeout(applyTimer.current);
    };
  }, [directory]);
  (0, import_react.useEffect)(() => {
    if (pane !== "root") return;
    const closeOutside = (event) => {
      if (!rootRef.current?.contains(event.target)) closePanel();
    };
    document.addEventListener("mousedown", closeOutside);
    return () => document.removeEventListener("mousedown", closeOutside);
  }, [pane]);
  const closePanel = () => {
    panelStore.set({ open: false, sessionId: null });
  };
  const applySelection = (selection) => {
    if (directory === void 0) return;
    directory.select(selection).catch((err) => {
      setError(err instanceof Error ? err.message : String(err));
    });
  };
  const reasoning = snapshot === null ? void 0 : currentReasoning(snapshot);
  const current = snapshot?.current ?? null;
  const model = snapshot === null ? void 0 : currentModel(snapshot);
  const sol = prefs.strength.toFixed(1);
  const sliderEffortId = snapshot === null ? void 0 : effortIdAtStrength(snapshot, prefs.strength);
  const sliderLabel = sliderEffortId === void 0 ? reasoning === void 0 ? t("noEffort") : t("effort.providerDefault") : effortLabel(snapshot, sliderEffortId) ?? sliderEffortId;
  const sliderDisabled = reasoning === void 0 || current === null;
  const onSliderChange = (value) => {
    setPrefs({ strength: value });
    if (applyTimer.current !== void 0) clearTimeout(applyTimer.current);
    applyTimer.current = setTimeout(() => {
      if (snapshot === null || current === null) return;
      const id = effortIdAtStrength(snapshot, value);
      if (id === void 0) return;
      if (snapshot.current?.reasoningEffort === id) return;
      applySelection({ provider: current.provider, model: current.model, reasoningEffort: id });
    }, 250);
  };
  const effortId = snapshot === null ? void 0 : effectiveEffortId(snapshot);
  const effortText = effortId === void 0 ? t("effort.providerDefault") : effortLabel(snapshot, effortId) ?? effortId;
  const effortChoices = (0, import_react.useMemo)(() => {
    if (reasoning === void 0) return [];
    return [
      ...reasoning.defaultEffort === void 0 ? [{ key: "provider-default", effort: void 0, label: t("effort.providerDefault"), description: void 0 }] : [],
      ...reasoning.efforts.map((e) => ({ key: e.id, effort: e.id, label: e.name, description: e.description }))
    ];
  }, [reasoning, t]);
  const chooseModel = (provider, modelId) => {
    if (snapshot === null) return;
    const reasoningEffort = current?.provider === provider && current.model === modelId ? current.reasoningEffort ?? currentReasoning(snapshot)?.defaultEffort : snapshot.groups.find((g) => g.id === provider)?.models.find((m) => m.id === modelId)?.reasoning?.defaultEffort;
    applySelection({ provider, model: modelId, ...reasoningEffort === void 0 ? {} : { reasoningEffort } });
    setPane("root");
  };
  const chooseEffort = (effort) => {
    if (snapshot === null || current === null) return;
    if (snapshot.current?.reasoningEffort === effort) {
      setPane("root");
      return;
    }
    applySelection({
      provider: current.provider,
      model: current.model,
      ...effort === void 0 ? {} : { reasoningEffort: effort }
    });
    setPane("root");
  };
  const chooseSpeed = (speed) => {
    setPrefs({ speed });
    if (snapshot === null || current === null) return;
    const id = speedEffortId(snapshot, speed);
    applySelection({
      provider: current.provider,
      model: current.model,
      ...id === void 0 ? {} : { reasoningEffort: id }
    });
    setPane("root");
  };
  const status = snapshot?.status ?? "idle";
  const busy = status === "loading" || status === "selecting";
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { ref: rootRef, className: "strength-meter-panel", role: "dialog", "aria-label": t("panel.title"), children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "strength-meter-panel-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "strength-meter-panel-title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(BoltGlyph, { size: 16 }),
        t("panel.title")
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "strength-meter-seg", role: "group", "aria-label": "mode", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", "aria-pressed": prefs.mode === "simple", onClick: () => setPrefs({ mode: "simple" }), children: t("panel.modeSimple") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", "aria-pressed": prefs.mode === "advanced", onClick: () => setPrefs({ mode: "advanced" }), children: t("panel.modeAdvanced") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "strength-meter-close", "aria-label": t("panel.close"), onClick: closePanel, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.IconCloseOutline16, {}) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "strength-meter-body", children: [
      error !== null && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "strength-meter-card-error", children: t("panel.error", { message: error }) }),
      prefs.mode === "simple" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "strength-meter-slider-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "strength-meter-slider-meta", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "strength-meter-slider-value", children: busy ? t("panel.loading") : `${sol} Sol` }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "strength-meter-slider-label", children: sliderLabel })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "input",
          {
            type: "range",
            className: "strength-meter-slider",
            min: 0,
            max: 10,
            step: 0.5,
            value: prefs.strength,
            disabled: sliderDisabled || busy,
            "aria-label": t("effort.label"),
            onChange: (e) => onSliderChange(Number(e.target.value))
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "strength-meter-hint", children: sliderDisabled ? t("noEffort") : t("mode.simple.desc") })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "strength-meter-rows", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "strength-meter-row", onClick: () => setPane("model"), children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "strength-meter-row-label", children: t("model.label") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "strength-meter-row-value", children: model?.name ?? t("chip.selectModel") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.IconChevronDownOutline14, { className: "strength-meter-row-chev" })
          ] }),
          reasoning !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "strength-meter-row", onClick: () => setPane("effort"), children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "strength-meter-row-label", children: t("effort.label") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "strength-meter-row-value", children: effortText }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.IconChevronDownOutline14, { className: "strength-meter-row-chev" })
          ] }),
          reasoning !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "strength-meter-row", onClick: () => setPane("speed"), children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "strength-meter-row-label", children: t("speed.label") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "strength-meter-row-value", children: t(`speed.${prefs.speed}`) }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.IconChevronDownOutline14, { className: "strength-meter-row-chev" })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "strength-meter-hint", children: t("mode.advanced.desc") })
      ] }),
      pane !== "root" && reasoning !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(Submenu, { title: t(pane === "model" ? "model.label" : pane === "effort" ? "effort.label" : "speed.label"), onBack: () => setPane("root"), children: [
        pane === "model" && snapshot !== null && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          snapshot.groups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "strength-meter-submenu-title", children: group.name }),
            group.models.map((m) => {
              const selected = current?.provider === group.id && current.model === m.id;
              return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                "button",
                {
                  type: "button",
                  className: "strength-meter-submenu-item",
                  onClick: () => chooseModel(group.id, m.id),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "strength-meter-submenu-name", children: m.name }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "strength-meter-submenu-detail", children: m.description ?? "" }),
                    selected && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.IconCheckOutline16, { className: "strength-meter-submenu-check" })
                  ]
                },
                m.id
              );
            })
          ] }, group.id)),
          snapshot.failures.map((f) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "strength-meter-submenu-disabled", children: [
            f.name,
            ": ",
            f.message
          ] }, f.id)),
          snapshot.groups.length === 0 && snapshot.failures.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "strength-meter-submenu-disabled", children: t("panel.loading") })
        ] }),
        pane === "effort" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_jsx_runtime2.Fragment, { children: effortChoices.map((choice) => {
          const selected = (snapshot?.current?.reasoningEffort ?? reasoning.defaultEffort) === choice.effort;
          return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
            "button",
            {
              type: "button",
              className: "strength-meter-submenu-item",
              onClick: () => chooseEffort(choice.effort),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "strength-meter-submenu-name", children: choice.label }),
                choice.description !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "strength-meter-submenu-detail", children: choice.description }),
                selected && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.IconCheckOutline16, { className: "strength-meter-submenu-check" })
              ]
            },
            choice.key
          );
        }) }),
        pane === "speed" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_jsx_runtime2.Fragment, { children: ["fast", "balanced", "deep"].map((speed) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
          "button",
          {
            type: "button",
            className: "strength-meter-submenu-item",
            onClick: () => chooseSpeed(speed),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "strength-meter-submenu-name", children: t(`speed.${speed}`) }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "strength-meter-submenu-detail", children: t(`speed.${speed}.desc`) }),
              prefs.speed === speed && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.IconCheckOutline16, { className: "strength-meter-submenu-check" })
            ]
          },
          speed
        )) })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "strength-meter-footer", children: t("footer.hint") })
  ] });
}
function Submenu({ title, onBack, children }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "strength-meter-submenu", role: "menu", "aria-label": title, children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "strength-meter-submenu-item", onClick: onBack, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dsh_client_ui_primitives.IconChevronLeftOutline14, { className: "strength-meter-submenu-check" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "strength-meter-submenu-name", children: title })
    ] }),
    children
  ] });
}

// src/client/StrengthChip.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
function NOOP_SUBSCRIBE2() {
  return () => void 0;
}
function StrengthChip({ sessionId, directory, t }) {
  const prefs = (0, import_react2.useSyncExternalStore)(prefsStore.subscribe, prefsStore.getSnapshot);
  const panel = (0, import_react2.useSyncExternalStore)(panelStore.subscribe, panelStore.getSnapshot);
  const rootRef = (0, import_react2.useRef)(null);
  (0, import_react2.useEffect)(() => {
    if (directory !== void 0 && directory.available()) {
      directory.load().catch(() => {
      });
    }
  }, [directory]);
  const snapshot = (0, import_react2.useSyncExternalStore)(
    directory === void 0 ? NOOP_SUBSCRIBE2 : directory.subscribe,
    directory === void 0 ? () => null : directory.getSnapshot
  );
  const open = panel.open && panel.sessionId === sessionId;
  if (!prefs.enabled || sessionId === void 0) return null;
  const toggle = () => {
    panelStore.set(open ? { open: false, sessionId: null } : { open: true, sessionId: sessionId ?? null });
  };
  const modelLabel = snapshot?.current === null || snapshot === null ? t("chip.selectModel") : (() => {
    const reasoning = currentReasoning(snapshot);
    const effortId = effectiveEffortId(snapshot);
    const label = effortId === void 0 ? void 0 : effortLabel(snapshot, effortId) ?? effortId;
    if (reasoning === void 0) return snapshot.current?.model ?? t("chip.selectModel");
    const modelName = snapshot.current?.model ?? t("chip.selectModel");
    return label === void 0 ? modelName : `${modelName} \xB7 ${label}`;
  })();
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { ref: rootRef, "data-sm-chip": true, children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
      "button",
      {
        type: "button",
        "aria-haspopup": "dialog",
        "aria-expanded": open,
        "aria-label": t("chip.aria", { sol: prefs.strength.toFixed(1), effort: modelLabel }),
        onClick: toggle,
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(BoltGlyph, { size: 14 }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "strength-meter-chip-sol", children: [
            prefs.strength.toFixed(1),
            " Sol"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "strength-meter-chip-label", children: modelLabel }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_dsh_client_ui_primitives2.IconChevronDownOutline14, { className: `strength-meter-chip-chev${open ? " open" : ""}` })
        ]
      }
    ),
    open && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
      StrengthPanel,
      {
        sessionId,
        directory,
        t
      }
    )
  ] });
}

// src/client/UsageCard.tsx
var import_react3 = require("react");
var import_dsh_client_ui_primitives3 = require("@deepseek-ai/dsh-client-ui-primitives");
var import_jsx_runtime4 = require("react/jsx-runtime");
var PALETTE = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444", "#06b6d4", "#ec4899", "#84cc16", "#f97316", "#6366f1"];
function donutSegments(models, total) {
  let acc = 0;
  return models.map((m, i) => {
    const frac = total > 0 ? m.tokens / total : 0;
    const segment = { color: PALETTE[i % PALETTE.length], frac, offset: acc };
    acc += frac;
    return segment;
  });
}
function UsageCard({ t }) {
  const prefs = (0, import_react3.useSyncExternalStore)(prefsStore.subscribe, prefsStore.getSnapshot);
  const [data, setData] = (0, import_react3.useState)(null);
  const [status, setStatus] = (0, import_react3.useState)("loading");
  const [refreshing, setRefreshing] = (0, import_react3.useState)(false);
  const seq = (0, import_react3.useRef)(0);
  const load = (0, import_react3.useCallback)(async (force) => {
    const mySeq = ++seq.current;
    if (force) setRefreshing(true);
    try {
      const res = await fetch(`/plugins/strength-meter/usage.json${force ? "?force=1" : ""}`);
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
  (0, import_react3.useEffect)(() => {
    load(false).catch(() => {
    });
  }, [load]);
  const toggleEnabled = () => {
    const next = { ...prefs, enabled: !prefs.enabled };
    prefsStore.set(next);
    persistPrefs(next);
  };
  const locale = typeof navigator !== "undefined" ? navigator.language ?? "en" : "en";
  const segments = data === null ? [] : donutSegments(data.models, data.total);
  const total = data?.total ?? 0;
  const models = data?.models ?? [];
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("li", { className: "strength-meter-card", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "strength-meter-card-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "strength-meter-card-title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(BoltGlyph16, {}),
        t("usage.title")
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "strength-meter-card-actions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "strength-meter-hint", style: { fontSize: 11 }, children: t("usage.description") }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
          "button",
          {
            type: "button",
            className: "strength-meter-toggle",
            "aria-pressed": prefs.enabled,
            onClick: toggleEnabled,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "strength-meter-toggle-check", children: prefs.enabled && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_dsh_client_ui_primitives3.IconCheckOutline16, {}) }),
              prefs.enabled ? t("usage.enable") : t("usage.disable")
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
          "button",
          {
            type: "button",
            className: "strength-meter-icon-btn",
            "aria-label": t("usage.refresh"),
            disabled: status === "loading" || refreshing,
            onClick: () => {
              load(true).catch(() => {
              });
            },
            children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_dsh_client_ui_primitives3.IconRefreshOutline16, {})
          }
        )
      ] })
    ] }),
    status === "loading" && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "strength-meter-card-empty", children: t("usage.loading") }),
    status === "error" && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "strength-meter-card-error", children: t("usage.error") }),
    status === "ready" && data !== null && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
      models.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "strength-meter-card-empty", children: t("usage.empty") }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "strength-meter-donut-wrap", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "strength-meter-donut", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("svg", { viewBox: "0 0 120 120", role: "img", "aria-label": t("usage.total"), children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("circle", { cx: "60", cy: "60", r: "48", fill: "none", stroke: "var(--dsw-alias-border-l2)", strokeWidth: "14" }),
            segments.map((seg, i) => {
              const C = 2 * Math.PI * 48;
              const len = seg.frac * C;
              return len <= 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                "circle",
                {
                  cx: "60",
                  cy: "60",
                  r: "48",
                  fill: "none",
                  stroke: seg.color,
                  strokeWidth: "14",
                  strokeDasharray: `${len} ${C - len}`,
                  strokeDashoffset: -seg.offset * C,
                  strokeLinecap: "butt"
                },
                i
              );
            })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "strength-meter-donut-center", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "strength-meter-donut-total", children: formatTokensLocale(total, locale) }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "strength-meter-donut-unit", children: t("usage.tokens") })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "strength-meter-legend", children: [
          models.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "strength-meter-legend-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "strength-meter-legend-dot", style: { background: PALETTE[i % PALETTE.length] } }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "strength-meter-legend-name", children: m.model }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "strength-meter-legend-value", children: formatTokensLocale(m.tokens, locale) }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "strength-meter-legend-pct", children: [
              m.pct,
              "%"
            ] })
          ] }, `${m.provider}/${m.model}`)),
          data.fromCache === true && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "strength-meter-hint", style: { fontSize: 11 }, children: t("usage.cached") })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "strength-meter-card-stats", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "strength-meter-stat", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "strength-meter-stat-num", children: data.sessions }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "strength-meter-stat-label", children: t("usage.sessions") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "strength-meter-stat", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "strength-meter-stat-num", children: data.userMessages + data.assistantMessages }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "strength-meter-stat-label", children: t("usage.messages") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "strength-meter-stat", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "strength-meter-stat-num", children: data.turns }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "strength-meter-stat-label", children: t("usage.turns") })
        ] })
      ] })
    ] })
  ] });
}
function BoltGlyph16() {
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("svg", { className: "strength-meter-bolt", width: "16", height: "16", viewBox: "0 0 16 16", fill: "currentColor", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M9.3 1.2a.55.55 0 0 1 .5.8L7.9 6.2h4.1a.55.55 0 0 1 .45.85l-6 8.6a.55.55 0 0 1-.98-.42l1.3-4.08H3a.55.55 0 0 1-.49-.73l3.1-8.4a.55.55 0 0 1 .5-.36h2.9a.55.55 0 0 1 .28.08Z" }) });
}

// src/client/index.ts
var inject = ["slots", "locale", "sessions"];
function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), "strength-meter: dictionaries");
  ctx.effect(() => {
    const style = document.createElement("style");
    style.dataset.plugin = "strength-meter";
    style.dataset.pluginCss = "strength-meter/all";
    style.textContent = smStyles;
    document.head.appendChild(style);
    return () => {
      style.remove();
    };
  }, "strength-meter: styles");
  ctx.inject(["modelDirectories"], (scope) => {
    const directoryFor = (sessionId) => {
      try {
        return scope.modelDirectories.directoryFor(sessionId);
      } catch {
        return void 0;
      }
    };
    ctx.slots.inject("conversation.input.right", () => ctx.slots.register({
      name: "conversation.input.right",
      id: "strength-meter",
      order: 95,
      locale: NS,
      inject: (sessionId) => ({
        sessionId,
        directory: sessionId === void 0 ? void 0 : directoryFor(sessionId)
      })
    }, StrengthChip));
    ctx.slots.inject("settings.plugin.item", () => ctx.slots.register({
      name: "settings.plugin.item",
      id: "strength-meter",
      order: 5,
      locale: NS,
      inject: () => ({})
    }, UsageCard));
    ctx.effect(() => () => {
      panelStore.set({ open: false, sessionId: null });
    }, "strength-meter: panel cleanup");
  });
}
//# sourceMappingURL=client.js.map

		return module.exports;
	}
});
