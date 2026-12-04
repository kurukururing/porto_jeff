import { ProjectForm } from '@/components/admin/ProjectForm'
import { getAdminSkills } from '@/lib/admin-projects'
import { createProject } from '../actions'

// Admin data is per-request (session cookies): no shareable shell, so allow a blocking route.
export const instant = false

export default async function NewProjectPage() {
  return (
    <div className="grid gap-6">
      <h1 className="font-display text-h2 italic">Project baru</h1>
      <ProjectForm action={createProject} skills={await getAdminSkills()} />
    </div>
  )
}
