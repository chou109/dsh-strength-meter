/**
 * Shared formatting helpers for the usage-stats page.
 */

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
