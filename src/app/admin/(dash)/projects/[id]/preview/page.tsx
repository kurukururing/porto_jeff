import { Eye, PencilLine } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { NextIntlClientProvider } from 'next-intl'
import { StatusBadge } from '@/components/admin/ui'
import { Button } from '@/components/ui/button'
import { ProjectDetailView } from '@/components/project/ProjectDetailView'
import { getAdminProjectDetail } from '@/lib/admin-projects'
import { requireAdmin } from '@/lib/auth'
import messages from '@/messages/id.json'

// Admin data is per-request (session cookies): no shareable shell, so allow a blocking route.
export const instant = false

export default async function PreviewPage({ params }: PageProps<'/admin/projects/[id]/preview'>) {
  await requireAdmin() // defence in depth; the (dash) layout guards too
  const { id } = await params
  const project = await getAdminProjectDetail(id)
  if (!project) notFound()
  return (
    <NextIntlClientProvider locale="id" messages={messages}>
      <div className="admin-glass sticky top-20 z-30 flex flex-wrap items-center gap-3 rounded-pill p-2 pl-4 shadow-lg md:top-4">
        <Eye className="size-4 text-brand-text" aria-hidden />
        <p role="status" className="flex flex-1 flex-wrap items-center gap-2 text-sm">
          <StatusBadge tone={project.status === 'published' ? 'success' : 'warning'}>{project.status === 'published' ? 'Published' : 'Draft'}</StatusBadge>
          <span>Preview, hanya terlihat oleh admin.</span>
        </p>
        <Button asChild variant="outline" size="sm">
          <Link href={`/admin/projects/${id}`}>
            <PencilLine aria-hidden /> Kembali ke edit
          </Link>
        </Button>
      </div>
      <ProjectDetailView project={project} all={[]} locale="id" />
    </NextIntlClientProvider>
  )
}
