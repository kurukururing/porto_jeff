'use server'

import { revalidatePath } from 'next/cache'
import { type ActionResult, fail, uuid } from '@/lib/action-result'
import { requireAdmin } from '@/lib/auth'
import { createServerClient } from '@/lib/supabase/server'

const refresh = () => revalidatePath('/admin', 'layout') // list, dashboard count and nav badge

export async function markMessageRead(id: string, read: boolean): Promise<ActionResult> {
  await requireAdmin()
  if (!uuid.safeParse(id).success) return fail('ID tidak valid')
  const { error } = await (await createServerClient()).from('messages').update({ is_read: read }).eq('id', id)
  if (error) return fail(`Gagal memperbarui: ${error.message}`)
  refresh()
  return { ok: true }
}

export async function deleteMessage(id: string): Promise<ActionResult> {
  await requireAdmin()
  if (!uuid.safeParse(id).success) return fail('ID tidak valid')
  const { error } = await (await createServerClient()).from('messages').delete().eq('id', id)
  if (error) return fail(`Gagal menghapus: ${error.message}`)
  refresh()
  return { ok: true }
}
