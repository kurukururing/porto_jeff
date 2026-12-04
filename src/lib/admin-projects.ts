import { io } from 'next/cache'
import { createServerClient } from '@/lib/supabase/server'
import type { ProjectDetail } from '@/lib/content/projects'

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

export async function getAdminProject(id: string) {
  await io() // supabase-js reads Date.now(); keep it out of prerender
  const { data, error } = await (await createServerClient())
    .from('projects')
    .select('*, project_skills(skill_id)')
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function getAdminSkills() {
  await io() // supabase-js reads Date.now(); keep it out of prerender
  const { data, error } = await (await createServerClient()).from('skills').select('id, name').order('category').order('sort_order')
  if (error) throw error
  return data
}

/** Same shape as the public getProjectBySlug, minus the published filter. */
export async function getAdminProjectDetail(id: string): Promise<ProjectDetail | null> {
  await io() // supabase-js reads Date.now(); keep it out of prerender
  const { data, error } = await (await createServerClient())
    .from('projects')
    .select('*, project_skills(skills(name)), project_sections(*), project_images(*)')
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  if (!data) return null
  const { project_skills, project_sections, project_images, ...p } = data
  return {
    ...p,
    skills: project_skills.flatMap((ps) => (ps.skills ? [ps.skills] : [])),
    has_case_study: project_sections.length > 0,
    sections: project_sections,
    images: [...project_images].sort((a, b) => a.sort_order - b.sort_order),
  }
}
