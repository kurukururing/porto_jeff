import { Eye, FolderKanban, ImageIcon, PencilLine, Plus } from 'lucide-react'
import Link from 'next/link'
import { ConfirmDelete } from '@/components/admin/ConfirmDelete'
import { ProjectRowControls } from '@/components/admin/ProjectRowControls'
import { EmptyState, PageHeader, Panel, StatusBadge } from '@/components/admin/ui'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { getAdminProjects } from '@/lib/admin-projects'
import { PROJECT_CATEGORY } from '@/lib/site'
import { deleteProject } from './actions'

// Admin data is per-request (session cookies): no shareable shell, so allow a blocking route.
export const instant = false

export default async function ProjectsPage() {
  const projects = await getAdminProjects()
  const ids = projects.map((p) => p.id)
  const published = projects.filter((p) => p.status === 'published').length
  return (
    <>
      <PageHeader label="Konten · Karya" title="Project" description={`${projects.length} project · ${published} published · ${projects.length - published} draft. Featured tampil lebih dulu; urutan bisa digeser dalam kelompoknya.`}>
        <Button asChild>
          <Link href="/admin/projects/new">
            <Plus aria-hidden /> Tambah project
          </Link>
        </Button>
      </PageHeader>
      <Panel>
        {projects.length === 0 ? (
          <EmptyState icon={FolderKanban} title="Belum ada project">
            Tambahkan project pertama; simpan sebagai draft dulu, terbitkan saat siap.
          </EmptyState>
        ) : (
          <Table className="admin-table-wide">
            <TableHeader>
              <TableRow>
                <TableHead>Judul</TableHead>
                <TableHead className="hidden lg:table-cell">Tipe</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Featured / urutan</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map((p, i) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="hidden h-11 w-16 shrink-0 place-items-center sm:grid overflow-hidden rounded-input border border-border bg-muted text-muted-foreground">
                        {p.cover_url ? (
                          // eslint-disable-next-line @next/next/no-img-element -- admin thumbnail of a remote storage URL
                          <img src={p.cover_url} alt="" className="size-full object-cover" />
                        ) : (
                          <ImageIcon className="size-4" aria-hidden />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="max-w-[16rem] truncate font-medium">{p.title_id}</div>
                        <div className="font-mono text-xs text-muted-foreground">
                          {p.slug}
                          {p.year ? ` · ${p.year}` : ''}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground lg:table-cell">{PROJECT_CATEGORY[p.type]}</TableCell>
                  <TableCell>
                    <StatusBadge tone={p.status === 'published' ? 'success' : 'warning'}>{p.status === 'published' ? 'Published' : 'Draft'}</StatusBadge>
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
                    <div className="flex items-center justify-end gap-1.5">
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/admin/projects/${p.id}/preview`}>
                          <Eye aria-hidden /> Preview
                        </Link>
                      </Button>
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/admin/projects/${p.id}`}>
                          <PencilLine aria-hidden /> Edit
                        </Link>
                      </Button>
                      <ConfirmDelete title={p.title_id} action={deleteProject.bind(null, p.id)} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Panel>
    </>
  )
}
