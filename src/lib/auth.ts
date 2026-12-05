import type { JwtPayload, User } from '@supabase/supabase-js'
import { io } from 'next/cache'
import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'

/** Admin = app_metadata.role 'admin' (user_metadata is user-editable, never trusted). */
export function isAdminUser(user: Pick<User | JwtPayload, 'app_metadata'> | null | undefined): boolean {
  return user?.app_metadata?.role === 'admin'
}

/** Post-login redirect target; only same-site /admin paths, anything else falls back to /admin. */
export function safeNext(next: string | null): string {
  if (!next || !/^\/admin(\/|\?|$)/.test(next) || next.includes('\\') || next.includes('..')) return '/admin'
  return next
}

/**
 * Call in the (dash) layout and at the start of every admin server action. getClaims verifies the JWT
 * signature (locally via JWKS for asymmetric keys, else via the auth server), so no second auth round-trip
 * after the proxy. A role revoked mid-session is caught by the proxy's getUser(), which runs on every
 * admin page request and server action POST; the claims here only lag until the token expires.
 */
export async function requireAdmin(): Promise<JwtPayload> {
  await io() // supabase-js reads Date.now(); keep it out of the static shell
  const supabase = await createServerClient()
  const { data } = await supabase.auth.getClaims()
  if (!isAdminUser(data?.claims)) redirect('/admin/login')
  return data!.claims
}
