# Redesain Imersif "Potret Partikel": Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mengubah halaman publik menjadi satu perjalanan 3D yang imersif. Satu sistem partikel Three.js di belakang halaman menyusun ulang dirinya untuk tiap adegan, sementara semua konten tetap HTML dari Supabase.

**Architecture:**
- **Kanvas.** Satu kanvas R3F `fixed` dipasang di `src/app/[locale]/layout.tsx` dan tetap hidup saat berpindah halaman.
- **Penanda DOM.** Section server menandai DOM-nya dengan `data-scene` dan `data-anchor`.
- **Director.** Komponen klien `Director` membaca penanda itu menjadi daftar adegan. Fungsi murni lalu memetakan posisi scroll ke pasangan adegan `(from, to, t)`.
- **Mesin partikel.** Mesin ini dimuat sebagai chunk `next/dynamic` dengan `ssr: false`. Ia membangun formasi tiap adegan dari kotak anchor (foto, teks, rasi, jalur, bingkai, sampul), lalu memadukan dua formasi di shader.
- **Scroll.** Section mengalir biasa tanpa di-pin. Partikel mengikuti anchor-nya saat halaman discroll, dan di adegan Karya kamera bergerak maju menembus sampul-sampul project.

**Tech Stack:**
- Next.js 16.5 (App Router, Cache Components) dan React 19.3.
- three 0.187, @react-three/fiber 9, @react-three/drei 10 (`PerformanceMonitor`).
- `lenis@1.3.28`.
- Tailwind 4, next-intl, Supabase.
- Vitest dan Playwright.

**Spec:** `docs/superpowers/specs/2026-12-11-immersive-redesign-design.md`, disetujui pemilik 2026-12-11. Untuk data, admin, keamanan, dan i18n, `docs/superpowers/specs/2026-12-04-portfolio-design.md` tetap berlaku.

## Penyimpangan dari spec (sampaikan ke pemilik saat handoff)

1. **Tanpa GSAP.** Spec §7 menyebut GSAP ScrollTrigger. Rencana ini memakai fungsi murni `computeScroll` yang diuji unit dan dipanggil dari listener scroll pasif. Section tidak di-pin dan tidak ada timeline, jadi GSAP tidak diperlukan. Hasilnya satu dependensi lebih sedikit dan perilaku scroll bisa diuji. Adegan juga tidak didaftarkan lewat pembungkus `<SceneSection>` ke registry klien: section cukup menandai DOM-nya dengan `data-scene` / `data-anchor`, lalu `Director` membacanya.
2. **Reduced motion berarti tanpa kanvas sama sekali.** Ini opsi "tampil statis" di spec §8, dan hasilnya sama dengan fallback tanpa WebGL.
3. **Pembuka hanya tampil jika WebGL2 tersedia**, karena tugasnya menutupi waktu muat 3D.
4. **Footer ringkas tetap di layout**, supaya halaman detail dan 404 juga punya footer. Di beranda letaknya tepat di bawah adegan Kontak.
5. **Tombol magnetic ikut hilang** bersama `PointerEffects` publik. Spec hanya bilang tombol ini "boleh dipertahankan", jadi sifatnya opsional.

## Global Constraints

- **Dokumen Next.js.** Baca dulu dokumen di `node_modules/next/dist/docs/` sebelum menulis kode Next (aturan AGENTS.md). Yang relevan:
  - `app/guides/lazy-loading.md`: `next/dynamic` dengan `ssr: false` hanya boleh di komponen klien.
  - `app/guides/preventing-flash-before-hydration.md`: skrip inline yang jalan sebelum paint, termasuk bagian *Extracting a reusable component*.
- **Warna.** Pakai token gelap yang sudah ada: latar `#07090F`, aksen `#2F68E8` / `#6EA8FF`, teks `#F2F1EE`. Partikel berwarna putih kebiruan (`TINT = [0.86, 0.91, 1]`), kecuali sampul project yang memakai warna asli gambarnya.
- **Font.** Instrument Serif italic untuk judul dan teks partikel, Inter untuk teks, JetBrains Mono untuk label. Variabel CSS-nya `--font-instrument`, `--font-inter`, dan `--font-jetbrains`.
- **Tema.**
  - Halaman publik selalu `dark` lewat kelas statis di `<html>`, apa pun tema yang tersimpan di browser.
  - Admin tidak disentuh: tetap memakai `Providers` (next-themes), `ThemeToggle`, dan `PointerEffects`.
- **Konten dan kanvas.**
  - Semua konten adalah teks DOM yang bisa dipilih, dibaca pembaca layar, dan diindeks.
  - Kanvas memakai `aria-hidden="true"` dan `pointer-events: none`.
  - Teks di atas partikel diletakkan di panel kaca (`.glass`) atau di atas scrim, dengan kontras ≥ 4,5:1.
- **Fallback.**
  - `prefers-reduced-motion: reduce`: tanpa pembuka, tanpa Lenis, tanpa kanvas.
  - Tanpa WebGL2, atau saat konteks hilang: tata letak HTML biasa, dan hero menampilkan foto dengan topeng titik CSS.
  - Tidak boleh ada layar hitam kosong dalam kondisi apa pun.
- **Pembuka.**
  - Muncul sekali per sesi, memakai kunci `sessionStorage` yang sudah ada: `preloader-seen`.
  - Bisa dilewati dengan tombol atau Esc.
  - Tampil paling lama 3 detik.
- **Project.**
  - Filter `?type=` tetap ada: Semua / Full Stack / UI/UX.
  - Pencarian `?q=` dihapus.
  - Pesan hasil kosong dan tombol reset tetap ada.
  - Section disembunyikan bila tidak ada project (perilaku `Section` yang sudah ada).
- **Penyampelan gambar.**
  - Gambar disampel lewat URL satu origin `/_next/image?url=<encoded>&w=<w>&q=75`, dengan `w` = 384 untuk sampel dan 1080 untuk tekstur.
  - Storage Supabase sebenarnya juga mengirim `Access-Control-Allow-Origin: *` (dicek 2026-12-11). Jalur satu origin tetap dipakai karena kanvas tidak ternoda dan gambarnya sudah diperkecil.
- **Performa.**
  - Target ±60 fps di laptop kelas menengah dengan GPU terintegrasi (DPR ≤ 1,5), dan ≥ 30 fps di Android kelas menengah.
  - DPR adaptif, dan jumlah partikel dipilih sekali per perangkat.
  - Render berhenti saat tab tersembunyi; rAF sudah berhenti sendiri di tab tersembunyi.
  - Batasan PRD (Lighthouse mobile ≥ 85, JS awal ≤ 200 KB, "scroll native") diabaikan sesuai keputusan pemilik.
- **Dependensi.** Tambah `lenis` versi persis `1.3.28` dan hapus `@react-three/rapier`. Jangan tambah dependensi lain.
- **i18n.** Setiap teks baru masuk ke `src/messages/id.json` dan `src/messages/en.json` dengan kunci yang sama.
- **Referensi.** Jangan menyalin aset, teks, atau komposisi persis dari Noomo atau Vadim.
- **Commit dan push.**
  - Commit kecil per task, dengan format Conventional Commits.
  - Setiap commit diakhiri baris `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push ke `feat/portfolio-v1` boleh. Merge ke `main` harus tanya pemilik dulu.
- **Tes unit.** Vitest berjalan di env node dengan pola `tests/unit/**/*.test.ts`.
  - `globals` tidak aktif, jadi impor `test`, `expect`, dan `vi` dari `vitest`.
  - Modul diimpor lewat alias `@/`.
  - Potongan tes di plan ini tidak menuliskan baris import yang sudah jelas.
- **Tes e2e.**
  - Tes berjalan di `next dev` memakai Chromium headless. WebGL-nya bisa berupa perangkat lunak (SwiftShader), jadi lambat.
  - Spec yang butuh kanvas memakai `test.use({ reducedMotion: 'no-preference' })` dan `test.setTimeout(60_000)`, dengan timeout tunggu ≤ 40 s.
  - Supaya pembuka tidak menghalangi tes, pasang `sessionStorage.setItem('preloader-seen', '1')` lewat `addInitScript`. Satu-satunya pengecualian adalah `opener.spec.ts`.
  - Data tes berasal dari Supabase lokal (`127.0.0.1:54321`) yang diisi `supabase/seed.sql`.
    - Seed ini **tidak punya gambar**: foto profil, sampul project, dan gambar sertifikat semuanya `null`.
    - Isinya 6 project (Full Stack 3, UI/UX 4), 3 sertifikat, dan 12 skill.
    - Tes tidak boleh mengandaikan gambar ada, kecuali tes itu mengunggahnya sendiri seperti `about-photo.spec.ts`.
  - Untuk cek visual dengan foto dan sampul, jalankan `npm run dev:mock` (mengisi data tiruan bergambar). Setelah selesai, kembalikan seed tes dengan `npx supabase db reset` sebelum menjalankan Playwright.

## Review Focus

1. **Konteks WebGL hilang di tengah sesi**, misalnya karena GPU reset atau terlalu banyak tab. Yang diharapkan: kanvas dilepas, `data-immersive` dicabut, dan halaman kembali ke tata letak HTML lengkap tanpa layar hitam. → test di Task 5.
2. **Foto profil yang menyulitkan.** Contohnya JPG tanpa alpha berlatar terang (foto produksi saat ini JPG), PNG transparan, atau URL foto yang rusak. Yang diharapkan: potret tetap berbentuk oval atau bertopeng, tidak pernah persegi penuh. Foto yang gagal dimuat diganti inisial "GFJ" tanpa error. → test di Task 3 (bobot piksel), Task 6 (URL rusak atau kosong), dan Task 7 (foto sungguhan lewat `/_next/image`).
3. **Lompatan cepat ke adegan terakhir**, misalnya klik "Kontak" dari hero atau tombol End, padahal section Kontak lebih pendek dari layar. Yang diharapkan: adegan Kontak tetap tersusun penuh di dasar halaman, dan indikator menunjukkan `07 / 07`. → test di Task 2 dan Task 4.
4. **Hash dan tombol back dengan Lenis.** Kasusnya: membuka `/id#experience` langsung, klik menu lalu Back, dan scroll roda saat lightbox terbuka. Yang diharapkan: halaman mendarat di section yang benar, Back kembali ke posisi semula, dan halaman di belakang dialog tidak ikut bergulir. → test di Task 4.
5. **Ganti filter tanpa perubahan tinggi halaman**, misalnya dua filter dengan jumlah hasil sama, sehingga `ResizeObserver` tidak terpicu. Termasuk link lama yang masih berisi `?q=`. Yang diharapkan: penerbangan menampilkan sampul yang baru, bukan yang lama, dan link lama tetap terbuka dengan filternya. → test di Task 1 dan Task 10.

---

## Struktur file baru

| File | Tanggung jawab |
|---|---|
| `src/lib/scene/rng.ts` | PRNG berbenih dan hash string |
| `src/lib/scene/scroll.ts` | memetakan scroll ke pasangan adegan; kursor langkah |
| `src/lib/scene/budget.ts` | jumlah partikel, tangga DPR, jarak kamera |
| `src/lib/scene/opener.ts` | logika hitungan pembuka |
| `src/lib/scene/formations.ts` | pembangun titik murni: gambar, teks, rasi, jalur, bingkai, debu |
| `src/lib/scene/constellation.ts` | tata letak rasi skill, dipakai server dan klien |
| `src/lib/scene/store.ts` | state adegan bersama dan store indikator navbar |
| `src/lib/scene/use-immersive.ts` | membaca dan mencabut flag `data-immersive` |
| `src/lib/scene/dom.ts` | membaca `[data-scene]` dan `[data-anchor]` dari DOM menjadi `SceneSpec[]` |
| `src/lib/scene/raster.ts` | mengubah gambar dan teks menjadi `Pixels` (browser) |
| `src/lib/scene/build.ts` | mengubah `SceneSpec` menjadi `Formation` (I/O gambar dan teks lewat parameter `io`) |
| `src/components/scene/ImmersiveFlag.tsx` | skrip inline yang jalan sebelum paint |
| `src/components/scene/SceneRoot.tsx` | merangkai Director, SmoothScroll, Opener, dan Scene |
| `src/components/scene/Director.tsx` | mengukur DOM, menentukan adegan aktif, menyorot skill |
| `src/components/scene/SmoothScroll.tsx` | Lenis, klik link hash, dan kunci scroll saat dialog terbuka |
| `src/components/scene/Opener.tsx` | pembuka, pengganti `Preloader` |
| `src/components/scene/Scene.tsx` | kanvas R3F, kamera, siklus hidup, kesiapan |
| `src/components/scene/Particles.tsx` + `shaders.ts` | satu `THREE.Points` dengan shader morph |
| `src/components/scene/BackgroundStars.tsx` | langit bintang di latar |
| `src/components/scene/CoverPlanes.tsx` | bidang bertekstur untuk sampul project |
| `tests/e2e/helpers/webgl.ts` | `blockWebGL(page)` untuk spec tanpa WebGL |

---

### Task 1: Publik selalu gelap, fitur lama dibuang

**Files:**
- Modify: `src/app/[locale]/layout.tsx`
  - Lepas `Providers`, `PointerEffects`, dan `DotField`.
  - Tulis `<html lang={locale} suppressHydrationWarning className={`dark ${fontVars} h-full antialiased`} style={{ colorScheme: 'dark' }}>`.
  - `Preloader` dan `Footer` tetap ada sampai Task 8 dan Task 12.
- Modify: `src/components/layout/Navbar.tsx`: hapus `ThemeToggle`.
- Modify: `src/components/sections/Hero.tsx`
  - Hapus `AsciiField`, `RoleRotator`, dan kolom `HeroVisual`.
  - Peran ditulis statis: tiap peran di `<span>` sendiri, dipisah `<span aria-hidden> · </span>`.
- Modify: `src/components/sections/About.tsx`: hapus `Highlights`.
- Modify: `src/components/sections/Skills.tsx`
  - Hapus `Marquee` dan accordion.
  - Dua keahlian utama tampil sebagai `<h3>{t('fullstack.name')}</h3><p>{t('fullstack.desc')}</p>`, dan hal yang sama untuk `uiux`.
- Modify: `src/components/sections/Contact.tsx`: hapus `Starfield`.
- Modify: `src/app/[locale]/page.tsx`: hapus `CaseStudies`.
- Modify: `src/components/sections/Experience.tsx`: hapus kelas `stack-card` dan variabel `--i`.
- Modify: `src/lib/project-query.ts`
  - `ProjectQuery = { type: ProjectFilter }`.
  - `parseProjectQuery` mengabaikan `q`.
  - `filterProjects` hanya menyaring berdasarkan tipe.
- Modify: `src/components/project/ProjectFilters.tsx`
  - Hapus input cari, state `text`, dan timer.
  - `update(type)` hanya menulis `?type=`.
  - Tombol reset memanggil `update('all')`.
- Modify: `src/app/globals.css`: hapus blok marquee dan blok "Scroll-driven effects" (`.parallax`, `.stack-card`).
- Modify: `src/messages/{id,en}.json`: hapus kunci `sections.projects.searchLabel`, `sections.projects.searchPlaceholder`, `sections.caseStudies`, `sections.hero.cardLabel`, dan `common.theme`.
- Delete:
  - `src/components/effects/{Lanyard,LanyardScene,AsciiField,DotField,Starfield,Marquee,RoleRotator}.tsx`
  - `src/components/sections/{HeroVisual,Highlights,CaseStudies}.tsx`
  - `public/lanyard-static.webp`
- Modify: `package.json`: jalankan `npm uninstall @react-three/rapier`.
- Test:
  - Tulis ulang `tests/e2e/theme.spec.ts`.
  - Ubah `tests/e2e/{projects,sections,reveal-scroll}.spec.ts` dan `tests/unit/project-query.test.ts`.
  - Pindahkan dulu dua tes yang masih berlaku, lalu hapus `tests/e2e/{lanyard,effects,highlights,pointer-effects}.spec.ts`:
    - tes `axe: no color-contrast or aria violations on hero and skills` dari `effects.spec.ts` ke `sections.spec.ts` (tetap memakai `@axe-core/playwright`);
    - cek animasi kata judul dari `pointer-effects.spec.ts` ke `reveal-scroll.spec.ts`. Isinya: `#projects h2 .word` terlihat saat reduced motion, dan `data-reveal` pada induk `#experience h2` berubah `hidden` → `shown` saat motion diizinkan. Bagian tilt dan magnetic dibuang.

**Interfaces:**
- Produces:
  - `parseProjectQuery(sp: URLSearchParams): { type: ProjectFilter }`
  - `filterProjects<T>(items: T[], q: { type: ProjectFilter }): T[]`
  - `countByFilter` tidak berubah.

- [ ] **Step 1: Tulis test yang gagal.** Ganti seluruh isi `tests/e2e/theme.spec.ts`:

```ts
import { expect, test } from '@playwright/test'

test('public pages stay dark even with a stored light theme', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'light'))
  for (const path of ['/id', '/en/projects/nama-project-1', '/id/halaman-tidak-ada']) {
    await page.goto(path)
    await expect(page.locator('html')).toHaveClass(/(^|\s)dark(\s|$)/)
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(7, 9, 15)')
  }
  await expect(page.getByRole('button', { name: /tema|theme/i })).toHaveCount(0)
})
```

Lalu di `tests/unit/project-query.test.ts`:
- hapus dua kasus pencarian (`matches skills and en title case-insensitively` dan `treats special characters literally`);
- buang `q: ''` dari pemanggilan `filterProjects`, karena objek literal dengan `q` akan gagal di typecheck;
- ganti kasus `parses unknown type to all and trims/caps q` dengan:

```ts
it('parses unknown type to all and ignores the legacy q parameter', () => {
  expect(parseProjectQuery(new URLSearchParams('type=xyz'))).toEqual({ type: 'all' })
  expect(parseProjectQuery(new URLSearchParams('type=uiux&q=zzz'))).toEqual({ type: 'uiux' })
})
```

- [ ] **Step 2: Jalankan dan pastikan gagal**
Run: `npx playwright test tests/e2e/theme.spec.ts --project=desktop` dan `npx vitest run tests/unit/project-query.test.ts`
Expected: FAIL, karena `<html>` berkelas `light` dan objek hasil masih berisi `q`.

- [ ] **Step 3: Terapkan perubahan di daftar Files.** Sebelum menghapus file, `grep` dulu siapa pemakainya. `GlowCard`, `StatusDot`, `LocalClock`, dan `FooterActions` tetap dipertahankan karena masih dipakai `Footer` dan admin.

- [ ] **Step 4: Sesuaikan test lain**
  - `projects.spec.ts`: buang langkah `searchbox`. Reload `?type=uiux&q=` tetap harus memberi 4 kartu, dengan `aria-pressed="true"` pada tombol UI/UX.
  - `sections.spec.ts`: ganti cek tombol accordion dengan `await expect(page.locator('#skills').getByText('Membangun aplikasi web dari antarmuka hingga API dan database.')).toBeVisible()`, ditambah cek yang sama untuk teks `uiux.desc`.
  - `reveal-scroll.spec.ts`: buang cek `#case-studies .parallax` dan `stack-card`.
  - Pindahkan tes axe dan cek animasi kata judul seperti tertulis di Files, lalu hapus keempat spec lama.

- [ ] **Step 5: Jalankan dan pastikan lulus**
Run: `npx vitest run && npx playwright test tests/e2e/{theme,hero,projects,sections,reveal-scroll,typography,navigation}.spec.ts && npm run typecheck && npm run lint`
Expected: PASS.

- [ ] **Step 6: Commit**
```bash
git add -A
git commit -m "refactor(public): dark-only public site; drop lanyard, ascii, starfield, marquee, highlights, case studies, project search"
```

---

### Task 2: Matematika adegan (fungsi murni)

**Files:**
- Create: `src/lib/scene/rng.ts`, `src/lib/scene/scroll.ts`, `src/lib/scene/budget.ts`, `src/lib/scene/opener.ts`
- Test: `tests/unit/scene-math.test.ts`

**Interfaces:**
- Produces:
```ts
// rng.ts
export function rng(seed: number): () => number   // mulberry32, hasil [0, 1)
export function hash(s: string): number           // FNV-1a 32-bit tak bertanda
// scroll.ts
export type Bound = { top: number; height: number }            // px dokumen
export type ScrollState = { from: number; to: number; t: number; active: number }
export function computeScroll(bounds: Bound[], y: number, vh: number, maxScroll: number): ScrollState
export function stepCursor(centers: number[], y: number, vh: number): number
// budget.ts
export const FOV = 35
export const DPR_STEPS = [1.5, 1.25, 1, 0.75] as const
export function cameraBase(vh: number): number                 // (vh/2) / tan(FOV/2): di bidang z = 0, 1 unit = 1 px CSS
export function particleCount(d: { width: number; cores: number; software: boolean }): number
// opener.ts
export const OPENER_MAX_MS = 3000
export const OPENER_MIN_MS = 900
export function openerStep(shown: number, readiness: number, elapsedMs: number): { shown: number; done: boolean }
```

- [ ] **Step 1: Tulis test yang gagal** di `tests/unit/scene-math.test.ts`:

```ts
const vh = 800
// hero, about, skills, dan contact yang pendek; tinggi dokumen 3400, jadi maxScroll 2600
const bounds = [{ top: 0, height: 800 }, { top: 800, height: 1200 }, { top: 2000, height: 900 }, { top: 2900, height: 500 }]
const max = 2600

test('holds the first scene at the top', () =>
  expect(computeScroll(bounds, 0, vh, max)).toEqual({ from: 0, to: 0, t: 0, active: 0 }))
test('morphs around the edge where the next section meets mid-viewport', () => {
  const s = computeScroll(bounds, 400, vh, max) // tepi 0|1 = 800 − vh/2
  expect(s).toMatchObject({ from: 0, to: 1, active: 1 })
  expect(s.t).toBeCloseTo(0.5, 2)
})
test('holds between morph bands', () =>
  expect(computeScroll(bounds, 700, vh, max)).toEqual({ from: 1, to: 1, t: 0, active: 1 }))
test('a short last section is fully formed at the page bottom', () =>
  expect(computeScroll(bounds, max, vh, max)).toEqual({ from: 3, to: 3, t: 0, active: 3 }))
test('progress never goes backwards and every scene is reachable', () => {
  const crowded = [...bounds.slice(0, 3), { top: 2900, height: 120 }, { top: 3020, height: 120 }] // maxScroll 2340
  for (const [b, m] of [[bounds, max], [crowded, 2340]] as const) {
    let last = -1
    const seen = new Set<number>()
    for (let y = 0; y <= m; y += 5) {
      const s = computeScroll(b, y, vh, m)
      expect(s.from + s.t).toBeGreaterThanOrEqual(last)
      last = s.from + s.t
      seen.add(s.active)
    }
    expect(seen.size).toBe(b.length)
  }
})
test('single scene', () =>
  expect(computeScroll([{ top: 0, height: 500 }], 123, vh, 0)).toEqual({ from: 0, to: 0, t: 0, active: 0 }))

test('stepCursor', () => {
  expect(stepCursor([1000, 2000, 3000], 600, vh)).toBe(0) // c = y + vh/2
  expect(stepCursor([1000, 2000, 3000], 1100, vh)).toBeCloseTo(0.5)
  expect(stepCursor([1000, 2000, 3000], 9000, vh)).toBe(2)
  expect(stepCursor([], 500, vh)).toBe(0)
})
test('cameraBase maps the z = 0 plane to CSS pixels', () => expect(cameraBase(800)).toBeCloseTo(1268.6, 0))
test('particleCount', () => {
  expect(particleCount({ width: 1440, cores: 8, software: false })).toBe(100_000)
  expect(particleCount({ width: 1440, cores: 4, software: false })).toBe(60_000)
  expect(particleCount({ width: 390, cores: 8, software: false })).toBe(36_000)
  expect(particleCount({ width: 1440, cores: 8, software: true })).toBe(20_000)
})
test('opener closes at the 3 s cap even if the scene never gets ready', () => {
  expect(openerStep(0.2, 0.3, 2999).done).toBe(false)
  expect(openerStep(0.2, 0.3, 3000)).toEqual({ shown: 1, done: true })
})
test('opener waits the minimum time, then closes once ready', () => {
  expect(openerStep(1, 1, 500).done).toBe(false)
  let s = { shown: 0, done: false }
  let ms = 0
  while (!s.done) {
    s = openerStep(s.shown, 1, (ms += 16))
    expect(ms).toBeLessThan(3000)
  }
  expect(ms).toBeGreaterThanOrEqual(900)
})
test('opener counter never runs ahead of readiness or backwards', () => {
  let shown = 0
  for (let ms = 0; ms < 2000; ms += 16) {
    const s = openerStep(shown, 0.5, ms)
    expect(s.shown).toBeGreaterThanOrEqual(shown)
    expect(s.shown).toBeLessThanOrEqual(0.5)
    shown = s.shown
  }
})
test('rng is seeded and in range; hash is stable', () => {
  const a = rng(7)
  const b = rng(7)
  for (let i = 0; i < 100; i++) {
    const v = a()
    expect(v).toBe(b())
    expect(v).toBeGreaterThanOrEqual(0)
    expect(v).toBeLessThan(1)
  }
  expect(hash('frontend')).toBe(hash('frontend'))
  expect(hash('a')).not.toBe(hash('b'))
})
```

- [ ] **Step 2: Jalankan dan pastikan gagal**
Run: `npx vitest run tests/unit/scene-math.test.ts`
Expected: FAIL, karena modulnya belum ada.

- [ ] **Step 3: Implementasikan.**

  **`computeScroll`.** Tes tidak menentukan isinya sepenuhnya, jadi ikuti algoritma ini:
  1. Jika `n ≤ 1`, kembalikan `{ from: 0, to: 0, t: 0, active: 0 }`.
  2. Tetapkan `B = 0.25·vh` dan `Bmin = 0.08·vh`.
  3. Untuk `k = 0..n−2`, hitung tepi `e = bounds[k+1].top − vh/2`. Interval morph-nya `[s_k, f_k] = [e − B, e + B]`.
  4. Rapikan interval dari belakang ke depan:
     - `f_k = min(f_k, k === n−2 ? maxScroll : s_{k+1})`
     - `s_k = max(0, min(s_k, f_k − Bmin))`
  5. Telusuri `k` dari kecil ke besar:
     - Jika `y < s_k`, tahan adegan `k`.
     - Jika `y < f_k`, morph `(k, k+1)` dengan `t = smoothstep(s_k, f_k, y)`.
     - Selain itu, lanjut ke `k` berikutnya.
  6. Jika semua interval terlewati, tahan adegan `n−1`.
  7. Bentuk hasil:
     - "Tahan k" = `{ from: k, to: k, t: 0, active: k }`.
     - Saat morph, `active = t < 0.5 ? from : to`.

  **`stepCursor`.**
  - `c = y + vh/2`.
  - Jika `c` sebelum pusat pertama, hasilnya 0. Jika setelah pusat terakhir, hasilnya `n−1`.
  - Di antara dua pusat, interpolasi linear.
  - Daftar kosong menghasilkan 0.

  **`particleCount`.** Aturan dicek berurutan:
  1. `software` → 20 000
  2. `width < 768` → 36 000
  3. `cores ≤ 4` → 60 000
  4. selain itu → 100 000

  **`openerStep`.**
  - Jika `elapsed ≥ OPENER_MAX_MS`, kembalikan `{ shown: 1, done: true }`.
  - Selain itu, `next = max(shown, min(readiness, shown + (readiness − shown)·0.15))`.
  - `done = elapsed ≥ OPENER_MIN_MS && readiness ≥ 1 && next ≥ 0.99`.

- [ ] **Step 4: Jalankan dan pastikan lulus**
Run: `npx vitest run tests/unit/scene-math.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**
```bash
git add src/lib/scene tests/unit/scene-math.test.ts
git commit -m "feat(scene): pure scroll mapping, particle budget and opener math"
```

---

### Task 3: Pembangun formasi (fungsi murni)

**Files:**
- Create: `src/lib/scene/formations.ts`
- Test: `tests/unit/formations.test.ts`

**Interfaces:**
- Consumes: `rng` dari Task 2 (khusus untuk tes).
- Produces:
```ts
export type Pixels = { width: number; height: number; data: Uint8ClampedArray }   // RGBA, baris demi baris
// pos: n×3 (px; y ke bawah seperti DOM; pusat kotak = 0) · col: n×4 (r, g, b 0..1, size) · meta: n×1 (−1 = tanpa peran)
export type Points = { pos: Float32Array; col: Float32Array; meta: Float32Array }
export const TINT: [number, number, number] = [0.86, 0.91, 1]
export function allocate(n: number, weights: number[]): number[]          // largest remainder (sisa ke pecahan terbesar; seri → indeks terkecil), jumlah tepat n
export function concat(parts: Points[]): Points
export function hasAlpha(px: Pixels): boolean
export function pointsFromPixels(px: Pixels, n: number, o: { w: number; h: number; mode: 'portrait' | 'image' | 'mask'; depth?: number }, r: () => number): Points
export function starPoints(stars: { x: number; y: number; cluster: number; index: number }[], n: number, r: () => number): Points
export function pathPoints(nodes: { x: number; y: number }[], n: number, r: () => number): Points
export function framePoints(rects: { x: number; y: number; w: number; h: number }[], n: number, r: () => number): Points  // x,y = pusat
export function dustPoints(n: number, box: { w: number; h: number; d: number }, r: () => number): Points
export function spherePoints(n: number, radius: number, r: () => number): Points
```

- [ ] **Step 1: Tulis test yang gagal** di `tests/unit/formations.test.ts`:

```ts
const img = (w: number, h: number, f: (x: number, y: number) => [number, number, number, number]): Pixels => {
  const data = new Uint8ClampedArray(w * h * 4)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data.set(f(x, y), (y * w + x) * 4)
  return { width: w, height: h, data }
}
const X = (p: Points, i: number) => p.pos[i * 3]
const Y = (p: Points, i: number) => p.pos[i * 3 + 1]

test('exact sizes and seeded determinism', () => {
  const px = img(8, 8, () => [128, 128, 128, 255])
  const a = pointsFromPixels(px, 500, { w: 80, h: 80, mode: 'image' }, rng(1))
  expect([a.pos.length, a.col.length, a.meta.length]).toEqual([1500, 2000, 500])
  expect(pointsFromPixels(px, 500, { w: 80, h: 80, mode: 'image' }, rng(1))).toEqual(a)
})
test('portrait with alpha never samples transparent pixels', () => {
  const px = img(20, 20, (x) => (x < 10 ? [255, 255, 255, 0] : [128, 128, 128, 255]))
  expect(hasAlpha(px)).toBe(true)
  const p = pointsFromPixels(px, 2000, { w: 20, h: 20, mode: 'portrait' }, rng(2))
  for (let i = 0; i < 2000; i++) expect(X(p, i)).toBeGreaterThanOrEqual(0)
})
test('an opaque photo on a bright flat background becomes a soft, centre-weighted oval', () => {
  const px = img(40, 40, () => [230, 230, 230, 255]) // kasus JPG berlatar terang
  expect(hasAlpha(px)).toBe(false)
  const p = pointsFromPixels(px, 3000, { w: 40, h: 40, mode: 'portrait' }, rng(3))
  const r2 = Array.from({ length: 3000 }, (_, i) => (X(p, i) / 20) ** 2 + (Y(p, i) / 20) ** 2)
  expect(Math.max(...r2)).toBeLessThanOrEqual(1.1)
  expect(r2.filter((v) => v < 0.5).length / 3000).toBeGreaterThan(0.5)
})
test('an all-black opaque photo still yields finite points', () => {
  const p = pointsFromPixels(img(10, 10, () => [0, 0, 0, 255]), 100, { w: 10, h: 10, mode: 'portrait' }, rng(4))
  expect(p.pos.every(Number.isFinite)).toBe(true)
})
test('image mode keeps pixel colours', () => {
  const px = img(2, 1, (x) => (x === 0 ? [255, 0, 0, 255] : [0, 0, 255, 255]))
  const p = pointsFromPixels(px, 200, { w: 2, h: 1, mode: 'image' }, rng(5))
  for (let i = 0; i < 200; i++) expect(p.col[i * 4 + (X(p, i) < 0 ? 0 : 2)]).toBeCloseTo(1)
})
test('mask mode samples only glyph pixels', () => {
  const px = img(10, 10, (x, y) => (x === 5 && y === 5 ? [255, 255, 255, 255] : [0, 0, 0, 0]))
  const p = pointsFromPixels(px, 100, { w: 10, h: 10, mode: 'mask' }, rng(6))
  for (let i = 0; i < 100; i++) {
    expect(X(p, i)).toBeGreaterThanOrEqual(0)
    expect(X(p, i)).toBeLessThanOrEqual(1)
  }
})
test('hasAlpha ignores a stray transparent pixel', () =>
  expect(hasAlpha(img(100, 100, (x, y) => [0, 0, 0, x + y === 0 ? 0 : 255]))).toBe(false))
test('allocate sums exactly', () => {
  expect(allocate(100, [1, 1, 1])).toEqual([34, 33, 33])
  expect(allocate(10, [0, 1])).toEqual([0, 10])
  expect(allocate(7, [0.5, 0.25, 0.25]).reduce((a, b) => a + b)).toBe(7)
})
test('stars: edges only chain consecutive stars inside one cluster', () => {
  const stars = [
    { x: 0, y: 0, cluster: 0, index: 0 }, { x: 100, y: 0, cluster: 0, index: 1 },
    { x: 100, y: 100, cluster: 0, index: 2 }, { x: 500, y: 500, cluster: 1, index: 0 },
  ]
  const p = starPoints(stars, 2000, rng(7))
  for (let i = 0; i < 2000; i++)
    if (p.meta[i] % 100 === 99) expect(Math.min(Math.abs(Y(p, i)), Math.abs(X(p, i) - 100))).toBeLessThan(4) // hanya 0–1 dan 1–2
})
test('path: meta runs 0→1 from the first node to the last', () => {
  const nodes = [{ x: 0, y: 0 }, { x: 50, y: 300 }, { x: 0, y: 600 }]
  const p = pathPoints(nodes, 1000, rng(8))
  const lo = p.meta.indexOf(Math.min(...p.meta))
  const hi = p.meta.indexOf(Math.max(...p.meta))
  expect(Math.hypot(X(p, lo), Y(p, lo))).toBeLessThan(30)
  expect(Math.hypot(X(p, hi), Y(p, hi) - 600)).toBeLessThan(30)
  expect(p.meta.every((s) => s >= 0 && s <= 1)).toBe(true)
})
test('frames: points sit on the rectangle perimeters, split evenly', () => {
  const rects = [{ x: 0, y: 0, w: 100, h: 60 }, { x: 300, y: 0, w: 100, h: 60 }]
  const p = framePoints(rects, 1000, rng(9))
  let left = 0
  for (let i = 0; i < 1000; i++) {
    const r = X(p, i) < 150 ? (left++, rects[0]) : rects[1]
    expect(Math.abs(Math.max(Math.abs(X(p, i) - r.x) - r.w / 2, Math.abs(Y(p, i) - r.y) - r.h / 2))).toBeLessThan(3)
  }
  expect(Math.abs(left - 500)).toBeLessThanOrEqual(1)
})
test('dust stays in its box and is small', () => {
  const p = dustPoints(500, { w: 200, h: 100, d: 50 }, rng(10))
  for (let i = 0; i < 500; i++) {
    expect(Math.abs(X(p, i))).toBeLessThanOrEqual(100)
    expect(p.col[i * 4 + 3]).toBeLessThanOrEqual(0.7)
  }
})
test('intro sphere is a shell', () => {
  const p = spherePoints(300, 1000, rng(11))
  for (let i = 0; i < 300; i++) {
    const d = Math.hypot(p.pos[i * 3], p.pos[i * 3 + 1], p.pos[i * 3 + 2])
    expect(d).toBeGreaterThanOrEqual(600)
    expect(d).toBeLessThanOrEqual(1000)
  }
})
```

- [ ] **Step 2: Jalankan dan pastikan gagal**
Run: `npx vitest run tests/unit/formations.test.ts`
Expected: FAIL, karena modulnya belum ada.

- [ ] **Step 3: Implementasikan dengan nilai berikut.** Semua koordinat memakai sumbu y ke bawah, dengan titik nol di pusat kotak.

  **`pointsFromPixels`, bobot per piksel.** Rumus bantu: `luma = (0.2126r + 0.7152g + 0.0722b)/255`, dan `oval(u, v) = 1 − smoothstep(0.55, 1, √(u²+v²))` dengan u, v ∈ [−1, 1] melintasi kotak.
  - `image`: bobot 1.
  - `mask`: bobot `a/255`.
  - `portrait` dengan `hasAlpha`: bobot `a/255 · (0.25 + 0.75·luma)`.
  - `portrait` tanpa alpha: bobot `oval · smoothstep(0.08, 0.35, luma)`.
  - Jika total bobot 0: `portrait` memakai `oval` saja, mode lain memakai bobot 1.

  **`pointsFromPixels`, penyampelan dan atribut.**
  - Sampel diambil dengan distribusi kumulatif plus pencarian biner memakai `r()`. Setiap titik digeser acak di dalam piksel asalnya.
  - Posisi: `x = (px + jx)/width·w − w/2`, `y = (py + jy)/height·h − h/2`.
  - Kedalaman `z`: untuk `portrait`, `(luma − 0.5)·depth` dengan `depth` bawaan 60. Untuk mode lain, `(r() − 0.5)·4`.
  - Warna: `image` memakai rgb piksel/255. `portrait` dan `mask` memakai `TINT·(0.55 + 0.45·luma)`, dengan `mask` dihitung pakai luma = 1.
  - Ukuran: `image` 1, `mask` 1, `portrait` `0.6 + 1.4·luma`.
  - `meta` = −1.

  **Fungsi lain.**
  - `hasAlpha`: bernilai true jika ≥ 1% piksel punya alpha < 250.
  - `starPoints`:
    - Pembagian titik: `allocate(n, [0.4, 0.6])` untuk inti bintang dan garis.
    - Inti: dibagi rata per bintang, sebaran gaussian σ = 3 px, ukuran 1.6, `meta = cluster·100 + index`.
    - Garis: hanya menghubungkan `index` yang berurutan dalam satu gugus, dibagi rata per garis, sebaran ±1.5 px, ukuran 0.8, `meta = cluster·100 + 99`.
    - Jika tidak ada garis, semua titik menjadi inti.
  - `pathPoints`:
    - Kurva Catmull-Rom yang melewati semua simpul. Satu simpul saja menjadi garis vertikal ±120 px.
    - Segmen `k` dari `m` simpul menempati `s ∈ [k/(m−1), (k+1)/(m−1)]`, dan `meta = s`.
    - `z = 40·sin(2π·s)`, sebaran ±3 px, ukuran 1.1.
  - `framePoints`: `allocate` dibagi rata per persegi; titik merata di sepanjang keliling, dengan sebaran ±1.5 px dan ukuran 1.
  - `dustPoints`: titik merata di dalam kotak `±w/2, ±h/2, ±d/2`, dengan ukuran 0.6 dan warna `TINT·0.35`.
  - `spherePoints`: arah acak merata di bola, jari-jari `R·(0.6 + 0.4·r())`, ukuran 0.9.
  - Warna bawaan semua fungsi di atas `TINT`, kecuali yang disebut lain.
  - `meta` bawaan −1, kecuali di `starPoints` dan `pathPoints`. Dengan −1, debu tidak ikut tersorot sebagai "gugus 0, bintang 0" di shader (Task 6).

- [ ] **Step 4: Jalankan dan pastikan lulus**
Run: `npx vitest run tests/unit/formations.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**
```bash
git add src/lib/scene/formations.ts tests/unit/formations.test.ts
git commit -m "feat(scene): pure particle formation builders (photo, text mask, stars, path, frames, dust)"
```

---

### Task 4: Kerangka imersif: flag, DOM adegan, Director, Lenis, indikator

**Files:**
- Create:
  - `src/components/scene/ImmersiveFlag.tsx`, `src/components/scene/Director.tsx`, `src/components/scene/SmoothScroll.tsx`, `src/components/scene/SceneRoot.tsx`
  - `src/lib/scene/use-immersive.ts`, `src/lib/scene/store.ts`, `src/lib/scene/dom.ts`
- Modify: `src/app/[locale]/layout.tsx`: tambah `<head><ImmersiveFlag /></head>`, dan pasang `<SceneRoot />` sebelum `<Navbar />`.
- Modify: `src/components/common/Section.tsx`: tambah prop wajib `sceneLabel: string`, lalu render `data-scene={id}` dan `data-label={sceneLabel}`.
- Modify: `src/components/sections/{About,Skills,Projects,Experience,Credentials}.tsx`: teruskan `sceneLabel` dari `getTranslations('scene.labels')`.
- Modify: `src/components/sections/{Hero,Contact}.tsx`: tulis `data-scene` dan `data-label` langsung di `<section>`.
- Modify: `src/components/layout/Navbar.tsx`: tambah indikator adegan.
- Modify: `src/lib/site.ts`: tambah `export const NAV_OFFSET = 96`.
- Modify: `src/app/globals.css`: tambah lapisan kanvas, varian, dan `.glass` (lihat di bawah).
- Modify: `src/messages/{id,en}.json`: tambah `scene.labels.{hero,about,skills,projects,experience,credentials,contact}`:
  - ID: Beranda, Tentang, Keahlian, Karya, Pengalaman, Sertifikat, Kontak.
  - EN: Home, About, Skills, Work, Experience, Credentials, Contact.
- Modify: `package.json`: jalankan `npm i lenis@1.3.28 --save-exact`.
- Test: `tests/e2e/scenes.spec.ts`

**Interfaces:**
- Consumes: `computeScroll`, `Bound`, `ScrollState`, `hash` dari Task 2.
- Produces: **kontrak DOM**. Adegan dibaca dari atribut berikut, sesuai urutannya di DOM:

| Atribut | Letak | Arti |
|---|---|---|
| `data-scene="<id>"` | section atau pembungkus | satu adegan |
| `data-label="<teks>"` | section beranda | label adegan yang sudah diterjemahkan; section tanpa label tidak dihitung indikator |
| `data-anchor="portrait"` + `data-src`, `data-text` | kotak potret | foto (boleh kosong) dan teks cadangan (`GFJ`) yang digambar dengan font elemen anchor |
| `data-anchor="image"` + `data-src` | kotak sampul di halaman detail | gambar sampul |
| `data-anchor="text"` + `data-text` | elemen teks | teks digambar dengan font hasil `getComputedStyle` elemen itu |
| `data-anchor="stars"` | kotak rasi | bintang dibaca dari `[data-star][data-x][data-y][data-cluster][data-index]` di section yang sama; x dan y bernilai 0..1 relatif terhadap kotak ini |
| `data-anchor="path"` | daftar pengalaman | simpul jalur diambil dari `[data-node]` di dalamnya |
| `data-anchor="frames"` | grid sertifikat | bingkai diambil dari `[data-frame]` di dalamnya |
| `data-anchor="covers"` | daftar langkah project | diambil dari `[data-step][data-cover]` di dalamnya; ruang dunia, bukan dokumen |
| `.anchor-fallback` | anak anchor | isi HTML cadangan; aturan sembunyi-tampilnya per jenis ada di Task 7 dan Task 13 |

Section tanpa anchor menjadi formasi debu.

```ts
// dom.ts
export type Box = { x: number; y: number; w: number; h: number }   // px dokumen; x = pusat − innerWidth/2, y = pusat dari atas dokumen
export type AnchorSpec =
  | { kind: 'portrait'; el: HTMLElement; box: Box; src: string; text: string; font: string }
  | { kind: 'image'; el: HTMLElement; box: Box; src: string }
  | { kind: 'text'; el: HTMLElement; box: Box; text: string; font: string }
  | { kind: 'stars'; el: HTMLElement; box: Box; stars: { x: number; y: number; cluster: number; index: number }[] } // px lokal kotak
  | { kind: 'path'; el: HTMLElement; box: Box; nodes: { x: number; y: number }[] }                                    // px lokal kotak
  | { kind: 'frames'; el: HTMLElement; box: Box; rects: { x: number; y: number; w: number; h: number }[] }          // px lokal kotak
  | { kind: 'covers'; el: HTMLElement; items: { src: string; center: number }[] }                                     // center = y dokumen
export type SceneSpec = { id: string; label: string | null; top: number; height: number; anchors: AnchorSpec[]; key: string }
export function readScenes(root?: ParentNode): SceneSpec[]
export function fontOf(el: Element): string   // `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}` dari getComputedStyle; mengisi `font` anchor portrait dan text
// key = String(hash(JSON anchor tanpa `el` dan tanpa `center`) + innerWidth). innerHeight sengaja tidak dimasukkan,
// supaya toolbar HP yang muncul atau hilang tidak memicu bangun ulang.

// store.ts
export const sceneState = {
  scenes: [] as SceneSpec[], bounds: [] as Bound[], maxScroll: 0,
  scroll: { from: 0, to: 0, t: 0, active: 0 } as ScrollState,
  pointer: { x: 0, y: 0, inside: false },   // px viewport
  highlight: { cluster: -1, star: -1 },
  readiness: 0, count: 0, camZ: 0, path: 0,
  built: {} as Record<string, string>,      // id adegan → key formasi yang sudah dibangun
}
export type Indicator = { index: number; total: number; label: string }
export function setIndicator(next: Indicator | null): void
export function useIndicator(): Indicator | null          // useSyncExternalStore; server snapshot null
// Khusus development: window.__scene = sceneState (kait untuk tes; tidak ada di production)

// use-immersive.ts
export function useImmersive(): boolean   // useSyncExternalStore; server snapshot false; MutationObserver pada atribut <html>
export function leaveImmersive(): void    // cabut data-immersive, data-scene-ready, dan data-opening dari <html>
```

- **`ImmersiveFlag`.** Render skrip berikut memakai pola komponen dari bagian *Extracting a reusable component* di `preventing-flash-before-hydration.md` (pergantian `type` ditambah `suppressHydrationWarning`):
  `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){var g=document.createElement('canvas').getContext('webgl2');if(g){document.documentElement.setAttribute('data-immersive','');var l=g.getExtension('WEBGL_lose_context');l&&l.loseContext()}}}catch(e){}`
- **`Director`** (klien, tanpa output).
  - `measure()`: isi `sceneState.scenes` dari `readScenes()`, isi `bounds`, set `maxScroll = scrollHeight − innerHeight`, lalu panggil `update()`.
  - Pemicu `measure()`:
    - saat mount;
    - saat `usePathname()` atau `useSearchParams()` berubah;
    - `ResizeObserver(document.body)`;
    - event `resize` di window, di-debounce 150 ms;
    - `document.fonts.ready`.
  - `update()` dipanggil dari event `scroll` (pasif, dibatasi sekali per frame). Isinya:
    - hitung `computeScroll(...)`;
    - set `document.documentElement.dataset.scene` ke id adegan aktif;
    - saat adegan aktif berganti, panggil `setIndicator(...)` dengan posisi adegan aktif di antara adegan berlabel, atau `null`.
  - Sorotan skill, didelegasikan di `document`:
    - `pointerover` / `focusin` pada `[data-star]` → `highlight = { cluster, star }`.
    - `pointerout` / `focusout` → `highlight = { cluster: -1, star: -1 }`.
  - Pointer: `pointermove` pasif di window mengisi `sceneState.pointer`; `pointerleave` di `document` membuat `inside = false`.
- **`SmoothScroll`** (klien). Hanya dirender jika `useReducedMotion() === false`.
  - Buat `new Lenis({ autoRaf: true })` dan impor `'lenis/dist/lenis.css'`.
  - Pasang listener `click` di `document` pada fase capture. Syarat yang ditangani: klik kiri tanpa tombol modifier, pada `a[href]` yang bukan `target=_blank`, dengan origin dan pathname sama dengan halaman sekarang dan punya `hash` yang elemennya ada. Jika syaratnya terpenuhi:
    1. `preventDefault()`. Karena dipanggil di fase capture, `next/link` melihat `defaultPrevented` dan tidak bernavigasi.
    2. `lenis.scrollTo(el, { offset: -NAV_OFFSET })`.
    3. `history.pushState(null, '', url.hash)`.
  - Pasang `MutationObserver` pada atribut `data-scroll-locked` di `body` (dipasang oleh dialog Radix): `lenis.stop()` saat atribut ada, `lenis.start()` saat hilang.
  - Panggil `destroy()` saat unmount.
- **`SceneRoot`** (klien). Isi di task ini: `<Suspense fallback={null}><Director /></Suspense>` dan `{!reduced && <SmoothScroll />}`. Scene ditambahkan di Task 5 dan Opener di Task 8.
- **Navbar.**
  - Bilahnya memakai `.glass` (spec §6: bilah kaca minimal).
  - Jika `useIndicator()` tidak null, render `<p data-testid="scene-indicator" aria-hidden>`.
  - Isinya `NN / TT` (dua digit), diikuti `<span className="hidden sm:inline"> · {label}</span>`.
- **CSS** (`globals.css`):
  - Varian: `@custom-variant immersive (&:where([data-immersive] *));` dan `@custom-variant ready (&:where([data-scene-ready] *));`.
  - Lapisan kanvas: `.scene-canvas { position: fixed; inset: 0; z-index: 0; pointer-events: none }` dan `html[data-opening] .scene-canvas { z-index: 101 }`.
  - Konten di atas kanvas: `main, body > footer { position: relative; z-index: 1 }`.
  - `.glass`: latar `color-mix(in oklab, var(--background) 55%, transparent)`, `backdrop-filter: blur(14px)`, border `color-mix(in oklab, var(--foreground) 12%, transparent)`, radius `var(--radius-card)`.

- [ ] **Step 1: Tulis test yang gagal** di `tests/e2e/scenes.spec.ts`:

```ts
import { expect, test, type Page } from '@playwright/test'

const indicator = (page: Page) => page.getByTestId('scene-indicator')

test('scenes are numbered and the indicator follows the scroll', async ({ page }) => {
  await page.goto('/id', { waitUntil: 'networkidle' })
  await expect(page.locator('[data-scene][data-label]')).toHaveCount(7)
  await expect(indicator(page)).toHaveText('01 / 07 · Beranda')
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await expect(indicator(page)).toHaveText('07 / 07 · Kontak')
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'contact')
})

test.describe('smooth scroll', () => {
  test.use({ reducedMotion: 'no-preference' })
  test.beforeEach(async ({ page }) => page.addInitScript(() => sessionStorage.setItem('preloader-seen', '1')))

  test('menu link lands on the section; Back returns to the top', async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 768, 'desktop menu')
    await page.goto('/id', { waitUntil: 'networkidle' })
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Kontak', exact: true }).click()
    await expect(page).toHaveURL(/\/id#contact$/)
    await expect(indicator(page)).toHaveText('07 / 07 · Kontak')
    await page.goBack()
    await expect(page).toHaveURL(/\/id$/)
    await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(50)
  })

  test('a deep link lands on its section', async ({ page }) => {
    await page.goto('/id#experience', { waitUntil: 'networkidle' })
    await expect(page.locator('#experience')).toBeInViewport()
  })

  test('the page does not scroll behind an open dialog', async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 768, 'wheel on desktop')
    await page.goto('/id', { waitUntil: 'networkidle' })
    await page.locator('#credentials').getByRole('button', { name: /Nama Sertifikat 1/ }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    const before = await page.evaluate(() => scrollY)
    await page.mouse.wheel(0, 800)
    await page.waitForTimeout(400)
    expect(await page.evaluate(() => scrollY)).toBe(before)
  })
})
```

- [ ] **Step 2: Jalankan dan pastikan gagal**
Run: `npx playwright test tests/e2e/scenes.spec.ts`
Expected: FAIL, karena `[data-scene]` dan `scene-indicator` belum ada.

- [ ] **Step 3: Implementasikan sesuai Interfaces di atas.**

- [ ] **Step 4: Jalankan dan pastikan lulus**
Run: `npx playwright test tests/e2e/{scenes,navigation,hero,sections}.spec.ts && npm run typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**
```bash
git add -A
git commit -m "feat(scene): immersive flag, DOM scene contract, director, Lenis smooth scroll and navbar scene indicator"
```

---

### Task 5: Kanvas dan siklus hidupnya

**Files:**
- Create: `src/components/scene/Scene.tsx` (default export `Scene`), `src/components/scene/BackgroundStars.tsx`, `tests/e2e/helpers/webgl.ts`
- Modify: `src/components/scene/SceneRoot.tsx`
  - `const Scene = dynamic(() => import('./Scene'), { ssr: false })`.
  - Jika `useImmersive()` bernilai true, render `<SceneBoundary><Scene /></SceneBoundary>`.
  - `SceneBoundary` adalah class error boundary di file yang sama. Saat menangkap error, ia memanggil `leaveImmersive()` dan merender `null`.
- Test: `tests/e2e/immersive.spec.ts`

**Interfaces:**
- Consumes:
  - Dari Task 2: `particleCount`, `DPR_STEPS`, `cameraBase`, `FOV`.
  - Dari Task 4: `sceneState`, `useImmersive`, `leaveImmersive`.
- Produces:
  - **Kanvas.** `Scene` merender:
    `<Canvas className="scene-canvas" aria-hidden="true" style={{ position: 'fixed', inset: 0, pointerEvents: 'none' }} dpr={dpr} gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }} camera={{ fov: FOV, near: 1, far: 60_000 }}>`.
  - **Kamera.** Diam di `(0, 0, cameraBase(innerHeight))`. Nilainya dihitung ulang saat resize dan disimpan di `sceneState.camZ`.
  - **Jumlah partikel.** Di `onCreated`, isi `sceneState.count = particleCount({ width: innerWidth, cores: navigator.hardwareConcurrency ?? 4, software })`. Nilai `software` bernilai true jika string renderer cocok dengan `/swiftshader|llvmpipe|software/i`; string diambil dari `WEBGL_debug_renderer_info` jika ada, kalau tidak dari `gl.RENDERER`.
  - **DPR.**
    - Mulai dari `min(devicePixelRatio, 1.5)`.
    - `<PerformanceMonitor flipflops={3}>` menurunkan atau menaikkan DPR satu anak tangga `DPR_STEPS`, tidak pernah melebihi `devicePixelRatio`.
    - `onFallback` memasang anak tangga terakhir.
  - **Kesiapan** (`sceneState.readiness`).
    - 0.3 saat `Scene` mount.
    - 0.5 setelah `document.fonts.ready`.
    - 1 setelah frame pertama dirender; saat itu pasang `html[data-scene-ready]`. Task 6 menyempurnakan tahapan ini.
  - **Konteks hilang.** Event `webglcontextlost` pada `gl.domElement` memanggil `leaveImmersive()`. Setelah itu `useImmersive()` bernilai false dan `SceneRoot` melepas Scene.
  - **`BackgroundStars`.**
    - Satu `THREE.Points` berisi 3000 bintang, atau 1500 jika `innerWidth < 768`.
    - Sebaran x, y ∈ ±1.6·max(vw, vh), dan z ∈ [−40 000, base − 200].
    - Ukuran 1–2.2 px, warna `#F2F1EE`, alpha 0.35–0.9.
    - Berkelip lewat `sin(uTime + seed)` di shader.
  - **Helper tes.** `blockWebGL(page: Page): Promise<void>` memakai `addInitScript` untuk mengganti `HTMLCanvasElement.prototype.getContext` agar mengembalikan `null` untuk semua tipe `webgl*`.

- [ ] **Step 1: Tulis test yang gagal** di `tests/e2e/immersive.spec.ts`:

```ts
import { expect, test, type Page } from '@playwright/test'
import { blockWebGL } from './helpers/webgl'

const html = (page: Page) => page.locator('html')
const canvas = (page: Page) => page.locator('.scene-canvas')
const ready = (page: Page) => expect(html(page)).toHaveAttribute('data-scene-ready', '', { timeout: 40_000 })

test.describe('motion allowed', () => {
  test.use({ reducedMotion: 'no-preference' })
  test.setTimeout(60_000)
  test.beforeEach(async ({ page }) => page.addInitScript(() => sessionStorage.setItem('preloader-seen', '1')))

  test('flag is set before hydration and the scene comes alive', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.addInitScript(() =>
      document.addEventListener('DOMContentLoaded', () => {
        ;(window as any).__flagAtDcl = document.documentElement.hasAttribute('data-immersive')
      }),
    )
    await page.goto('/id')
    expect(await page.evaluate(() => (window as any).__flagAtDcl)).toBe(true)
    await ready(page)
    await expect(canvas(page)).toHaveAttribute('aria-hidden', 'true')
    await expect(canvas(page)).toHaveCSS('pointer-events', 'none')
    expect(errors).toEqual([])
  })

  test('losing the WebGL context falls back to the plain page', async ({ page }) => {
    await page.goto('/id')
    await ready(page)
    await page.evaluate(() =>
      document.querySelector<HTMLCanvasElement>('.scene-canvas canvas')!.getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext(),
    )
    await expect(html(page)).not.toHaveAttribute('data-immersive')
    await expect(canvas(page)).toHaveCount(0)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })

  test('without WebGL the page is complete and static', async ({ page }) => {
    await blockWebGL(page)
    await page.goto('/id', { waitUntil: 'networkidle' })
    await expect(html(page)).not.toHaveAttribute('data-immersive')
    await expect(canvas(page)).toHaveCount(0)
    await expect(page.locator('#contact').getByRole('button', { name: 'Kirim pesan' })).toBeEnabled()
  })
})

test('reduced motion: no flag, no canvas', async ({ page }) => {
  await page.goto('/id', { waitUntil: 'networkidle' })
  await expect(html(page)).not.toHaveAttribute('data-immersive')
  await expect(canvas(page)).toHaveCount(0)
})
```

- [ ] **Step 2: Jalankan dan pastikan gagal**
Run: `npx playwright test tests/e2e/immersive.spec.ts --project=desktop`
Expected: FAIL, karena `.scene-canvas` belum ada.

- [ ] **Step 3: Implementasikan sesuai Interfaces.**

- [ ] **Step 4: Jalankan dan pastikan lulus**
Run: `npx playwright test tests/e2e/immersive.spec.ts && npm run typecheck`
Expected: PASS di kedua project.

- [ ] **Step 5: Commit**
```bash
git add -A
git commit -m "feat(scene): lazy R3F canvas with adaptive DPR, starfield, readiness and context-loss fallback"
```

---

### Task 6: Mesin partikel: formasi, morph, pointer

**Files:**
- Create: `src/lib/scene/raster.ts`, `src/lib/scene/build.ts`, `src/components/scene/Particles.tsx`, `src/components/scene/shaders.ts`
- Modify: `src/components/scene/Scene.tsx`: pasang `<Particles />` dan perbarui tahapan kesiapan.
- Test: `tests/unit/build.test.ts`, ditambah tes baru di `tests/e2e/immersive.spec.ts`

**Interfaces:**
- Consumes:
  - Dari Task 2: `computeScroll`, `stepCursor`, `cameraBase`, `rng`, `hash`.
  - Dari Task 3: semua pembangun formasi.
  - Dari Task 4: `SceneSpec` dan `sceneState`.
- Produces:
```ts
// raster.ts (browser)
export function sampleUrl(src: string, w: 384 | 1080): string     // `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`
export function loadPixels(src: string): Promise<Pixels>          // new Image() satu origin dari sampleUrl(src, 384) → decode() → getImageData; gagal = reject
export function rasterText(text: string, font: string, w: number, h: number): Promise<Pixels> // tunggu document.fonts.load(font); teks putih di tengah, diskalakan muat w×h; sisi terpanjang kanvas maks 512 px
// build.ts: tanpa akses DOM langsung; semua I/O lewat `io`, jadi bisa diuji di node
export type Formation = Points & { doc: boolean; kind: 0 | 1 | 2 }   // 1 = rasi (meta = gugus·100 + indeks, 99 = garis); 2 = jalur (meta = s)
export type Io = { loadPixels: typeof loadPixels; rasterText: typeof rasterText }   // diganti tiruan di tes unit
export function buildFormation(scene: SceneSpec, n: number, view: { w: number; h: number }, r: () => number, io: Io = { loadPixels, rasterText }): Promise<Formation>
export function introFormation(n: number, view: { w: number; h: number }, r: () => number): Formation  // spherePoints(n, 0.9·max(w, h)); ruang dunia
```

**Aturan `buildFormation`:**
- **Bobot tiap anchor** untuk `allocate`: `portrait` 1, `image` 1, `text` 0.35 per elemen, `stars` 1, `path` 1, `frames` 1, `covers` 1. Ditambah debu sebesar 0.12 dari total. Debu berada di persegi section (dokumen), kecuali untuk covers yang memakai debu ruang dunia.
- **Formasi dokumen** (`doc: true`): titik tiap bagian ditambah pusat kotaknya `(box.x, box.y)`. Section tanpa anchor seluruhnya menjadi debu di persegi section: x ∈ ±0.6·vw, tinggi section, z ±300.
- **Gambar yang gagal dimuat** tidak pernah dilempar ke atas.
  - Tangkap errornya, catat dengan `console.warn('[scene] image fallback', src)`, lalu pakai cadangannya.
  - Tes foto di Task 7 memakai peringatan ini untuk membedakan foto yang benar-benar tersampel dari cadangan.
  - `src` kosong bukan kegagalan, jadi tidak dicatat.
- **`portrait`:**
  - `io.loadPixels(src)`, lalu diskalakan "contain" ke dalam kotak (rasio foto dipertahankan), lalu `pointsFromPixels(mode 'portrait', depth 60)`.
  - Jika `src` kosong (`loadPixels` tidak dipanggil) atau gagal dimuat: `io.rasterText(text, font, w, h)`, lalu mode `mask`.
- **`image`:** `io.loadPixels`, lalu "contain", lalu mode `image`. Jika `src` kosong atau gagal dimuat, pakai `framePoints` dengan persegi kotak itu.
- **`text`:** `io.rasterText(text, font, w, h)`, lalu mode `mask`.
- **`stars`** memakai `starPoints` (kind 1). **`path`** memakai `pathPoints` (kind 2). **`frames`** memakai `framePoints`.
- **`covers`** (`doc: false`, ruang dunia dengan y ke atas, jadi y dibalik):
  - Pusat sampul `i`: `(vw ≥ 1024 ? 0.16·vw : 0, vw ≥ 1024 ? 0 : 0.12·vh, −i·D)`, dengan `D = 1.25·cameraBase(vh)`.
  - Ukuran: `w = vw ≥ 1024 ? min(0.46·vw, 760) : 0.84·vw`, dan `h = w/1.6`.
  - Titik dibagi rata per sampul memakai mode `image`. Sampul kosong atau gagal dimuat memakai `framePoints`.
  - Anchor `covers` tanpa item diperlakukan seperti tidak ada.

**`Particles`:**
- **Geometri.** Satu `THREE.Points` berisi `sceneState.count` titik, dengan `frustumCulled = false`.
- **Atribut:** `aFrom`(3), `aTo`(3), `aColFrom`(4), `aColTo`(4), `aMetaFrom`(1), `aMetaTo`(1), dan `aSeed`(1, dari `rng`).
- **Material:** `ShaderMaterial` dengan `transparent`, `depthWrite: false`, dan `AdditiveBlending`.
- **Uniform:** `uT, uTime, uScroll, uView (vec2), uCamZ, uBase, uFromDoc, uToDoc, uFromKind, uToKind, uPointer (vec3: x, y, kekuatan), uTilt (vec2), uPivot (vec3), uHi (vec2), uPath, uPixelRatio, uAlpha`.
- **Vertex shader:**
  - Konversi dokumen → dunia: `(x, uScroll + uView.y/2 − y, z + uCamZ − uBase)`. Titik ruang dunia dipakai apa adanya.
  - Jeda per partikel `aSeed·0.35`, lalu `t_i` di-ease.
  - Lintasan terbang memakai noise 3D dengan amplitudo 80 px × `sin(π·t_i)`.
  - Napas saat diam: ±1.5 px.
  - Tolakan pointer: radius 90 px di bidang xy dunia, dikali `uPointer.z`.
  - Kemiringan: rotasi di sekitar `uPivot` sebesar `uTilt`.
  - Ukuran: `col.w · uPixelRatio · 2 · uBase / −mvPosition.z`.
  - Kind 1, hanya untuk titik dengan `meta ≥ 0`: bila gugus (`floor(meta/100)`) = `uHi.x`, kecerahan ×1.6; bila indeksnya (`meta mod 100`) juga = `uHi.y`, ukuran ×2.6.
  - Kind 2: titik dengan `meta < 0` atau `meta ≤ uPath` menyala penuh, sisanya ×0.25.
- **Fragment shader:** sprite bulat lembut (`discard` jika r > 0.5), warna × alpha × `uAlpha`.

**Loop per frame (`useFrame`):**
- **Pasangan formasi.**
  - Hitung `s = computeScroll(sceneState.bounds, scrollY, innerHeight, sceneState.maxScroll)` dan simpan ke `sceneState.scroll`.
  - Jika pasangan yang sedang tampil sudah menunjukkan adegan target, biarkan.
  - Jika belum, unggah formasi `(s.from, s.to)` ke atribut. Jika salah satunya belum dibangun, pasangan lama dipertahankan sampai selesai.
  - Isi `uT = s.t`.
- **Pointer.** `uPointer.xy = (pointer.x − vw/2, vh/2 − pointer.y)`. Kekuatannya di-ease (k = 0.1) menuju 1 saat `pointer.inside`, dan menuju 0 saat tidak.
- **Kemiringan.** Jika formasi yang tampil punya anchor `portrait`, `uPivot` = pusat kotak itu dalam koordinat dunia. `uTilt = (−(py/vh − 0.5), (px/vw − 0.5))·2·8°`, di-ease. Jika tidak ada anchor `portrait`, `uTilt` menuju 0.
- **Bangun ulang.** Bandingkan identitas `sceneState.scenes`. Jika berubah, bangun ulang hanya adegan yang `key`-nya berubah:
  - adegan yang sedang aktif dulu;
  - sisanya berurutan, diselingi `await new Promise(requestAnimationFrame)`;
  - setiap selesai, simpan di `Map` dan isi `sceneState.built[id] = key`.
- **Intro.** Saat formasi pertama selesai dibangun, unggah pasangan `(intro, adegan sekarang)`. Animasikan `uT` dari 0 ke 1 selama 1600 ms dengan ease-in-out, lalu kendali dikembalikan ke scroll.
- **Tahapan kesiapan:**
  - 0.3 saat mount;
  - 0.5 setelah `fonts.ready`;
  - 0.9 setelah formasi adegan aktif pertama selesai dibangun;
  - 1 setelah frame pertama intro dirender (saat itu `data-scene-ready` dipasang).

- [ ] **Step 1: Tulis test yang gagal**

Isi `tests/unit/build.test.ts`. Tes berjalan di env node, dengan `io` tiruan menggantikan browser:

```ts
import { buildFormation, type Io } from '@/lib/scene/build'
import type { AnchorSpec, SceneSpec } from '@/lib/scene/dom'
import { rng } from '@/lib/scene/rng'

const glyph = { width: 4, height: 4, data: new Uint8ClampedArray(64).fill(255) }
const el = {} as HTMLElement
const view = { w: 1440, h: 900 }
const scene = (anchors: AnchorSpec[], top = 0, height = 900): SceneSpec => ({ id: 's', label: null, top, height, anchors, key: 'k' })
const failing: Io = { loadPixels: () => Promise.reject(new Error('404')), rasterText: async () => glyph }
const portrait = (src: string): AnchorSpec => ({ kind: 'portrait', el, box: { x: 0, y: 450, w: 400, h: 500 }, src, text: 'GFJ', font: 'italic 400 16px serif' })

test('a broken photo falls back to the initials, with a warning instead of a throw', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const asked: string[] = []
  const f = await buildFormation(scene([portrait('https://x.test/a.jpg')]), 1000, view, rng(1), { ...failing, rasterText: async (t) => (asked.push(t), glyph) })
  expect(asked).toEqual(['GFJ'])
  expect(warn).toHaveBeenCalledWith('[scene] image fallback', 'https://x.test/a.jpg')
  expect(f.pos).toHaveLength(3000)
  expect(f.pos.every(Number.isFinite)).toBe(true)
})
test('an empty photo goes straight to the initials', async () => {
  let loads = 0
  await buildFormation(scene([portrait('')]), 500, view, rng(2), { loadPixels: async () => (loads++, glyph), rasterText: async () => glyph })
  expect(loads).toBe(0)
})
test('a cover that fails to load becomes a frame around its box', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  const box = { x: 100, y: 500, w: 320, h: 200 }
  const f = await buildFormation(scene([{ kind: 'image', el, box, src: 'https://x.test/c.jpg' }]), 2000, view, rng(3), failing)
  let onEdge = 0
  for (let i = 0; i < 2000; i++) {
    const dx = Math.abs(f.pos[i * 3] - box.x) - box.w / 2
    const dy = Math.abs(f.pos[i * 3 + 1] - box.y) - box.h / 2
    if (Math.abs(Math.max(dx, dy)) < 3) onEdge++
  }
  expect(onEdge / 2000).toBeGreaterThan(0.85) // ±11% sisanya debu
})
test('a scene without anchors is dust over its own section', async () => {
  const f = await buildFormation(scene([], 1000, 800), 500, view, rng(4), failing)
  expect(f.doc).toBe(true)
  for (let i = 0; i < 500; i++) {
    expect(Math.abs(f.pos[i * 3])).toBeLessThanOrEqual(0.6 * view.w)
    expect(f.pos[i * 3 + 1]).toBeGreaterThanOrEqual(1000)
    expect(f.pos[i * 3 + 1]).toBeLessThanOrEqual(1800)
  }
})
```

Tambahan di describe `motion allowed` di `immersive.spec.ts`:

```ts
test('every scene gets a formation and the page bottom shows the last one', async ({ page }) => {
  await page.goto('/id')
  await ready(page)
  await expect
    .poll(() => page.evaluate(() => {
      const s = (window as any).__scene
      return s.scenes.every((x: { id: string; key: string }) => s.built[x.id] === x.key)
    }), { timeout: 20_000 })
    .toBe(true)
  await page.keyboard.press('End')
  await expect
    .poll(() => page.evaluate(() => {
      const s = (window as any).__scene
      return s.scroll.active === s.scenes.length - 1 && s.scroll.from === s.scroll.to
    }))
    .toBe(true)
})
```

- [ ] **Step 2: Jalankan dan pastikan gagal**
Run: `npx vitest run tests/unit/build.test.ts` dan `npx playwright test tests/e2e/immersive.spec.ts -g "every scene" --project=desktop`
Expected: FAIL, karena `build.ts` belum ada dan `built` masih kosong.

- [ ] **Step 3: Implementasikan sesuai Interfaces.**

- [ ] **Step 4: Jalankan dan pastikan lulus**
Run: `npx vitest run && npx playwright test tests/e2e/immersive.spec.ts && npm run typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**
```bash
git add -A
git commit -m "feat(scene): particle engine with DOM-anchored formations, scroll morphs, pointer repel and tilt"
```

---

### Task 7: Hero dan Tentang

**Files:**
- Modify: `src/components/sections/Hero.tsx`
  - `<section id="hero" data-scene="hero" data-label=… className="relative isolate flex min-h-svh flex-col justify-end …">`.
  - **Anchor potret:** `<div data-anchor="portrait" data-src={photo_url ?? ''} data-text="GFJ" className="absolute inset-x-6 top-[10svh] mx-auto h-[56svh] max-w-[680px] font-display italic">`. Font elemen ini dipakai untuk inisial partikel.
  - **Isi cadangan anchor:** `.anchor-fallback` dengan kelas `ready:opacity-0 transition-opacity duration-700`.
    - Jika ada foto: `next/image` dengan `loading="eager"`, `fetchPriority="high"`, `alt={photo_alt || name}`, `object-contain`, dan kelas `halftone`. Jangan pakai `priority`, karena prop itu deprecated sejak Next 16 (`node_modules/next/dist/docs/app/api-reference/components/image.md`).
    - Jika tidak ada foto: `<span aria-hidden>` berisi "GFJ" dengan font serif miring.
  - **Blok teks** di bawah, di atas scrim `bg-gradient-to-t from-background via-background/80 to-transparent`. Urutannya:
    1. label;
    2. `h1` dengan ukuran `text-[clamp(3rem,10vw,9.5rem)] leading-[0.9]`, dan kata terakhir tetap `.text-gradient`;
    3. peran (span statis dari Task 1);
    4. kampus;
    5. CTA "Lihat karya" (`/#projects`) dan "Unduh CV";
    6. bio.
  - **Petunjuk scroll:** hanya tampil saat imersif (`hidden immersive:flex`) dengan teks `scene.scrollHint`.
- Modify: `src/components/sections/About.tsx`
  - Grid `md:grid-cols-[2fr_3fr]`.
  - Kiri: `<div data-anchor="portrait" data-src=… data-text="GFJ" aria-hidden className="hidden immersive:block aspect-[4/5] w-full max-w-[360px] font-display italic" />`.
  - Kanan: bio dengan `font-display italic text-[clamp(1.5rem,3vw,2.25rem)]`, lalu statistik.
- Modify: `src/components/common/StatCard.tsx`: elemen nilai menjadi `<p data-anchor="text" data-text={value} …><CountUp value={value} /></p>`, dan kartunya memakai `.glass`.
- Modify: `src/app/globals.css`: tambah `.halftone`, yaitu topeng titik `radial-gradient(circle, #000 55%, transparent 60%)` dengan ukuran 6 px, digabung vinyet oval memakai `mask-composite: intersect`.
- Modify: `src/messages/{id,en}.json`:
  - `sections.hero.ctaProjects` diubah menjadi "Lihat karya" / "View work".
  - Tambah `scene.scrollHint`: "Gulir untuk menjelajah" / "Scroll to explore".
- Test:
  - Ubah `tests/e2e/hero.spec.ts`: teks "Lihat Project" menjadi "Lihat karya".
  - Tulis ulang `tests/e2e/about-photo.spec.ts`.
  - Tambahan di `tests/e2e/immersive.spec.ts`.

**Interfaces:**
- Consumes: kontrak DOM dari Task 4, dan jenis `portrait` / `text` dari Task 6.
- Produces: `StatCard` tetap memakai `data-testid="stat-card"`, sehingga `reveal-scroll.spec.ts` tetap berlaku.

- [ ] **Step 1: Tulis test yang gagal**

Ubah `tests/e2e/about-photo.spec.ts`.
- Pola lamanya tetap dipakai, karena seed tidak punya foto: unggah PNG 1×1 → ubah baris profil → pulihkan di `finally`.
- Ganti nama tesnya menjadi `an uploaded photo shows in the hero and feeds the particle portrait`.
- Naikkan `test.setTimeout` ke `180_000`.
- Ganti isi blok `try` dengan:

```ts
await db.from('profile').update({ photo_url: url, photo_alt: alt }).eq('id', 1)
const img = page.locator('#hero [data-anchor="portrait"] img')
// profile is cached up to 60 s (CONTENT_LIFE)
await expect(async () => {
  await page.goto('/id', { waitUntil: 'networkidle' })
  await expect(img).toHaveAttribute('alt', alt, { timeout: 1000 })
  await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { timeout: 3000 }).toBe(true)
}).toPass({ timeout: 90_000, intervals: [2000] })

// Kanvas aktif: foto yang sama harus tersampel lewat /_next/image, bukan jatuh ke inisial.
const fallbacks: string[] = []
page.on('console', (m) => {
  if (m.type() === 'warning' && m.text().includes('[scene]')) fallbacks.push(m.text())
})
await page.emulateMedia({ reducedMotion: 'no-preference' })
await page.addInitScript(() => sessionStorage.setItem('preloader-seen', '1'))
await page.goto('/id')
await expect(page.locator('html')).toHaveAttribute('data-scene-ready', '', { timeout: 40_000 })
await expect(page.locator('#hero [data-anchor="portrait"]')).toHaveAttribute('data-src', url)
await expect
  .poll(() => page.evaluate(() => {
    const s = (window as any).__scene
    return s.scenes.every((x: { id: string; key: string }) => s.built[x.id] === x.key)
  }), { timeout: 20_000 })
  .toBe(true)
expect(fallbacks).toEqual([])
```

Tambahan di describe `motion allowed` di `immersive.spec.ts`:

```ts
test('the hero portrait and the stats feed the canvas; the fallback fades once ready', async ({ page }) => {
  await page.goto('/id')
  await ready(page)
  const portrait = page.locator('#hero [data-anchor="portrait"]')
  await expect(portrait).toHaveAttribute('data-text', 'GFJ') // seed tanpa foto: partikel menyusun inisial
  await expect(portrait.locator('.anchor-fallback')).toHaveCSS('opacity', '0')
  await expect(page.locator('#about [data-anchor="text"]')).toHaveCount(3)
  await expect.poll(() => page.evaluate(() => (window as any).__scene.built.hero)).toBeTruthy()
})
```

Di tes `without WebGL the page is complete and static`, tambahkan `await expect(page.locator('#hero [data-anchor="portrait"] .anchor-fallback')).toBeVisible()`. Isinya foto, atau inisial bila tidak ada foto.

- [ ] **Step 2: Jalankan dan pastikan gagal**
Run: `npx playwright test tests/e2e/{about-photo,immersive,hero}.spec.ts`
Expected: FAIL, karena anchor potret belum ada.

- [ ] **Step 3: Implementasikan sesuai Files.**

- [ ] **Step 4: Jalankan dan pastikan lulus**
Run: `npx playwright test tests/e2e/{about-photo,immersive,hero,reveal-scroll,typography,responsive}.spec.ts`
Expected: PASS. `hero.spec` harus tetap lulus di 360×640 dan 1440×900 untuk US-001: nama, kedua peran, kampus, dan CTA terlihat tanpa scroll.

- [ ] **Step 5: Cek visual.** Jalankan `npm run dev:mock` (seed tes tidak punya foto), lalu buka `/id` di 1440×900 dan 360×640 dengan motion diizinkan. Ambil screenshot setelah `data-scene-ready`. Yang harus dipastikan:
  - potret bisa dikenali;
  - nama terbaca di atas scrim;
  - kursor menyibak titik;
  - potret miring mengikuti kursor;
  - saat scroll ke About, potret mengecil ke samping dan angka statistik tersusun.

  Perbaiki sebelum commit jika ada yang salah. Setelah itu kembalikan seed tes dengan `npx supabase db reset`.

- [ ] **Step 6: Commit**
```bash
git add -A
git commit -m "feat(hero): particle portrait hero and about scene with stat digits"
```

---

### Task 8: Pembuka (pengganti Preloader)

**Files:**
- Create: `src/components/scene/Opener.tsx`
- Modify:
  - `src/components/scene/SceneRoot.tsx`: render `<Opener />` jika `useImmersive()` bernilai true.
  - `src/app/[locale]/layout.tsx`: hapus `Preloader`.
- Delete: `src/components/effects/Preloader.tsx`, `tests/unit/preloader.test.ts`, `tests/e2e/preloader.spec.ts`
- Test: `tests/e2e/opener.spec.ts`

**Interfaces:**
- Consumes:
  - Dari Task 2: `openerStep`, `OPENER_MAX_MS`.
  - Dari Task 5 dan Task 6: `sceneState.readiness`.
  - Dari Task 4: `useImmersive`.
  - Teks dari `preloader.skip` dan `preloader.loading` yang sudah ada.
- **Perilaku:**
  - **Kapan tampil.** Saat mount, baca `sessionStorage['preloader-seen']`. Jika kosong, pembuka tampil. Jika `sessionStorage` melempar error, anggap sudah pernah tampil.
  - **Saat tampil.**
    - Pasang `html[data-opening]`. Lewat aturan CSS Task 4, ini menaikkan kanvas ke atas overlay, sehingga pengunjung melihat bintang berkumpul.
    - Overlay `fixed inset-0 z-[100]` memakai `role="dialog" aria-modal="true" aria-label={t('loading')}` dengan latar `bg-background` pekat.
    - Kanvas (z-index 101 selama `data-opening`) tampil di atas overlay. Tombol Lewati tetap bisa diklik karena kanvas `pointer-events: none`.
    - Tombol Lewati diberi `autoFocus`.
    - Hitungan ditulis `<p data-testid="opener-count" aria-hidden>`, berisi `String(Math.round(shown·100)).padStart(3, '0')`.
    - Loop rAF memanggil `openerStep(shown, sceneState.readiness, now − start)` tiap frame.
  - **Cara tutup.** Pembuka tertutup karena salah satu dari tiga hal: `done`, tombol Lewati, atau Esc (listener `keydown` di window).
  - **Saat tutup.**
    1. Tulis `preloader-seen = '1'`.
    2. Cabut `data-opening`.
    3. Fade-out 300 ms, lalu unmount.

- [ ] **Step 1: Tulis test yang gagal** di `tests/e2e/opener.spec.ts`:

```ts
import { expect, test } from '@playwright/test'
import { blockWebGL } from './helpers/webgl'

test.describe('motion allowed', () => {
  test.use({ reducedMotion: 'no-preference' })
  test.setTimeout(60_000)

  test('first visit shows the counter, closes within the 3 s cap, once per session', async ({ page }) => {
    await page.goto('/id')
    const dialog = page.getByRole('dialog', { name: 'Memuat' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Lewati' })).toBeFocused()
    await expect(dialog.getByTestId('opener-count')).toHaveText(/^\d{3}$/)
    await expect(dialog).toBeHidden({ timeout: 6_000 }) // batas 3 s + kelonggaran dev server
    expect(await page.evaluate(() => sessionStorage.getItem('preloader-seen'))).toBe('1')
    await page.reload({ waitUntil: 'networkidle' })
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })

  test('Esc skips it', async ({ page }) => {
    await page.goto('/id')
    await expect(page.getByRole('dialog', { name: 'Memuat' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.locator('html')).not.toHaveAttribute('data-opening')
  })

  test('no WebGL: no opener', async ({ page }) => {
    await blockWebGL(page)
    await page.goto('/id', { waitUntil: 'networkidle' })
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })
})

test('reduced motion: no opener', async ({ page }) => {
  await page.goto('/id', { waitUntil: 'networkidle' })
  await expect(page.getByRole('dialog')).toHaveCount(0)
})
```

- [ ] **Step 2: Jalankan dan pastikan gagal**
Run: `npx playwright test tests/e2e/opener.spec.ts`
Expected: FAIL, karena dialog masih berasal dari Preloader lama (tanpa `opener-count`, dan tidak menutup lewat Esc).

- [ ] **Step 3: Implementasikan sesuai Interfaces, lalu hapus file-file lama.**

- [ ] **Step 4: Jalankan dan pastikan lulus**
Run: `npx playwright test tests/e2e/{opener,immersive,scenes}.spec.ts && npx vitest run`
Expected: PASS.

- [ ] **Step 5: Commit**
```bash
git add -A
git commit -m "feat(scene): opener tied to scene readiness, 3 s cap, Esc to skip; remove old preloader"
```

---

### Task 9: Keahlian sebagai rasi bintang

**Files:**
- Create: `src/lib/scene/constellation.ts`
- Test: `tests/unit/constellation.test.ts`
- Modify: `src/components/sections/Skills.tsx`
  - **Deskripsi.** Deskripsi dua keahlian (dari Task 1) ditata dalam `md:grid-cols-2`.
  - **Pembungkus.** `<div className="relative mt-12 lg:aspect-[2/1]">` berisi:
    - anchor kosong `<div data-anchor="stars" aria-hidden className="aspect-[6/5] w-full lg:absolute lg:inset-0 lg:aspect-auto" />`;
    - satu blok per gugus: `<div data-testid="skill-group" style={{ '--x': c.x, '--y': c.y }} className="mt-6 lg:absolute lg:mt-0 lg:w-[190px] lg:-translate-x-1/2 lg:left-[calc(var(--x)*100%)] lg:top-[calc(var(--y)*100%)]">`.
  - **Isi blok gugus.** `<h3>{t(`categories.${key}`)}</h3>`, lalu `<ul>` berisi chip skill.
  - **Chip skill.** `<li tabIndex={0} data-star data-x data-y data-cluster data-index className="… focus-visible:outline-2">`.
  - **Gaya sorot.** `[data-star]:hover` dan `:focus-visible` memakai `text-brand-text`. Judul gugus ikut menyala lewat `:has()`.
- Modify: `src/components/scene/Particles.tsx`: `uHi` diisi dari `sceneState.highlight`.
- Test: tambahan di `tests/e2e/sections.spec.ts`

**Interfaces:**
- Produces:
```ts
export type ClusterLayout = { key: string; x: number; y: number }   // titik jangkar blok label, 0..1 relatif terhadap kotak
export type StarLayout = { cluster: number; index: number; name: string; x: number; y: number }
export function constellationLayout(groups: { key: string; items: string[] }[]): { clusters: ClusterLayout[]; stars: StarLayout[] }
```
- **Aturan tata letak:**
  - Grup kosong dilewati.
  - Gugus `c` dari `m` gugus berada di `x = (c + 0.5)/m` dan `y = c % 2 ? 0.62 : 0.34`.
  - Bintang ke-`j` dalam gugus diletakkan di busur di atas jangkar:
    - cincin `k = floor(j/5)`, jari-jari `0.09 + 0.05k`;
    - komponen x dikali 0.6, karena kotaknya ±2:1;
    - busur [210°, 330°] (y ke bawah) dibagi rata sebanyak jumlah bintang di cincin itu, dan tiap bintang diletakkan di **tengah** irisannya;
    - seluruh busur digeser ±6° dari `hash(key)`.
  - Angka-angka ini sudah dihitung terhadap tes. Dengan jari-jari 0.07, atau bintang di ujung busur, dua bintang di dekat puncak berjarak < 0.02, dan bintang di tepi busur terlalu dekat dengan jangkar.
  - Semua koordinat dijepit ke [0.04, 0.96].
- Consumes: `hash` dari Task 2 dan kontrak `stars` dari Task 4.

- [ ] **Step 1: Tulis test yang gagal**

Isi `tests/unit/constellation.test.ts`:

```ts
const real = [
  { key: 'frontend', items: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Tailwind'] },
  { key: 'backend', items: ['Node.js'] },
  { key: 'database', items: ['PostgreSQL', 'Supabase'] },
  { key: 'uiux', items: ['Figma'] },
  { key: 'tools', items: ['Git', 'GitHub', 'VS Code', 'Vercel', 'Netlify', 'Postman', 'Docker', 'Notion'] },
]
const L = constellationLayout(real)

test('one cluster per group, one star per skill, all inside the box', () => {
  expect(L.clusters).toHaveLength(5)
  expect(L.stars).toHaveLength(19)
  for (const p of [...L.clusters, ...L.stars]) for (const v of [p.x, p.y]) expect(v).toBeGreaterThanOrEqual(0.04), expect(v).toBeLessThanOrEqual(0.96)
})
test('deterministic', () => expect(constellationLayout(real)).toEqual(L))
test('stars sit above their label anchor and near it', () => {
  for (const s of L.stars) {
    const c = L.clusters[s.cluster]
    expect(s.y).toBeLessThanOrEqual(c.y - 0.03)
    expect(Math.hypot(s.x - c.x, s.y - c.y)).toBeLessThanOrEqual(0.2)
  }
})
test('stars never pile up', () => {
  for (const [i, a] of L.stars.entries()) for (const b of L.stars.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(0.02)
})
test('empty groups are skipped', () =>
  expect(constellationLayout([{ key: 'a', items: [] }, { key: 'b', items: ['x'] }]).clusters.map((c) => c.key)).toEqual(['b']))
```

Tambahan di `tests/e2e/sections.spec.ts`, berjalan dengan reduced motion karena Director selalu aktif:

```ts
test('skill clusters never overlap on desktop', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1024, 'desktop layout')
  const boxes = await page.locator('#skills [data-testid="skill-group"]').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()))
  for (const [i, a] of boxes.entries())
    for (const b of boxes.slice(i + 1)) expect(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top).toBe(true)
})

test('hovering or focusing a skill lights its star', async ({ page }) => {
  const hi = () => page.evaluate(() => (window as any).__scene.highlight)
  const first = page.locator('#skills [data-star]').first()
  await first.hover()
  await expect.poll(hi).toEqual({ cluster: 0, star: 0 })
  await page.mouse.move(0, 0)
  await expect.poll(hi).toEqual({ cluster: -1, star: -1 })
  await first.focus()
  await expect.poll(async () => (await hi()).cluster).toBe(0)
})
```

- [ ] **Step 2: Jalankan dan pastikan gagal**
Run: `npx vitest run tests/unit/constellation.test.ts && npx playwright test tests/e2e/sections.spec.ts`
Expected: FAIL, karena modul dan markup belum ada.

- [ ] **Step 3: Implementasikan sesuai Files dan Interfaces.**

- [ ] **Step 4: Jalankan dan pastikan lulus**
Run: `npx vitest run && npx playwright test tests/e2e/{sections,immersive,responsive}.spec.ts`
Expected: PASS. Uji lama "skill groups render in category order" tetap lulus.

- [ ] **Step 5: Cek visual** di 1440×900 dan 360×640 dengan motion diizinkan:
  - rasi terbentuk;
  - garis menghubungkan bintang dalam satu gugus;
  - hover menyalakan bintang dan gugusnya;
  - di HP, daftar skill tampil di bawah rasi.

- [ ] **Step 6: Commit**
```bash
git add -A
git commit -m "feat(skills): constellation scene with accessible skill labels and star highlight"
```

---

### Task 10: Karya: langkah per project, penerbangan kamera, sampul tajam

**Files:**
- Modify: `src/components/sections/Projects.tsx`: `CardItem` ditambah `role: string` (`pick(p, 'role', locale)`), `year: number | null`, dan `hasCaseStudy: boolean`. Kelas `featured` → `md:col-span-2` dihapus.
- Modify: `src/components/project/ProjectCard.tsx`: menerima `index` dan `total`. Isinya:
  - **Root:** `<li data-step data-cover={cover_url ?? ''} className="relative immersive:flex immersive:min-h-svh immersive:items-end">`.
  - **Area klik sampul:** `<Link aria-hidden tabIndex={-1} className="hidden immersive:block absolute …">`, menutupi area sampul di kanvas (kanan pada desktop, atas pada HP).
  - **Kartu kaca** `<article className="glass …">`, berisi:
    - sampul `next/image` dengan `immersive:hidden`;
    - `NN / TT` (mono);
    - judul `h3`;
    - `role · year`;
    - kategori;
    - chip tech;
    - lencana `t('caseStudy')` jika `hasCaseStudy`;
    - `<Link>{t('open')}<span className="sr-only"> {title}</span></Link>`.
- Modify: `src/components/project/ProjectFilters.tsx`: daftar dibungkus `<ol data-anchor="covers" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 immersive:block">`. Fallback `Suspense` di `Projects.tsx` memakai markup yang sama. Saat hasil filter kosong, hanya pesan kosong yang dirender, tanpa `<ol>` itu.
- Create: `src/components/scene/CoverPlanes.tsx`
- Modify: `src/components/scene/Particles.tsx` / `Scene.tsx`: tambah dolly kamera (lihat Interfaces).
- Modify: `src/messages/{id,en}.json`: tambah `sections.projects.open` ("Buka" / "Open") dan `sections.projects.caseStudy` ("Studi kasus" / "Case study").
- Test:
  - Tulis ulang `tests/e2e/projects.spec.ts`.
  - Di `tests/e2e/reveal-scroll.spec.ts`, ganti selector kartu menjadi `#projects [data-step]`.
  - Tambahan di `tests/e2e/immersive.spec.ts`.

**Interfaces:**
- Consumes:
  - Dari Task 2: `stepCursor` dan `cameraBase`.
  - Dari Task 6: aturan `covers` di `buildFormation` dan `sampleUrl`.
- **Kamera.** Jika ada anchor `covers`:
  - `camZ = base − stepCursor(items.map((i) => i.center), scrollY, vh)·D`, dengan `D = 1.25·base`.
  - Pasang ke `camera.position.z` dan `uCamZ`, lalu simpan di `sceneState.camZ`.
  - Formasi dokumen otomatis mengikuti lewat `uCamZ − uBase`.
- **`CoverPlanes`.** Satu mesh untuk tiap item yang punya `src`:
  - **Posisi dan ukuran:** di pusat dan ukuran yang sama dengan sampul partikelnya (Task 6), tapi pada `z = −i·D + 2`.
  - **Tekstur:** `TextureLoader().load(sampleUrl(src, 1080))` dengan `colorSpace = SRGBColorSpace`.
  - **Material:** `MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })`, dengan `renderOrder = 1`.
  - **Opacity tiap frame:** `1 − smoothstep(0.08·D, 0.45·D, |camZ − (base − i·D)|)`. Dikali 0 jika adegan aktif bukan Karya.
  - **Pembersihan:** `dispose` saat daftar item berubah.

- [ ] **Step 1: Tulis test yang gagal**

Isi baru `tests/e2e/projects.spec.ts`, berjalan dengan reduced motion:

```ts
import { expect, test } from '@playwright/test'

const steps = (page: import('@playwright/test').Page) => page.locator('#projects [data-step]')

test('filter chips drive ?type= and the numbered steps', async ({ page }) => {
  await page.goto('/id', { waitUntil: 'networkidle' })
  await expect(steps(page)).toHaveCount(6)
  await expect(steps(page).first()).toContainText('01 / 06')
  await page.getByRole('button', { name: /^UI\/UX/ }).click()
  await expect(page).toHaveURL(/\?type=uiux/)
  await expect(steps(page)).toHaveCount(4)
  await expect(steps(page).first()).toContainText('01 / 04')
  await page.getByRole('button', { name: /^Semua/ }).click()
  await expect(page).not.toHaveURL(/\?/)
})

test('old links with ?q= still open with their filter', async ({ page }) => {
  await page.goto('/id?type=uiux&q=zzz', { waitUntil: 'networkidle' })
  await expect(page.getByRole('button', { name: /^UI\/UX/ })).toHaveAttribute('aria-pressed', 'true')
  await expect(steps(page)).toHaveCount(4)
})

test('"Buka" opens the project; the cover hit-area stays out of tab order and AT', async ({ page }) => {
  await page.goto('/id', { waitUntil: 'networkidle' })
  const step = steps(page).first()
  await expect(step.locator('a[aria-hidden="true"]')).toHaveAttribute('tabindex', '-1')
  await step.getByRole('link', { name: /^Buka / }).click()
  await expect(page).toHaveURL(/\/id\/projects\/[^/]+$/)
})
```

Tambahan di describe `motion allowed` di `immersive.spec.ts`:

```ts
test('the camera flies forward through the projects', async ({ page }) => {
  await page.goto('/id')
  await ready(page)
  const z = () => page.evaluate(() => (window as any).__scene.camZ as number)
  const z0 = await z()
  await page.locator('#projects [data-step]').last().scrollIntoViewIfNeeded()
  await expect.poll(z).toBeLessThan(z0)
})

test('switching filters rebuilds the fly-through even when the page height stays the same', async ({ page }) => {
  await page.goto('/id?type=fullstack')
  await ready(page)
  const key = () => page.evaluate(() => (window as any).__scene.built.projects as string | undefined)
  await expect.poll(key, { timeout: 20_000 }).toBeTruthy()
  const before = await key()
  // Kunci tinggi body supaya ResizeObserver diam, seperti dua filter dengan jumlah hasil sama.
  // Seed memberi Full Stack 3 dan UI/UX 4, jadi tanpa kunci ini tes lulus lewat ResizeObserver saja.
  await page.evaluate(() => { document.body.style.minHeight = `${document.body.offsetHeight + 4000}px` })
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))) // biarkan callback resize ini lewat dulu
  await page.getByRole('button', { name: /^UI\/UX/ }).click()
  await expect(page).toHaveURL(/type=uiux/)
  await expect.poll(key, { timeout: 20_000 }).not.toBe(before)
})
```

- [ ] **Step 2: Jalankan dan pastikan gagal**
Run: `npx playwright test tests/e2e/{projects,immersive}.spec.ts`
Expected: FAIL, karena `[data-step]` belum ada dan `camZ` tidak berubah.

- [ ] **Step 3: Implementasikan sesuai Files dan Interfaces.**

- [ ] **Step 4: Jalankan dan pastikan lulus**
Run: `npx playwright test tests/e2e/{projects,immersive,reveal-scroll,responsive,seo}.spec.ts && npm run typecheck`
Expected: PASS.

- [ ] **Step 5: Cek visual** di desktop dan HP dengan motion diizinkan. Pakai `npm run dev:mock` karena seed tes tidak punya sampul, lalu jalankan `npx supabase db reset` setelahnya. Saat scroll melewati Karya:
  - kamera maju;
  - tiap sampul tersusun dari partikel, lalu menajam menjadi gambar asli;
  - kartu kaca terbaca di kiri bawah;
  - mengganti filter langsung mengganti sampul.

- [ ] **Step 6: Commit**
```bash
git add -A
git commit -m "feat(projects): fly-through work scene with particle covers sharpening into textures"
```

---

### Task 11: Pengalaman (jalur cahaya) dan Sertifikat (bingkai)

**Files:**
- Modify: `src/components/sections/Experience.tsx`
  - `<ol data-anchor="path">`.
  - Tiap entri `li` punya penanda `<span data-node aria-hidden className="absolute top-8 -left-[31px] size-2.5 rounded-full bg-primary" />`, menggantikan titik yang lama.
  - Kartunya memakai `.glass`.
  - `Reveal` tetap dipakai.
- Modify: `src/components/sections/CredentialGrid.tsx`
  - `<ul data-anchor="frames">`.
  - Kotak gambar tiap item diberi `data-frame`, baik saat gambar ada maupun saat `Placeholder` yang tampil (seed tes tidak punya gambar sertifikat).
  - Kartu memakai `.glass`, dan `data-tilt` dihapus.
- Modify: `src/components/scene/Particles.tsx`: isi `uPath` dan `sceneState.path` (lihat Interfaces).
- Test: tambahan di `tests/e2e/immersive.spec.ts`. Uji `sections.spec.ts` yang lama untuk pengalaman dan sertifikat harus tetap lulus.

**Interfaces:**
- Consumes: `stepCursor` dari Task 2, kontrak `path` / `frames` dari Task 4, dan `pathPoints` / `framePoints` dari Task 3.
- **Progres jalur.** `uPath = stepCursor(nodes.map((n) => box.y + n.y), scrollY, vh) / max(1, nodes.length − 1)`. Nilainya disimpan juga ke `sceneState.path`.

- [ ] **Step 1: Tulis test yang gagal.** Tambahkan ke describe `motion allowed`:

```ts
test('the experience light path follows the scroll; credentials get one frame each', async ({ page }) => {
  await page.goto('/id')
  await ready(page)
  const path = () => page.evaluate(() => (window as any).__scene.path as number)
  await page.locator('#experience [data-node]').first().scrollIntoViewIfNeeded()
  const a = await path()
  await page.locator('#experience [data-node]').last().scrollIntoViewIfNeeded()
  await expect.poll(path).toBeGreaterThan(a)
  await expect(page.locator('#credentials [data-anchor="frames"] [data-frame]')).toHaveCount(await page.locator('#credentials li').count())
})
```

- [ ] **Step 2: Jalankan dan pastikan gagal**
Run: `npx playwright test tests/e2e/immersive.spec.ts -g "light path" --project=desktop`
Expected: FAIL, karena `[data-node]` belum ada.

- [ ] **Step 3: Implementasikan sesuai Files dan Interfaces.**

- [ ] **Step 4: Jalankan dan pastikan lulus**
Run: `npx playwright test tests/e2e/{immersive,sections,scenes}.spec.ts`
Expected: PASS.

- [ ] **Step 5: Commit**
```bash
git add -A
git commit -m "feat(experience): light-path experience scene and particle frames for credentials"
```

---

### Task 12: Kontak, footer ringkas, tombol WhatsApp kaca

**Files:**
- Modify: `src/components/sections/Contact.tsx`
  - **Sapaan partikel.** Section memakai `data-scene="contact" data-label=…`. Sapaannya:
    `<p data-anchor="text" data-text={t('hello')} aria-hidden className="font-display italic leading-none text-[clamp(5rem,20vw,16rem)]"><span className="anchor-fallback ready:opacity-0 transition-opacity duration-700">{t('hello')}</span></p>`
    Teks `hello` diambil dari namespace `scene`.
  - **Kartu kaca** berisi:
    - judul `h2` yang sudah ada;
    - lead;
    - email;
    - link WhatsApp: `buildWhatsAppUrl(profile.whatsapp, tw('greeting'))` dengan teks `WhatsApp` (nama merek, tanpa kunci pesan baru). Jangan pakai `tw('label')`: `whatsapp.spec.ts` mencari link bernama "Chat on WhatsApp" / "Chat via WhatsApp", dan dua link bernama sama melanggar strict mode Playwright;
    - sosial;
    - CV;
    - `ContactForm`.
- Rewrite: `src/components/layout/Footer.tsx` menjadi footer ringkas, berisi:
  - nav `NAV_ITEMS` dengan nomor `0N`;
  - `© {year} {name}. {t('rights')}`;
  - `LocalClock`;
  - `BackToTop`.
- Hapus dari footer: headline, `GlowCard`, `StatusDot`, dan wordmark.
- Modify: `src/components/layout/WhatsAppButton.tsx`: ganti `bg-primary` dengan `.glass` + `text-foreground`.
- Modify: `src/app/globals.css`: hapus `.footer-grid` dan `.footer-mark*`.
- Modify: `src/messages/{id,en}.json`:
  - Tambah `scene.hello`: "Halo." / "Hello.".
  - Pindahkan kunci yang masih dipakai `LocalClock` dari `sections.about.highlights` ke `footer`.
  - Hapus `sections.about.highlights`, `footer.label`, `footer.headline`, dan `footer.cta`. `grep` dulu tiap kunci sebelum dihapus.
- Delete: `src/components/effects/GlowCard.tsx` dan `src/components/common/StatusDot.tsx`, tapi hanya jika `grep` menunjukkan tidak ada lagi yang mengimpornya (admin mungkin masih memakainya).
- Test:
  - Tulis ulang `tests/e2e/footer.spec.ts`.
  - Tambahan di `tests/e2e/contact.spec.ts`.
  - Perluas tes axe di `tests/e2e/sections.spec.ts` (dipindahkan di Task 1) ke semua section beranda dan footer, karena sekarang semuanya berpanel kaca.
  - `whatsapp.spec.ts` harus tetap lulus.

**Interfaces:**
- Consumes: jenis `text` (Task 6), `buildWhatsAppUrl` (sudah ada), dan `FooterActions` (sudah ada).

- [ ] **Step 1: Tulis test yang gagal**

Isi baru `tests/e2e/footer.spec.ts`:

```ts
import { expect, test } from '@playwright/test'

for (const locale of ['id', 'en'] as const) {
  test(`compact footer (${locale})`, async ({ page }) => {
    await page.goto(`/${locale}`, { waitUntil: 'networkidle' })
    const f = page.locator('footer')
    await expect(f.getByText(new RegExp(`© ${new Date().getFullYear()} Gregorius Frederick Jefferson`))).toBeVisible()
    await expect(f.locator('a[href$="#skills"]')).toHaveAttribute('href', new RegExp(`^/${locale}/?#skills`))
    await expect(f.getByTestId('local-time')).toHaveText(/^\d{2}[:.]\d{2}$/)
    await expect(f.getByTestId('footer-mark')).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    await f.getByRole('button', { name: /Kembali ke atas|Back to top/ }).click()
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  })
}
```

Tambahan di `tests/e2e/contact.spec.ts`:

```ts
test('contact card carries email, WhatsApp, CV and the decorative greeting', async ({ page }) => {
  await page.goto('/id', { waitUntil: 'networkidle' })
  const c = page.locator('#contact')
  const hello = c.locator('[data-anchor="text"]')
  await expect(hello).toHaveAttribute('data-text', 'Halo.')
  await expect(hello).toHaveAttribute('aria-hidden', 'true')
  await expect(c.locator('a[href^="mailto:"]')).toBeVisible()
  await expect(c.locator('a[href^="https://wa.me/"]')).toBeVisible()
  await expect(c.getByRole('link', { name: 'Unduh CV' })).toBeVisible()
})
```

Di `sections.spec.ts`, ganti tes axe yang dipindahkan di Task 1 dengan:

```ts
test('axe: no color-contrast or aria violations on the home page', async ({ page }) => {
  await page.goto('/id', { waitUntil: 'networkidle' })
  const { violations } = await new AxeBuilder({ page })
    .include('#hero').include('#about').include('#skills').include('#projects')
    .include('#experience').include('#credentials').include('#contact').include('footer')
    .withRules(['color-contrast', 'aria-hidden-focus', 'scrollable-region-focusable'])
    .analyze()
  expect(violations).toEqual([])
})
```

- [ ] **Step 2: Jalankan dan pastikan gagal**
Run: `npx playwright test tests/e2e/{footer,contact,sections}.spec.ts`
Expected: FAIL, karena `footer-mark` masih ada dan sapaan belum ada. Tes axe boleh sudah lulus; tugasnya menjaga kontras panel kaca.

- [ ] **Step 3: Implementasikan sesuai Files.**

- [ ] **Step 4: Jalankan dan pastikan lulus**
Run: `npx playwright test tests/e2e/{footer,contact,whatsapp,sections,responsive,scenes}.spec.ts && npm run typecheck && npm run lint`
Expected: PASS.

- [ ] **Step 5: Commit**
```bash
git add -A
git commit -m "feat(contact): particle greeting, glass contact card, compact footer and glass WhatsApp button"
```

---

### Task 13: Detail project dan 404

**Files:**
- Modify: `src/components/project/ProjectDetailView.tsx`
  - **Pembungkus atas** `<div data-scene="detail-cover">` berisi breadcrumb, tombol kembali, judul, dan anchor sampul dekoratif:
    `<div data-anchor="image" data-src={cover_url ?? ''} aria-hidden className={cn('relative mt-8 aspect-[16/10] max-h-[70svh] w-full', !cover_url && 'hidden immersive:block')}>`.
    - Jika ada sampul, anchor berisi `.anchor-fallback` = `next/image` sampul dengan `alt=""` dan `loading="eager"`. Versi beralt tetap ada di `Gallery`.
    - Tanpa sampul, anchor kosong dan hanya tampil saat imersif. Partikel menyusun bingkai 16:10 (aturan "`image` kosong → bingkai" di Task 6). Seed tes tidak punya sampul, jadi jalur inilah yang diuji e2e.
  - **Pembungkus bawah** `<div data-scene="detail-body">` berisi semua bagian lain, termasuk `Gallery` apa adanya.
  - Panel meta, tautan, studi kasus, dan kartu project berikutnya memakai `.glass`.
- Modify: `src/app/globals.css`:
  `[data-anchor="image"] .anchor-fallback { transition: opacity .8s } html[data-scene-ready] [data-anchor="image"]:not([data-formed]) .anchor-fallback { opacity: 0 }`
- Modify: `src/components/scene/Particles.tsx`:
  - Pasang `data-formed` pada `el` anchor `image` jika adegan anchor itu sudah ditahan (`from === to`) selama ≥ 600 ms.
  - Cabut `data-formed` saat adegan aktif berganti, atau saat elemen atau `key` adegan itu berubah. Pengukuran ulang dengan elemen dan `key` yang sama tidak mencabutnya, supaya gambar tidak berkedip setiap kali `ResizeObserver` terpicu.
- Modify: `src/app/[locale]/not-found.tsx`
  - `<main data-scene="not-found">` berisi `<p data-anchor="text" data-text="404" aria-hidden className="font-display italic leading-none text-[clamp(8rem,30vw,22rem)]"><span className="anchor-fallback ready:opacity-0 …">404</span></p>`.
  - Label, judul, teks, dan link beranda yang sudah ada tetap dipertahankan.
- Test: tambahan di `tests/e2e/project-detail.spec.ts`. Uji lama di file itu harus tetap lulus.

**Interfaces:**
- Consumes: jenis `image` dan `text` dari Task 6. `Director` sudah mengukur ulang saat `usePathname()` berubah (Task 4).

- [ ] **Step 1: Tulis test yang gagal.** Tambahkan ke `tests/e2e/project-detail.spec.ts`:

```ts
test.describe('motion allowed', () => {
  test.use({ reducedMotion: 'no-preference' })
  test.setTimeout(60_000)
  test.beforeEach(async ({ page }) => page.addInitScript(() => sessionStorage.setItem('preloader-seen', '1')))

  test('the cover forms on arrival and forms again on the next project', async ({ page }) => {
    await page.goto('/id/projects/nama-project-1')
    await expect(page.locator('html')).toHaveAttribute('data-scene-ready', '', { timeout: 40_000 })
    const anchor = page.locator('[data-scene="detail-cover"] [data-anchor="image"]')
    await expect(anchor).toHaveAttribute('data-formed', '', { timeout: 10_000 })
    await page.getByRole('link', { name: /Project berikutnya/ }).click()
    await expect(page).not.toHaveURL(/nama-project-1$/)
    // Halaman baru mulai belum tersusun, lalu tersusun lagi. Jika Director tidak mengukur ulang
    // saat pathname berubah, data-formed hanya mendarat di elemen lama dan langkah terakhir gagal.
    await expect(anchor).not.toHaveAttribute('data-formed', '')
    await expect(anchor).toHaveAttribute('data-formed', '', { timeout: 10_000 })
  })
})

test('404 keeps its message and a way home', async ({ page }) => {
  await page.goto('/id/halaman-tidak-ada', { waitUntil: 'networkidle' })
  await expect(page.locator('[data-anchor="text"][data-text="404"]')).toHaveAttribute('aria-hidden', 'true')
  await expect(page.getByRole('heading', { name: 'Halaman tidak ditemukan' })).toBeVisible()
  await page.getByRole('link', { name: 'Kembali ke beranda' }).click()
  await expect(page).toHaveURL(/\/id$/)
})
```

- [ ] **Step 2: Jalankan dan pastikan gagal**
Run: `npx playwright test tests/e2e/project-detail.spec.ts --project=desktop`
Expected: FAIL, karena `detail-cover` dan anchor 404 belum ada.

- [ ] **Step 3: Implementasikan sesuai Files.**

- [ ] **Step 4: Jalankan dan pastikan lulus**
Run: `npx playwright test tests/e2e/{project-detail,responsive,seo,theme}.spec.ts`
Expected: PASS.

- [ ] **Step 5: Commit**
```bash
git add -A
git commit -m "feat(detail): particle cover on project pages and particle 404"
```

---

### Task 14: Dokumen, bersih-bersih, verifikasi penuh

**Files:**
- Modify: `DESIGN.md`. Tambahkan di baris paling atas:
  `> **Catatan 2026-12-11:** tampilan dan interaksi halaman publik kini mengikuti docs/superpowers/specs/2026-12-11-immersive-redesign-design.md. Dokumen ini tetap berlaku untuk admin serta token warna dan tipografi.`
- Modify: `src/messages/{id,en}.json` dan `src/app/globals.css`: buang kunci dan kelas yang tidak lagi dipakai. Cek tiap kandidat dengan `grep` sebelum dihapus.

- [ ] **Step 1: Bersihkan sisa.** Hapus kunci pesan, kelas CSS, dan file komponen yang sudah tidak punya pemakai.

- [ ] **Step 2: Jalankan semua pemeriksaan**
Run: `npm run lint && npm run typecheck && npx vitest run && npx playwright test && npm run build`
Expected: semua PASS dan build sukses.

- [ ] **Step 3: Ukur performa.**
  - Pakai Chrome DevTools MCP (`performance_start_trace` / `performance_stop_trace`).
  - Ukur di `/id` pada 1440×900 dengan DPR 1.5, sambil scroll dari atas ke bawah. Ulangi di 360×640 dengan CPU throttling 4×.
  - Catat median fps dan jumlah long frame.
  - Jika di bawah target (±60 / ≥30 fps), turunkan tingkat `particleCount`, lalu ukur ulang.
  - Laporkan angkanya ke pemilik.

- [ ] **Step 4: Commit dan push**
```bash
git add -A
git commit -m "docs: point DESIGN.md at the immersive redesign spec; remove dead keys and styles"
git push
```
