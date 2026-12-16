> **Catatan 2026-12-11:** tampilan dan interaksi halaman publik kini mengikuti docs/superpowers/specs/2026-12-11-immersive-redesign-design.md. Dokumen ini tetap berlaku untuk admin serta token warna dan tipografi.

# DESIGN.md: Portfolio Gregorius Frederick Jefferson

Arah desain: **"Editorial Developer in Deep Space"**. Tipografi editorial yang elegan, latar gelap bergaya developer, satu aksen biru, dan interaksi 3D.

## 1. Referensi dan metode

| Kode | Sumber | Yang diambil |
|---|---|---|
| **Ref A** | `Portfolio_Website.mp4` (portfolio Jervin Paul Romualdo) | Tipografi serif italic, monokrom, layout, preloader, tema terang, kartu project, accordion keahlian, sertifikat |
| **Ref B** | `Download_1.mp4` (alfari.my.id) | Aksen biru, bintang jatuh, lanyard ID 3D, efek reveal pada foto, halaman detail project |

**Catatan akurasi**
- Warna diukur dari frame video dengan pengelompokan warna. Kompresi video membuat nilainya mendekati, bukan persis.
- Font, ukuran, radius, dan durasi animasi adalah **perkiraan visual**. Kode sumber kedua situs tidak diperiksa.
- Referensi dipakai untuk pola dan suasana. Foto, logo, teks, ilustrasi, dan karakter milik mereka **tidak boleh disalin**.

### Warna terukur

| Frame | Warna dominan (porsi) | Aksen |
|---|---|---|
| Ref A, hero gelap | `#0A0A0A` (39%), `#0C0C0C` (25%), `#121212` (13%), `#1A1A1B` (8%) | Hampir tidak ada, teks `#E7E7E7` |
| Ref A, hero terang | `#F6F5F2` (53%), `#EFEEED` (16%), `#E1E0DF` (5%), teks `#171515` | Tidak ada |
| Ref B, hero | `#00040A` (20%), `#050B18` (14%), `#091124` (13%), `#091635` (8%) | Biru `#2868E8` sampai `#48B8F8` |

## 2. Analisis per referensi

| Aspek | Ref A | Ref B | Keputusan |
|---|---|---|---|
| Latar | Hitam netral, hujan karakter ASCII | Navy, bintang | Hitam kebiruan; ASCII samar di hero, bintang di Contact |
| Judul | Serif italic condensed | Sans tebal, gradasi biru | Serif italic (Ref A), gradasi hanya pada satu kata kunci |
| Navigasi | Pill mengambang, banyak menu | Pill mengambang, 4 menu | Pill mengambang, maksimal 5 menu |
| Visual hero | Potret dengan reveal sketsa | Lanyard 3D yang bisa ditarik | Lanyard 3D di hero, reveal di About |
| Project | Bento grid dan modal | Tab, grid, halaman detail | Bento grid dan halaman detail |
| Efek khas | Marquee raksasa, accordion | Reveal topeng karakter | Reveal **UI ↔ Code** buatan sendiri |

## 3. Design DNA (JSON)

```json
{
  "design_system": {
    "color": {
      "dark": {
        "background": "#07090F",
        "surface": "#10131C",
        "surface_raised": "#171B27",
        "border": "#262B39",
        "text": "#F2F1EE",
        "text_muted": "#9EA2AE",
        "accent": "#2F68E8",
        "accent_text": "#6EA8FF",
        "accent_gradient": "linear-gradient(90deg, #3868E8, #48B8F8)"
      },
      "light": {
        "background": "#F6F5F2",
        "surface": "#FFFFFF",
        "surface_raised": "#EFEEED",
        "border": "#E1E0DF",
        "text": "#171515",
        "text_muted": "#5F5A58",
        "accent": "#2459D6",
        "accent_text": "#1F4FC4",
        "accent_gradient": "linear-gradient(90deg, #1F4FC4, #1D6FB8)"
      },
      "semantic": { "success": "#2FA66A", "warning": "#D69A2D", "error": "#E0525C" }
    },
    "typography": {
      "display": "Instrument Serif, italic 400",
      "body": "Inter, 400/500/600",
      "mono": "JetBrains Mono, 400",
      "scale": {
        "hero": "clamp(3rem, 8vw, 6rem)",
        "h2": "clamp(2.25rem, 5vw, 3.5rem)",
        "h3": "1.5rem",
        "body_lg": "1.125rem",
        "body": "1rem",
        "small": "0.875rem",
        "label": "0.75rem uppercase, letter-spacing 0.2em"
      },
      "line_height": { "display": 1.0, "body": 1.65 }
    },
    "spacing": { "base": "4px", "scale": [4, 8, 12, 16, 24, 32, 48, 64, 96, 128], "section_gap": "clamp(80px, 12vw, 160px)" },
    "layout": { "max_width": "1120px", "columns": { "desktop": 12, "tablet": 8, "mobile": 4 }, "gutter": "24px", "breakpoints": [360, 768, 1024, 1440] },
    "shape": { "radius": { "card": "16px", "input": "10px", "pill": "999px" }, "border": "1px solid var(--border)" },
    "elevation": { "card": "border saja, tanpa bayangan", "nav": "backdrop-blur 16px, latar 70%", "modal": "0 24px 64px rgb(0 0 0 / 0.5)" },
    "motion": {
      "duration": { "hover": "160ms", "ui": "280ms", "reveal": "600ms", "preloader_max": "2000ms" },
      "easing": "cubic-bezier(0.22, 1, 0.36, 1)",
      "stagger": "60ms"
    }
  },
  "design_style": {
    "mood": ["elegan", "sinematik", "teknis", "tenang"],
    "visual_language": "editorial bertemu developer tool",
    "composition": "asimetris di hero, grid rapi di konten, ruang kosong lega",
    "imagery": "potret pribadi, mockup project, tekstur bintang dan karakter kode",
    "interaction_feel": "halus, responsif, mengundang eksplorasi",
    "brand_voice": "percaya diri, ringkas, ramah",
    "ornamentation": "rendah pada konten, tinggi pada hero dan contact"
  },
  "visual_effects": {
    "overview": { "effect_intensity": "tinggi", "performance_tier": "menengah sampai berat" },
    "webgl_3d": { "enabled": true, "use": "lanyard ID card dengan fisika", "tech": "React Three Fiber, drei, rapier" },
    "particles": { "enabled": true, "use": "bintang, bintang jatuh, karakter ASCII", "tech": "Canvas 2D" },
    "scroll_effects": { "enabled": true, "use": "reveal section, marquee, parallax ringan", "tech": "GSAP ScrollTrigger" },
    "cursor_effects": { "enabled": true, "use": "reveal UI ke Code pada visual About", "tech": "CSS mask dan pointer events" },
    "glassmorphism": { "enabled": true, "use": "navbar dan modal saja" },
    "text_effects": { "enabled": true, "use": "pergantian peran, counter preloader, marquee" },
    "audio": { "enabled": false }
  }
}
```

## 4. Token CSS

```css
:root {
  --bg:#F6F5F2; --surface:#FFFFFF; --surface-2:#EFEEED; --border:#E1E0DF;
  --text:#171515; --muted:#5F5A58; --accent:#2459D6; --accent-text:#1F4FC4;
  --radius-card:16px; --radius-input:10px; --radius-pill:999px;
  --ease:cubic-bezier(0.22,1,0.36,1);
}
.dark {
  --bg:#07090F; --surface:#10131C; --surface-2:#171B27; --border:#262B39;
  --text:#F2F1EE; --muted:#9EA2AE; --accent:#2F68E8; --accent-text:#6EA8FF;
}
```

Tema default: **gelap**. Pilihan pengunjung disimpan di browser.

## 5. Komponen

| Komponen | Spesifikasi | State |
|---|---|---|
| Navbar pill | Mengambang di atas tengah; logo, menu, toggle bahasa, toggle tema, tombol "Hubungi" | aktif, hover, fokus; menu penuh di mobile |
| Button primary | Pill, latar `--accent`, teks putih, tinggi 44px | hover, fokus, loading, disabled |
| Button ghost | Pill, border 1px, latar transparan | sama |
| Project card | Gambar 16:10, label kategori mono, judul serif, ringkasan 2 baris, chip tech | hover: gambar zoom 1.03, border aksen |
| Filter chip | Pill, jumlah item, bisa dikombinasikan dengan pencarian | aktif, hover |
| Accordion keahlian | Baris bernomor; dua keahlian utama: Full Stack dan UI/UX | buka, tutup |
| Stat card | Angka serif besar, label kecil | count-up saat terlihat |
| Timeline card | Pengalaman dan pendidikan, kartu bertumpuk saat scroll | - |
| Certificate card | Thumbnail, penerbit, tanggal; klik membuka lightbox | hover, fokus |
| Form input | Label selalu terlihat, tinggi 48px | fokus, error, sukses |
| Tombol WhatsApp | Mengambang kanan bawah, 56px | hover, fokus |
| Placeholder | Kotak bergaris putus dengan label isi dan rasio gambar | - |

## 6. Komposisi per section

| Section | Layout | Efek |
|---|---|---|
| Preloader | Counter `000` sampai `100` kanan bawah, kata bergantian "Design · Build · Ship", tombol Skip | Sekali per sesi, maksimal 2 detik |
| Hero | Kiri: nama, peran bergantian, deskripsi, 2 CTA. Kanan: lanyard 3D | ASCII samar, lanyard bisa ditarik |
| About | Foto atau ilustrasi dan narasi, 3 stat card | Reveal UI ↔ Code mengikuti kursor |
| Skills | Marquee logo, accordion Full Stack dan UI/UX, grid tech per kategori | Marquee berhenti saat hover |
| Projects | Bento grid, filter, pencarian | Reveal bertahap |
| Studi kasus UI/UX | Kartu lebar: masalah, peran, hasil | Parallax ringan |
| Pengalaman & Pendidikan | Timeline | Kartu bertumpuk |
| Sertifikat & Prestasi | Grid 3 kolom | Lightbox |
| Contact | Judul besar, form, email, WhatsApp, sosial | Langit bintang, marquee raksasa |
| Detail project | Breadcrumb, judul dan deskripsi, galeri, tech, tautan, narasi studi kasus | Transisi halaman halus |

## 7. Aturan responsif, aksesibilitas, dan performa

- **Mobile:** satu kolom, lanyard diganti gambar statis, efek kursor diganti tombol toggle.
- **`prefers-reduced-motion`:** preloader, marquee, partikel, dan fisika dimatikan; konten langsung tampil.
- **Perangkat lemah atau tanpa WebGL:** tampilkan gambar statis.
- Scene 3D dimuat belakangan (lazy load) dan berhenti saat di luar layar.
- Kontras teks minimal 4.5:1; teks di atas efek diberi lapisan gelap.
- Semua interaksi bisa dipakai dengan keyboard, dengan fokus yang terlihat.
- Scroll tetap native; tidak ada scroll yang dibajak.

## 8. Do dan Don't

| Do | Don't |
|---|---|
| Satu warna aksen | Menambah warna neon lain |
| Serif italic untuk judul dan kata penekanan | Serif italic untuk paragraf panjang |
| Ruang kosong lega | Menumpuk dua efek berat dalam satu layar |
| Aset dan ilustrasi buatan sendiri | Memakai karakter berlisensi (topeng superhero di Ref B) |
| Suara tidak ada di v1 | Audio otomatis |
