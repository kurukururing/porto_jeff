'use server'

import { updateTag } from 'next/cache'
import { z } from 'zod'
import { requireAdmin } from '@/lib/auth'
import { TAGS } from '@/lib/content/tags'
import { experienceSchema } from '@/lib/schemas/experience'
import { createServerClient } from '@/lib/supabase/server'
import type { ProjectResult } from '../projects/actions'

const fail = (formError: string): ProjectResult => ({ ok: false, fieldErrors: {}, formError })

export async function saveExperience(id: string | null, _: ProjectResult | null, fd: FormData): Promise<ProjectResult> {
  await requireAdmin()
  if (id && !z.string().uuid().safeParse(id).success) return fail('ID tidak valid')
  const parsed = experienceSchema.safeParse(Object.fromEntries(fd))
  if (!parsed.success) return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors as Record<string, string[]> }
  const supabase = await createServerClient()
  const { error } = id ? await supabase.from('experiences').update(parsed.data).eq('id', id) : await supabase.from('experiences').insert(parsed.data)
  if (error) return fail(`Gagal menyimpan: ${error.message}`)
  updateTag(TAGS.experiences)
  return { ok: true }
}

export async function deleteExperience(id: string): Promise<ProjectResult> {
  await requireAdmin()
  if (!z.string().uuid().safeParse(id).success) return fail('ID tidak valid')
  const { error } = await (await createServerClient()).from('experiences').delete().eq('id', id)
  if (error) return fail(`Gagal menghapus: ${error.message}`)
  updateTag(TAGS.experiences)
  return { ok: true }
}
