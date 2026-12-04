import { io } from 'next/cache'
import { ConfirmDelete } from '@/components/admin/ConfirmDelete'
import { EntityDialog, type FieldDef } from '@/components/admin/EntityForm'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { Experience } from '@/lib/content/experiences'
import { createServerClient } from '@/lib/supabase/server'
import { deleteExperience, saveExperience } from './actions'

// Admin data is per-request (session cookies): no shareable shell, so allow a blocking route.
export const instant = false

const KIND = { work: 'Kerja', education: 'Pendidikan', organization: 'Organisasi' } as const

const fields = (e?: Experience): FieldDef[] => [
  { name: 'kind', label: 'Jenis', type: 'select', value: e?.kind, options: Object.entries(KIND).map(([value, label]) => ({ value, label })) },
  { name: 'org', label: 'Organisasi / institusi', value: e?.org },
  { name: 'title_id', label: 'Judul (ID)', value: e?.title_id },
  { name: 'title_en', label: 'Judul (EN)', value: e?.title_en },
  { name: 'start_date', label: 'Mulai', type: 'date', value: e?.start_date },
  { name: 'end_date', label: 'Selesai', type: 'date', value: e?.end_date, hint: 'Kosongkan bila masih berjalan (sekarang)' },
  { name: 'description_id', label: 'Deskripsi (ID)', type: 'textarea', value: e?.description_id },
  { name: 'description_en', label: 'Deskripsi (EN)', type: 'textarea', value: e?.description_en },
  { name: 'bullets_id', label: 'Poin (ID)', type: 'textarea', value: e?.bullets_id.join('\n'), hint: 'Satu poin per baris' },
  { name: 'bullets_en', label: 'Poin (EN)', type: 'textarea', value: e?.bullets_en.join('\n'), hint: 'Satu poin per baris' },
]

export default async function ExperiencesPage() {
  await io() // supabase-js reads Date.now(); keep it out of prerender
  const { data, error } = await (await createServerClient()).from('experiences').select('*').order('start_date', { ascending: false })
  if (error) throw error
  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-h2 italic">Pengalaman</h1>
        <EntityDialog title="Tambah pengalaman" trigger="Tambah pengalaman" fields={fields()} action={saveExperience.bind(null, null)} />
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Judul</TableHead>
            <TableHead>Jenis</TableHead>
            <TableHead>Periode</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((e) => (
            <TableRow key={e.id}>
              <TableCell>
                <div className="font-medium">{e.title_id}</div>
                <div className="text-sm text-muted-foreground">{e.org}</div>
              </TableCell>
              <TableCell>{KIND[e.kind]}</TableCell>
              <TableCell className="font-mono text-label">
                {e.start_date} – {e.end_date ?? 'sekarang'}
              </TableCell>
              <TableCell>
                <div className="flex justify-end gap-2">
                  <EntityDialog edit title={`Edit ${e.title_id}`} trigger="Edit" triggerLabel={`Edit ${e.title_id}`} fields={fields(e)} action={saveExperience.bind(null, e.id)} />
                  <ConfirmDelete noun="pengalaman" title={e.title_id} detail="dari portofolio" action={deleteExperience.bind(null, e.id)} />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
