import { cacheLife, cacheTag } from 'next/cache'
import type { Database } from '@/lib/supabase/database.types'
import { createPublicClient } from '@/lib/supabase/public'
import { CONTENT_LIFE, TAGS } from './tags'

export type Experience = Database['public']['Tables']['experiences']['Row']

export async function getExperiences(): Promise<Experience[]> {
  'use cache'
  cacheTag(TAGS.experiences)
  cacheLife(CONTENT_LIFE)
  const { data, error } = await createPublicClient().from('experiences').select('*').order('start_date', { ascending: false })
  if (error) throw error
  return data
}
