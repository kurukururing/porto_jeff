# Design: Portfolio Gregorius Frederick Jefferson

Tanggal: 2026-12-04 · Status: disetujui · Sumber utama: `PRD.md`, `DESIGN.md`

Dokumen ini hanya mencatat keputusan **di atas** PRD dan DESIGN. Jika bertentangan, PRD/DESIGN tetap acuan untuk *apa*, dokumen ini untuk *bagaimana*.

## Intent
Portfolio pribadi yang menyeimbangkan Full Stack dan UI/UX, mudah diperbarui lewat admin buatan sendiri, dan menjadi bukti kemampuan teknis itu sendiri (PRD §1–2).

## Keputusan pemilik (dijawab 2026-12-04)
| Topik | Keputusan |
|---|---|
| Eksekusi | Claude menulis kode; pemilik mereview di akhir tiap fase |
| Fase 0 (Figma) | Dilewati. Desain langsung di kode dari `DESIGN.md`, iterasi di browser |
| Bahasa default | Indonesia (`/id`), Inggris (`/en`); fallback konten ke ID |
| Lanyard 3D | Geometri sederhana di R3F (box + tekstur) + tali fisika rapier; tanpa .glb |
| Section Layanan | Tidak masuk v1 (sesuai Non-Goals); calon klien tetap sekunder |
| Repo | `https://github.com/kurukururing/porto_jeff.git`, branch `main` |
| Akun | Supabase & Resend sudah ada dan terhubung ke Claude (MCP). Netlify via MCP |

## Approaches
1. **Next.js 16 full-stack + Supabase (dipilih).** Ditetapkan PRD §9; satu repo, SEO, admin, dan API dalam satu proyek, Rp0.
2. *Static site + headless CMS (mis. Sanity).* Admin tidak buatan sendiri; bertentangan dengan G4 dan PRD.
3. *SPA + backend terpisah.* Dua deploy, SEO lebih lemah, melebihi kebutuhan.

## Arsitektur
- `src/app/[locale]/` halaman publik (next-intl, `localePrefix: 'always'`, default `id`).
- `src/app/admin/` dashboard, Bahasa Indonesia saja, di luar routing locale.
- `src/lib/supabase/{server,client,admin}.ts`: klien `@supabase/ssr` (anon, sesi cookie) dan klien service-role khusus server.
- `src/lib/content/*.ts`: fungsi baca data publik, dibungkus cache dengan tag per entitas.
- `src/lib/schemas/*.ts`: skema Zod dipakai bersama client dan server.
- `supabase/migrations/*.sql` + `supabase/seed.sql`: skema PRD §10, RLS, bucket storage.

## Data & keamanan
- RLS aktif di semua tabel. `anon` hanya `select` baris `status = 'published'` (projects dan turunannya) atau tabel konten non-draft. `authenticated` (satu admin) penuh.
- `messages`: tanpa policy untuk `anon`; insert hanya lewat server (service role), select/update/delete oleh admin.
- Pendaftaran publik Supabase Auth dimatikan; akun admin dibuat manual. Middleware/proxy menolak `/admin/*` (kecuali `/admin/login`) tanpa sesi, dan server action admin memeriksa ulang `getUser()`.
- Storage: bucket publik `media` (gambar ≤ 2 MB, `image/*`) dan `cv` (PDF ≤ 5 MB). Tulis hanya admin.
- Rate limit form: `ip_hash = sha256(ip + RATE_SALT)`; tolak jika ≥ 3 pesan dengan hash sama dalam 10 menit. Honeypot field tersembunyi.
- Email: Resend dari `onboarding@resend.dev` ke email pemilik (tanpa domain sendiri). Gagal kirim → pesan tetap tersimpan, `email_sent = false`.

## Kesegaran & keandalan
- Data publik di-cache dengan tag; setiap server action admin memanggil `revalidateTag` untuk entitas terkait. Fallback `revalidate = 60`.
- Halaman publik tetap tersaji dari cache saat database bermasalah.
- Keep-alive: GitHub Actions cron harian memanggil `GET /api/health` yang melakukan query ringan.

## Placeholder (FR-12)
- `seed.sql` hanya untuk database development; berisi data PRD §7 dengan teks `[...]` yang jelas.
- Section kosong: di `development` tampil komponen `Placeholder` (kotak putus-putus), di produksi disembunyikan.

## Lingkungan
- Node 25 / npm sudah terpasang; Docker tersedia → Supabase lokal (`supabase start`) untuk development dan test; project cloud untuk produksi.
- Hosting Netlify (`*.netlify.app`), env var di Netlify.

## Pengujian
- Vitest: skema Zod, rate limit, parser filter URL, helper i18n fallback, builder URL WhatsApp.
- Playwright: alur kontak, filter/pencarian, detail project, proteksi `/admin`, CRUD project.
- QA: Lighthouse, a11y, LCP lewat Chrome DevTools MCP; uji perangkat manual oleh pemilik.

## Goals / Non-goals / Anti-goals
- Goals: semua user story P0+P1 lolos; target performa/SEO/a11y PRD §8.
- Non-goals: PRD §2 (blog, layanan, analytics, dll).
- Anti-goals: terlihat meniru Ref A/B; efek 3D yang membuat Lighthouse mobile < 85; placeholder tampil di produksi.

## Diserahkan ke builder
Detail visual komponen di dalam batas `DESIGN.md`; isi teks UI; struktur folder komponen.
