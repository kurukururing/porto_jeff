'use server'

import { revalidatePath, updateTag } from 'next/cache'
import { z } from 'zod'
import { requireAdmin } from '@/lib/auth'
import { TAGS } from '@/lib/content/tags'
import { projectFromForm, projectSchema } from '@/lib/schemas/project'
import { SECTION_ORDER } from '@/lib/content/projects'
import { createServerClient } from '@/lib/supabase/server'
import { removeUploads, uploadFile } from '@/lib/upload'

export type ProjectResult = { ok: true } | { ok: false; fieldErrors: Record<string, string[]>; formError?: string }

// updateTag (not revalidateTag): read-your-writes, so public pages reflect the change on the next request.
function invalidate() {
  updateTag(TAGS.projects)
  revalidatePath('/[locale]/projects/[slug]', 'page')
}

const uuid = z.string().uuid()
const fail = (formError: string): ProjectResult => ({ ok: false, fieldErrors: {}, formError })

async function save(id: string | null, fd: FormData): Promise<ProjectResult> {
  await requireAdmin()
  const supabase = await createServerClient()
  const raw = projectFromForm(fd)
  // cover_url/cover_alt are only set by setProjectCover; take them from the DB so the cover rule matches.
  delete raw.cover_url
  delete raw.cover_alt
  if (id) {
    const { data } = await supabase.from('projects').select('cover_url, cover_alt').eq('id', id).maybeSingle()
    raw.cover_url = data?.cover_url ?? undefined
    raw.cover_alt = data?.cover_alt ?? undefined
  }
  const parsed = projectSchema.safeParse(raw)
  if (!parsed.success) return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors as Record<string, string[]> }
  const { skill_ids, ...row } = parsed.data
  delete row.cover_url
  delete (row as { cover_alt?: unknown }).cover_alt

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
  if (!uuid.safeParse(id).success) return fail('ID tidak valid')
  const supabase = await createServerClient()
  const { data: p } = await supabase.from('projects').select('cover_url, project_images(url)').eq('id', id).maybeSingle()
  const { error } = await supabase.from('projects').delete().eq('id', id)
  if (error) return fail(`Gagal menghapus: ${error.message}`)
  if (p) await removeUploads('media', [p.cover_url, ...p.project_images.map((i) => i.url)])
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

const altSchema = z.string().trim().min(1, 'Teks alt wajib diisi').max(200)

/** FormData { file, alt } -> validated upload; stores the file and returns its URL, or a field-level failure. */
async function uploadImage(fd: FormData): Promise<{ url: string; alt: string } | ProjectResult> {
  const alt = altSchema.safeParse(fd.get('alt'))
  if (!alt.success) return { ok: false, fieldErrors: { alt: [alt.error.issues[0].message] } }
  const file = fd.get('file')
  if (!(file instanceof File) || !file.size) return { ok: false, fieldErrors: { file: ['Pilih gambar'] } }
  try {
    return { url: (await uploadFile('media', file, 'image')).url, alt: alt.data }
  } catch (e) {
    return { ok: false, fieldErrors: { file: [e instanceof Error ? e.message : 'Gagal mengunggah'] } }
  }
}

export async function setProjectCover(projectId: string, _: ProjectResult | null, fd: FormData): Promise<ProjectResult> {
  await requireAdmin()
  if (!uuid.safeParse(projectId).success) return fail('ID tidak valid')
  const up = await uploadImage(fd)
  if (!('url' in up)) return up
  const supabase = await createServerClient()
  const { data: old } = await supabase.from('projects').select('cover_url').eq('id', projectId).maybeSingle()
  const { error } = await supabase.from('projects').update({ cover_url: up.url, cover_alt: up.alt }).eq('id', projectId)
  if (error) {
    await removeUploads('media', [up.url])
    return fail(`Gagal menyimpan cover: ${error.message}`)
  }
  await removeUploads('media', [old?.cover_url])
  invalidate()
  return { ok: true }
}

export async function addProjectImage(projectId: string, _: ProjectResult | null, fd: FormData): Promise<ProjectResult> {
  await requireAdmin()
  if (!uuid.safeParse(projectId).success) return fail('ID tidak valid')
  const up = await uploadImage(fd)
  if (!('url' in up)) return up
  const supabase = await createServerClient()
  const { data: last } = await supabase.from('project_images').select('sort_order').eq('project_id', projectId).order('sort_order', { ascending: false }).limit(1)
  const { error } = await supabase.from('project_images').insert({ project_id: projectId, url: up.url, alt: up.alt, sort_order: (last?.[0]?.sort_order ?? -1) + 1 })
  if (error) {
    await removeUploads('media', [up.url])
    return fail(`Gagal menyimpan gambar: ${error.message}`)
  }
  invalidate()
  return { ok: true }
}

export async function removeProjectImage(id: string): Promise<ProjectResult> {
  await requireAdmin()
  if (!uuid.safeParse(id).success) return fail('ID tidak valid')
  const supabase = await createServerClient()
  const { data, error } = await supabase.from('project_images').delete().eq('id', id).select('url').maybeSingle()
  if (error) return fail(`Gagal menghapus gambar: ${error.message}`)
  await removeUploads('media', [data?.url])
  invalidate()
  return { ok: true }
}

/** ids in desired order; sort_order = position. */
export async function reorderProjectImages(projectId: string, ids: string[]): Promise<ProjectResult> {
  await requireAdmin()
  if (!uuid.safeParse(projectId).success || !z.array(uuid).safeParse(ids).success) return fail('Daftar tidak valid')
  const supabase = await createServerClient()
  const results = await Promise.all(ids.map((id, i) => supabase.from('project_images').update({ sort_order: i }).eq('id', id).eq('project_id', projectId)))
  const err = results.find((r) => r.error)?.error
  if (err) return fail(`Gagal mengurutkan: ${err.message}`)
  invalidate()
  return { ok: true }
}

const sectionsSchema = z.array(
  z.object({ kind: z.enum(SECTION_ORDER as [string, ...string[]]), body_id: z.string().trim().max(20000), body_en: z.string().trim().max(20000) }),
)

/** Replace-all; sections with blank ID and EN bodies are not stored. */
export async function saveProjectSections(projectId: string, sections: { kind: string; body_id: string; body_en: string }[]): Promise<ProjectResult> {
  await requireAdmin()
  const parsed = sectionsSchema.safeParse(sections)
  if (!uuid.safeParse(projectId).success || !parsed.success) return fail('Data tidak valid')
  const rows = parsed.data
    .filter((s) => s.body_id || s.body_en)
    .map((s) => ({ project_id: projectId, kind: s.kind as (typeof SECTION_ORDER)[number], body_id: s.body_id, body_en: s.body_en || null, sort_order: SECTION_ORDER.indexOf(s.kind as (typeof SECTION_ORDER)[number]) }))
  const supabase = await createServerClient()
  // Insert first, then delete the old ids: a failed insert leaves the stored case study intact.
  const { data: old, error: readErr } = await supabase.from('project_sections').select('id').eq('project_id', projectId)
  if (readErr) return fail(`Gagal menyimpan: ${readErr.message}`)
  if (rows.length) {
    const ins = await supabase.from('project_sections').insert(rows)
    if (ins.error) return fail(`Gagal menyimpan: ${ins.error.message}`)
  }
  if (old.length) {
    const del = await supabase.from('project_sections').delete().in('id', old.map((o) => o.id))
    if (del.error) return fail(`Gagal menyimpan: ${del.error.message}`)
  }
  invalidate()
  return { ok: true }
}
