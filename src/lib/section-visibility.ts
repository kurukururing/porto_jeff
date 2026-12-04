export type SectionMode = 'content' | 'placeholder' | 'hidden'

export function sectionMode(isEmpty: boolean, env: string | undefined = process.env.NODE_ENV): SectionMode {
  if (!isEmpty) return 'content'
  return env === 'development' ? 'placeholder' : 'hidden'
}
