import { notFound } from 'next/navigation'
import { ImageUpload } from '@/components/admin/ImageUpload'
import { ProjectForm } from '@/components/admin/ProjectForm'
import { ProjectImagesEditor } from '@/components/admin/ProjectImagesEditor'
import { ProjectSectionsEditor } from '@/components/admin/ProjectSectionsEditor'
import { getAdminProjectDetail, getAdminSkills } from '@/lib/admin-projects'
import { setProjectCover, updateProject } from '../actions'

// Admin data is per-request (session cookies): no shareable shell, so allow a blocking route.
export const instant = false

export default async function EditProjectPage({ params }: PageProps<'/admin/projects/[id]'>) {
  const { id } = await params
  const [skills, p] = await Promise.all([getAdminSkills(), getAdminProjectDetail(id)])
  if (!p) notFound()
  return (
    <div className="grid gap-6">
      <h1 className="font-display text-h2 italic">Edit project</h1>
      <ProjectForm action={updateProject.bind(null, id)} skills={skills} project={p} skillIds={p.skill_ids} />
      <section className="grid gap-4">
        <h2 className="text-lg font-medium">Cover</h2>
        <ImageUpload label="Cover" action={setProjectCover.bind(null, id)} currentUrl={p.cover_url} currentAlt={p.cover_alt} />
      </section>
      <section className="grid gap-4">
        <h2 className="text-lg font-medium">Galeri</h2>
        <ProjectImagesEditor projectId={id} images={p.images} />
      </section>
      <section className="grid gap-4">
        <h2 className="text-lg font-medium">Studi kasus</h2>
        <ProjectSectionsEditor projectId={id} sections={p.sections} />
      </section>
    </div>
  )
}
