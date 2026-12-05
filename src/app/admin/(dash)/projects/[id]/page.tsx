import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ImageUpload } from '@/components/admin/ImageUpload'
import { ProjectForm } from '@/components/admin/ProjectForm'
import { ProjectImagesEditor } from '@/components/admin/ProjectImagesEditor'
import { ProjectSectionsEditor } from '@/components/admin/ProjectSectionsEditor'
import { PageHeader, Panel, StatusBadge } from '@/components/admin/ui'
import { Button } from '@/components/ui/button'
import { getAdminProjectDetail, getAdminSkills } from '@/lib/admin-projects'
import { setProjectCover, updateProject } from '../actions'

// Admin data is per-request (session cookies): no shareable shell, so allow a blocking route.
export const instant = false

export default async function EditProjectPage({ params }: PageProps<'/admin/projects/[id]'>) {
  const { id } = await params
  const [skills, p] = await Promise.all([getAdminSkills(), getAdminProjectDetail(id)])
  if (!p) notFound()
  return (
    <>
      <PageHeader
        label={`Project · ${p.slug}`}
        title="Edit project"
        description={
          <span className="flex flex-wrap items-center gap-2">
            <StatusBadge tone={p.status === 'published' ? 'success' : 'warning'}>{p.status === 'published' ? 'Published' : 'Draft'}</StatusBadge>
            <span className="text-foreground">{p.title_id}</span>
          </span>
        }
      >
        <Button asChild variant="ghost">
          <Link href="/admin/projects">
            <ArrowLeft aria-hidden /> Semua project
          </Link>
        </Button>
      </PageHeader>
      <ProjectForm action={updateProject.bind(null, id)} skills={skills} project={p} skillIds={p.skill_ids} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Panel title="Cover" label="05 · Media" description="Gambar utama di kartu dan halaman detail. 16:10, maks 2 MB.">
          <div className="p-5 sm:p-6">
            <ImageUpload label="Cover" action={setProjectCover.bind(null, id)} currentUrl={p.cover_url} currentAlt={p.cover_alt} />
          </div>
        </Panel>
        <Panel title="Galeri" label="06 · Media" description="Urutan di sini sama dengan urutan di halaman detail.">
          <div className="p-5 sm:p-6">
            <ProjectImagesEditor projectId={id} images={p.images} />
          </div>
        </Panel>
      </div>
      <Panel title="Studi kasus" label="07 · Narasi" description="Bagian yang kosong tidak ditampilkan di situs.">
        <div className="p-5 sm:p-6">
          <ProjectSectionsEditor projectId={id} sections={p.sections} />
        </div>
      </Panel>
    </>
  )
}
