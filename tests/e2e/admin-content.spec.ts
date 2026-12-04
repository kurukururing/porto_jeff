import { createClient } from '@supabase/supabase-js'
import { expect, test } from '@playwright/test'

const db = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
const SKILL = 'Tmp E2E Skill'
const EXP = 'Tmp E2E Pengalaman'
const CRED = 'Tmp E2E Sertifikat'
const cvPrefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/cv/`
const pdf = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF')

async function clean() {
  const d = db()
  for (const [t, col, v] of [['skills', 'name', SKILL], ['experiences', 'title_id', EXP], ['credentials', 'title', CRED]] as const) {
    const { error } = await d.from(t).delete().eq(col, v)
    if (error) throw error
  }
}

test.describe('admin content', () => {
  test.describe.configure({ mode: 'serial' })
  // desktop only: these flows mutate shared rows (profile, credentials) and restore them afterwards
  test.beforeAll(({}, info) => (info.project.name === 'desktop' ? clean() : undefined))
  test.afterAll(({}, info) => (info.project.name === 'desktop' ? clean() : undefined))
  test.beforeEach(async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'data-mutating flow runs once')
    await page.goto('/admin/login', { waitUntil: 'networkidle' })
    await page.getByLabel('Email').fill(process.env.ADMIN_EMAIL!)
    await page.getByLabel('Password').fill(process.env.ADMIN_PASSWORD!)
    await page.getByRole('button', { name: 'Masuk' }).click()
    await expect(page).toHaveURL(/\/admin$/)
  })

  test('profile: bio shows in About; CV replacement updates the hero download link; invalid whatsapp is rejected', async ({ page }) => {
    test.setTimeout(150_000)
    const { data: orig, error } = await db().from('profile').select('*').eq('id', 1).single()
    if (error) throw error
    let newCv: string | null = null
    try {
      await page.goto('/admin/profile', { waitUntil: 'networkidle' })
      const bio = `Bio uji e2e ${Date.now()}`
      await page.getByLabel('Bio (ID)').fill(bio)
      await page.getByLabel('Email').fill('uji@example.com') // seed email is a placeholder that fails validation
      await page.getByLabel('WhatsApp').fill('08123')
      await page.getByRole('button', { name: 'Simpan' }).click()
      await expect(page.getByText('Format 62xxxxxxxxxx')).toBeVisible()
      await page.getByLabel('WhatsApp').fill('6281234567890')
      await page.getByLabel('Statistik 1: nilai').fill('x'.repeat(21))
      await page.getByRole('button', { name: 'Simpan' }).click()
      await expect(page.locator('#stat1_value-err')).toBeVisible()
      await page.getByLabel('Statistik 1: nilai').fill((orig.stats as { value: string }[])[0].value)
      await page.getByRole('button', { name: 'Simpan' }).click()
      await expect(page.getByText('Profil tersimpan')).toBeVisible()

      await page.getByLabel('File CV').setInputFiles({ name: 'cv.pdf', mimeType: 'application/pdf', buffer: pdf })
      await page.getByRole('button', { name: 'Unggah CV' }).click()
      await expect(page.getByRole('link', { name: 'CV saat ini' })).toHaveAttribute('href', new RegExp(`^${cvPrefix}`))
      newCv = await page.getByRole('link', { name: 'CV saat ini' }).getAttribute('href')

      await page.goto('/id', { waitUntil: 'networkidle' })
      await expect(page.locator('#about').getByText(bio)).toBeVisible()
      await expect(page.getByRole('link', { name: 'Unduh CV' }).first()).toHaveAttribute('href', newCv!)
    } finally {
      const r = await db().from('profile').update({ ...orig, updated_at: undefined }).eq('id', 1)
      if (r.error) throw r.error
      // restored through the service client, so the 60 s public cache must catch up before other specs run
      await expect(async () => {
        await page.goto('/id', { waitUntil: 'networkidle' })
        await expect(page.getByRole('link', { name: 'Unduh CV' }).first()).toHaveAttribute('href', orig.cv_url!, { timeout: 1000 })
      }).toPass({ timeout: 90_000, intervals: [2000] })
      if (newCv) await db().storage.from('cv').remove([newCv.slice(cvPrefix.length)])
    }
  })

  test('skills: add a Tools skill shows in the Tools group; duplicate name is rejected; delete confirms', async ({ page }) => {
    test.setTimeout(120_000)
    await page.goto('/admin/skills', { waitUntil: 'networkidle' })
    const add = async () => {
      await page.getByRole('button', { name: 'Tambah skill' }).click()
      const dlg = page.getByRole('dialog')
      await dlg.getByLabel('Nama').fill(SKILL)
      await dlg.getByLabel('Kategori').click()
      await page.getByRole('option', { name: 'Tools' }).click()
      await dlg.getByRole('button', { name: 'Simpan' }).click()
      return dlg
    }
    await (await add()).waitFor({ state: 'hidden' })
    await expect(page.getByRole('row', { name: new RegExp(SKILL) })).toBeVisible()
    await expect((await add()).getByText('Nama skill sudah ada')).toBeVisible()
    await page.keyboard.press('Escape')

    await page.goto('/id', { waitUntil: 'networkidle' })
    await expect(page.getByTestId('skill-group').filter({ hasText: 'Tools' }).getByText(SKILL)).toBeVisible()

    await page.goto('/admin/skills', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: `Hapus ${SKILL}` }).click()
    await expect(page.getByRole('alertdialog')).toContainText('project')
    await page.getByRole('alertdialog').getByRole('button', { name: 'Hapus' }).click()
    await expect(page.getByRole('row', { name: new RegExp(SKILL) })).toHaveCount(0)
  })

  test('experience: bullets one per line, end date empty = sekarang', async ({ page }) => {
    test.setTimeout(120_000)
    await page.goto('/admin/experiences', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Tambah pengalaman' }).click()
    const dlg = page.getByRole('dialog')
    await dlg.getByLabel('Jenis').click()
    await page.getByRole('option', { name: 'Organisasi' }).click()
    await dlg.getByLabel('Organisasi / institusi').fill('Org uji')
    await dlg.getByLabel('Judul (ID)').fill(EXP)
    await dlg.getByLabel('Mulai').fill('2030-05-01')
    await dlg.getByLabel('Selesai').fill('2030-04-01')
    await dlg.getByLabel('Poin (ID)').fill(' satu \n\n dua ')
    await dlg.getByRole('button', { name: 'Simpan' }).click()
    await expect(dlg.getByText('Tanggal selesai tidak boleh sebelum mulai')).toBeVisible()
    await dlg.getByLabel('Selesai').fill('')
    await dlg.getByRole('button', { name: 'Simpan' }).click()
    await expect(dlg).toBeHidden()
    const row = page.getByRole('row', { name: new RegExp(EXP) })
    await expect(row).toContainText('2030-05-01 – sekarang')
    const { data } = await db().from('experiences').select('bullets_id').eq('title_id', EXP).single()
    expect(data?.bullets_id).toEqual(['satu', 'dua'])
    await row.getByRole('button', { name: `Hapus ${EXP}` }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Hapus' }).click()
    await expect(row).toHaveCount(0)
  })

  test('credentials: add + delete via UI; with none left the section shows a placeholder', async ({ page }) => {
    test.setTimeout(150_000)
    await page.goto('/admin/credentials', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Tambah sertifikat' }).click()
    const dlg = page.getByRole('dialog')
    await dlg.getByLabel('Jenis').click()
    await page.getByRole('option', { name: 'Sertifikat' }).click()
    await dlg.getByLabel('Judul').fill(CRED)
    await dlg.getByLabel('Penerbit').fill('Penerbit uji')
    await dlg.getByLabel('URL verifikasi').fill('http://tidak-aman.example')
    await dlg.getByRole('button', { name: 'Simpan' }).click()
    await expect(dlg.getByText('Harus URL https')).toBeVisible()
    await dlg.getByLabel('URL verifikasi').fill('')
    await dlg.getByRole('button', { name: 'Simpan' }).click()
    await expect(dlg).toBeHidden()
    const row = page.getByRole('row', { name: new RegExp(CRED) })
    await expect(row).toBeVisible()
    await row.getByRole('button', { name: `Hapus ${CRED}` }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Hapus' }).click()
    await expect(row).toHaveCount(0)

    // Empty state on the public page: back up every credential, remove them, restore in finally.
    const { data: rows, error } = await db().from('credentials').select('*')
    if (error) throw error
    try {
      const del = await db().from('credentials').delete().not('id', 'is', null)
      if (del.error) throw del.error
      // credentials are cached up to 60 s
      await expect(async () => {
        await page.goto('/id', { waitUntil: 'networkidle' })
        await expect(page.locator('#credentials')).toContainText('[Sertifikat dan pendidikan]', { timeout: 1000 })
      }).toPass({ timeout: 90_000, intervals: [2000] })
    } finally {
      if (rows?.length) {
        const ins = await db().from('credentials').insert(rows)
        if (ins.error) throw ins.error
        await expect(async () => {
          await page.goto('/id', { waitUntil: 'networkidle' })
          await expect(page.locator('#credentials')).not.toContainText('[Sertifikat dan pendidikan]', { timeout: 1000 })
        }).toPass({ timeout: 90_000, intervals: [2000] })
      }
    }
  })
})
