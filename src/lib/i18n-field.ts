export type Locale = 'id' | 'en'

/** Read `${field}_${locale}`, falling back to `${field}_id` when blank (PRD US-007). */
export function pick<T extends object>(row: T, field: string, locale: Locale): string {
  const r = row as Record<string, unknown>
  const value = r[`${field}_${locale}`]
  if (typeof value === 'string' && value.trim()) return value
  const fallback = r[`${field}_id`]
  return typeof fallback === 'string' ? fallback : ''
}
