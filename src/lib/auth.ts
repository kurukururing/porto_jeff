import type { User } from '@supabase/supabase-js'
import { io } from 'next/cache'
import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'

/** Admin = app_metadata.role 'admin' (user_metadata is user-editable, never trusted). */
export function isAdminUser(user: User | null): boolean {
  return user?.app_metadata?.role === 'admin'
}

/** Post-login redirect target; only same-site /admin paths, anything else falls back to /admin. */
export function safeNext(next: string | null): string {
  if (!next || !/^\/admin(\/|\?|$)/.test(next) || next.includes('\\') || next.includes('..')) return '/admin'
  return next
}

/** Call in the (dash) layout and at the start of every admin server action. */
export async function requireAdmin(): Promise<User> {
  await io() // supabase-js reads Date.now(); keep it out of the static shell
  const supabase = await createServerClient()
  const { data } = await supabase.auth.getUser()
  if (!isAdminUser(data.user)) redirect('/admin/login')
  return data.user!
}
