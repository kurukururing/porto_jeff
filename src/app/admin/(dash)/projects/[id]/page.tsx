import { notFound } from 'next/navigation'
import { ProjectForm } from '@/components/admin/ProjectForm'
import { getAdminProject, getAdminSkills } from '@/lib/admin-projects'
import { updateProject } from '../actions'

// Admin data is per-request (session cookies): no shareable shell, so allow a blocking route.
export const instant = false

export default async function EditProjectPage({ params }: PageProps<'/admin/projects/[id]'>) {
  const { id } = await params
  const [project, skills] = await Promise.all([getAdminProject(id), getAdminSkills()])
  if (!project) notFound()
  const { project_skills, ...p } = project
  return (
    <div className="grid gap-6">
      <h1 className="font-display text-h2 italic">Edit project</h1>
      <ProjectForm action={updateProject.bind(null, id)} skills={skills} project={p} skillIds={project_skills.map((s) => s.skill_id)} />
    </div>
  )
}
