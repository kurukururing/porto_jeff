import { Award, ExternalLink } from 'lucide-react'
import { io } from 'next/cache'
import { ConfirmDelete } from '@/components/admin/ConfirmDelete'
import { EntityDialog, type FieldDef } from '@/components/admin/EntityForm'
import { ImageUpload } from '@/components/admin/ImageUpload'
import { EmptyState, PageHeader, Panel, StatusBadge } from '@/components/admin/ui'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { Credential } from '@/lib/content/credentials'
import { createServerClient } from '@/lib/supabase/server'
import { deleteCredential, saveCredential, setCredentialImage } from './actions'

// Admin data is per-request (session cookies): no shareable shell, so allow a blocking route.
export const instant = false

const KIND = { certificate: 'Sertifikat', achievement: 'Prestasi' } as const

const fields = (c?: Credential): FieldDef[] => [
  { name: 'kind', label: 'Jenis', type: 'select', value: c?.kind, options: Object.entries(KIND).map(([value, label]) => ({ value, label })) },
  { name: 'title', label: 'Judul', value: c?.title },
  { name: 'issuer', label: 'Penerbit', value: c?.issuer },
  { name: 'date', label: 'Tanggal', type: 'date', value: c?.date },
  { name: 'verify_url', label: 'URL verifikasi', type: 'url', value: c?.verify_url, hint: 'https:// atau kosong' },
  { name: 'sort_order', label: 'Urutan', type: 'number', value: c?.sort_order ?? 0 },
]

export default async function CredentialsPage() {
  await io() // supabase-js reads Date.now(); keep it out of prerender
  const { data, error } = await (await createServerClient()).from('credentials').select('*').order('sort_order').order('date', { ascending: false })
  if (error) throw error
  return (
    <>
      <PageHeader label="Konten · Bukti" title="Sertifikat & prestasi" description={`${data.length} entri. Gambar diunggah dari dialog Edit.`}>
        <EntityDialog title="Tambah sertifikat" trigger="Tambah sertifikat" fields={fields()} action={saveCredential.bind(null, null)} />
      </PageHeader>
      <Panel>
        {data.length === 0 ? (
          <EmptyState icon={Award} title="Belum ada sertifikat">
            Situs menampilkan placeholder sampai ada entri pertama.
          </EmptyState>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Judul</TableHead>
                <TableHead className="hidden sm:table-cell">Jenis</TableHead>
                <TableHead className="hidden md:table-cell">Tanggal</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-input border border-border bg-muted text-muted-foreground">
                        {c.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element -- admin thumbnail of a remote storage URL
                          <img src={c.image_url} alt="" className="size-full object-cover" />
                        ) : (
                          <Award className="size-4" aria-hidden />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex max-w-[18rem] items-center gap-1.5 font-medium">
                          <span className="truncate">{c.title}</span>
                          {c.verify_url && (
                            <a href={c.verify_url} target="_blank" rel="noreferrer" aria-label={`Verifikasi ${c.title}`} className="shrink-0 rounded text-muted-foreground hover:text-brand-text focus-visible:outline-2 focus-visible:outline-ring">
                              <ExternalLink className="size-3.5" aria-hidden />
                            </a>
                          )}
                        </div>
                        <div className="max-w-[18rem] truncate text-sm text-muted-foreground">{c.issuer}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <StatusBadge tone={c.kind === 'achievement' ? 'success' : 'primary'}>{KIND[c.kind]}</StatusBadge>
                  </TableCell>
                  <TableCell className="hidden font-mono text-xs text-muted-foreground md:table-cell">{c.date ?? '—'}</TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1.5">
                      <EntityDialog edit title={`Edit ${c.title}`} trigger="Edit" triggerLabel={`Edit ${c.title}`} fields={fields(c)} action={saveCredential.bind(null, c.id)}>
                        <ImageUpload label="Gambar" action={setCredentialImage.bind(null, c.id)} currentUrl={c.image_url} currentAlt={c.image_alt} />
                      </EntityDialog>
                      <ConfirmDelete noun="sertifikat" title={c.title} detail="beserta gambarnya" action={deleteCredential.bind(null, c.id)} />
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
