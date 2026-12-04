import { createServerClient as createSsrClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from './database.types'

/** Anon client bound to the request's auth cookies (admin session). */
export async function createServerClient() {
  const store = await cookies()
  return createSsrClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options))
        } catch {
          // called from a Server Component: proxy refreshes the session instead
        }
      },
    },
  })
}
