# Design: Redesain Imersif "Potret Partikel"

Tanggal: 2026-12-11 · Status: menunggu persetujuan pemilik
Cakupan: halaman publik (`/[locale]`, `/[locale]/projects/[slug]`, 404). Admin tidak termasuk.
Hubungan dengan dokumen lama: untuk tampilan dan interaksi halaman publik, dokumen ini **menggantikan** `DESIGN.md` dan bagian visual `docs/superpowers/specs/2026-12-04-portfolio-design.md`. Data, admin, keamanan, dan i18n di dokumen lama tetap berlaku.

## 1. Intent

Pemilik menilai tampilan sekarang "terlalu biasa, kurang modern dan imersif". Ia ingin portfolio dengan interaksi Three.js seperti situs modern saat ini, dengan acuan:

- **Noomo Showcase** (dribbble.com/shots/27574491 dan /27574485): ruang angkasa biru tua dengan pecahan kaca. Tiap project ada di dalam kristal kaca, scroll menerbangkan kamera dari satu project ke project berikutnya, info project di kiri bawah, dan halaman ditutup teks kontak yang menyala.
- **Vadim Carazan Portfolio** (dribbble.com/shots/27807157): potret wajah tersusun dari ribuan titik (di sana thumbnail karya) dengan nama besar ber-font serif miring. Scroll menerbangkan kita menembus karya, dan klik membuka kartu kaca.

Konsep dasarnya tetap **portofolio pribadi** Gregorius Frederick Jefferson (Full Stack Developer · UI/UX Designer). Ukuran sukses: pengunjung langsung merasa berada di satu dunia 3D yang hidup, tapi recruiter tetap bisa membaca semua konten dengan mudah.

## 2. Keputusan pemilik (2026-12-11)

| Topik | Keputusan |
|---|---|
| Konsep | **B · Potret Partikel**, dipilih dari tiga konsep (A Perjalanan Antariksa, B Potret Partikel, C Desain ↔ Kode) |
| Batasan PRD | **Diabaikan:** Lighthouse mobile ≥ 85, JS awal ≤ 200 KB, dan "scroll tetap native" (PRD §8, DESIGN §7) |
| Tema | **Gelap saja.** Tombol tema di halaman publik dihapus |
| Alur halaman utama | **8 adegan** seperti §5, disetujui apa adanya, termasuk usulan di dalamnya |
| Cara membangun | **Pendekatan 1** (§4) |

**Status user story PRD setelah redesain**
- **Tetap berlaku apa adanya:**
  - US-001, termasuk nama, kedua peran, kampus, dan CTA terlihat tanpa scroll di 360×640 dan 1440×900;
  - US-003 sampai US-007;
  - US-009;
  - semua user story admin (US-011 sampai US-014).
- **Berubah:**
  - **US-002:** filter dan `?type=` tetap; pencarian dihapus; pesan hasil kosong dan tombol reset tetap ada.
  - **US-008:** diganti; publik selalu gelap.
  - **US-010:** diganti oleh interaksi di dokumen ini. Lanyard dan reveal UI ↔ Code hilang. Pembuka tetap bisa dilewati dan muncul sekali per sesi. Semua efek tetap mati saat reduced motion.

## 3. Goals, non-goals, anti-goals

**Goals**
- Halaman utama menjadi satu perjalanan imersif 8 adegan. Satu sistem partikel 3D terus menyusun ulang dirinya dari satu bentuk ke bentuk berikutnya.
- Halaman detail project dan 404 memakai bahasa visual yang sama.
- Semua konten tetap diambil dari Supabase dan dikelola lewat admin. Dua bahasa ID/EN tetap berjalan.

**Non-goals**
- Mengubah admin dashboard, skema database, atau alur upload.
- Tema terang untuk publik, audio, model `.glb`, atau CMS baru.

**Anti-goals** (gagal walaupun secara teknis jalan)
- Terlihat seperti salinan Noomo atau Vadim. Polanya diambil, aset, teks, dan komposisi persisnya tidak.
- Konten hanya ada di kanvas: teks tidak bisa dipilih, tidak terbaca pembaca layar, atau tidak terindeks.
- Layar hitam kosong saat WebGL belum siap, gagal, atau tidak tersedia.
- Animasi patah-patah (di bawah ~30 fps) di laptop kelas menengah.

## 4. Pendekatan

1. **Satu kanvas R3F persisten di belakang halaman, konten tetap HTML (dipilih).** Satu `<Canvas>` menempel di belakang seluruh halaman dan berisi satu sistem partikel. Tiap adegan adalah bentuk tujuan partikel. GSAP ScrollTrigger memetakan posisi scroll per section ke adegan, dan Lenis menghaluskan scroll. Semua teks, kartu kaca, form, dan tombol tetap HTML di atas kanvas, sehingga data admin, i18n, SEO, anchor `#section`, keyboard, dan tombol back browser tetap berfungsi.
   Trade-off: gerak kanvas dan DOM harus disinkronkan dengan teliti.
2. **Semua di dalam kanvas** (teks 3D, kamera virtual lewat drei `ScrollControls`). Kebebasan sinematiknya paling besar, tapi ditolak karena:
   - konten admin harus dirender ulang sebagai teks 3D;
   - mesin pencari dan pembaca layar kehilangan konten;
   - anchor dan back browser jadi rumit;
   - form kontak tetap harus keluar dari kanvas.

Dibuang sejak awal:
- **Kanvas per section:** partikel tidak bisa terbang antar-section, dan jumlah konteks WebGL jadi banyak.
- **Partikel Canvas 2D:** tidak punya kedalaman 3D.

## 5. Pengalaman per adegan (halaman utama)

**Latar global (usulan, disetujui):** langit bintang tipis dari konsep A berada di belakang partikel di semua adegan. Palet mengikuti token gelap yang sudah ada (`#07090F`, aksen `#2F68E8` / `#6EA8FF`, teks `#F2F1EE`). Partikel berwarna putih kebiruan, kecuali saat menyusun sampul project, yang memakai warna asli gambarnya. Font tetap Instrument Serif miring (judul), Inter (teks), dan JetBrains Mono (label).

Tabel di bawah: *Bentuk* = apa yang disusun partikel. *Konten* = HTML di atasnya. *Data* = sumber dari Supabase. *Kosong* = perilaku jika datanya kosong.

| # | Adegan | Bentuk partikel | Konten (HTML) | Interaksi | Data · Kosong |
|---|---|---|---|---|---|
| 00 | **Pembuka** (pengganti `Preloader`) | Titik bintang tersedot ke tengah lalu berkumpul menjadi potret | Hitungan `000–100` di pojok, tombol Lewati | Sekali per sesi (pakai kunci `sessionStorage` yang sudah ada), bisa dilewati dengan tombol atau Esc. Angka mencerminkan kesiapan adegan (chunk 3D dimuat, foto disampel), dengan batas maksimal ±3 detik | Tidak tampil saat reduced motion |
| 01 | **Hero** | Potret dari `profile.photo_url` | `h1` nama besar serif miring di bawah, peran "Full Stack Developer · UI/UX Designer", kampus, bio singkat, CTA "Lihat karya" (ke `#projects`) dan "Unduh CV" | Titik menyingkir dari kursor. Grup potret berotasi sedikit mengikuti kursor (±8°) sehingga terasa 3D. Titik "bernapas" pelan saat diam | `profile`. Tanpa foto: bentuk inisial "GFJ" dari teks serif |
| 02 | **Tentang** | Potret bergeser ke samping dan mengecil. Sebagian partikel terlepas dan menyusun tiga angka statistik | Bio sebagai paragraf serif besar, label tiap angka | Angka menghitung naik sinkron dengan partikel yang berkumpul | `profile.bio`, `profile.stats[0..2]`. Tanpa statistik: hanya bio |
| 03 | **Keahlian** | Rasi bintang dengan 5 gugus (Frontend, Backend, Database, UI/UX, Tools). Satu skill = satu bintang terang, dengan garis antarbintang dalam gugus | Daftar skill sebagai HTML yang bisa diakses: di desktop diposisikan di atas proyeksi posisi bintang, di HP tampil sebagai daftar di bawah rasi. Deskripsi dua keahlian utama (Full Stack, UI/UX) memakai teks terjemahan yang sudah ada | Hover atau fokus pada skill menyalakan bintang, garis, dan gugusnya | `skills`. Kosong: section disembunyikan |
| 04 | **Karya** | Kamera terbang maju menembus ruang. Untuk tiap project, partikel menyusun sampulnya (warna disampel dari `cover_url`), lalu saat makin dekat menajam menjadi gambar asli (bidang bertekstur) | Kartu kaca di kiri: nomor `NN / total`, judul, peran · tahun, kategori, chip tech, lencana "Studi kasus" bila `has_case_study`, tombol "Buka" ke `/projects/[slug]`. Chip filter Semua / Full Stack / UI/UX (tetap di URL `?type=`) | Filter menentukan project mana yang dilewati. Klik sampul di kanvas juga membuka detail. Panjang scroll mengikuti jumlah project (kira-kira satu layar per project) | `projects` terbit, urut featured lalu `sort_order`. **Produksi saat ini 0 project** → section dan penerbangan dilewati |
| 05 | **Pengalaman & Pendidikan** | Partikel memanjang menjadi satu jalur cahaya 3D yang menyala mengikuti scroll | Tiap entri (terbaru dulu) muncul di kartu kaca saat jalur sampai: jenis, tanggal, judul, organisasi, deskripsi, poin-poin | Progres jalur = progres scroll | `experiences`. Kosong: disembunyikan |
| 06 | **Sertifikat & Prestasi** | Partikel membentuk bingkai kartu, satu untuk tiap kredensial | Gambar sertifikat di dalam bingkai, judul, penerbit, tanggal | Klik membuka `Lightbox` yang sudah ada, plus tautan verifikasi | `credentials`. Kosong: disembunyikan |
| 07 | **Kontak** (footer menyatu) | Partikel menulis "Halo." (ID) atau "Hello." (EN) dengan font serif | Kartu kaca berisi `ContactForm` (validasi, rate limit, dan honeypot tetap), email, WhatsApp, sosial, CV. Di bawahnya footer ringkas: menu, hak cipta, kembali ke atas, jam lokal | — | `profile` |

**Penggabungan dan penghapusan** (usulan, disetujui lewat alur):
- Section **Studi Kasus** (`#case-studies`) digabung ke Karya sebagai lencana.
- **Pencarian project** (`?q=`) dihapus. Filter `?type=` tetap.

**Halaman detail project.** Kanvas tetap hidup saat navigasi (dipasang di layout).
- Masuk ke detail, partikel menyusun sampul project di bagian atas lalu menenang menjadi medan titik yang melayang pelan di belakang isi.
- Isi `ProjectDetailView` tetap lengkap: breadcrumb, kembali, meta, tautan, galeri dan lightbox, embed Figma, bagian studi kasus, project berikutnya. Gayanya disesuaikan: panel kaca, judul serif, gelap.
- Pindah ke project berikutnya memicu penyusunan ulang ke sampul baru.

**404** (usulan kecil): partikel menyusun angka "404", dengan tautan kembali ke beranda.

## 6. Elemen global

- **Scroll:**
  - Lenis menghaluskan scroll. Tidak ada snap paksa, dan pengguna tetap mengendalikan kecepatan.
  - Anchor `#section`, menu navbar, dan CTA memakai `lenis.scrollTo` dengan offset navbar.
  - Tombol back/forward dan link hash dari luar tetap mendarat di section yang benar.
  - Ganti bahasa tetap mempertahankan posisi (perilaku view transition yang ada sekarang).
- **Navbar:**
  - Bilah kaca minimal: `GFJ`, 5 menu (About · Skills · Projects · Experience · Contact), toggle bahasa, CTA "Hubungi". **Toggle tema dihapus.**
  - Ditambah indikator adegan, misalnya `02 / 07 · Tentang`. Menu HP tetap dialog layar penuh.
- **Kursor:** kursor bawaan dipertahankan. Efek kursor utama adalah partikel yang menyingkir. Efek DOM lama yang bentrok dengan kanvas (lensa, riak klik) dihapus. Tombol magnetic boleh dipertahankan.
- **Tombol WhatsApp** mengambang tetap ada, dengan gaya kaca.
- **Tema:** halaman publik selalu `dark`, apa pun pilihan tema yang tersimpan di browser. Admin memakai root layout sendiri, jadi tetap punya toggle tema dan token terangnya.

## 7. Arsitektur teknis

- **Pemasangan:**
  - Komponen klien `Scene` dipasang di `src/app/[locale]/layout.tsx` sebagai kanvas `fixed` selebar viewport, di bawah konten, dan `aria-hidden`.
  - Chunk 3D di-import dinamis khusus klien. Pembuka menutupi waktu muatnya, dan HTML konten tetap dirender server seperti sekarang (Cache Components, `next/root-params`).
- **Data ke adegan:** section server merender konten HTML-nya sendiri dan mendaftarkan bentuk adegan serta data yang bisa diserialisasi ke sebuah registry klien kecil. Datanya antara lain URL foto, statistik, skill per kategori, URL sampul dan warna, jumlah entri, dan URL sertifikat. Pendaftaran bisa lewat pembungkus seperti `<SceneSection id="projects" data={…}>` yang juga menyerahkan elemen DOM-nya ke ScrollTrigger. Tidak ada fetch tambahan dari klien.
- **Mesin partikel:**
  - Satu `THREE.Points` dengan `ShaderMaterial` buatan sendiri.
  - Jumlah titik adaptif, kira-kira 100k di desktop dan 30–40k di HP; angka final ditentukan builder.
  - Untuk tiap bentuk, posisi dan warna target dihitung di klien sebagai `Float32Array`:
    - gambar (foto, sampul, sertifikat) disampel lewat offscreen canvas;
    - teks (angka statistik, "Halo.", "404", inisial) dirender ke canvas dengan font situs setelah `document.fonts.ready`;
    - rasi, jalur, dan bingkai dihitung secara prosedural.
  - Vertex shader memadukan bentuk asal dan tujuan dengan jeda per partikel dan lintasan noise (curl), ditambah uniform tolakan pointer dan noise saat diam.
- **Potret dari foto:**
  - Kecerahan menentukan ukuran dan alpha titik, sedangkan kedalaman z diturunkan dari kecerahan supaya potret bertekstur saat berotasi.
  - Jika foto PNG/WebP punya alpha, alpha dipakai sebagai topeng (tipe ini sudah diterima upload admin dan tidak dikonversi). Jika tidak, dipakai vinyet oval lembut dan ambang kecerahan.
- **Gambar lintas origin:** penyampelan butuh CORS. Periksa header storage publik Supabase. Jika tidak memadai, sampel lewat URL `/_next/image` yang satu origin.
- **Pemetaan scroll:**
  - ScrollTrigger per section menghasilkan `{ bentuk, progres }`.
  - Karya menggerakkan kamera maju (dolly) melewati bidang-bidang project.
  - Pengalaman memakai progres jalur.
  - Section yang disembunyikan tidak punya adegan dan dilewati.
- **Dependensi:**
  - Tambah: `gsap` (ScrollTrigger) dan `lenis`.
  - Tetap: `three`, `@react-three/fiber`, `@react-three/drei`.
  - `@react-three/rapier` boleh dihapus setelah lanyard hilang.
- **Komponen lama yang dihapus dari publik:**
  - `Lanyard`, `LanyardScene`, `public/lanyard-static.webp`;
  - `AsciiField`, `DotField`, `Starfield`, `Marquee`, `PointerEffects` versi publik;
  - `Highlights` (bento spotlight, sedang dipelajari, jam);
  - `CaseStudies`;
  - `ThemeToggle` di navbar publik;
  - pencarian di `ProjectFilters`.

  `RoleRotator` diganti baris peran statis. `ThemeToggle` dan `PointerEffects` tetap dipakai admin.
- **i18n:** teks baru (Halo/Hello, label adegan, Lewati, petunjuk scroll) masuk `messages/id.json` dan `messages/en.json`.
- **Target performa internal** (pengganti PRD §8):
  - ±60 fps di laptop kelas menengah dengan GPU terintegrasi pada DPR ≤ 1,5;
  - ≥ 30 fps di Android kelas menengah;
  - DPR dan jumlah titik adaptif (mis. drei `PerformanceMonitor`);
  - render berhenti saat tab tersembunyi.
- **Pengujian:**
  - Uji e2e dan unit untuk fitur yang dihapus ditulis ulang atau dihapus: lanyard, tema publik, efek ASCII dan bintang, highlights, studi kasus, pencarian, preloader lama.
  - Perilaku baru yang wajib diuji:
    - konten tetap terlihat dan bisa dipakai tanpa WebGL;
    - reduced motion;
    - anchor dan menu;
    - filter `?type=`;
    - form kontak tidak berubah;
    - detail project;
    - publik selalu gelap.
  - Granularitas tes diserahkan ke builder.
- **Dokumen:** tambahkan catatan di atas `DESIGN.md` bahwa tampilan publik kini mengikuti dokumen ini.

## 8. Aksesibilitas dan fallback (tetap dijaga)

- Semua konten adalah teks DOM asli: bisa dipilih, dibaca pembaca layar, dan diindeks. Kanvas `aria-hidden`.
- Keyboard menjangkau semua tautan, tombol, skill, filter, dan kartu project dengan fokus yang terlihat. Esc menutup lightbox dan melewati pembuka.
- `prefers-reduced-motion`:
  - tanpa pembuka, Lenis, lintasan terbang, dan tolakan pointer;
  - bentuk berganti dengan fade singkat atau tampil statis.
- Tanpa WebGL2 atau saat konteks hilang: hero menampilkan foto dengan topeng titik CSS (atau foto biasa), section lain di atas latar gelap. Situs tetap lengkap fungsinya.
- Teks di atas partikel diberi panel kaca atau scrim dengan kontras ≥ 4,5:1.

## 9. Diserahkan ke builder

Jumlah partikel, detail shader, kurva easing dan durasi, panjang scroll tiap adegan, cara memposisikan label skill di atas bintang, tata letak bingkai sertifikat untuk N item, struktur komponen dan store, serta granularitas tes.

## 10. Keputusan yang diambil Claude (untuk dicek pemilik)

1. Bento **Highlights** di About dihapus (spotlight project, "sedang dipelajari", jam). Spotlight tumpang tindih dengan adegan Karya.
2. **Marquee** skill dan **accordion** Full Stack / UI/UX dihapus. Deskripsi dua keahlian tetap tampil sebagai teks di adegan Keahlian.
3. **Lanyard 3D** dihapus, diganti potret partikel.
4. Hero menampilkan peran sebagai teks statis, bukan rotator.
5. Navbar mendapat indikator adegan `NN / 07`.
6. Pembuka dibatasi ±3 detik dan tetap sekali per sesi.
7. Footer ringkas dilebur ke adegan Kontak. Kartu ketersediaan dan wordmark raksasa di footer lama tidak dibawa.
8. 404 bergaya partikel.
9. Kursor bawaan dipertahankan, efek lensa dan riak klik dihapus.
10. Potret memakai alpha jika foto berlatar transparan. **Tip untuk pemilik:** foto PNG tanpa latar memberi potret paling bersih, dan bisa diunggah lewat field foto yang sudah ada.
