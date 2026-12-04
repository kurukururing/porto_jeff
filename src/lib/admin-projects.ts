import { io } from 'next/cache'
import { createServerClient } from '@/lib/supabase/server'
import { DETAIL_SELECT, type ProjectDetail, type RawDetail, toDetail } from '@/lib/content/projects'

/** Admin reads use the session client, so drafts are visible (RLS admin policy). */
export async function getAdminProjects() {
  await io() // supabase-js reads Date.now(); keep it out of prerender
  const { data, error } = await (await createServerClient())
    .from('projects')
    .select('*')
    .order('featured', { ascending: false })
    .order('sort_order')
    .order('year', { ascending: false })
  if (error) throw error
  return data
}

export async function getAdminSkills() {
  await io() // supabase-js reads Date.now(); keep it out of prerender
  const { data, error } = await (await createServerClient()).from('skills').select('id, name').order('category').order('sort_order')
  if (error) throw error
  return data
}

/** Same shape as the public getProjectBySlug, minus the published filter, plus the project's skill ids. */
export async function getAdminProjectDetail(id: string): Promise<(ProjectDetail & { skill_ids: string[] }) | null> {
  await io() // supabase-js reads Date.now(); keep it out of prerender
  const { data, error } = await (await createServerClient())
    .from('projects')
    .select(DETAIL_SELECT.replace('project_skills(', 'project_skills(skill_id, '))
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  if (!data) return null
  const raw = data as unknown as Omit<RawDetail, 'project_skills'> & { project_skills: { skill_id: string; skills: { name: string } | null }[] }
  return { ...toDetail(raw), skill_ids: raw.project_skills.map((ps) => ps.skill_id) }
}
