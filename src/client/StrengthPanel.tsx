/**
 * StrengthPanel — the popup above the input-bar chip.
 *
 * Simple mode: one prominent slider (0..10) that live-maps onto the current
 * model's reasoning-effort levels and calls `directory.select(...)` (debounced).
 * Advanced mode: the Model / Effort / Speed rows from the reference design,
 * each drilling into its own submenu over the shared per-session directory.
 */
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { IconChevronDownOutline14, IconChevronLeftOutline14, IconCheckOutline16, IconCloseOutline16 } from '@deepseek-ai/dsh-client-ui-primitives'
import {
  currentModel,
  currentReasoning,
  effectiveEffortId,
  effortIdAtStrength,
  effortLabel,
  speedEffortId,
  type ModelDirectoryLike,
  type DirectorySnapshot,
} from './model'
import { prefsStore, panelStore, persistPrefs, type SmPrefs } from './state'
import { BoltGlyph } from './icons'

export interface StrengthPanelInjected {
  sessionId: string | undefined
  directory: ModelDirectoryLike | undefined
}

type T = (key: string, params?: Record<string, string>) => string

interface StrengthPanelProps extends StrengthPanelInjected {
  t: T
}

type Pane = 'root' | 'model' | 'effort' | 'speed'

/** Stable no-op subscribe for the "no directory" fallback (hook rule safety). */
function NOOP_SUBSCRIBE(): () => void {
  return () => undefined
}

export function StrengthPanel({ sessionId, directory, t }: StrengthPanelProps) {
  const prefs = useSyncExternalStore(prefsStore.subscribe, prefsStore.getSnapshot)
  const [pane, setPane] = useState<Pane>('root')
  const [error, setError] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const applyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const snapshot: DirectorySnapshot | null = useSyncExternalStore(
    directory === undefined ? NOOP_SUBSCRIBE : directory.subscribe,
    directory === undefined ? () => null : directory.getSnapshot,
  )

  const setPrefs = (next: Partial<SmPrefs>): void => {
    const merged = { ...prefs, ...next }
    prefsStore.set(merged)
    persistPrefs(merged)
  }

  useEffect(() => {
    if (directory !== undefined && directory.available()) {
      directory.load().catch(() => { /* catalog failures surface in the snapshot */ })
    }
    return () => { if (applyTimer.current !== undefined) clearTimeout(applyTimer.current) }
  }, [directory])

  useEffect(() => {
    if (pane !== 'root') return
    const closeOutside = (event: MouseEvent): void => {
      if (!rootRef.current?.contains(event.target as Node)) closePanel()
    }
    document.addEventListener('mousedown', closeOutside)
    return () => document.removeEventListener('mousedown', closeOutside)
  }, [pane])

  const closePanel = (): void => {
    panelStore.set({ open: false, sessionId: null })
  }

  const applySelection = (selection: { provider: string; model: string; reasoningEffort?: string }): void => {
    if (directory === undefined) return
    directory.select(selection).catch((err: unknown) => {
      setError(err instanceof Error ? err.message : String(err))
    })
  }

  // ---- simple mode: slider ------------------------------------------------
  const reasoning = snapshot === null ? undefined : currentReasoning(snapshot)
  const current = snapshot?.current ?? null
  const model = snapshot === null ? undefined : currentModel(snapshot)
  const sol = prefs.strength.toFixed(1)
  const sliderEffortId = snapshot === null ? undefined : effortIdAtStrength(snapshot, prefs.strength)
  const sliderLabel = sliderEffortId === undefined
    ? (reasoning === undefined ? t('noEffort') : t('effort.providerDefault'))
    : (effortLabel(snapshot as DirectorySnapshot, sliderEffortId) ?? sliderEffortId)
  const sliderDisabled = reasoning === undefined || current === null

  const onSliderChange = (value: number): void => {
    setPrefs({ strength: value })
    if (applyTimer.current !== undefined) clearTimeout(applyTimer.current)
    applyTimer.current = setTimeout(() => {
      if (snapshot === null || current === null) return
      const id = effortIdAtStrength(snapshot, value)
      if (id === undefined) return
      if (snapshot.current?.reasoningEffort === id) return
      applySelection({ provider: current.provider, model: current.model, reasoningEffort: id })
    }, 250)
  }

  // ---- advanced mode ------------------------------------------------------
  const effortId = snapshot === null ? undefined : effectiveEffortId(snapshot)
  const effortText = effortId === undefined
    ? t('effort.providerDefault')
    : (effortLabel(snapshot as DirectorySnapshot, effortId) ?? effortId)

  const effortChoices = useMemo(() => {
    if (reasoning === undefined) return []
    return [
      ...(reasoning.defaultEffort === undefined
        ? [{ key: 'provider-default', effort: undefined as string | undefined, label: t('effort.providerDefault'), description: undefined as string | undefined }]
        : []),
      ...reasoning.efforts.map((e) => ({ key: e.id, effort: e.id, label: e.name, description: e.description })),
    ]
  }, [reasoning, t])

  const chooseModel = (provider: string, modelId: string): void => {
    if (snapshot === null) return
    const reasoningEffort = current?.provider === provider && current.model === modelId
      ? (current.reasoningEffort ?? currentReasoning(snapshot)?.defaultEffort)
      : (snapshot.groups.find((g) => g.id === provider)?.models.find((m) => m.id === modelId)?.reasoning?.defaultEffort)
    applySelection({ provider, model: modelId, ...(reasoningEffort === undefined ? {} : { reasoningEffort }) })
    setPane('root')
  }

  const chooseEffort = (effort: string | undefined): void => {
    if (snapshot === null || current === null) return
    if (snapshot.current?.reasoningEffort === effort) { setPane('root'); return }
    applySelection({
      provider: current.provider,
      model: current.model,
      ...(effort === undefined ? {} : { reasoningEffort: effort }),
    })
    setPane('root')
  }

  const chooseSpeed = (speed: 'fast' | 'balanced' | 'deep'): void => {
    setPrefs({ speed })
    if (snapshot === null || current === null) return
    const id = speedEffortId(snapshot, speed)
    applySelection({
      provider: current.provider,
      model: current.model,
      ...(id === undefined ? {} : { reasoningEffort: id }),
    })
    setPane('root')
  }

  const status = snapshot?.status ?? 'idle'
  const busy = status === 'loading' || status === 'selecting'

  return (
    <div ref={rootRef} className="dsh-strength-meter-panel" role="dialog" aria-label={t('panel.title')}>
      <div className="dsh-strength-meter-panel-head">
        <div className="dsh-strength-meter-panel-title">
          <BoltGlyph size={16} />
          {t('panel.title')}
        </div>
        <div className="dsh-strength-meter-seg" role="group" aria-label="mode">
          <button type="button" aria-pressed={prefs.mode === 'simple'} onClick={() => setPrefs({ mode: 'simple' })}>
            {t('panel.modeSimple')}
          </button>
          <button type="button" aria-pressed={prefs.mode === 'advanced'} onClick={() => setPrefs({ mode: 'advanced' })}>
            {t('panel.modeAdvanced')}
          </button>
        </div>
        <button type="button" className="dsh-strength-meter-close" aria-label={t('panel.close')} onClick={closePanel}>
          <IconCloseOutline16 />
        </button>
      </div>

      <div className="dsh-strength-meter-body">
        {error !== null && (
          <div className="dsh-strength-meter-card-error">{t('panel.error', { message: error })}</div>
        )}

        {prefs.mode === 'simple' ? (
          <div className="dsh-strength-meter-slider-row">
            <div className="dsh-strength-meter-slider-meta">
              <span className="dsh-strength-meter-slider-value">
                {busy ? t('panel.loading') : `${sol} Sol`}
              </span>
              <span className="dsh-strength-meter-slider-label">{sliderLabel}</span>
            </div>
            <input
              type="range"
              className="dsh-strength-meter-slider"
              min={0}
              max={10}
              step={0.5}
              value={prefs.strength}
              disabled={sliderDisabled || busy}
              aria-label={t('effort.label')}
              onChange={(e) => onSliderChange(Number(e.target.value))}
            />
            <div className="dsh-strength-meter-hint">
              {sliderDisabled ? t('noEffort') : t('mode.simple.desc')}
            </div>
          </div>
        ) : (
          <>
            <div className="dsh-strength-meter-rows">
              <button type="button" className="dsh-strength-meter-row" onClick={() => setPane('model')}>
                <span className="dsh-strength-meter-row-label">{t('model.label')}</span>
                <span className="dsh-strength-meter-row-value">{model?.name ?? t('chip.selectModel')}</span>
                <IconChevronDownOutline14 className="dsh-strength-meter-row-chev" />
              </button>
              {reasoning !== undefined && (
                <button type="button" className="dsh-strength-meter-row" onClick={() => setPane('effort')}>
                  <span className="dsh-strength-meter-row-label">{t('effort.label')}</span>
                  <span className="dsh-strength-meter-row-value">{effortText}</span>
                  <IconChevronDownOutline14 className="dsh-strength-meter-row-chev" />
                </button>
              )}
              {reasoning !== undefined && (
                <button type="button" className="dsh-strength-meter-row" onClick={() => setPane('speed')}>
                  <span className="dsh-strength-meter-row-label">{t('speed.label')}</span>
                  <span className="dsh-strength-meter-row-value">{t(`speed.${prefs.speed}`)}</span>
                  <IconChevronDownOutline14 className="dsh-strength-meter-row-chev" />
                </button>
              )}
            </div>
            <div className="dsh-strength-meter-hint">{t('mode.advanced.desc')}</div>
          </>
        )}

        {pane !== 'root' && reasoning !== undefined && (
          <Submenu title={t(pane === 'model' ? 'model.label' : pane === 'effort' ? 'effort.label' : 'speed.label')} onBack={() => setPane('root')}>
            {pane === 'model' && snapshot !== null && (
              <>
                {snapshot.groups.map((group) => (
                  <div key={group.id}>
                    <div className="dsh-strength-meter-submenu-title">{group.name}</div>
                    {group.models.map((m) => {
                      const selected = current?.provider === group.id && current.model === m.id
                      return (
                        <button
                          key={m.id}
                          type="button"
                          className="dsh-strength-meter-submenu-item"
                          onClick={() => chooseModel(group.id, m.id)}
                        >
                          <span className="dsh-strength-meter-submenu-name">{m.name}</span>
                          <span className="dsh-strength-meter-submenu-detail">{m.description ?? ''}</span>
                          {selected && <IconCheckOutline16 className="dsh-strength-meter-submenu-check" />}
                        </button>
                      )
                    })}
                  </div>
                ))}
                {snapshot.failures.map((f) => (
                  <div key={f.id} className="dsh-strength-meter-submenu-disabled">{f.name}: {f.message}</div>
                ))}
                {snapshot.groups.length === 0 && snapshot.failures.length === 0 && (
                  <div className="dsh-strength-meter-submenu-disabled">{t('panel.loading')}</div>
                )}
              </>
            )}
            {pane === 'effort' && (
              <>
                {effortChoices.map((choice) => {
                  const selected = (snapshot?.current?.reasoningEffort ?? reasoning.defaultEffort) === choice.effort
                  return (
                    <button
                      key={choice.key}
                      type="button"
                      className="dsh-strength-meter-submenu-item"
                      onClick={() => chooseEffort(choice.effort)}
                    >
                      <span className="dsh-strength-meter-submenu-name">{choice.label}</span>
                      {choice.description !== undefined && <span className="dsh-strength-meter-submenu-detail">{choice.description}</span>}
                      {selected && <IconCheckOutline16 className="dsh-strength-meter-submenu-check" />}
                    </button>
                  )
                })}
              </>
            )}
            {pane === 'speed' && (
              <>
                {(['fast', 'balanced', 'deep'] as const).map((speed) => (
                  <button
                    key={speed}
                    type="button"
                    className="dsh-strength-meter-submenu-item"
                    onClick={() => chooseSpeed(speed)}
                  >
                    <span className="dsh-strength-meter-submenu-name">{t(`speed.${speed}`)}</span>
                    <span className="dsh-strength-meter-submenu-detail">{t(`speed.${speed}.desc`)}</span>
                    {prefs.speed === speed && <IconCheckOutline16 className="dsh-strength-meter-submenu-check" />}
                  </button>
                ))}
              </>
            )}
          </Submenu>
        )}
      </div>

      <div className="dsh-strength-meter-footer">{t('footer.hint')}</div>
    </div>
  )
}

function Submenu({ title, onBack, children }: { title: string; onBack: () => void; children: React.ReactNode }) {
  return (
    <div className="dsh-strength-meter-submenu" role="menu" aria-label={title}>
      <button type="button" className="dsh-strength-meter-submenu-item" onClick={onBack}>
        <IconChevronLeftOutline14 className="dsh-strength-meter-submenu-check" />
        <span className="dsh-strength-meter-submenu-name">{title}</span>
      </button>
      {children}
    </div>
  )
}
