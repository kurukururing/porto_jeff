import { Suspense } from 'react'
import { io } from 'next/cache'
import { AdminShell } from '@/components/admin/AdminShell'
import { requireAdmin } from '@/lib/auth'
import { createServerClient } from '@/lib/supabase/server'
import Loading from './loading'

async function unreadCount() {
  await io() // supabase-js reads Date.now()
  // RLS limits messages to admins, so starting this before the auth check leaks nothing
  const { count } = await (await createServerClient()).from('messages').select('*', { count: 'exact', head: true }).eq('is_read', false)
  return count ?? 0
}

async function Shell({ children }: { children: React.ReactNode }) {
  const [claims, unread] = await Promise.all([requireAdmin(), unreadCount()])
  return (
    <AdminShell unread={unread} email={claims.email ?? ''}>
      {children}
    </AdminShell>
  )
}

export default function DashLayout({ children }: { children: React.ReactNode }) {
  return (
    // first load: chrome + skeleton paint at once instead of a blank page until auth resolves
    <Suspense
      fallback={
        <AdminShell unread={0} email="">
          <Loading />
        </AdminShell>
      }
    >
      <Shell>{children}</Shell>
    </Suspense>
  )
}
