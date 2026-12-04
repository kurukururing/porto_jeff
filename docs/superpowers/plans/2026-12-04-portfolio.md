# Portfolio Gregorius Frederick Jefferson — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Website portfolio dua bahasa (ID/EN) dengan halaman publik, detail project/studi kasus, dan admin dashboard buatan sendiri, sesuai `PRD.md` dan `DESIGN.md`.

**Architecture:** Satu aplikasi Next.js 16 (App Router). Halaman publik di `src/app/[locale]` membaca Supabase lewat klien anon tanpa cookie yang di-cache per tag. Admin di `src/app/admin` memakai sesi Supabase Auth dan server action yang memanggil `revalidateTag`. Efek visual dimuat terpisah (lazy) dan dimatikan saat `prefers-reduced-motion`.

**Tech Stack:** Next.js 16 + TypeScript, Tailwind CSS v4 + shadcn/ui, Supabase (Postgres, Auth, Storage, `@supabase/ssr`), Resend, next-intl, next-themes, Zod, Motion + GSAP ScrollTrigger, React Three Fiber + drei + `@react-three/rapier`, Vitest, Playwright, Netlify.

**Spec:** `docs/superpowers/specs/2026-12-04-portfolio-design.md` (+ `PRD.md`, `DESIGN.md` di root).

## Global Constraints

- Sebelum memakai API library apa pun (Next.js 16, next-intl, `@supabase/ssr`, shadcn, Tailwind v4, R3F, rapier), cek dokumentasi terbaru via context7. Next.js 16 memakai `proxy.ts`, bukan `middleware.ts`.
- Skill wajib per area: `supabase:supabase` + `supabase:supabase-postgres-best-practices` (DB/Auth/RLS), `resend:resend` (email), `ui-ux-pro-max` / `ui-styling` (UI), `gsap`, `framer-motion`, `threejs-r3f`, `motion-principles` (efek), `chrome-devtools-mcp:a11y-debugging` + `chrome-devtools-mcp:debug-optimize-lcp` (QA).
- Warna, tipografi, spacing, radius, motion: **hanya** dari token `DESIGN.md` §3–4. Satu aksen biru. Font: Instrument Serif italic 400 (display), Inter 400/500/600 (body), JetBrains Mono 400 (mono) via `next/font/google`.
- Tema default **gelap**, strategi class `.dark` di `<html>`, tanpa kedipan.
- Locale: `id` (default) dan `en`, prefix selalu (`/id`, `/en`). Konten tanpa terjemahan EN jatuh ke ID.
- Admin hanya Bahasa Indonesia; tidak di bawah `[locale]`.
- Layout: max-width 1120px, gutter 24px, responsif 360–1920px. Section gap `clamp(80px, 12vw, 160px)`.
- Batas file: gambar ≤ 2 MB (`image/jpeg|png|webp|avif`), CV PDF ≤ 5 MB (`application/pdf`).
- Form kontak: nama, email, pesan 10–2000 karakter (setelah trim); honeypot; maks 3 pesan per 10 menit per `ip_hash`.
- JavaScript awal ≤ 200 KB gzip; pustaka 3D hanya lewat `next/dynamic` dengan `ssr: false`.
- Semua efek mati saat `prefers-reduced-motion: reduce`. Scroll tetap native.
- Secret (`SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `RATE_LIMIT_SALT`) hanya di modul server (`import 'server-only'`).
- Aset, teks, ilustrasi buatan sendiri; jangan menyalin dari Ref A/B.
- Commit kecil per task, Conventional Commits. **Jangan push** tanpa konfirmasi pemilik (dilakukan di checkpoint fase).

## Review Focus

1. **Ganti bahasa di halaman detail** (`/id/projects/x` → `/en/projects/x#gallery`): path, slug, dan hash tetap; field EN kosong tampil versi ID. → test di Task 3 dan Task 6.
2. **Project bertipe `both`** harus muncul di filter Full Stack *dan* UI/UX; pencarian tidak peka huruf besar dan aman untuk karakter `%`, `(`, `.`. → test di Task 9.
3. **Batas pesan**: 2000 karakter lolos, 2001 ditolak, pesan berisi 12 spasi ditolak (trim dulu), emoji dihitung wajar. → test di Task 17.
4. **Slug draft/terhapus dibuka langsung** (link lama) → 404 yang rapi, bukan error 500 atau kebocoran draft. → test di Task 10.
5. **IP di balik proxy Netlify**: ambil `x-nf-client-connection-ip`, lalu entri pertama `x-forwarded-for`, lalu `'unknown'`; rate limit tetap bekerja. → test di Task 17.

---

## Struktur file

```
src/
  app/
    [locale]/layout.tsx, page.tsx, not-found.tsx, error.tsx
    [locale]/projects/[slug]/page.tsx
    admin/login/page.tsx, admin/reset/page.tsx
    admin/(dash)/layout.tsx, page.tsx, profile/, projects/, skills/, experience/, credentials/, messages/
    api/health/route.ts
    sitemap.ts, robots.ts, layout.tsx, globals.css
  proxy.ts
  i18n/routing.ts, request.ts, navigation.ts
  messages/id.json, en.json
  lib/
    supabase/server.ts, browser.ts, public.ts, admin.ts, database.types.ts
    content/tags.ts, profile.ts, projects.ts, skills.ts, experiences.ts, credentials.ts
    schemas/contact.ts, project.ts, profile.ts, skill.ts, experience.ts, credential.ts
    i18n-field.ts, project-query.ts, section-visibility.ts, whatsapp.ts, rate-limit.ts, client-ip.ts, upload.ts, auth.ts
  components/
    ui/ (shadcn)  layout/ (Navbar, LocaleToggle, ThemeToggle, Footer, WhatsAppButton)
    sections/ (Hero, About, Skills, Projects, CaseStudies, Experience, Credentials, Contact)
    project/ (ProjectCard, ProjectFilters, Gallery, CaseStudyBody)
    effects/ (Preloader, AsciiField, Starfield, Marquee, RoleRotator, UiCodeReveal, Lanyard, Reveal)
    admin/ (forms per entitas, ImageUpload, ConfirmDelete)
    common/ (Placeholder, Section, Lightbox)
supabase/migrations/*.sql, supabase/seed.sql, supabase/tests/rls.test.ts
tests/unit/*.test.ts, tests/e2e/*.spec.ts
.github/workflows/keep-alive.yml, netlify.toml
```

---

# Fase 1 — Fondasi

### Task 1: Scaffold proyek & tooling

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `src/app/layout.tsx`, `src/app/globals.css`, `vitest.config.ts`, `playwright.config.ts`, `.env.example`, `.gitignore`, `components.json`
- Test: `tests/unit/smoke.test.ts`, `tests/e2e/smoke.spec.ts`

**Interfaces:**
- Produces: script `npm run dev | build | test | test:e2e | lint | typecheck`; alias `@/*` → `src/*`.

- [ ] **Step 1:** `npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm` (folder sudah berisi PRD/DESIGN/docs/README; pertahankan file tersebut).
- [ ] **Step 2:** `npx shadcn@latest init` (base color neutral, CSS variables). Pasang dev deps: `vitest @vitejs/plugin-react jsdom @testing-library/react @playwright/test`; `npx playwright install chromium`.
- [ ] **Step 3:** Tulis `tests/unit/smoke.test.ts` (`expect(1+1).toBe(2)`) dan `tests/e2e/smoke.spec.ts` (GET `/` status < 400). Playwright `webServer: npm run dev`, project `mobile` 360×640 dan `desktop` 1440×900.
- [ ] **Step 4:** Run `npm run test && npm run test:e2e && npm run typecheck && npm run lint` → semua PASS.
- [ ] **Step 5:** `.env.example` berisi: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `RATE_LIMIT_SALT`, `NEXT_PUBLIC_SITE_URL`.
- [ ] **Step 6:** Commit `chore: scaffold next.js 16 project with tooling` (sertakan PRD.md, DESIGN.md, docs/).

### Task 2: Design tokens, font, tema

**Files:**
- Modify: `src/app/globals.css`, `src/app/layout.tsx`
- Create: `src/components/layout/ThemeToggle.tsx`, `src/components/providers.tsx`
- Test: `tests/e2e/theme.spec.ts`

**Interfaces:**
- Produces: utilitas Tailwind `bg-bg text-text bg-surface bg-surface-2 border-border text-muted bg-accent text-accent-text`, `font-display font-sans font-mono`, `rounded-card rounded-input rounded-pill`, `ease-brand`; `<ThemeToggle />`.

- [ ] **Step 1: Tulis test gagal** `tests/e2e/theme.spec.ts`:
  - `default dark`: buka `/id` dengan context baru → `html` punya class `dark`; `getComputedStyle(body).backgroundColor === 'rgb(7, 9, 15)'`.
  - `persist`: klik toggle tema → reload → `html` tidak punya class `dark`, latar `rgb(246, 245, 242)`.
  - `no flash`: `page.addInitScript` merekam class `html` saat `DOMContentLoaded`; harus sama dengan setelah load.
- [ ] **Step 2:** Run `npx playwright test theme` → FAIL.
- [ ] **Step 3:** Salin token `DESIGN.md` §4 ke `globals.css` (`:root` terang, `.dark` gelap), petakan ke `@theme inline` Tailwind v4. Tambah `--ease: cubic-bezier(0.22,1,0.36,1)`, skala tipografi §3 sebagai utilitas `text-hero`, `text-h2`, `text-label`. `next-themes` `attribute="class" defaultTheme="dark" enableSystem={false}`.
- [ ] **Step 4:** Run test → PASS.
- [ ] **Step 5:** Commit `feat: design tokens, fonts, and dark-first theme`.

### Task 3: i18n (next-intl) + fallback field

**Files:**
- Create: `src/i18n/routing.ts`, `src/i18n/request.ts`, `src/i18n/navigation.ts`, `src/messages/id.json`, `src/messages/en.json`, `src/proxy.ts`, `src/lib/i18n-field.ts`, `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx`
- Test: `tests/unit/i18n-field.test.ts`

**Interfaces:**
- Produces:
  - `routing` (`locales: ['id','en']`, `defaultLocale: 'id'`, `localePrefix: 'always'`); `Link`, `usePathname`, `useRouter` dari `@/i18n/navigation`.
  - `type Locale = 'id' | 'en'`
  - `pick<T extends object>(row: T, field: string, locale: Locale): string` → nilai `row[`${field}_${locale}`]` jika tidak kosong setelah trim, selain itu `row[`${field}_id`]`, selain itu `''`.
  - `src/proxy.ts` menjalankan middleware next-intl untuk semua path **kecuali** `/admin`, `/api`, `/_next`, file statis. (Task 12 menambah guard admin di file yang sama.)

- [ ] **Step 1: Tulis test gagal** `pick`:
  - `pick({title_id:'Halo',title_en:'Hello'},'title','en') === 'Hello'`
  - `pick({title_id:'Halo',title_en:''},'title','en') === 'Halo'`
  - `pick({title_id:'Halo',title_en:'   '},'title','en') === 'Halo'`
  - `pick({title_id:'Halo',title_en:null},'title','en') === 'Halo'`
  - `pick({},'title','id') === ''`
- [ ] **Step 2:** Run `npx vitest run i18n-field` → FAIL.
- [ ] **Step 3:** Implement `pick` dan konfigurasi next-intl. `/` redirect ke `/id`. `<html lang>` mengikuti locale.
- [ ] **Step 4:** Run vitest → PASS; `curl -sI localhost:3000/` → `307` ke `/id`.
- [ ] **Step 5:** Commit `feat: next-intl routing with id default and field fallback`.

### Task 4: Skema database, RLS, storage, seed

**Files:**
- Create: `supabase/config.toml` (via `npx supabase init`), `supabase/migrations/20261204000000_init.sql`, `supabase/seed.sql`, `supabase/tests/rls.test.ts`, `src/lib/supabase/database.types.ts`

**Interfaces:**
- Produces tabel PRD §10 dengan tambahan yang diputuskan di sini:
  - enum `project_type ('fullstack','uiux','both')`, `content_status ('draft','published')`, `section_kind ('problem','research','persona','flow','wireframe','final','result','learning')` (urutan = urutan tampil US-004), `experience_kind ('work','education','organization')`, `credential_kind ('certificate','achievement')`, `skill_category ('frontend','backend','database','uiux','tools')`.
  - `profile` satu baris (`id int primary key default 1 check (id = 1)`), kolom tambahan `stats jsonb default '[]'` (`[{label_id,label_en,value}]`), `socials jsonb default '{}'` (`{github,linkedin,instagram}`).
  - `projects.slug` unique, `projects.sort_order int default 0`, `created_at/updated_at`.
  - `experiences`: `end_date null` = "sekarang"; tambahan `sort_order` tidak perlu (urut tanggal). `title`/`org`, `description_id/en`, `bullets_id/en text[]`.
  - `credentials`: tambahan `sort_order`.
  - `messages.body` `check (char_length(body) between 10 and 2000)`, index `(ip_hash, created_at desc)`.
  - Bucket storage `media` (public, 2 MB, image mimes) dan `cv` (public, 5 MB, pdf).
- Aturan RLS:
  - `projects`, `project_sections`, `project_images`, `project_skills`: `anon` select hanya bila project `status='published'`.
  - `profile`, `skills`, `experiences`, `credentials`: `anon` select semua.
  - `messages`: tanpa policy untuk `anon`.
  - Semua tabel: `authenticated` full access. Storage: read publik, write `authenticated`.

- [ ] **Step 1:** Load skill `supabase:supabase-postgres-best-practices`. `npx supabase init && npx supabase start` (Docker). Salin URL/anon/service key lokal ke `.env.local`.
- [ ] **Step 2: Tulis test gagal** `supabase/tests/rls.test.ts` (Vitest, klien anon & service ke Supabase lokal):
  - `anon tidak melihat draft`: seed punya 1 project draft slug `draft-placeholder`; anon select by slug → 0 baris.
  - `anon tidak melihat section milik draft`.
  - `anon tidak bisa baca messages` → 0 baris / error.
  - `anon tidak bisa insert messages` → error.
  - `anon tidak bisa update projects` → 0 baris terubah.
  - `body 9 karakter ditolak constraint` (pakai service client).
- [ ] **Step 3:** Run `npx vitest run supabase/tests` → FAIL (tabel belum ada).
- [ ] **Step 4:** Tulis migrasi + seed. Seed (PRD §7): profile placeholder, 6 project published — 2 `fullstack`, 1 `both`, 3 `uiux` (sesuai PRD: 3 Full Stack + 3 UI/UX), satu `featured`, 1 project draft, section studi kasus lengkap untuk 2 project UI/UX, 12 skill lintas kategori, 2 pengalaman + 1 pendidikan (`UPN "Veteran" Jawa Timur`), 3 sertifikat. Semua teks diawali `[` agar jelas placeholder. `npx supabase db reset`.
- [ ] **Step 5:** Run test → PASS. `npx supabase gen types typescript --local > src/lib/supabase/database.types.ts`.
- [ ] **Step 6:** Commit `feat(db): schema, rls, storage buckets, dev seed`.

### Task 5: Klien Supabase & lapisan data publik

**Files:**
- Create: `src/lib/supabase/public.ts`, `server.ts`, `browser.ts`, `admin.ts`, `src/lib/content/tags.ts`, `profile.ts`, `projects.ts`, `skills.ts`, `experiences.ts`, `credentials.ts`
- Test: `tests/unit/content.test.ts` (integrasi ke Supabase lokal)

**Interfaces:**
- Produces:
  - `createPublicClient()` (anon, tanpa cookie, aman di dalam cache), `createServerClient()` (anon + cookie sesi, untuk admin), `createBrowserClient()`, `createAdminClient()` (service role, `server-only`).
  - `TAGS = { profile:'profile', projects:'projects', skills:'skills', experiences:'experiences', credentials:'credentials' } as const`
  - `getProfile(): Promise<Profile | null>`
  - `getProjects(): Promise<ProjectListItem[]>` — published, urut `featured desc, sort_order asc, year desc`; menyertakan `skills: {name}[]` dan `has_case_study: boolean`.
  - `getProjectBySlug(slug: string): Promise<ProjectDetail | null>` — termasuk `sections` (urut `kind` lalu `sort_order`), `images`, `skills`.
  - `getSkills(): Promise<Skill[]>`, `getExperiences(): Promise<Experience[]>` (urut `start_date desc`), `getCredentials(): Promise<Credential[]>`.
  - Semua fungsi mengembalikan baris mentah dua bahasa; pemilihan bahasa dengan `pick` di komponen.
  - Caching: `'use cache'` + `cacheTag(TAGS.x)` + `cacheLife` dengan revalidate 60 detik (cek API Next 16 via context7; jika Cache Components tidak dipakai, gunakan `unstable_cache(fn, key, { tags, revalidate: 60 })`).

- [ ] **Step 1: Tulis test gagal:** `getProjects()` mengembalikan 6 item tanpa draft, item pertama `featured`; `getProjectBySlug('draft-placeholder') === null`; `getExperiences()` terurut `start_date` menurun.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run → PASS. `npm run typecheck` → PASS.
- [ ] **Step 5:** Commit `feat: supabase clients and cached public content layer`.

### ✅ Checkpoint Fase 1
- [ ] `npm run test && npm run test:e2e && npm run build` hijau.
- [ ] Minta konfirmasi pemilik, lalu `git push origin main`.

---

# Fase 2 — Halaman publik (placeholder, tanpa efek berat)

> Gunakan skill `ui-ux-pro-max` dan `ui-styling`. Ikuti `DESIGN.md` §5–6. Efek visual di Fase 5; di sini cukup layout statis + hover/fokus.

### Task 6: Shell: Navbar, toggle, Section, Placeholder, Footer

**Files:**
- Create: `src/components/layout/Navbar.tsx`, `LocaleToggle.tsx`, `Footer.tsx`, `src/components/common/Section.tsx`, `Placeholder.tsx`, `src/lib/section-visibility.ts`
- Modify: `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx`
- Test: `tests/unit/section-visibility.test.ts`, `tests/e2e/navigation.spec.ts`

**Interfaces:**
- Produces:
  - `sectionMode(isEmpty: boolean, env = process.env.NODE_ENV): 'content' | 'placeholder' | 'hidden'` → bukan kosong: `content`; kosong + `development`: `placeholder`; kosong + lainnya: `hidden`.
  - `<Section id label title isEmpty placeholder={{label, ratio}}>{children}</Section>` memakai `sectionMode`.
  - `<Placeholder label="[Foto 4:5]" ratio="4/5" />` kotak garis putus-putus.
  - Navbar: pill mengambang, menu `About · Skills · Projects · Experience · Contact` (anchor `#about` dst.), `LocaleToggle`, `ThemeToggle`, tombol "Hubungi"; di mobile menu layar penuh (Dialog shadcn) dengan fokus terkunci dan `Esc` menutup.
  - `LocaleToggle` mengganti locale dengan path + `window.location.hash` yang sama.

- [ ] **Step 1: Tulis test gagal:** unit `sectionMode` (3 kasus di atas + `test` env → `hidden`). E2E: dari `/id#projects` klik toggle EN → URL `/en#projects`; menu mobile 360px bisa dibuka keyboard (`Tab` ke tombol menu, `Enter`, `Esc` menutup).
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Halaman utama merender kerangka 8 section sesuai sitemap PRD §4 (isi menyusul).
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: navbar, locale/theme toggles, section placeholder logic`.

### Task 7: Hero & About

**Files:**
- Create: `src/components/sections/Hero.tsx`, `About.tsx`, `src/components/common/StatCard.tsx`
- Test: `tests/e2e/hero.spec.ts`

**Interfaces:**
- Consumes: `getProfile()`, `pick`.
- Produces: Hero kiri (nama, dua peran, kampus, deskripsi, CTA "Lihat Project" → `#projects`, "Unduh CV" → `profile.cv_url` dengan atribut `download`); kanan: slot `<HeroVisual />` (sementara gambar statis kartu; Task 23 menggantinya). About: foto 4:5 + narasi + 3 `StatCard`.

- [ ] **Step 1: Tulis test gagal** (dua viewport 360×640 dan 1440×900): nama, kedua peran, teks kampus, kedua CTA `toBeInViewport()` tanpa scroll; klik "Lihat Project" → `#projects` in viewport; link CV punya `href` berakhiran `.pdf` dan atribut `download`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Ukuran judul `text-hero` serif italic; gradasi aksen hanya pada satu kata.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: hero and about sections`.

### Task 8: Skills, Experience, Credentials (+ Lightbox)

**Files:**
- Create: `src/components/sections/Skills.tsx`, `Experience.tsx`, `Credentials.tsx`, `src/components/common/Lightbox.tsx`
- Test: `tests/e2e/sections.spec.ts`

**Interfaces:**
- Consumes: `getSkills`, `getExperiences`, `getCredentials`, `pick`.
- Produces: `<Lightbox images={[{src, alt}]} index onClose />` (Dialog shadcn, panah kiri/kanan, `Esc`) — dipakai ulang di Task 10.
  - Skills: accordion bernomor 2 baris (Full Stack, UI/UX) + grid tech dikelompokkan urutan `frontend, backend, database, uiux, tools` (label tampil: Frontend, Backend, Database, UI/UX, Tools).
  - Experience: timeline; `end_date` null tampil "Sekarang"/"Present".
  - Credentials: grid 3 kolom (1 kolom mobile); klik → Lightbox; tombol "Verifikasi" hanya bila `verify_url` ada.

- [ ] **Step 1: Tulis test gagal:** 5 grup skill tampil berurutan; item experience pertama adalah yang `start_date` terbaru; klik sertifikat pertama membuka dialog, `Esc` menutup dan fokus kembali ke kartu; sertifikat tanpa `verify_url` tidak punya link verifikasi.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: skills, experience timeline, credentials with lightbox`.

### Task 9: Projects — bento grid, filter, pencarian

**Files:**
- Create: `src/lib/project-query.ts`, `src/components/sections/Projects.tsx`, `src/components/project/ProjectCard.tsx`, `ProjectFilters.tsx`
- Test: `tests/unit/project-query.test.ts`, `tests/e2e/projects.spec.ts`

**Interfaces:**
- Consumes: `getProjects`.
- Produces:
  - `type ProjectFilter = 'all' | 'fullstack' | 'uiux'`
  - `parseProjectQuery(sp: URLSearchParams): { type: ProjectFilter; q: string }` — `type` tak dikenal → `'all'`; `q` di-trim, maks 100 karakter.
  - `filterProjects<T extends { type: 'fullstack'|'uiux'|'both'; title_id: string; title_en: string|null; skills: {name:string}[] }>(items: T[], query): T[]` — `both` lolos untuk `fullstack` dan `uiux`; `q` dicocokkan case-insensitive (`toLocaleLowerCase`, `includes`, bukan regex) ke `title_id`, `title_en`, dan nama skill.
  - `countByFilter(items): Record<ProjectFilter, number>` untuk angka di chip.
  - Query param: `?type=uiux&q=react`, diperbarui dengan `router.replace(..., { scroll: false })`.

- [ ] **Step 1: Tulis test gagal** (unit):
  - `parseProjectQuery(new URLSearchParams('type=xyz'))` → `{type:'all', q:''}`
  - project `both` muncul di `fullstack` dan `uiux`
  - `q: 'REACT'` cocok dengan skill `React`
  - `q: '%'`, `q: '('`, `q: '.'` tidak melempar error dan hanya cocok bila judul mengandung karakter itu
  - `countByFilter` pada fixture seed (2 `fullstack`, 1 `both`, 3 `uiux`) → `{all:6, fullstack:3, uiux:4}`
- [ ] **Step 2: Tulis test gagal** (e2e): klik chip UI/UX → URL `?type=uiux`, hanya kartu UI/UX/both; ketik `zzz` → pesan kosong + tombol reset; klik reset → URL tanpa query, 6 kartu; reload `/id?type=uiux&q=` → filter tetap aktif.
- [ ] **Step 3:** Run → FAIL.
- [ ] **Step 4:** Implement. Kartu: gambar 16:10 (`next/image`), label kategori mono, judul serif, ringkasan `line-clamp-2`, chip tech; hover zoom 1.03 + border aksen; seluruh kartu adalah link ke detail.
- [ ] **Step 5:** Run → PASS.
- [ ] **Step 6:** Commit `feat: projects bento grid with url-synced filter and search`.

### Task 10: Studi kasus & halaman detail project

**Files:**
- Create: `src/components/sections/CaseStudies.tsx`, `src/app/[locale]/projects/[slug]/page.tsx`, `src/components/project/Gallery.tsx`, `CaseStudyBody.tsx`
- Test: `tests/unit/next-project.test.ts`, `tests/e2e/project-detail.spec.ts`

**Interfaces:**
- Consumes: `getProjects`, `getProjectBySlug`, `pick`, `Lightbox`.
- Produces:
  - `getNextProject<T extends {slug:string}>(items: T[], slug: string): T | null` — item setelahnya, kembali ke awal di akhir; `null` bila hanya 1 item atau slug tidak ada.
  - `generateStaticParams` untuk semua slug published × 2 locale; `generateMetadata` dengan `title`, `description` (= summary), `openGraph.images` (= cover), `alternates.languages` id/en.
  - Section CaseStudies menampilkan project dengan `has_case_study`.
  - Detail: breadcrumb (Beranda › Projects › judul), tombol kembali ke `/#projects`, meta (peran, tahun, tech), tautan GitHub/Demo/Figma hanya bila terisi, galeri + Lightbox, `CaseStudyBody` merender 8 bagian (`section_kind` urutan enum) dan menyembunyikan bagian kosong, embed Figma (`https://www.figma.com/embed?embed_host=share&url=...`) bila `figma_url` mengandung `/proto/`, "Project berikutnya".
  - Slug tidak ada / draft → `notFound()`.

- [ ] **Step 1: Tulis test gagal** (unit `getNextProject`): `[a,b,c]` dari `b` → `c`; dari `c` → `a`; `[a]` → `null`; slug tak dikenal → `null`.
- [ ] **Step 2: Tulis test gagal** (e2e): buka slug UI/UX seed → 8 judul bagian yang terisi tampil, bagian kosong tidak; project tanpa `demo_url` tidak punya link Demo; `/id/projects/draft-placeholder` dan `/id/projects/tidak-ada` → status 404 dengan link kembali; `<meta property="og:image">` ada; ganti ke EN di detail → `/en/projects/<slug>` sama.
- [ ] **Step 3:** Run → FAIL.
- [ ] **Step 4:** Implement.
- [ ] **Step 5:** Run → PASS.
- [ ] **Step 6:** Commit `feat: case studies section and project detail page`.

### Task 11: Contact (tampilan), SEO, 404, error

**Files:**
- Create: `src/components/sections/Contact.tsx` (form UI saja, aksi di Task 17), `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/[locale]/not-found.tsx`, `src/app/[locale]/error.tsx`, `src/app/not-found.tsx`
- Test: `tests/e2e/seo.spec.ts`

**Interfaces:**
- Produces: `sitemap()` berisi `/id`, `/en`, dan semua `/{locale}/projects/{slug}` dengan `alternates.languages`; `robots()` disallow `/admin`, menunjuk sitemap. Metadata halaman utama dengan `alternates.languages` (`hreflang`) dan Open Graph.

- [ ] **Step 1: Tulis test gagal:** `/sitemap.xml` mengandung `/en/projects/` dan `hreflang`; `/robots.txt` mengandung `Disallow: /admin`; `/id/halaman-acak` → 404 dengan link ke beranda; `<html lang="en">` di `/en`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Contact: judul besar, field berlabel tetap (tinggi 48px), email, sosial, tombol CV kedua (FR-10).
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: contact layout, sitemap, robots, 404 and error pages`.

### ✅ Checkpoint Fase 2
- [ ] Jalankan `npm run dev`; tunjukkan pemilik halaman di 360px dan 1440px (screenshot via Chrome DevTools MCP). Catat masukan desain dan perbaiki sebelum lanjut.
- [ ] Semua test hijau → konfirmasi → push.

---

# Fase 3 — Admin

### Task 12: Auth admin

**Files:**
- Create: `src/lib/auth.ts`, `src/app/admin/login/page.tsx`, `src/app/admin/reset/page.tsx`, `src/app/admin/(dash)/layout.tsx`
- Modify: `src/proxy.ts`, `supabase/config.toml` (`[auth] enable_signup = false`)
- Test: `tests/e2e/admin-auth.spec.ts`

**Interfaces:**
- Produces:
  - `requireAdmin(): Promise<User>` (server) — `createServerClient().auth.getUser()`; tanpa user → `redirect('/admin/login')`. Dipanggil di layout `(dash)` **dan** di awal setiap server action admin.
  - `proxy.ts`: untuk `/admin/*` selain `/admin/login` dan `/admin/reset`, refresh sesi `@supabase/ssr` dan redirect ke `/admin/login?next=<path>` bila tanpa user.
  - Aksi `signIn(formData)`, `signOut()`, `requestPasswordReset(email)`, `updatePassword(formData)`.
  - Akun admin dev dibuat di `seed.sql` (`admin@example.test` / password dari `.env.local` `ADMIN_DEV_PASSWORD`) — hanya lokal.

- [ ] **Step 1: Tulis test gagal:** tanpa sesi `GET /admin`, `/admin/projects`, `/admin/messages` → berakhir di `/admin/login`; login salah → pesan error dekat form; login benar → `/admin`; logout → `/admin/login` dan `/admin` kembali terkunci; signup via `supabase.auth.signUp` dari anon → error.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement (load skill `supabase:supabase` untuk pola `@supabase/ssr` + `getUser`/`getClaims`).
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(admin): supabase auth with route guard and password reset`.

### Task 13: CRUD project (field utama)

**Files:**
- Create: `src/lib/schemas/project.ts`, `src/app/admin/(dash)/projects/page.tsx`, `new/page.tsx`, `[id]/page.tsx`, `[id]/preview/page.tsx`, `actions.ts`, `src/components/admin/ProjectForm.tsx`, `ConfirmDelete.tsx`
- Test: `tests/unit/project-schema.test.ts`, `tests/e2e/admin-projects.spec.ts`

**Interfaces:**
- Consumes: `requireAdmin`, `createServerClient`, `TAGS`.
- Produces:
  - `projectSchema` (Zod): `slug` `/^[a-z0-9]+(?:-[a-z0-9]+)*$/` maks 80; `type` enum; `status` enum; `featured` bool; `sort_order` int ≥ 0; `title_id` wajib 1–120, `title_en` opsional; `summary_id` wajib ≤ 300; `role_id`; `year` 2000–2100; `github_url|demo_url|figma_url` URL https atau kosong → `null`; `cover_alt` wajib bila cover ada; `skill_ids: string[]` (uuid).
  - Aksi `createProject`, `updateProject(id)`, `deleteProject(id)`, `reorderProjects(ids: string[])` → masing-masing `requireAdmin()`, validasi, tulis, `revalidateTag(TAGS.projects)` dan `revalidatePath('/[locale]/projects/[slug]', 'page')`; mengembalikan `{ ok: true } | { ok: false; fieldErrors: Record<string,string[]> }`.
  - Slug duplikat → `fieldErrors.slug`.
  - Form dua kolom bahasa berdampingan (tab ID/EN di mobile), tombol "Preview" membuka `/admin/projects/[id]/preview` yang merender komponen detail Task 10 dengan data dari `createServerClient()` (sesi admin, sehingga draft terbaca). Halaman publik tetap hanya published.

- [ ] **Step 1: Tulis test gagal** (unit): slug `Proyek Satu` ditolak; `demo_url: ''` → `null`; `demo_url: 'javascript:alert(1)'` ditolak; `year: 1999` ditolak; `title_en` kosong lolos.
- [ ] **Step 2: Tulis test gagal** (e2e, login dulu): buat project draft slug `uji-e2e` → tidak muncul di `/id`; ubah ke published → muncul di `/id` setelah reload (≤ 60 detik, langsung karena `revalidateTag`); hapus memerlukan konfirmasi dialog → hilang dari publik dan `/id/projects/uji-e2e` 404.
- [ ] **Step 3:** Run → FAIL.
- [ ] **Step 4:** Implement.
- [ ] **Step 5:** Run → PASS.
- [ ] **Step 6:** Commit `feat(admin): project crud with draft/publish and revalidation`.

### Task 14: Upload gambar, galeri, dan bagian studi kasus

**Files:**
- Create: `src/lib/upload.ts`, `src/components/admin/ImageUpload.tsx`, `src/components/admin/ProjectSectionsEditor.tsx`, `src/components/admin/ProjectImagesEditor.tsx`
- Modify: `src/app/admin/(dash)/projects/actions.ts`, `[id]/page.tsx`
- Test: `tests/unit/upload.test.ts`, `tests/e2e/admin-media.spec.ts`

**Interfaces:**
- Produces:
  - `validateUpload(file: { size: number; type: string }, rule: 'image' | 'cv'): { ok: true } | { ok: false; error: 'too_large' | 'bad_type' }` — `image`: ≤ 2 097 152 byte, `image/jpeg|png|webp|avif`; `cv`: ≤ 5 242 880 byte, `application/pdf`.
  - `uploadFile(bucket: 'media' | 'cv', file: File, rule): Promise<{ url: string }>` (server) — panggil `validateUpload` **di server**, nama file `${crypto.randomUUID()}.${ext}`, kembalikan URL publik.
  - Aksi `saveProjectSections(projectId, sections: {kind, body_id, body_en}[])` (replace-all), `addProjectImage(projectId, file, alt)`, `removeProjectImage(id)`, `reorderProjectImages(ids)`; semua `revalidateTag(TAGS.projects)`.
  - Alt text wajib untuk setiap gambar.

- [ ] **Step 1: Tulis test gagal** (unit): 2 097 152 byte jpeg → ok; 2 097 153 → `too_large`; `application/pdf` sebagai image → `bad_type`; `image/svg+xml` → `bad_type`; cv 5 MB pdf → ok.
- [ ] **Step 2: Tulis test gagal** (e2e): upload cover 100 KB + alt → tampil di kartu publik; upload 3 MB → pesan "Maksimal 2 MB" dekat field; isi 3 dari 8 bagian studi kasus → detail publik hanya menampilkan 3.
- [ ] **Step 3:** Run → FAIL.
- [ ] **Step 4:** Implement.
- [ ] **Step 5:** Run → PASS.
- [ ] **Step 6:** Commit `feat(admin): image uploads, gallery, and case study sections`.

### Task 15: Profil, CV, skills, pengalaman, sertifikat

**Files:**
- Create: `src/lib/schemas/{profile,skill,experience,credential}.ts`, `src/app/admin/(dash)/{profile,skills,experience,credentials}/page.tsx` + `actions.ts`, form komponen di `src/components/admin/`
- Test: `tests/unit/content-schemas.test.ts`, `tests/e2e/admin-content.spec.ts`

**Interfaces:**
- Consumes: `requireAdmin`, `uploadFile`, `validateUpload`, `TAGS`.
- Produces:
  - `profileSchema`: `whatsapp` kosong atau `/^62\d{8,13}$/`; `email` valid; `socials.{github,linkedin,instagram}` URL https atau kosong.
  - `experienceSchema`: `end_date` ≥ `start_date` bila diisi.
  - `credentialSchema`: `verify_url` https atau kosong.
  - Aksi CRUD per entitas dengan pola sama Task 13 (`{ok}|{ok:false,fieldErrors}`), masing-masing `revalidateTag` tag-nya.
  - Ganti CV: upload ke bucket `cv`, perbarui `profile.cv_url`, hapus file lama.

- [ ] **Step 1: Tulis test gagal** (unit): `whatsapp: '08123'` ditolak, `'6281234567890'` lolos, `''` lolos; `end_date < start_date` ditolak.
- [ ] **Step 2: Tulis test gagal** (e2e): ubah bio → tampil di About; ganti CV → tombol "Unduh CV" di hero mengarah ke URL baru; tambah skill kategori `tools` → tampil di grup Tools; hapus semua sertifikat (di DB uji) → section Credentials menampilkan Placeholder di dev.
- [ ] **Step 3:** Run → FAIL.
- [ ] **Step 4:** Implement.
- [ ] **Step 5:** Run → PASS.
- [ ] **Step 6:** Commit `feat(admin): profile, cv, skills, experience, credentials management`.

### Task 16: Pesan masuk & ringkasan dashboard

**Files:**
- Create: `src/app/admin/(dash)/messages/page.tsx`, `actions.ts`, `src/app/admin/(dash)/page.tsx`
- Test: `tests/e2e/admin-messages.spec.ts`

**Interfaces:**
- Produces: aksi `markMessageRead(id, read: boolean)`, `deleteMessage(id)`; daftar urut `created_at desc` dengan indikator belum dibaca dan `email_sent=false`. Ringkasan: jumlah project (published/draft), pesan belum dibaca, tautan cepat.

- [ ] **Step 1: Tulis test gagal:** seed 2 pesan → yang terbaru di atas; tandai dibaca → badge hilang; hapus dengan konfirmasi → hilang; ringkasan menampilkan angka pesan belum dibaca.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(admin): messages inbox and dashboard summary`.

### ✅ Checkpoint Fase 3
- [ ] Pemilik mencoba menambah 1 project lengkap via dashboard (target ≤ 10 menit, PRD §11). Catat hambatan.
- [ ] Load skill `ponytail-review` atau `superpowers:requesting-code-review` untuk review fase admin (fokus keamanan: setiap aksi memanggil `requireAdmin`).
- [ ] Test hijau → konfirmasi → push.

---

# Fase 4 — Interaksi (akhir MVP)

### Task 17: Form kontak: validasi, honeypot, rate limit, email

**Files:**
- Create: `src/lib/schemas/contact.ts`, `src/lib/client-ip.ts`, `src/lib/rate-limit.ts`, `src/app/[locale]/actions/contact.ts`, `src/emails/NewMessage.tsx` (opsional React Email; teks biasa cukup)
- Modify: `src/components/sections/Contact.tsx`
- Test: `tests/unit/contact.test.ts`, `tests/unit/client-ip.test.ts`, `tests/unit/rate-limit.test.ts` (integrasi DB lokal), `tests/e2e/contact.spec.ts`

**Interfaces:**
- Produces:
  - `contactSchema`: `name` trim 1–100; `email` trim, email valid, ≤ 254; `message` trim 10–2000 (hitung `[...str].length` agar emoji = 1); `website` (honeypot) string, harus kosong.
  - `getClientIp(headers: Headers): string` — `x-nf-client-connection-ip` → entri pertama `x-forwarded-for` (trim) → `'unknown'`.
  - `hashIp(ip: string, salt: string): string` — SHA-256 hex dari `${salt}:${ip}` (Web Crypto / `node:crypto`).
  - `isRateLimited(db, ipHash: string, now = new Date()): Promise<boolean>` — `count(*) from messages where ip_hash = $1 and created_at > now - interval '10 minutes'` ≥ 3.
  - `submitContact(prev, formData): Promise<{ status: 'success' } | { status: 'error'; fieldErrors?: Record<string,string[]>; message?: 'rate_limited' | 'server' }>`:
    1. Parse; honeypot terisi → kembalikan `success` tanpa menyimpan.
    2. Rate limit → `rate_limited`.
    3. Insert via `createAdminClient()` (`email_sent=false`).
    4. Kirim Resend (from `Portfolio <onboarding@resend.dev>`, to `CONTACT_TO_EMAIL`, `replyTo` email pengirim, idempotency key = id pesan). Sukses → update `email_sent=true`. Gagal → log, tetap `success`.
  - Client: `useActionState`; error di bawah field (`aria-describedby`, `aria-invalid`); sukses → pesan konfirmasi `role="status"` dan form di-reset; validasi client memakai `contactSchema` yang sama.

- [ ] **Step 1:** Load skill `resend:resend`.
- [ ] **Step 2: Tulis test gagal** (unit): pesan 2000 karakter lolos; 2001 ditolak; 12 spasi ditolak; 9 karakter + spasi di ujung ditolak; 10 emoji lolos sebagai 10 karakter; `website: 'x'` ditandai bot; `getClientIp` untuk header Netlify, `x-forwarded-for: '1.1.1.1, 2.2.2.2'` → `'1.1.1.1'`, tanpa header → `'unknown'`; `hashIp` deterministik dan bukan IP mentah.
- [ ] **Step 3: Tulis test gagal** (integrasi): insert 3 pesan hash `h` dalam 10 menit → `isRateLimited` true; pesan ke-3 berumur 11 menit → false.
- [ ] **Step 4: Tulis test gagal** (unit `submitContact` dengan Resend dimock melempar error): baris tersimpan dengan `email_sent=false`, hasil `success`.
- [ ] **Step 5: Tulis test gagal** (e2e): submit kosong → 3 error dekat field; submit valid → konfirmasi + field kosong; submit ke-4 dalam 10 menit → pesan rate limit.
- [ ] **Step 6:** Run → FAIL.
- [ ] **Step 7:** Implement.
- [ ] **Step 8:** Run → PASS. Kirim satu pesan nyata di dev dan cek email masuk (Resend MCP `list-emails` untuk memastikan terkirim).
- [ ] **Step 9:** Commit `feat: contact form with validation, honeypot, rate limit, resend email`.

### Task 18: Tombol WhatsApp mengambang

**Files:**
- Create: `src/lib/whatsapp.ts`, `src/components/layout/WhatsAppButton.tsx`
- Modify: `src/app/[locale]/layout.tsx`, `src/messages/{id,en}.json`
- Test: `tests/unit/whatsapp.test.ts`, `tests/e2e/whatsapp.spec.ts`

**Interfaces:**
- Produces: `buildWhatsAppUrl(number: string, text: string): string | null` → `null` bila `number` kosong; selain itu `https://wa.me/${digits}?text=${encodeURIComponent(text)}`. Pesan awal dari `messages.whatsapp.greeting` per locale. Tombol 56px kanan bawah, `aria-label`, disembunyikan bila `null`.

- [ ] **Step 1: Tulis test gagal** (unit): `''` → `null`; `'6281234567890'` + `'Halo Gregorius'` → `https://wa.me/6281234567890?text=Halo%20Gregorius`. (e2e): di `/en` href mengandung teks EN; pada 360×640, scroll ke tombol kirim form → bounding box tombol WA tidak beririsan dengan tombol kirim (beri `padding-bottom` di section Contact atau sembunyikan WA saat tombol kirim terlihat via IntersectionObserver).
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: floating whatsapp button with localized greeting`.

### Task 19: Health check, keep-alive, deploy preview MVP

**Files:**
- Create: `src/app/api/health/route.ts`, `.github/workflows/keep-alive.yml`, `.github/workflows/ci.yml`, `netlify.toml`
- Test: `tests/e2e/health.spec.ts`

**Interfaces:**
- Produces: `GET /api/health` → `200 {"ok":true}` setelah `select id from profile limit 1` (klien publik, tanpa cache); `503` bila gagal. Workflow `keep-alive` cron `0 3 * * *` memanggil `${{ secrets.SITE_URL }}/api/health`. Workflow `ci` menjalankan `lint`, `typecheck`, `test` (unit) di setiap push/PR.

- [ ] **Step 1: Tulis test gagal:** `GET /api/health` → 200 dan `ok: true`.
- [ ] **Step 2:** Run → FAIL. Implement. Run → PASS.
- [ ] **Step 3:** Buat project Supabase **cloud** (via Supabase MCP; konfirmasi nama & region dengan pemilik), terapkan migrasi **tanpa seed**, matikan signup, buat akun admin pemilik.
- [ ] **Step 4:** Buat situs Netlify (Netlify MCP), pasang env var, deploy **preview**. Cek `/id`, `/admin/login`, `/api/health` di URL preview.
- [ ] **Step 5:** Commit `chore: health endpoint, keep-alive and ci workflows, netlify config`.

### ✅ Checkpoint MVP (Fase 1–4)
- [ ] Jalankan semua acceptance criteria P0 PRD §5 secara manual di preview; catat yang gagal sebagai task perbaikan.
- [ ] Konfirmasi pemilik → push. Website sudah layak rilis tanpa efek.

---

# Fase 5 — Efek visual

> Load `motion-principles` dulu, lalu skill spesifik per task. Setiap efek: hormati `useReducedMotion()`, berhenti saat di luar layar (IntersectionObserver / `document.hidden`), tidak membajak scroll.

### Task 20: Preloader

**Files:** Create `src/components/effects/Preloader.tsx`; Test `tests/e2e/preloader.spec.ts`

**Interfaces:** Counter `000`→`100` kanan bawah, kata bergantian "Design · Build · Ship", tombol "Skip". Selesai ≤ 2000 ms. `sessionStorage['preloader-seen']='1'` → tidak tampil lagi di sesi yang sama. Reduced motion → tidak tampil. Konten di bawahnya sudah ter-render (preloader hanya overlay) agar LCP tidak tertunda.

- [ ] **Step 1: Tulis test gagal:** muncul di kunjungan pertama dan hilang ≤ 2100 ms; klik Skip → langsung hilang; reload di tab sama → tidak muncul; `page.emulateMedia({ reducedMotion: 'reduce' })` → tidak muncul.
- [ ] **Step 2:** Run → FAIL. Implement. Run → PASS.
- [ ] **Step 3:** Commit `feat(fx): session-scoped skippable preloader`.

### Task 21: ASCII hero, role rotator, langit bintang, marquee

**Files:** Create `src/components/effects/AsciiField.tsx`, `Starfield.tsx`, `RoleRotator.tsx`, `Marquee.tsx`, `src/lib/use-reduced-motion.ts`; Modify Hero, Skills, Contact; Test `tests/e2e/effects.spec.ts`

**Interfaces:**
- `useReducedMotion(): boolean`.
- `AsciiField` dan `Starfield`: Canvas 2D, `devicePixelRatio` dibatasi 2, `requestAnimationFrame` berhenti saat tidak terlihat; `aria-hidden`; lapisan gelap di atas agar kontras teks ≥ 4.5:1.
- `RoleRotator`: bergantian "Full Stack Developer" / "UI/UX Designer"; `aria-live="off"`, teks lengkap tersedia untuk pembaca layar.
- `Marquee`: CSS animation, berhenti saat hover/fokus; reduced motion → statis.

- [ ] **Step 1: Tulis test gagal:** dengan reduced motion, canvas tidak memanggil rAF (ekspos `data-running="false"`) dan marquee `animation-play-state: paused`/none; tanpa reduced motion `data-running="true"` saat terlihat dan `"false"` setelah scroll jauh.
- [ ] **Step 2:** Run → FAIL. Implement (skill `canvas-generative`, `css-native`). Run → PASS.
- [ ] **Step 3:** Commit `feat(fx): ascii field, starfield, role rotator, marquee`.

### Task 22: Reveal UI ↔ Code di About

**Files:** Create `src/components/effects/UiCodeReveal.tsx`; Modify About; Test `tests/e2e/reveal.spec.ts`

**Interfaces:** Dua lapisan bertumpuk (gambar UI dan potongan kode buatan sendiri). CSS `mask-image: radial-gradient(circle at var(--x) var(--y), ...)` dengan radius `--r`. Pointer menggerakkan `--x/--y`. Elemen fokusabel (`role="slider"`, `aria-valuenow` 0–100): panah kiri/kanan menggeser posisi reveal 10%. Mobile/touch: tombol toggle "Lihat kode / Lihat UI". Reduced motion: tanpa transisi, toggle saja.

- [ ] **Step 1: Tulis test gagal:** fokus + `ArrowRight` ×3 → `aria-valuenow` naik 30; di 360px tombol toggle ada dan mengganti lapisan yang terlihat.
- [ ] **Step 2:** Run → FAIL. Implement. Run → PASS.
- [ ] **Step 3:** Commit `feat(fx): ui-to-code reveal with pointer and keyboard`.

### Task 23: Lanyard 3D

**Files:** Create `src/components/effects/Lanyard.tsx`, `LanyardScene.tsx`, `public/lanyard-static.webp` (render statis kartu), Modify Hero (`HeroVisual`); Test `tests/e2e/lanyard.spec.ts`

**Interfaces:**
- `HeroVisual` memilih: `prefers-reduced-motion` ATAU lebar < 1024px ATAU tanpa WebGL (`!canvas.getContext('webgl2')`) → `<img src="/lanyard-static.webp" alt>`; selain itu `next/dynamic(() => import('./LanyardScene'), { ssr: false, loading: () => <img .../> })`.
- `LanyardScene`: R3F `<Canvas frameloop="demand"|"always" saat terlihat>`, rapier: rantai 3–4 `RigidBody` sendi rope + kartu `RoundedBox` (drei) dengan tekstur kanvas berisi nama, peran, foto profil, logo inisial buatan sendiri; bisa di-drag pointer; berhenti render saat di luar layar.
- Bundle: chunk 3D tidak boleh masuk JS awal.

- [ ] **Step 1: Tulis test gagal:** 360px → `img[src*="lanyard-static"]` ada dan tidak ada `canvas` di hero; 1440px → `canvas` muncul setelah idle; daftar request JS sebelum interaksi di 360px tidak memuat chunk berisi `three`.
- [ ] **Step 2:** Run → FAIL. Implement (skill `threejs-r3f`; cek API `@react-three/rapier` via context7). Run → PASS.
- [ ] **Step 3:** `npm run build` → cek ukuran First Load JS `/[locale]` ≤ 200 KB gzip (pakai `@next/bundle-analyzer` sekali bila melewati).
- [ ] **Step 4:** Commit `feat(fx): draggable 3d lanyard with static fallback`.

### Task 24: Scroll reveal, transisi, count-up, timeline bertumpuk

**Files:** Create `src/components/effects/Reveal.tsx`, `CountUp.tsx`; Modify sections Projects, CaseStudies, Experience, About; Test `tests/e2e/reveal-scroll.spec.ts`

**Interfaces:** `<Reveal stagger>` (Motion `whileInView`, 600 ms, easing token, stagger 60 ms; reduced motion → render langsung). Parallax ringan studi kasus dan kartu bertumpuk timeline via GSAP ScrollTrigger (`gsap.matchMedia` untuk reduced motion). `CountUp` mulai saat terlihat; teks akhir tersedia untuk pembaca layar. Transisi halaman detail via View Transitions API bila didukung.

- [ ] **Step 1: Tulis test gagal:** reduced motion → semua kartu project `opacity: 1` segera setelah load; stat card akhirnya menampilkan angka dari DB.
- [ ] **Step 2:** Run → FAIL. Implement (skill `gsap`, `framer-motion`). Run → PASS.
- [ ] **Step 3:** Commit `feat(fx): scroll reveals, parallax, count-up, stacked timeline`.

### ✅ Checkpoint Fase 5
- [ ] Demo ke pemilik (desktop + mobile emulasi). Pastikan tidak ada dua efek berat dalam satu layar (DESIGN §8).
- [ ] Test hijau → konfirmasi → push.

---

# Fase 6 — QA & rilis

### Task 25: Upgrade keamanan Next.js (setelah 15 Desember 2026)

- [ ] **Step 1:** Cek rilis di https://nextjs.org/blog dan `npm view next version`; `npm i next@latest eslint-config-next@latest`.
- [ ] **Step 2:** `npm audit --omit=dev`; perbaiki temuan high/critical.
- [ ] **Step 3:** `npm run build && npm run test && npm run test:e2e` → hijau.
- [ ] **Step 4:** Commit `chore(deps): upgrade next.js to patched release`.

### Task 26: Audit performa, SEO, aksesibilitas

- [ ] **Step 1:** `npm run build && npm start`; Lighthouse via Chrome DevTools MCP (`lighthouse_audit`, mobile) untuk `/id` dan satu detail project. Target: Performance ≥ 85, SEO ≥ 95, Accessibility ≥ 90 tanpa pelanggaran kontras; LCP ≤ 2,5 s, CLS ≤ 0,1, INP ≤ 200 ms.
- [ ] **Step 2:** Skill `chrome-devtools-mcp:debug-optimize-lcp` bila LCP gagal; skill `chrome-devtools-mcp:a11y-debugging` untuk navigasi keyboard penuh (navbar, filter, lightbox, form, reveal, admin).
- [ ] **Step 3:** Supabase MCP `get_advisors` (security + performance) pada project cloud → nol temuan security.
- [ ] **Step 4:** Perbaiki temuan, ulangi audit sampai target tercapai; simpan ringkasan skor di `docs/qa/2026-12-xx-lighthouse.md`.
- [ ] **Step 5:** Commit `perf/a11y: fixes from qa audit`.

### Task 27: Rilis produksi

- [ ] **Step 1:** Checklist rilis PRD §12: tidak ada teks `[` placeholder di produksi (`grep` hasil render `/id` dan `/en` untuk `[`); signup Supabase mati; RLS aktif di semua tabel (`list_tables` + advisors); env var Netlify lengkap; secret `SITE_URL` di GitHub untuk keep-alive.
- [ ] **Step 2:** Pemilik mengisi konten nyata lewat admin produksi (profil, CV, minimal 1 project).
- [ ] **Step 3:** Konfirmasi pemilik → deploy produksi Netlify.
- [ ] **Step 4:** Kirim pesan uji dari form produksi → email sampai (PRD §11). CV terunduh 1 klik dari hero.
- [ ] **Step 5:** Pemilik menguji di 1 Android, 1 iPhone, 1 desktop; catat bug sebagai task lanjutan.
- [ ] **Step 6:** Tag `v1.0.0`, push tag setelah konfirmasi.
