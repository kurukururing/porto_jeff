'use server'

import { updateTag } from 'next/cache'
import { type ActionResult, fail } from '@/lib/action-result'
import { requireAdmin } from '@/lib/auth'
import { TAGS } from '@/lib/content/tags'
import { profileFromForm, profileSchema } from '@/lib/schemas/profile'
import { createServerClient } from '@/lib/supabase/server'
import { removeUploads, replaceImage, uploadFile } from '@/lib/upload'

// The profile is a single row (id = 1, enforced by the schema); a fresh DB has none, so saveProfile upserts it.
export async function saveProfile(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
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

export async function setProfilePhoto(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  await requireAdmin()
  const r = await replaceImage({ table: 'profile', id: 1, urlCol: 'photo_url', altCol: 'photo_alt', fd, label: 'foto', missing: 'Gagal menyimpan foto: simpan profil dulu' })
  if (r.ok) updateTag(TAGS.profile)
  return r
}

export async function setProfileCv(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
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
