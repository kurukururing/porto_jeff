'use server'

import { updateTag } from 'next/cache'
import { z } from 'zod'
import { requireAdmin } from '@/lib/auth'
import { TAGS } from '@/lib/content/tags'
import { profileFromForm, profileSchema } from '@/lib/schemas/profile'
import { createServerClient } from '@/lib/supabase/server'
import { removeUploads, uploadFile, uploadImage } from '@/lib/upload'
import type { ProjectResult } from '../projects/actions'

const fail = (formError: string): ProjectResult => ({ ok: false, fieldErrors: {}, formError })

// The profile is a single row (id = 1, enforced by the schema): always update, never insert.
export async function saveProfile(_: ProjectResult | null, fd: FormData): Promise<ProjectResult> {
  await requireAdmin()
  const parsed = profileSchema.safeParse(profileFromForm(fd))
  if (!parsed.success) {
    const flat = z.flattenError(parsed.error).fieldErrors as Record<string, string[]>
    // surface nested socials errors on their inputs (social_github…) instead of a generic key
    const nested = Object.fromEntries(parsed.error.issues.filter((i) => i.path[0] === 'socials').map((i) => [`social_${String(i.path[1])}`, [i.message]]))
    return { ok: false, fieldErrors: { ...flat, ...nested } }
  }
  const { error } = await (await createServerClient()).from('profile').update(parsed.data).eq('id', 1)
  if (error) return fail(`Gagal menyimpan: ${error.message}`)
  updateTag(TAGS.profile)
  return { ok: true }
}

export async function setProfilePhoto(_: ProjectResult | null, fd: FormData): Promise<ProjectResult> {
  await requireAdmin()
  const up = await uploadImage(fd)
  if (!('url' in up)) return up
  const supabase = await createServerClient()
  const { data: old } = await supabase.from('profile').select('photo_url').eq('id', 1).maybeSingle()
  const { error } = await supabase.from('profile').update({ photo_url: up.url, photo_alt: up.alt }).eq('id', 1)
  if (error) {
    await removeUploads('media', [up.url])
    return fail(`Gagal menyimpan foto: ${error.message}`)
  }
  await removeUploads('media', [old?.photo_url])
  updateTag(TAGS.profile)
  return { ok: true }
}

export async function setProfileCv(_: ProjectResult | null, fd: FormData): Promise<ProjectResult> {
  await requireAdmin()
  const file = fd.get('file')
  if (!(file instanceof File) || !file.size) return { ok: false, fieldErrors: { file: ['Pilih file PDF'] } }
  let url: string
  try {
    url = (await uploadFile('cv', file, 'cv')).url
  } catch (e) {
    return { ok: false, fieldErrors: { file: [e instanceof Error ? e.message : 'Gagal mengunggah'] } }
  }
  const supabase = await createServerClient()
  const { data: old } = await supabase.from('profile').select('cv_url').eq('id', 1).maybeSingle()
  const { error } = await supabase.from('profile').update({ cv_url: url }).eq('id', 1)
  if (error) {
    await removeUploads('cv', [url])
    return fail(`Gagal menyimpan CV: ${error.message}`)
  }
  await removeUploads('cv', [old?.cv_url])
  updateTag(TAGS.profile)
  return { ok: true }
}
