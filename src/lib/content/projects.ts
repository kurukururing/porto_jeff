import { cacheLife, cacheTag } from 'next/cache'
import type { Database } from '@/lib/supabase/database.types'
import { createPublicClient } from '@/lib/supabase/public'
import { CONTENT_LIFE, TAGS } from './tags'

type Row<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type SectionKind = Database['public']['Enums']['section_kind']

export const SECTION_ORDER: SectionKind[] = ['problem', 'research', 'persona', 'flow', 'wireframe', 'final', 'result', 'learning']

export type ProjectListItem = Row<'projects'> & { skills: { name: string }[]; has_case_study: boolean }
export type ProjectDetail = ProjectListItem & {
  sections: Row<'project_sections'>[]
  images: Row<'project_images'>[]
}

const LIST_SELECT = '*, project_skills(skills(name)), project_sections(id)'

export const DETAIL_SELECT = `${LIST_SELECT}, sections:project_sections(*), images:project_images(*)`

type RawList = Row<'projects'> & { project_skills: { skills: { name: string } | null }[]; project_sections: { id: string }[] }

function toListItem({ project_skills, project_sections, ...p }: RawList): ProjectListItem {
  return {
    ...p,
    skills: project_skills.flatMap((ps) => (ps.skills ? [ps.skills] : [])),
    has_case_study: project_sections.length > 0,
  }
}

export async function getProjects(): Promise<ProjectListItem[]> {
  'use cache'
  cacheTag(TAGS.projects)
  cacheLife(CONTENT_LIFE)
  const { data, error } = await createPublicClient()
    .from('projects')
    .select(LIST_SELECT)
    .eq('status', 'published')
    .order('featured', { ascending: false })
    .order('sort_order')
    .order('year', { ascending: false })
  if (error) throw error
  return (data as unknown as RawList[]).map(toListItem)
}

export async function getProjectBySlug(slug: string): Promise<ProjectDetail | null> {
  'use cache'
  cacheTag(TAGS.projects)
  cacheLife(CONTENT_LIFE)
  const { data, error } = await createPublicClient()
    .from('projects')
    .select(DETAIL_SELECT)
    .eq('status', 'published')
    .eq('slug', slug)
    .maybeSingle()
  if (error) throw error
  return data && toDetail(data as unknown as RawDetail)
}

export type RawDetail = RawList & Pick<ProjectDetail, 'sections' | 'images'>

/** Row from DETAIL_SELECT -> ProjectDetail, sections in SECTION_ORDER and images by sort_order. */
export function toDetail({ sections, images, ...rest }: RawDetail): ProjectDetail {
  return {
    ...toListItem(rest),
    sections: [...sections].sort(
      (a, b) => SECTION_ORDER.indexOf(a.kind) - SECTION_ORDER.indexOf(b.kind) || a.sort_order - b.sort_order,
    ),
    images: [...images].sort((a, b) => a.sort_order - b.sort_order),
  }
}
