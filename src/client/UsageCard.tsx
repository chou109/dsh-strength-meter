/**
 * UsageCard — the `settings.plugin.item` entry: a compact card in the same
 * language as the other plugin cards (title + one-line description + master
 * toggle). The full statistics live in the dedicated "Usage stats" section
 * (`settings.section`) instead of cluttering this list.
 */
import { useSyncExternalStore } from 'react'
import { IconCheckOutline16 } from '@deepseek-ai/dsh-client-ui-primitives'
import { prefsStore, persistPrefs } from './state'
import { BoltGlyph } from './icons'

type T = (key: string, params?: Record<string, string>) => string

interface UsageCardProps {
  t: T
}

export function UsageCard({ t }: UsageCardProps) {
  const prefs = useSyncExternalStore(prefsStore.subscribe, prefsStore.getSnapshot)
  const toggleEnabled = (): void => {
    const next = { ...prefs, enabled: !prefs.enabled }
    prefsStore.set(next)
    persistPrefs(next)
  }
  return (
    <li className="sm-plugin-card">
      <div className="sm-plugin-card-head">
        <div className="sm-plugin-card-text">
          <div className="sm-plugin-card-title">
            <BoltGlyph size={14} />
            {t('usage.title')}
          </div>
          <div className="sm-plugin-card-desc">{t('usage.description')}</div>
        </div>
        <button
          type="button"
          className="sm-toggle"
          aria-pressed={prefs.enabled}
          onClick={toggleEnabled}
        >
          <span className="sm-toggle-check">
            {prefs.enabled && <IconCheckOutline16 />}
          </span>
          {prefs.enabled ? t('usage.enable') : t('usage.disable')}
        </button>
      </div>
    </li>
  )
}
