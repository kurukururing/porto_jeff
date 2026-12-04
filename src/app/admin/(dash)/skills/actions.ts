'use server'

import { updateTag } from 'next/cache'
import { type ActionResult, fail, uuid } from '@/lib/action-result'
import { requireAdmin } from '@/lib/auth'
import { TAGS } from '@/lib/content/tags'
import { skillSchema } from '@/lib/schemas/skill'
import { saveRow } from '@/lib/save-row'
import { createServerClient } from '@/lib/supabase/server'

export async function saveSkill(id: string | null, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  // projects tag too: project cards show skill names
  return saveRow('skills', skillSchema, [TAGS.skills, TAGS.projects], id, fd, { name: ['Nama skill sudah ada'] })
}

// project_skills rows go with it (on delete cascade), so projects lose this skill.
export async function deleteSkill(id: string): Promise<ActionResult> {
  await requireAdmin()
  if (!uuid.safeParse(id).success) return fail('ID tidak valid')
  const { error } = await (await createServerClient()).from('skills').delete().eq('id', id)
  if (error) return fail(`Gagal menghapus: ${error.message}`)
  updateTag(TAGS.skills)
  updateTag(TAGS.projects) // project cards list their skills
  return { ok: true }
}
