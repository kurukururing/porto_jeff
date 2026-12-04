'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { requireAdmin } from '@/lib/auth'
import { createServerClient } from '@/lib/supabase/server'
import type { ProjectResult } from '../projects/actions'

const fail = (formError: string): ProjectResult => ({ ok: false, fieldErrors: {}, formError })
const refresh = () => revalidatePath('/admin', 'layout') // list, dashboard count and nav badge

export async function markMessageRead(id: string, read: boolean): Promise<ProjectResult> {
  await requireAdmin()
  if (!z.string().uuid().safeParse(id).success) return fail('ID tidak valid')
  const { error } = await (await createServerClient()).from('messages').update({ is_read: read }).eq('id', id)
  if (error) return fail(`Gagal memperbarui: ${error.message}`)
  refresh()
  return { ok: true }
}

export async function deleteMessage(id: string): Promise<ProjectResult> {
  await requireAdmin()
  if (!z.string().uuid().safeParse(id).success) return fail('ID tidak valid')
  const { error } = await (await createServerClient()).from('messages').delete().eq('id', id)
  if (error) return fail(`Gagal menghapus: ${error.message}`)
  refresh()
  return { ok: true }
}
