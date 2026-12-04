import { createServerClient } from '@supabase/ssr'
import { type NextRequest, NextResponse } from 'next/server'
import createMiddleware from 'next-intl/middleware'
import { isAdminUser } from './lib/auth'
import { routing } from './i18n/routing'

const intl = createMiddleware(routing)
const OPEN_ADMIN = ['/admin/login', '/admin/reset']

export default async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  if (pathname !== '/admin' && !pathname.startsWith('/admin/')) return intl(request)

  let response = NextResponse.next({ request })
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
      },
    },
  })
  // getUser() validates the token with the auth server (getSession would trust the cookie)
  const { data } = await supabase.auth.getUser()

  if (!isAdminUser(data.user) && !OPEN_ADMIN.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    const login = new URL('/admin/login', request.url)
    login.searchParams.set('next', pathname + search)
    const redirect = NextResponse.redirect(login)
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c))
    return redirect
  }
  return response
}

export const config = {
  // pages only (public + admin): api, next internals, and files with an extension are skipped
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
}
