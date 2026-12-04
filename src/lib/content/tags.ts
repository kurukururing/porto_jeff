export const TAGS = {
  profile: 'profile',
  projects: 'projects',
  skills: 'skills',
  experiences: 'experiences',
  credentials: 'credentials',
} as const

/** Public content freshness fallback (PRD US-012: ≤ 60 s); admin saves also revalidate by tag. */
export const CONTENT_LIFE = { stale: 60, revalidate: 60 } as const
