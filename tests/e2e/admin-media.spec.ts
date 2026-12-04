import { createClient } from '@supabase/supabase-js'
import { expect, test } from '@playwright/test'

const slug = 'tmp-media-e2e'
const db = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
const prefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/`
// 1x1 PNG followed by padding: valid image of the stated size
const png = (bytes: number) =>
  Buffer.concat([Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/iZk9HQAAAABJRU5ErkJggg==', 'base64'), Buffer.alloc(bytes)])

async function clean() {
  const { data } = await db().from('projects').select('cover_url, project_images(url)').eq('slug', slug)
  const urls = (data ?? []).flatMap((p) => [p.cover_url, ...p.project_images.map((i) => i.url)])
  const paths = urls.flatMap((u) => (u?.startsWith(prefix) ? [u.slice(prefix.length)] : []))
  if (paths.length) await db().storage.from('media').remove(paths)
  const { error } = await db().from('projects').delete().eq('slug', slug)
  if (error) throw error
}

test.describe('admin media', () => {
  test.describe.configure({ mode: 'serial' })
  test.beforeAll(async ({}, info) => {
    if (info.project.name !== 'desktop') return
    await clean()
    const { error } = await db().from('projects').insert({ slug, type: 'fullstack', status: 'published', title_id: 'Uji Media E2E', summary_id: 'x', role_id: 'x', year: 2025 })
    if (error) throw error
  })
  test.afterAll(({}, info) => (info.project.name === 'desktop' ? clean() : undefined))

  test('cover upload shows on public card; oversize shows error; 3 sections shown', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'data-mutating flow runs once')
    test.setTimeout(120_000)
    const { data } = await db().from('projects').select('id').eq('slug', slug).single()
    await page.goto('/admin/login', { waitUntil: 'networkidle' })
    await page.getByLabel('Email').fill(process.env.ADMIN_EMAIL!)
    await page.getByLabel('Password').fill(process.env.ADMIN_PASSWORD!)
    await page.getByRole('button', { name: 'Masuk' }).click()
    await expect(page).toHaveURL(/\/admin$/)
    await page.goto(`/admin/projects/${data!.id}`, { waitUntil: 'networkidle' })

    await page.getByLabel('Cover', { exact: true }).setInputFiles({ name: 'big.jpg', mimeType: 'image/jpeg', buffer: Buffer.alloc(3 * 1024 * 1024) })
    await expect(page.getByText('Maksimal 2 MB')).toBeVisible()

    await page.getByLabel('Cover', { exact: true }).setInputFiles({ name: 'c.png', mimeType: 'image/png', buffer: png(100 * 1024) })
    await page.getByLabel('Teks alt Cover').fill('Cover uji e2e')
    await page.getByRole('button', { name: 'Unggah Cover' }).click()
    await expect(page.getByRole('img', { name: 'Cover uji e2e' })).toBeVisible()
    await page.goto('/id', { waitUntil: 'networkidle' })
    await expect(page.getByRole('img', { name: 'Cover uji e2e' }).first()).toBeVisible()

    await page.goto(`/admin/projects/${data!.id}`, { waitUntil: 'networkidle' })
    for (const [k, v] of [['Masalah', 'Isi masalah'], ['Riset', 'Isi riset'], ['Hasil', 'Isi hasil']]) await page.getByLabel(`${k} (ID)`).fill(v)
    await page.getByRole('button', { name: 'Perbarui studi kasus' }).click()
    await expect(page.getByText('Studi kasus tersimpan')).toBeVisible()
    await page.goto(`/id/projects/${slug}`)
    await expect(page.getByRole('heading', { level: 2, name: /^(Masalah|Riset|Hasil)$/ })).toHaveCount(3)
    await expect(page.getByText('Isi riset')).toBeVisible()
  })
})
