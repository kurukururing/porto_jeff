export type SectionMode = 'content' | 'placeholder' | 'hidden'

// SHOW_PLACEHOLDERS=true lets a deploy preview show empty sections before real content exists (PRD FR-12 keeps them hidden otherwise).
export function sectionMode(
  isEmpty: boolean,
  env: string | undefined = process.env.NODE_ENV,
  showPlaceholders: string | undefined = process.env.SHOW_PLACEHOLDERS,
): SectionMode {
  if (!isEmpty) return 'content'
  return env === 'development' || showPlaceholders === 'true' ? 'placeholder' : 'hidden'
}
