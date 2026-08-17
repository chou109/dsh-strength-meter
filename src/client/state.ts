/**
 * DshStrengthMeter client state: module-level snapshot stores plus the injected stylesheet.
 *
 * - `prefsStore` — durable user preferences (localStorage mirror): master
 *   enable, simple/advanced mode, simple-mode strength (0..10), speed preset.
 * - `panelStore` — which session's strength panel is open.
 */
import { createSnapshotStore } from '@deepseek-ai/dsh-client-runtime/client'

export type DshStrengthMeterMode = 'simple' | 'advanced'
export type SpeedPreset = 'fast' | 'balanced' | 'deep'

export interface SmPrefs {
  enabled: boolean
  mode: DshStrengthMeterMode
  strength: number // 0..10 slider position in simple mode
  speed: SpeedPreset
}

export interface PanelState {
  open: boolean
  sessionId: string | null
}

const PREFS_KEY = 'dsh-strength-meter.prefs.v1'

function defaultPrefs(): SmPrefs {
  return { enabled: true, mode: 'simple', strength: 6, speed: 'balanced' }
}

function loadPrefs(): SmPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY)
    if (raw !== null) {
      const parsed = JSON.parse(raw)
      return {
        enabled: parsed.enabled !== false,
        mode: parsed.mode === 'advanced' ? 'advanced' : 'simple',
        strength: typeof parsed.strength === 'number' ? Math.min(10, Math.max(0, parsed.strength)) : 6,
        speed: parsed.speed === 'fast' || parsed.speed === 'deep' ? parsed.speed : 'balanced',
      }
    }
  } catch {
    /* corrupted prefs -> defaults */
  }
  return defaultPrefs()
}

export const prefsStore = createSnapshotStore<SmPrefs>(loadPrefs())

export function persistPrefs(next: SmPrefs): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(next))
  } catch {
    /* storage unavailable (private mode) — prefs stay in memory */
  }
}

export const panelStore = createSnapshotStore<PanelState>({ open: false, sessionId: null })

/**
 * DshStrengthMeter stylesheet. Uses the DSH design tokens (`--dsw-*`) so the panel and
 * card follow the active theme (light / dark / Aqua). Kept as one injected
 * <style> block — no build-time CSS tooling required.
 */
export const smStyles = `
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
`
