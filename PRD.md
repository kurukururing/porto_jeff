# PRD: Website Portfolio Gregorius Frederick Jefferson

| Item | Keterangan |
|---|---|
| Versi | 1.0 (draft) |
| Tanggal | 4 Desember 2026 |
| Pemilik produk & developer | Gregorius Frederick Jefferson |
| Dokumen pendamping | `DESIGN.md` |

## 1. Ringkasan

Website portfolio pribadi untuk Gregorius Frederick Jefferson, mahasiswa semester 5 UPN "Veteran" Jawa Timur dengan keahlian utama **Full Stack Web Development** dan **UI/UX Design**. Pengalamannya mencakup pengembangan web untuk proyek pribadi dan kampus.

Website ini terdiri dari halaman utama, halaman detail tiap project, dan admin dashboard buatan sendiri. Konten awal berupa template dengan placeholder.

### Masalah
Karya coding dan desain tersebar di banyak tempat, sehingga sulit dinilai secara utuh dalam waktu singkat.

### Solusi
Satu website yang menampilkan kedua keahlian secara seimbang, berkesan secara visual, dan mudah diperbarui tanpa mengubah kode.

## 2. Tujuan

| ID | Tujuan |
|---|---|
| G1 | Membangun personal branding sebagai Full Stack Developer sekaligus UI/UX Designer |
| G2 | Membuka peluang klien freelance |
| G3 | Memudahkan pengunjung menghubungi, mengunduh CV, dan melihat detail project |
| G4 | Menjadikan website itu sendiri bukti kemampuan teknis dan desain |

### Non-Goals (tidak masuk v1)
- Platform multi-user atau template untuk dijual
- Blog, testimonial, halaman layanan dan harga
- Analytics pengunjung dan chatbot AI
- Komentar publik, pemutar musik, efek suara
- Pembayaran atau pemesanan jasa online
- Galeri acara

## 3. Target Pengguna

| Persona | Kebutuhan | Aksi utama |
|---|---|---|
| **HR / Recruiter** | Memahami profil dalam waktu singkat | Unduh CV, hubungi |
| **Tech Lead / Engineering Manager** | Menilai kedalaman teknis | Buka detail project, GitHub, demo |
| **Developer / Designer** | Melihat proses dan inspirasi | Baca studi kasus, buka Figma |
| **Calon klien** (sekunder, asumsi) | Memastikan kemampuan dan cara kontak | WhatsApp atau form |
| **Admin** (Gregorius) | Memperbarui konten dengan cepat | Kelola lewat dashboard |

## 4. Struktur Website

```
/[locale]                      (id | en)
├── /                          Halaman utama
│   ├── #hero
│   ├── #about
│   ├── #skills
│   ├── #projects
│   ├── #case-studies
│   ├── #experience            Pengalaman & pendidikan
│   ├── #credentials           Sertifikat & prestasi
│   └── #contact
└── /projects/[slug]           Detail project / studi kasus

/admin
├── /login
├── /                          Ringkasan
├── /profile                   Profil, foto, CV, sosial, WhatsApp
├── /projects
├── /skills
├── /experience
├── /credentials
└── /messages                  Pesan masuk
```

Menu navbar: **About · Skills · Projects · Experience · Contact**.

### Alur utama
1. Recruiter: Hero → Projects → Detail → Unduh CV → Hubungi
2. Calon klien: Hero → Projects → Studi kasus → WhatsApp
3. Admin: Login → Tambah project → Preview → Publish

## 5. User Stories

Prioritas: **P0** wajib untuk rilis, **P1** penting, **P2** pemanis.

### Pengunjung

**US-001 (P0): Memahami profil dari hero**
Sebagai recruiter, saya ingin langsung tahu siapa pemilik website agar bisa memutuskan untuk melihat lebih jauh.
- [ ] Nama, kedua peran, kampus, dan CTA terlihat tanpa scroll pada layar 360×640 dan 1440×900
- [ ] CTA "Lihat Project" menggulir ke section Projects
- [ ] Tombol "Unduh CV" mengunduh PDF terbaru

**US-002 (P0): Menelusuri project**
Sebagai pengunjung, saya ingin memfilter dan mencari project agar cepat menemukan yang relevan.
- [ ] Filter: Semua, Full Stack, UI/UX
- [ ] Pencarian berdasarkan judul dan tech stack
- [ ] Filter dan kata kunci tersimpan di URL
- [ ] Hasil kosong menampilkan pesan dan tombol reset

**US-003 (P0): Membaca detail project**
Sebagai tech lead, saya ingin melihat detail project agar bisa menilai cara berpikirnya.
- [ ] Menampilkan judul, ringkasan, peran, tahun, tech stack, galeri
- [ ] Tautan GitHub, demo, dan Figma hanya muncul jika diisi
- [ ] Ada breadcrumb, tombol kembali, dan project berikutnya
- [ ] Setiap project punya URL dan pratinjau saat dibagikan

**US-004 (P0): Membaca studi kasus UI/UX**
Sebagai designer, saya ingin melihat proses desain agar memahami alasan di balik hasilnya.
- [ ] Bagian: Masalah, Riset, Persona, Alur, Wireframe, Desain akhir, Hasil, Pembelajaran
- [ ] Bagian kosong otomatis disembunyikan
- [ ] Gambar bisa diperbesar
- [ ] Prototype Figma bisa dibuka atau disematkan

**US-005 (P0): Mengirim pesan**
Sebagai pengunjung, saya ingin mengirim pesan agar bisa membahas peluang kerja sama.
- [ ] Field wajib: nama, email, pesan (10–2000 karakter)
- [ ] Error tampil di dekat field yang salah
- [ ] Pesan tersimpan di database dan terkirim ke email pemilik
- [ ] Jika email gagal, pesan tetap tersimpan
- [ ] Setelah sukses, tampil konfirmasi dan form dikosongkan

**US-006 (P0): Menghubungi lewat WhatsApp**
- [ ] Tombol mengambang tidak menutupi konten atau tombol kirim
- [ ] Membuka `wa.me` dengan pesan awal sesuai bahasa aktif
- [ ] Tombol disembunyikan jika nomor belum diisi

**US-007 (P1): Mengganti bahasa**
- [ ] Toggle ID/EN tersedia di semua halaman publik
- [ ] Posisi halaman tetap sama setelah berganti bahasa
- [ ] Konten tanpa terjemahan jatuh ke bahasa Indonesia

**US-008 (P1): Mengganti tema**
- [ ] Toggle gelap/terang, default gelap
- [ ] Pilihan tersimpan, tanpa kedipan tema saat halaman dimuat

**US-009 (P1): Melihat keahlian, pengalaman, dan sertifikat**
- [ ] Skills dikelompokkan: Frontend, Backend, Database, UI/UX, Tools
- [ ] Pengalaman dan pendidikan urut dari yang terbaru
- [ ] Sertifikat bisa diperbesar dan punya tautan verifikasi bila ada

**US-010 (P2): Menikmati interaksi visual**
- [ ] Preloader bisa dilewati, maksimal 2 detik, sekali per sesi
- [ ] Lanyard 3D bisa ditarik di desktop; gambar statis di mobile
- [ ] Reveal UI ↔ Code bekerja dengan kursor dan tombol keyboard
- [ ] Semua efek nonaktif saat `prefers-reduced-motion`

### Admin

**US-011 (P0): Login**
- [ ] Hanya satu akun admin; pendaftaran publik dimatikan
- [ ] Semua rute `/admin` selain login menolak pengunjung tanpa sesi
- [ ] Tersedia logout dan reset password

**US-012 (P0): Mengelola project**
- [ ] Tambah, ubah, hapus (dengan konfirmasi)
- [ ] Status draft atau published; draft tidak terlihat publik
- [ ] Input dua bahasa
- [ ] Upload gambar maksimal 2 MB, dengan teks alternatif
- [ ] Urutan dan tanda "featured" bisa diatur
- [ ] Perubahan tampil di publik dalam ≤ 60 detik tanpa deploy ulang

**US-013 (P1): Mengelola konten lain**
- [ ] CRUD skills, pengalaman, pendidikan, sertifikat, prestasi
- [ ] Ubah profil, foto, tautan sosial, nomor WhatsApp
- [ ] Ganti file CV (PDF, maksimal 5 MB)

**US-014 (P1): Membaca pesan masuk**
- [ ] Daftar pesan terbaru di atas
- [ ] Tandai sudah dibaca dan hapus

## 6. Kebutuhan Fungsional

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-01 | Sistem menampilkan halaman utama dengan section sesuai sitemap | P0 |
| FR-02 | Setiap project published memiliki halaman detail dengan slug unik | P0 |
| FR-03 | Project bertipe `fullstack`, `uiux`, atau `both` | P0 |
| FR-04 | Section Studi Kasus menampilkan project yang memiliki konten studi kasus | P0 |
| FR-05 | Pengunjung dapat memfilter dan mencari project | P0 |
| FR-06 | Form kontak memvalidasi input di client dan server | P0 |
| FR-07 | Form kontak memakai honeypot dan batas 3 pesan per 10 menit per pengirim | P0 |
| FR-08 | Pesan disimpan lalu diteruskan ke email pemilik | P0 |
| FR-09 | Tombol WhatsApp membuka percakapan dengan pesan awal | P0 |
| FR-10 | CV dapat diunduh dari hero dan contact | P0 |
| FR-11 | Admin dapat mengelola seluruh konten dinamis | P0 |
| FR-12 | Section tanpa data menampilkan placeholder di mode development dan tersembunyi di produksi | P0 |
| FR-13 | Antarmuka dan konten tersedia dalam bahasa Indonesia dan Inggris | P1 |
| FR-14 | Tema gelap dan terang | P1 |
| FR-15 | Metadata SEO, Open Graph, sitemap, dan robots dibuat otomatis | P1 |
| FR-16 | Halaman 404 dan halaman error yang mengarahkan kembali | P1 |
| FR-17 | Efek visual sesuai `DESIGN.md` | P2 |

## 7. Template Konten (Placeholder)

| Bagian | Field | Contoh placeholder |
|---|---|---|
| Hero | nama, peran, deskripsi | `Gregorius Frederick Jefferson` · `Full Stack Developer` / `UI/UX Designer` · `[Deskripsi 1–2 kalimat]` |
| About | foto, narasi, statistik | `[Foto 4:5]` · `[Cerita singkat]` · `[Jumlah project]` |
| Project | judul, ringkasan, peran, tahun, tech, cover, galeri, tautan | `[Nama Project 1]` · `[Cover 16:10]` |
| Studi kasus | delapan bagian pada US-004 | `[Masalah yang diselesaikan]` |
| Pendidikan | institusi, program, periode | `UPN "Veteran" Jawa Timur` · `[Program studi]` · `[Tahun] – sekarang` |
| Pengalaman | posisi, organisasi, periode, poin | `[Posisi]` · `[Proyek kampus]` |
| Sertifikat | nama, penerbit, tanggal, gambar, URL | `[Nama Sertifikat]` |
| Kontak | email, WhatsApp, GitHub, LinkedIn, Instagram | `[email]` · `[62xxxxxxxxxx]` |

Data awal (seed): 3 project Full Stack, 3 project UI/UX, 2 pengalaman, 1 pendidikan, 3 sertifikat. Semua ditandai jelas sebagai placeholder.

## 8. Kebutuhan Non-Fungsional

| Aspek | Target |
|---|---|
| Performa | Lighthouse mobile ≥ 85 untuk halaman utama; LCP ≤ 2,5 detik; CLS ≤ 0,1; INP ≤ 200 ms |
| Ukuran | JavaScript awal ≤ 200 KB gzip; pustaka 3D dimuat terpisah |
| Aksesibilitas | WCAG 2.1 AA; navigasi keyboard penuh; reduced motion |
| Responsif | 360 px sampai 1920 px |
| Browser | Dua versi terakhir Chrome, Edge, Firefox, Safari |
| SEO | Lighthouse SEO ≥ 95; `hreflang` untuk ID dan EN |
| Keamanan | HTTPS; Row Level Security; secret hanya di server; sanitasi input; validasi tipe file |
| Privasi | Hanya menyimpan data form; alamat IP untuk rate limit disimpan dalam bentuk hash |
| Keandalan | Halaman publik di-cache agar tetap tampil saat database bermasalah |

## 9. Rekomendasi Teknis (Budget Rp0)

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Framework | Next.js 16 (App Router) + TypeScript | Frontend, backend, dan SEO dalam satu proyek |
| Styling | Tailwind CSS + shadcn/ui | Cepat untuk UI publik dan dashboard |
| Database, Auth, Storage | Supabase (Free) | Postgres, login, dan file dalam satu layanan |
| Email | Resend (Free) | API sederhana |
| i18n | next-intl | Cocok dengan App Router |
| Tema | next-themes | Mencegah kedipan tema |
| Animasi | Motion + GSAP ScrollTrigger | Transisi UI dan efek scroll |
| 3D | React Three Fiber + drei + rapier | Lanyard dengan fisika |
| Validasi | Zod | Satu skema untuk client dan server |
| Hosting | **Netlify (Free)**, domain `*.netlify.app` | Mengizinkan proyek komersial |

### Batasan layanan gratis (dicek 4 Desember 2026, bisa berubah)

| Layanan | Batasan | Mitigasi |
|---|---|---|
| [Netlify](https://netlify.com/pricing.md) | 300 kredit per bulan dengan batas keras; deploy produksi juga memakai kredit | Deploy produksi seperlunya, pakai deploy preview, kompres aset |
| [Vercel Hobby](https://vercel.com/docs/plans/hobby) (alternatif) | Hanya untuk penggunaan non-komersial | Tidak dipilih karena ada tujuan freelance |
| [Supabase](https://supabase.com/docs/pricing) | Database 500 MB, storage 1 GB; project dijeda jika tidak aktif sekitar 1 minggu | Job terjadwal (misalnya GitHub Actions) yang mengakses database secara berkala; pantau email peringatan |
| [Resend](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain) | 100 email per hari; tanpa domain sendiri hanya bisa mengirim ke email pemilik akun | Cukup untuk notifikasi form; tidak ada balasan otomatis ke pengunjung |

**Keamanan dependensi:** gunakan versi patch terbaru Next.js. Ada [rilis keamanan terjadwal pada 15 Desember 2026](https://nextjs.org/blog/upcoming-nextjs-security-release-december-2026), jadi perbarui setelah tanggal tersebut.

## 10. Model Data

| Tabel | Kolom utama |
|---|---|
| `profile` | name, roles_id, roles_en, bio_id, bio_en, photo_url, cv_url, email, whatsapp, socials |
| `projects` | id, slug, type, status, featured, sort_order, title_id/en, summary_id/en, role_id/en, year, cover_url, cover_alt, github_url, demo_url, figma_url |
| `project_sections` | id, project_id, kind, body_id, body_en, sort_order |
| `project_images` | id, project_id, url, alt, sort_order |
| `skills` | id, name, category, icon, sort_order |
| `project_skills` | project_id, skill_id |
| `experiences` | id, kind (work/education/organization), title_id/en, org, start_date, end_date, description_id/en |
| `credentials` | id, kind (certificate/achievement), title, issuer, date, image_url, verify_url |
| `messages` | id, name, email, body, ip_hash, is_read, email_sent, created_at |

**Aturan akses:** publik hanya membaca konten published. `messages` ditulis hanya lewat server dan dibaca hanya oleh admin.

## 11. Metrik Keberhasilan

Belum ada target bisnis karena ini proyek pribadi. Keberhasilan v1 diukur dari kualitas:

- [ ] Semua user story P0 dan P1 lolos acceptance criteria
- [ ] Target performa, SEO, dan aksesibilitas pada bagian 8 tercapai
- [ ] Menambah project baru lewat dashboard selesai dalam ≤ 10 menit
- [ ] Pesan uji dari form sampai ke email
- [ ] CV dapat diunduh dalam maksimal 1 klik dari hero

## 12. Rencana Pengerjaan

Tidak ada tenggat. Estimasi berikut adalah **asumsi** untuk satu orang, paruh waktu (10–15 jam per minggu), dibantu referensi yang sudah ada.

| Fase | Minggu | Hasil |
|---|---|---|
| 0. Desain | 1 | Wireframe dan hi-fi Figma sesuai `DESIGN.md` |
| 1. Fondasi | 2 | Setup proyek, token, tema, i18n, skema database |
| 2. Halaman publik | 3–4 | Semua section dan detail project dengan placeholder |
| 3. Admin | 5–6 | Auth, CRUD, upload |
| 4. Interaksi | 7 | Form email, WhatsApp, filter |
| 5. Efek visual | 8–9 | Preloader, partikel, reveal, lanyard 3D |
| 6. QA & rilis | 10 | Uji perangkat, Lighthouse, deploy |

**MVP** = Fase 1–4. Website sudah layak rilis sebelum efek 3D dibuat.

### Checklist rilis
- [ ] Tidak ada placeholder yang tampil di produksi
- [ ] Pendaftaran publik Supabase mati dan RLS aktif di semua tabel
- [ ] Environment variable terpasang di Netlify
- [ ] Diuji di minimal satu Android, satu iPhone, dan desktop

## 13. Risiko

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Efek 3D membuat website berat | Pengunjung pergi | Lazy load, fallback statis, kerjakan terakhir |
| Scope terlalu besar untuk satu orang | Tidak rilis | Disiplin pada MVP |
| Database gratis terjeda | Admin dan form gagal | Job terjadwal, cache halaman publik |
| Kredit hosting habis | Website tidak tersedia sampai bulan berikutnya | Pantau pemakaian |
| Terlihat meniru referensi | Merusak branding | Aset, teks, dan efek khas buatan sendiri |

## 14. Asumsi dan Pertanyaan Terbuka

| # | Asumsi yang dipakai | Perlu dikonfirmasi |
|---|---|---|
| 1 | Klien freelance adalah target sekunder. Freelance dipilih sebagai tujuan, tetapi calon klien tidak dipilih sebagai target pengunjung | Apakah klien perlu jadi target utama, termasuk section Layanan? |
| 2 | Tema default gelap, bahasa default Indonesia | Jika sasaran utama recruiter internasional, ubah default ke Inggris? |
| 3 | Visual hero berupa lanyard 3D, About memakai reveal UI ↔ Code | Setuju dengan pembagian ini? |
| 4 | Repository dikelola di GitHub | - |
| 5 | Program studi, foto, CV, dan kontak diisi belakangan | Kapan tersedia? |
