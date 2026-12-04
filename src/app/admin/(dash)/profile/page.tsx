import { io } from 'next/cache'
import { CvUpload } from '@/components/admin/CvUpload'
import { EntityForm, type FieldDef } from '@/components/admin/EntityForm'
import { ImageUpload } from '@/components/admin/ImageUpload'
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
    { name: 'name', label: 'Nama', value: p?.name },
    { name: 'campus', label: 'Kampus', value: p?.campus },
    { name: 'roles_id', label: 'Peran (ID)', value: p?.roles_id },
    { name: 'roles_en', label: 'Peran (EN)', value: p?.roles_en },
    { name: 'bio_id', label: 'Bio (ID)', type: 'textarea', value: p?.bio_id },
    { name: 'bio_en', label: 'Bio (EN)', type: 'textarea', value: p?.bio_en },
    { name: 'email', label: 'Email', type: 'email', value: p?.email },
    { name: 'whatsapp', label: 'WhatsApp', value: p?.whatsapp, hint: 'Format 62xxxxxxxxxx, kosong untuk menyembunyikan' },
    ...(['github', 'linkedin', 'instagram'] as const).map((k): FieldDef => ({ name: `social_${k}`, label: `URL ${k}`, type: 'url', value: socials[k] })),
    ...[0, 1, 2].flatMap((i): FieldDef[] => [
      { name: `stat${i + 1}_value`, label: `Statistik ${i + 1}: nilai`, value: stats[i]?.value },
      { name: `stat${i + 1}_label_id`, label: `Statistik ${i + 1}: label (ID)`, value: stats[i]?.label_id },
      { name: `stat${i + 1}_label_en`, label: `Statistik ${i + 1}: label (EN)`, value: stats[i]?.label_en },
    ]),
  ]
  return (
    <div className="grid gap-10">
      <h1 className="font-display text-h2 italic">Profil</h1>
      <EntityForm fields={fields} action={saveProfile} savedMessage="Profil tersimpan" />
      <section aria-labelledby="photo-h" className="grid gap-3">
        <h2 id="photo-h" className="text-lg font-medium">Foto</h2>
        <ImageUpload label="Foto" action={setProfilePhoto} currentUrl={p?.photo_url} currentAlt={p?.photo_alt} />
      </section>
      <section aria-labelledby="cv-h" className="grid gap-3">
        <h2 id="cv-h" className="text-lg font-medium">CV</h2>
        <CvUpload action={setProfileCv} currentUrl={p?.cv_url} />
      </section>
    </div>
  )
}
