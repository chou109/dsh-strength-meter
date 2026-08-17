/**
 * Shared model-directory helpers for the strength UI.
 *
 * The per-session `ModelDirectory` is provided by the platform's
 * `ui-model-selection` service (`ctx.modelDirectories.directoryFor(sessionId)`).
 * It is not exported by any public package, so we consume it structurally.
 */

export interface ReasoningEffort {
  id: string
  name: string
  description?: string
}

export interface CatalogModel {
  id: string
  name: string
  description?: string
  reasoning?: { efforts: ReasoningEffort[]; defaultEffort?: string }
}

export interface ProviderGroup {
  id: string
  name: string
  models: CatalogModel[]
}

export interface DirectorySnapshot {
  current: { provider: string; model: string; reasoningEffort?: string } | null
  routable: boolean | null
  groups: ProviderGroup[]
  failures: Array<{ id: string; name: string; message: string }>
  status: 'idle' | 'loading' | 'ready' | 'selecting' | 'error'
  error: string | null
}

/** Structural shape of the platform ModelDirectory (duck-typed on purpose). */
export interface ModelDirectoryLike {
  available(): boolean
  load(): Promise<unknown>
  select(selection: { provider: string; model: string; reasoningEffort?: string }): Promise<unknown>
  subscribe(fn: () => void): () => void
  getSnapshot(): DirectorySnapshot
}

/** The reasoning metadata of the currently selected model, if any. */
export function currentReasoning(snapshot: DirectorySnapshot): { efforts: ReasoningEffort[]; defaultEffort?: string } | undefined {
  const current = snapshot.current
  if (current === null) return undefined
  for (const group of snapshot.groups) {
    if (group.id !== current.provider) continue
    const model = group.models.find((m) => m.id === current.model)
    if (model?.reasoning !== undefined) return model.reasoning
  }
  return undefined
}

/** Effective effort id: the explicit selection, else the model's default. */
export function effectiveEffortId(snapshot: DirectorySnapshot): string | undefined {
  const current = snapshot.current
  if (current === null) return undefined
  if (current.reasoningEffort !== undefined) return current.reasoningEffort
  return currentReasoning(snapshot)?.defaultEffort
}

/** The model currently selected, if present in the catalog. */
export function currentModel(snapshot: DirectorySnapshot): CatalogModel | undefined {
  const current = snapshot.current
  if (current === null) return undefined
  for (const group of snapshot.groups) {
    if (group.id !== current.provider) continue
    return group.models.find((m) => m.id === current.model)
  }
  return undefined
}

/** Map a 0..10 strength value onto a reasoning-effort id (nearest level). */
export function effortIdAtStrength(snapshot: DirectorySnapshot, strength: number): string | undefined {
  const reasoning = currentReasoning(snapshot)
  if (reasoning === undefined || reasoning.efforts.length === 0) return undefined
  const n = reasoning.efforts.length
  const index = Math.min(n - 1, Math.max(0, Math.round((strength / 10) * (n - 1))))
  return reasoning.efforts[index].id
}

/** Label of an effort id in the model's own vocabulary. */
export function effortLabel(snapshot: DirectorySnapshot, id: string | undefined): string | undefined {
  const reasoning = currentReasoning(snapshot)
  if (reasoning === undefined) return undefined
  return reasoning.efforts.find((e) => e.id === id)?.name ?? id
}

/** Speed presets → effort choice. `undefined` means "provider default". */
export type SpeedPick = (reasoning: { efforts: ReasoningEffort[]; defaultEffort?: string }) => string | undefined

export const SPEED_PRESETS: Array<{ id: 'fast' | 'balanced' | 'deep'; pick: SpeedPick }> = [
  { id: 'fast', pick: (r) => r.efforts[0]?.id },
  { id: 'balanced', pick: () => undefined },
  { id: 'deep', pick: (r) => r.efforts[r.efforts.length - 1]?.id },
]

export function speedEffortId(
  snapshot: DirectorySnapshot,
  speed: 'fast' | 'balanced' | 'deep',
): string | undefined {
  const reasoning = currentReasoning(snapshot)
  if (reasoning === undefined || reasoning.efforts.length === 0) return undefined
  const preset = SPEED_PRESETS.find((p) => p.id === speed)
  return preset === undefined ? undefined : preset.pick(reasoning)
}

/** Format a token count compactly (1.05B / 12.3M / 4,567). */
export function formatTokens(n: number): string {
  if (n >= 1e8) return `${(n / 1e8).toFixed(1).replace(/\.0$/, '')}亿`
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace(/\.0$/, '')}M`
  if (n >= 1e3) return `${(n / 1e3).toFixed(1).replace(/\.0$/, '')}K`
  return String(Math.round(n))
}

/** Format a token count in the user's locale (en: 1.05B, zh: 1.05亿). */
export function formatTokensLocale(n: number, locale: string): string {
  if (locale.startsWith('zh')) return formatTokens(n)
  if (n >= 1e9) return `${(n / 1e9).toFixed(2).replace(/\.?0+$/, '')}B`
  if (n >= 1e6) return `${(n / 1e6).toFixed(2).replace(/\.?0+$/, '')}M`
  if (n >= 1e3) return `${(n / 1e3).toFixed(1).replace(/\.0$/, '')}K`
  return String(Math.round(n))
}
