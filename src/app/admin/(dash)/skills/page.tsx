import { io } from 'next/cache'
import { ConfirmDelete } from '@/components/admin/ConfirmDelete'
import { EntityDialog, type FieldDef } from '@/components/admin/EntityForm'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { type Skill, SKILL_CATEGORIES } from '@/lib/content/skills'
import { createServerClient } from '@/lib/supabase/server'
import { deleteSkill, saveSkill } from './actions'

// Admin data is per-request (session cookies): no shareable shell, so allow a blocking route.
export const instant = false

const LABEL = { frontend: 'Frontend', backend: 'Backend', database: 'Database', uiux: 'UI/UX', tools: 'Tools' } as const

const fields = (s?: Skill): FieldDef[] => [
  { name: 'name', label: 'Nama', value: s?.name },
  { name: 'category', label: 'Kategori', type: 'select', value: s?.category, options: SKILL_CATEGORIES.map((c) => ({ value: c, label: LABEL[c] })) },
  { name: 'sort_order', label: 'Urutan', type: 'number', value: s?.sort_order ?? 0 },
]

export default async function SkillsPage() {
  await io() // supabase-js reads Date.now(); keep it out of prerender
  const { data, error } = await (await createServerClient()).from('skills').select('*').order('category').order('sort_order')
  if (error) throw error
  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-h2 italic">Skills</h1>
        <EntityDialog title="Tambah skill" trigger="Tambah skill" fields={fields()} action={saveSkill.bind(null, null)} savedMessage="Tersimpan" />
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nama</TableHead>
            <TableHead>Kategori</TableHead>
            <TableHead>Urutan</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((s) => (
            <TableRow key={s.id}>
              <TableCell className="font-medium">{s.name}</TableCell>
              <TableCell>{LABEL[s.category]}</TableCell>
              <TableCell>{s.sort_order}</TableCell>
              <TableCell>
                <div className="flex justify-end gap-2">
                  <EntityDialog edit title={`Edit ${s.name}`} trigger="Edit" triggerLabel={`Edit ${s.name}`} fields={fields(s)} action={saveSkill.bind(null, s.id)} />
                  <ConfirmDelete noun="skill" title={s.name} detail="dan terlepas dari semua project yang memakainya" action={deleteSkill.bind(null, s.id)} />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
