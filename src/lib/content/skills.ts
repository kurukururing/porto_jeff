import { cacheLife, cacheTag } from 'next/cache'
import type { Database } from '@/lib/supabase/database.types'
import { createPublicClient } from '@/lib/supabase/public'
import { CONTENT_LIFE, TAGS } from './tags'

export type Skill = Database['public']['Tables']['skills']['Row']
export type SkillCategory = Database['public']['Enums']['skill_category']
export const SKILL_CATEGORIES: SkillCategory[] = ['frontend', 'backend', 'database', 'uiux', 'tools']

export async function getSkills(): Promise<Skill[]> {
  'use cache'
  cacheTag(TAGS.skills)
  cacheLife(CONTENT_LIFE)
  const { data, error } = await createPublicClient().from('skills').select('*').order('category').order('sort_order')
  if (error) throw error
  return data
}
