import { cacheLife, cacheTag } from 'next/cache'
import type { Database } from '@/lib/supabase/database.types'
import { createPublicClient } from '@/lib/supabase/public'
import { CONTENT_LIFE, TAGS } from './tags'

export type Profile = Database['public']['Tables']['profile']['Row']
export type ProfileStat = { value: string; label_id: string; label_en?: string | null }
export type ProfileSocials = { github?: string; linkedin?: string; instagram?: string }

export async function getProfile(): Promise<Profile | null> {
  'use cache'
  cacheTag(TAGS.profile)
  cacheLife(CONTENT_LIFE)
  const { data, error } = await createPublicClient().from('profile').select('*').maybeSingle()
  if (error) throw error
  return data
}
