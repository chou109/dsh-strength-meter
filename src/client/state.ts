/**
 * dsh-strength-meter client stylesheet. Uses the DSH design tokens
 * (`--dsw-*`) so the stats page follows the active theme (light / dark /
 * Aqua). Kept as one injected <style> block — no build-time CSS tooling.
 */
export const smStyles = `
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
`
