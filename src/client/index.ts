/**
 * dsh-strength-meter client plugin body: registers the full "Usage stats"
 * page under Settings (metrics, model-usage donut, activity heatmap, daily
 * token trend) as its own navigation section.
 */
import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client'
import { en, NS, zh } from './locales'
import { smStyles } from './state'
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
