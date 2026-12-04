import { Suspense } from 'react'
import { io } from 'next/cache'
import { AdminShell } from '@/components/admin/AdminShell'
import { requireAdmin } from '@/lib/auth'
import { createServerClient } from '@/lib/supabase/server'

async function Shell({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin()
  await io() // supabase-js reads Date.now()
  const { count } = await (await createServerClient()).from('messages').select('*', { count: 'exact', head: true }).eq('is_read', false)
  return (
    <AdminShell unread={count ?? 0} email={user.email ?? ''}>
      {children}
    </AdminShell>
  )
}

export default function DashLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense>
      <Shell>{children}</Shell>
    </Suspense>
  )
}
