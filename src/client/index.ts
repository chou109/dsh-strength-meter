/**
 * dsh-strength-meter client plugin body: registers
 * - `settings.plugin.item` — the compact plugin card (master toggle),
 * - `settings.section` — the full "Usage stats" page (metrics, model-usage
 *   donut, activity heatmap, daily token trend).
 */
import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client'
// Type-only: pulls the `settings.plugin.item` SlotMap merge.
import type {} from '@deepseek-ai/dsh-client-ui-settings-plugins/client'
import { en, NS, zh } from './locales'
import { smStyles } from './state'
import { UsageCard } from './UsageCard'
import { StatsSection } from './StatsSection'

export const inject = ['slots', 'locale', 'sessions']

export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-strength-meter: dictionaries')
  const t = ctx.locale.bind(NS)

  ctx.effect(() => {
    const style = document.createElement('style')
    style.dataset.plugin = 'dsh-strength-meter'
    style.dataset.pluginCss = 'dsh-strength-meter/all'
    style.textContent = smStyles
    document.head.appendChild(style)
    return () => { style.remove() }
  }, 'dsh-strength-meter: styles')

  // Settings → Plugins: the compact plugin card (master toggle only).
  ctx.slots.inject('settings.plugin.item', () => ctx.slots.register({
    name: 'settings.plugin.item',
    id: 'dsh-strength-meter',
    order: 5,
    locale: NS,
    inject: () => ({}),
  }, UsageCard))

  // Settings → Usage stats: the full statistics page (metrics, donut,
  // heatmap, daily trend), registered as its own navigation section.
  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section',
    id: 'dsh-strength-meter',
    order: 20,
    label: () => t('nav.stats'),
    locale: NS,
    inject: () => ({}),
  }, StatsSection))
}
