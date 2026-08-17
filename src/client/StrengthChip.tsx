/**
 * StrengthChip — the `conversation.input.right` entry: a compact
 * `⚡ {sol} Sol · {effort}` pill that opens the StrengthPanel popup.
 * Renders nothing while the master switch is off or no session is present.
 */
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { IconChevronDownOutline14 } from '@deepseek-ai/dsh-client-ui-primitives'
import { effectiveEffortId, effortLabel, currentReasoning, type ModelDirectoryLike, type DirectorySnapshot } from './model'
import { prefsStore, panelStore } from './state'
import { BoltGlyph } from './icons'
import { StrengthPanel } from './StrengthPanel'

export interface StrengthChipInjected {
  sessionId: string | undefined
  directory: ModelDirectoryLike | undefined
}

type T = (key: string, params?: Record<string, string>) => string

interface StrengthChipProps extends StrengthChipInjected {
  t: T
}

function NOOP_SUBSCRIBE(): () => void {
  return () => undefined
}

export function StrengthChip({ sessionId, directory, t }: StrengthChipProps) {
  const prefs = useSyncExternalStore(prefsStore.subscribe, prefsStore.getSnapshot)
  const panel = useSyncExternalStore(panelStore.subscribe, panelStore.getSnapshot)
  const rootRef = useRef<HTMLDivElement | null>(null)

  // Keep the directory's catalog warm (effort names need the groups loaded).
  useEffect(() => {
    if (directory !== undefined && directory.available()) {
      directory.load().catch(() => { /* snapshot carries failures */ })
    }
  }, [directory])

  const snapshot: DirectorySnapshot | null = useSyncExternalStore(
    directory === undefined ? NOOP_SUBSCRIBE : directory.subscribe,
    directory === undefined ? () => null : directory.getSnapshot,
  )

  const open = panel.open && panel.sessionId === sessionId
  if (!prefs.enabled || sessionId === undefined) return null

  const toggle = (): void => {
    panelStore.set(open ? { open: false, sessionId: null } : { open: true, sessionId: sessionId ?? null })
  }

  const modelLabel = snapshot?.current === null || snapshot === null
    ? t('chip.selectModel')
    : (() => {
      const reasoning = currentReasoning(snapshot)
      const effortId = effectiveEffortId(snapshot)
      const label = effortId === undefined ? undefined : (effortLabel(snapshot, effortId) ?? effortId)
      if (reasoning === undefined) return snapshot.current?.model ?? t('chip.selectModel')
      const modelName = snapshot.current?.model ?? t('chip.selectModel')
      return label === undefined ? modelName : `${modelName} · ${label}`
    })()

  return (
    <div ref={rootRef} data-sm-chip>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t('chip.aria', { sol: prefs.strength.toFixed(1), effort: modelLabel })}
        onClick={toggle}
      >
        <BoltGlyph size={14} />
        <span className="dsh-strength-meter-chip-sol">{prefs.strength.toFixed(1)} Sol</span>
        <span className="dsh-strength-meter-chip-label">{modelLabel}</span>
        <IconChevronDownOutline14 className={`dsh-strength-meter-chip-chev${open ? ' open' : ''}`} />
      </button>
      {open && (
        <StrengthPanel
          sessionId={sessionId}
          directory={directory}
          t={t}
        />
      )}
    </div>
  )
}
