import { cacheLife, cacheTag } from 'next/cache'
import type { Database } from '@/lib/supabase/database.types'
import { createPublicClient } from '@/lib/supabase/public'
import { CONTENT_LIFE, TAGS } from './tags'

export type Credential = Database['public']['Tables']['credentials']['Row']

export async function getCredentials(): Promise<Credential[]> {
  'use cache'
  cacheTag(TAGS.credentials)
  cacheLife(CONTENT_LIFE)
  const { data, error } = await createPublicClient().from('credentials').select('*').order('sort_order').order('date', { ascending: false })
  if (error) throw error
  return data
}
