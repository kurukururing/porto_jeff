import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { ProjectForm } from '@/components/admin/ProjectForm'
import { PageHeader } from '@/components/admin/ui'
import { Button } from '@/components/ui/button'
import { getAdminSkills } from '@/lib/admin-projects'
import { createProject } from '../actions'

// Admin data is per-request (session cookies): no shareable shell, so allow a blocking route.
export const instant = false

export default async function NewProjectPage() {
  return (
    <>
      <PageHeader label="Project · Baru" title="Project baru" description="Simpan sebagai draft dulu; cover, galeri, dan studi kasus bisa ditambahkan setelah tersimpan.">
        <Button asChild variant="ghost">
          <Link href="/admin/projects">
            <ArrowLeft aria-hidden /> Semua project
          </Link>
        </Button>
      </PageHeader>
      <ProjectForm action={createProject} skills={await getAdminSkills()} />
    </>
  )
}
