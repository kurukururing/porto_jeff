import Link from 'next/link'
import { ConfirmDelete } from '@/components/admin/ConfirmDelete'
import { ProjectRowControls } from '@/components/admin/ProjectRowControls'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { getAdminProjects } from '@/lib/admin-projects'
import { deleteProject } from './actions'

// Admin data is per-request (session cookies): no shareable shell, so allow a blocking route.
export const instant = false

export default async function ProjectsPage() {
  const projects = await getAdminProjects()
  const ids = projects.map((p) => p.id)
  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-h2 italic">Project</h1>
        <Link href="/admin/projects/new" className={buttonVariants()}>
          Tambah project
        </Link>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Judul</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Featured / urutan</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {projects.map((p, i) => (
            <TableRow key={p.id}>
              <TableCell>
                <div className="font-medium">{p.title_id}</div>
                <div className="font-mono text-label text-muted-foreground">{p.slug}</div>
              </TableCell>
              <TableCell>
                <Badge variant={p.status === 'published' ? 'default' : 'secondary'}>{p.status === 'published' ? 'Published' : 'Draft'}</Badge>
              </TableCell>
              <TableCell>
                <ProjectRowControls
                  id={p.id}
                  title={p.title_id}
                  featured={p.featured}
                  ids={ids}
                  canUp={i > 0 && projects[i - 1].featured === p.featured}
                  canDown={i < projects.length - 1 && projects[i + 1].featured === p.featured}
                />
              </TableCell>
              <TableCell>
                <div className="flex justify-end gap-2">
                  <Link href={`/admin/projects/${p.id}/preview`} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                    Preview
                  </Link>
                  <Link href={`/admin/projects/${p.id}`} className={buttonVariants({ variant: 'secondary', size: 'sm' })}>
                    Edit
                  </Link>
                  <ConfirmDelete title={p.title_id} action={deleteProject.bind(null, p.id)} />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
