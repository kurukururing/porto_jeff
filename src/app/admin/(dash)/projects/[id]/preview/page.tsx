import { notFound } from 'next/navigation'
import { NextIntlClientProvider } from 'next-intl'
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
      <p role="status" className="mb-4 rounded-input bg-secondary p-3 text-sm">
        Preview ({project.status}) — hanya terlihat oleh admin.
      </p>
      <ProjectDetailView project={project} all={[]} locale="id" />
    </NextIntlClientProvider>
  )
}
