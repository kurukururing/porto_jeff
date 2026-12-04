import { createHash } from 'node:crypto'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/lib/supabase/database.types'

export const hashIp = (ip: string, salt: string) => createHash('sha256').update(`${salt}:${ip}`).digest('hex')

// shortcut: count-then-insert is not atomic, so a burst of parallel requests can slip past by a few; fine for a contact form.
export async function isRateLimited(db: SupabaseClient<Database>, ipHash: string, now = new Date()) {
  const since = new Date(now.getTime() - 10 * 60_000).toISOString()
  const { count, error } = await db
    .from('messages')
    .select('id', { count: 'exact', head: true })
    .eq('ip_hash', ipHash)
    .gt('created_at', since)
  if (error) throw error // fail closed: caller returns a server error
  return (count ?? 0) >= 3
}
