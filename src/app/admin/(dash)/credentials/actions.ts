'use server'

import { updateTag } from 'next/cache'
import { z } from 'zod'
import { requireAdmin } from '@/lib/auth'
import { TAGS } from '@/lib/content/tags'
import { credentialSchema } from '@/lib/schemas/credential'
import { createServerClient } from '@/lib/supabase/server'
import { removeUploads, uploadImage } from '@/lib/upload'
import type { ProjectResult } from '../projects/actions'

const uuid = z.string().uuid()
const fail = (formError: string): ProjectResult => ({ ok: false, fieldErrors: {}, formError })

export async function saveCredential(id: string | null, _: ProjectResult | null, fd: FormData): Promise<ProjectResult> {
  await requireAdmin()
  if (id && !uuid.safeParse(id).success) return fail('ID tidak valid')
  const parsed = credentialSchema.safeParse(Object.fromEntries(fd))
  if (!parsed.success) return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors as Record<string, string[]> }
  const supabase = await createServerClient()
  const { error } = id ? await supabase.from('credentials').update(parsed.data).eq('id', id) : await supabase.from('credentials').insert(parsed.data)
  if (error) return fail(`Gagal menyimpan: ${error.message}`)
  updateTag(TAGS.credentials)
  return { ok: true }
}

export async function setCredentialImage(id: string, _: ProjectResult | null, fd: FormData): Promise<ProjectResult> {
  await requireAdmin()
  if (!uuid.safeParse(id).success) return fail('ID tidak valid')
  const up = await uploadImage(fd)
  if (!('url' in up)) return up
  const supabase = await createServerClient()
  const { data: old } = await supabase.from('credentials').select('image_url').eq('id', id).maybeSingle()
  const { error } = await supabase.from('credentials').update({ image_url: up.url, image_alt: up.alt }).eq('id', id)
  if (error) {
    await removeUploads('media', [up.url])
    return fail(`Gagal menyimpan gambar: ${error.message}`)
  }
  await removeUploads('media', [old?.image_url])
  updateTag(TAGS.credentials)
  return { ok: true }
}

export async function deleteCredential(id: string): Promise<ProjectResult> {
  await requireAdmin()
  if (!uuid.safeParse(id).success) return fail('ID tidak valid')
  const { data, error } = await (await createServerClient()).from('credentials').delete().eq('id', id).select('image_url').maybeSingle()
  if (error) return fail(`Gagal menghapus: ${error.message}`)
  await removeUploads('media', [data?.image_url])
  updateTag(TAGS.credentials)
  return { ok: true }
}
