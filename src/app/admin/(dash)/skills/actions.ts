'use server'

import { updateTag } from 'next/cache'
import { z } from 'zod'
import { requireAdmin } from '@/lib/auth'
import { TAGS } from '@/lib/content/tags'
import { skillSchema } from '@/lib/schemas/skill'
import { createServerClient } from '@/lib/supabase/server'
import type { ProjectResult } from '../projects/actions'

const fail = (formError: string): ProjectResult => ({ ok: false, fieldErrors: {}, formError })

export async function saveSkill(id: string | null, _: ProjectResult | null, fd: FormData): Promise<ProjectResult> {
  await requireAdmin()
  if (id && !z.string().uuid().safeParse(id).success) return fail('ID tidak valid')
  const parsed = skillSchema.safeParse(Object.fromEntries(fd))
  if (!parsed.success) return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors as Record<string, string[]> }
  const supabase = await createServerClient()
  const { error } = id ? await supabase.from('skills').update(parsed.data).eq('id', id) : await supabase.from('skills').insert(parsed.data)
  if (error) return error.code === '23505' ? { ok: false, fieldErrors: { name: ['Nama skill sudah ada'] } } : fail(`Gagal menyimpan: ${error.message}`)
  updateTag(TAGS.skills)
  updateTag(TAGS.projects) // project cards show skill names
  return { ok: true }
}

// project_skills rows go with it (on delete cascade), so projects lose this skill.
export async function deleteSkill(id: string): Promise<ProjectResult> {
  await requireAdmin()
  if (!z.string().uuid().safeParse(id).success) return fail('ID tidak valid')
  const { error } = await (await createServerClient()).from('skills').delete().eq('id', id)
  if (error) return fail(`Gagal menghapus: ${error.message}`)
  updateTag(TAGS.skills)
  updateTag(TAGS.projects) // project cards list their skills
  return { ok: true }
}
