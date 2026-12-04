import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'

// Recovery link lands here with ?code=; exchange it for a session cookie, then /admin/reset shows the new-password form.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')
  if (code) await (await createServerClient()).auth.exchangeCodeForSession(code)
  return NextResponse.redirect(new URL('/admin/reset', request.url))
}
