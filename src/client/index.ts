/**
 * DshStrengthMeter client plugin body: registers
 * - `conversation.input.right` — the ⚡ strength chip (simple slider / advanced
 *   model·effort·speed panel, switchable at any time),
 * - `settings.plugin.item` — the model-usage card (master toggle + per-model
 *   token stats with a Refresh button).
 *
 * Slot registrations live at the top of `apply` so both surfaces render even
 * if the platform's model-directory service is late or absent; the per-session
 * `ModelDirectory` is resolved lazily per call (never a hard dependency).
 */
import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client'
// Type-only: pulls the `settings.plugin.item` SlotMap merge.
import type {} from '@deepseek-ai/dsh-client-ui-settings-plugins/client'
import { en, NS, zh } from './locales'
import { panelStore, smStyles } from './state'
import { StrengthChip, type StrengthChipInjected } from './StrengthChip'
import { UsageCard } from './UsageCard'
import { StatsSection } from './StatsSection'
import type { ModelDirectoryLike } from './model'

export const inject = ['slots', 'locale', 'sessions']

/** Resolve the platform's per-session model directory, best-effort. */
function resolveDirectory(ctx: ClientContext, sessionId: string): ModelDirectoryLike | undefined {
  try {
    const resolver = (ctx.get?.('modelDirectories') ?? ctx.modelDirectories) as
      | { directoryFor: (id: string) => ModelDirectoryLike }
      | undefined
    if (resolver === undefined) return undefined
    return resolver.directoryFor(sessionId)
  } catch {
    return undefined
  }
}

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

  // Input-bar chip. The injected face hands the component a lazy directory
  // resolver plus the session identity; both surfaces stay independent.
  ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
    name: 'conversation.input.right',
    id: 'dsh-strength-meter',
    order: 95,
    locale: NS,
    inject: (sessionId): StrengthChipInjected => ({
      sessionId,
      directory: sessionId === undefined ? undefined : resolveDirectory(ctx, sessionId),
    }),
  }, StrengthChip))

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

  // A panel left open dies with its session switch.
  ctx.effect(() => () => { panelStore.set({ open: false, sessionId: null }) }, 'dsh-strength-meter: panel cleanup')
}
