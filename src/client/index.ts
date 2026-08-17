/**
 * StrengthMeter client plugin body: registers
 * - `conversation.input.right` — the ⚡ strength chip (simple slider / advanced
 *   model·effort·speed panel, switchable at any time),
 * - `settings.plugin.item` — the model-usage card (master toggle + per-model
 *   token stats with a Refresh button).
 *
 * The per-session ModelDirectory comes from the platform's
 * `ui-model-selection` service (`ctx.modelDirectories`), so this plugin has no
 * model catalog of its own — effort levels are whatever the provider advertises.
 */
import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client'
// Type-only: pulls the `settings.plugin.item` SlotMap merge.
import type {} from '@deepseek-ai/dsh-client-ui-settings-plugins/client'
import { en, NS, zh } from './locales'
import { panelStore, smStyles } from './state'
import { StrengthChip, type StrengthChipInjected } from './StrengthChip'
import { UsageCard } from './UsageCard'

export const inject = ['slots', 'locale', 'sessions']

export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'strength-meter: dictionaries')

  ctx.effect(() => {
    const style = document.createElement('style')
    style.dataset.plugin = 'strength-meter'
    style.dataset.pluginCss = 'strength-meter/all'
    style.textContent = smStyles
    document.head.appendChild(style)
    return () => { style.remove() }
  }, 'strength-meter: styles')

  // The model directory service is registered by ui-model-selection; nest the
  // slot registrations behind its availability so the inject faces can hand
  // the directory straight to the components.
  ctx.inject(['modelDirectories'], (scope) => {
    const directoryFor = (sessionId: string) => {
      try {
        return scope.modelDirectories.directoryFor(sessionId)
      } catch {
        return undefined
      }
    }

    ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
      name: 'conversation.input.right',
      id: 'strength-meter',
      order: 95,
      locale: NS,
      inject: (sessionId): StrengthChipInjected => ({
        sessionId,
        directory: sessionId === undefined ? undefined : directoryFor(sessionId),
      }),
    }, StrengthChip))

    ctx.slots.inject('settings.plugin.item', () => ctx.slots.register({
      name: 'settings.plugin.item',
      id: 'strength-meter',
      order: 5,
      locale: NS,
      inject: () => ({}),
    }, UsageCard))

    // Re-open nothing on session switch: a panel left open dies with its session.
    ctx.effect(() => () => { panelStore.set({ open: false, sessionId: null }) }, 'strength-meter: panel cleanup')
  })
}
