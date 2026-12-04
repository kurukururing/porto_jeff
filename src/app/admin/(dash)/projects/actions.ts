'use server'

import { revalidatePath, updateTag } from 'next/cache'
import { z } from 'zod'
import { requireAdmin } from '@/lib/auth'
import { TAGS } from '@/lib/content/tags'
import { projectFromForm, projectSchema } from '@/lib/schemas/project'
import { createServerClient } from '@/lib/supabase/server'

export type ProjectResult = { ok: true } | { ok: false; fieldErrors: Record<string, string[]>; formError?: string }

// updateTag (not revalidateTag): read-your-writes, so public pages reflect the change on the next request.
function invalidate() {
  updateTag(TAGS.projects)
  revalidatePath('/[locale]/projects/[slug]', 'page')
}

const fail = (formError: string): ProjectResult => ({ ok: false, fieldErrors: {}, formError })

async function save(id: string | null, fd: FormData): Promise<ProjectResult> {
  await requireAdmin()
  const supabase = await createServerClient()
  const raw = projectFromForm(fd)
  // cover_url is not editable here (Task 14); take it from the DB so cover_alt validation matches it.
  if (id) {
    const { data } = await supabase.from('projects').select('cover_url').eq('id', id).maybeSingle()
    raw.cover_url = data?.cover_url ?? undefined
  } else delete raw.cover_url
  const parsed = projectSchema.safeParse(raw)
  if (!parsed.success) return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors as Record<string, string[]> }
  const { skill_ids, ...row } = parsed.data
  delete row.cover_url // not editable here

  const res = id
    ? await supabase.from('projects').update(row).eq('id', id).select('id').single()
    : await supabase.from('projects').insert(row).select('id').single()
  if (res.error) {
    if (res.error.code === '23505') return { ok: false, fieldErrors: { slug: ['Slug sudah dipakai'] } }
    return fail(`Gagal menyimpan: ${res.error.message}`)
  }
  // shortcut: skills are replaced in two calls, not one transaction; use an RPC if partial failure matters.
  const pid = res.data.id
  const del = await supabase.from('project_skills').delete().eq('project_id', pid)
  if (del.error) return fail(`Gagal menyimpan skill: ${del.error.message}`)
  if (skill_ids.length) {
    const ins = await supabase.from('project_skills').insert(skill_ids.map((skill_id) => ({ project_id: pid, skill_id })))
    if (ins.error) return fail(`Gagal menyimpan skill: ${ins.error.message}`)
  }
  invalidate()
  return { ok: true }
}

export async function createProject(_: ProjectResult | null, fd: FormData) {
  return save(null, fd)
}

export async function updateProject(id: string, _: ProjectResult | null, fd: FormData) {
  return save(id, fd)
}

export async function deleteProject(id: string): Promise<ProjectResult> {
  await requireAdmin()
  const { error } = await (await createServerClient()).from('projects').delete().eq('id', id)
  if (error) return fail(`Gagal menghapus: ${error.message}`)
  invalidate()
  return { ok: true }
}

export async function setFeatured(id: string, featured: boolean): Promise<ProjectResult> {
  await requireAdmin()
  const { error } = await (await createServerClient()).from('projects').update({ featured }).eq('id', id)
  if (error) return fail(`Gagal memperbarui: ${error.message}`)
  invalidate()
  return { ok: true }
}

/** ids in desired order; sort_order = position. */
export async function reorderProjects(ids: string[]): Promise<ProjectResult> {
  await requireAdmin()
  if (!z.array(z.string().uuid()).safeParse(ids).success) return fail('Daftar tidak valid')
  const supabase = await createServerClient()
  const results = await Promise.all(ids.map((id, i) => supabase.from('projects').update({ sort_order: i }).eq('id', id)))
  const err = results.find((r) => r.error)?.error
  if (err) return fail(`Gagal mengurutkan: ${err.message}`)
  invalidate()
  return { ok: true }
}
