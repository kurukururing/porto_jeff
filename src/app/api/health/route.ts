import { connection } from 'next/server'
import { createPublicClient } from '@/lib/supabase/public'

// Hit daily by the keep-alive workflow so the free Supabase project is not paused.
export async function GET() {
  await connection() // never prerender/cache: must touch the DB on every call
  const { error } = await createPublicClient().from('profile').select('id').limit(1)
  return Response.json({ ok: !error }, { status: error ? 503 : 200 })
}
