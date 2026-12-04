'use server'

import { updateTag } from 'next/cache'
import { type ActionResult, fail, uuid } from '@/lib/action-result'
import { requireAdmin } from '@/lib/auth'
import { TAGS } from '@/lib/content/tags'
import { credentialSchema } from '@/lib/schemas/credential'
import { saveRow } from '@/lib/save-row'
import { createServerClient } from '@/lib/supabase/server'
import { removeUploads, replaceImage } from '@/lib/upload'

export async function saveCredential(id: string | null, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return saveRow('credentials', credentialSchema, [TAGS.credentials], id, fd)
}

export async function setCredentialImage(id: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  await requireAdmin()
  if (!uuid.safeParse(id).success) return fail('ID tidak valid')
  const r = await replaceImage({ table: 'credentials', id, urlCol: 'image_url', altCol: 'image_alt', fd, label: 'gambar' })
  if (r.ok) updateTag(TAGS.credentials)
  return r
}

export async function deleteCredential(id: string): Promise<ActionResult> {
  await requireAdmin()
  if (!uuid.safeParse(id).success) return fail('ID tidak valid')
  const { data, error } = await (await createServerClient()).from('credentials').delete().eq('id', id).select('image_url').maybeSingle()
  if (error) return fail(`Gagal menghapus: ${error.message}`)
  await removeUploads('media', [data?.image_url])
  updateTag(TAGS.credentials)
  return { ok: true }
}
