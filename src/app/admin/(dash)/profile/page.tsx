import { io } from 'next/cache'
import { CvUpload } from '@/components/admin/CvUpload'
import { EntityForm, type FieldDef } from '@/components/admin/EntityForm'
import { ImageUpload } from '@/components/admin/ImageUpload'
import { PageHeader, Panel } from '@/components/admin/ui'
import type { ProfileSocials, ProfileStat } from '@/lib/content/profile'
import { createServerClient } from '@/lib/supabase/server'
import { saveProfile, setProfileCv, setProfilePhoto } from './actions'

// Admin data is per-request (session cookies): no shareable shell, so allow a blocking route.
export const instant = false

export default async function ProfilePage() {
  await io() // supabase-js reads Date.now(); keep it out of prerender
  const { data: p, error } = await (await createServerClient()).from('profile').select('*').eq('id', 1).maybeSingle()
  if (error) throw error
  // a fresh DB has no row yet: render an empty form, saveProfile creates it
  const socials = (p?.socials ?? {}) as ProfileSocials
  const stats = (p?.stats ?? []) as ProfileStat[]
  const fields: FieldDef[] = [
    { group: 'Identitas', name: 'name', label: 'Nama', value: p?.name },
    { group: 'Identitas', name: 'campus', label: 'Kampus', value: p?.campus },
    { group: 'Identitas', name: 'roles_id', label: 'Peran (ID)', value: p?.roles_id },
    { group: 'Identitas', name: 'roles_en', label: 'Peran (EN)', value: p?.roles_en },
    { group: 'Bio', name: 'bio_id', label: 'Bio (ID)', type: 'textarea', value: p?.bio_id },
    { group: 'Bio', name: 'bio_en', label: 'Bio (EN)', type: 'textarea', value: p?.bio_en },
    { group: 'Kontak & sosial', name: 'email', label: 'Email', type: 'email', value: p?.email },
    { group: 'Kontak & sosial', name: 'whatsapp', label: 'WhatsApp', value: p?.whatsapp, hint: 'Format 62xxxxxxxxxx, kosong untuk menyembunyikan' },
    ...(['github', 'linkedin', 'instagram'] as const).map((k): FieldDef => ({ group: 'Kontak & sosial', name: `social_${k}`, label: `URL ${k}`, type: 'url', value: socials[k], wide: k === 'instagram' })),
    ...[0, 1, 2].flatMap((i): FieldDef[] => [
      { group: 'Statistik', name: `stat${i + 1}_value`, label: `Statistik ${i + 1}: nilai`, value: stats[i]?.value, wide: true },
      { group: 'Statistik', name: `stat${i + 1}_label_id`, label: `Statistik ${i + 1}: label (ID)`, value: stats[i]?.label_id },
      { group: 'Statistik', name: `stat${i + 1}_label_en`, label: `Statistik ${i + 1}: label (EN)`, value: stats[i]?.label_en },
    ]),
  ]
  return (
    <>
      <PageHeader label="Identitas · Tentang saya" title="Profil" description="Data yang mengisi hero, About, kontak, dan tombol unduh CV di situs publik." />
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_20rem]">
        <EntityForm fields={fields} action={saveProfile} savedMessage="Profil tersimpan" />
        <div className="grid gap-6 xl:sticky xl:top-8">
          <Panel title="Foto" label="Media" description="JPG, PNG, WebP atau AVIF, maks 2 MB.">
            <div className="p-5">
              <ImageUpload label="Foto" action={setProfilePhoto} currentUrl={p?.photo_url} currentAlt={p?.photo_alt} />
            </div>
          </Panel>
          <Panel title="CV" label="Dokumen">
            <div className="p-5">
              <CvUpload action={setProfileCv} currentUrl={p?.cv_url} />
            </div>
          </Panel>
        </div>
      </div>
    </>
  )
}
