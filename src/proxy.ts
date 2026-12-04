import createMiddleware from 'next-intl/middleware'
import { routing } from './i18n/routing'

export default createMiddleware(routing)

export const config = {
  // public pages only: admin, api, next internals, and files with an extension are skipped
  matcher: ['/((?!admin|api|_next|_vercel|.*\\..*).*)'],
}
