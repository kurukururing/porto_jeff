import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

/** Anon client without cookies: safe inside 'use cache' scopes. RLS limits it to published content. */
export function createPublicClient() {
  return createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
