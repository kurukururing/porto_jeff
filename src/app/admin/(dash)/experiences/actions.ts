'use server'

import { updateTag } from 'next/cache'
import { type ActionResult, fail, uuid } from '@/lib/action-result'
import { requireAdmin } from '@/lib/auth'
import { TAGS } from '@/lib/content/tags'
import { experienceSchema } from '@/lib/schemas/experience'
import { saveRow } from '@/lib/save-row'
import { createServerClient } from '@/lib/supabase/server'

export async function saveExperience(id: string | null, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return saveRow('experiences', experienceSchema, [TAGS.experiences], id, fd)
}

export async function deleteExperience(id: string): Promise<ActionResult> {
  await requireAdmin()
  if (!uuid.safeParse(id).success) return fail('ID tidak valid')
  const { error } = await (await createServerClient()).from('experiences').delete().eq('id', id)
  if (error) return fail(`Gagal menghapus: ${error.message}`)
  updateTag(TAGS.experiences)
  return { ok: true }
}
