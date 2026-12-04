import { io } from 'next/cache'
import { ConfirmDelete } from '@/components/admin/ConfirmDelete'
import { EntityDialog, type FieldDef } from '@/components/admin/EntityForm'
import { ImageUpload } from '@/components/admin/ImageUpload'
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
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-h2 italic">Sertifikat &amp; prestasi</h1>
        <EntityDialog title="Tambah sertifikat" trigger="Tambah sertifikat" fields={fields()} action={saveCredential.bind(null, null)} />
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Judul</TableHead>
            <TableHead>Jenis</TableHead>
            <TableHead>Tanggal</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((c) => (
            <TableRow key={c.id}>
              <TableCell>
                <div className="font-medium">{c.title}</div>
                <div className="text-sm text-muted-foreground">{c.issuer}</div>
              </TableCell>
              <TableCell>{KIND[c.kind]}</TableCell>
              <TableCell className="font-mono text-label">{c.date ?? '-'}</TableCell>
              <TableCell>
                <div className="flex justify-end gap-2">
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
    </div>
  )
}
