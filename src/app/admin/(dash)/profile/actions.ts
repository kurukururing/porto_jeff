'use server'

import { updateTag } from 'next/cache'
import { requireAdmin } from '@/lib/auth'
import { TAGS } from '@/lib/content/tags'
import { profileFromForm, profileSchema } from '@/lib/schemas/profile'
import { createServerClient } from '@/lib/supabase/server'
import { removeUploads, uploadFile, uploadImage } from '@/lib/upload'
import type { ProjectResult } from '../projects/actions'

const fail = (formError: string): ProjectResult => ({ ok: false, fieldErrors: {}, formError })

// The profile is a single row (id = 1, enforced by the schema); a fresh DB has none, so saveProfile upserts it.
export async function saveProfile(_: ProjectResult | null, fd: FormData): Promise<ProjectResult> {
  await requireAdmin()
  const parsed = profileSchema.safeParse(profileFromForm(fd))
  if (!parsed.success) {
    // nested paths map to the flat form fields: socials.github -> social_github, stats.0.value -> stat1_value
    const fieldErrors: Record<string, string[]> = {}
    for (const i of parsed.error.issues) {
      const [a, b, c] = i.path
      const key = a === 'socials' ? `social_${String(b)}` : a === 'stats' ? (typeof b === 'number' ? `stat${b + 1}_${String(c)}` : 'stats') : String(a)
      ;(fieldErrors[key] ??= []).push(i.message)
    }
    return { ok: false, fieldErrors }
  }
  const { data, error } = await (await createServerClient()).from('profile').upsert({ id: 1, ...parsed.data }, { onConflict: 'id' }).select('id')
  if (error) return fail(`Gagal menyimpan: ${error.message}`)
  if (!data?.length) return fail('Gagal menyimpan: tidak ada baris yang berubah')
  updateTag(TAGS.profile)
  return { ok: true }
}

export async function setProfilePhoto(_: ProjectResult | null, fd: FormData): Promise<ProjectResult> {
  await requireAdmin()
  const up = await uploadImage(fd)
  if (!('url' in up)) return up
  const supabase = await createServerClient()
  const { data: old } = await supabase.from('profile').select('photo_url').eq('id', 1).maybeSingle()
  const { data, error } = await supabase.from('profile').update({ photo_url: up.url, photo_alt: up.alt }).eq('id', 1).select('id')
  if (error || !data?.length) {
    await removeUploads('media', [up.url])
    return fail(`Gagal menyimpan foto: ${error?.message ?? 'simpan profil dulu'}`)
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
  const { data, error } = await supabase.from('profile').update({ cv_url: url }).eq('id', 1).select('id')
  if (error || !data?.length) {
    await removeUploads('cv', [url])
    return fail(`Gagal menyimpan CV: ${error?.message ?? 'simpan profil dulu'}`)
  }
  await removeUploads('cv', [old?.cv_url])
  updateTag(TAGS.profile)
  return { ok: true }
}
