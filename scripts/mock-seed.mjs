// Fills the LOCAL Supabase with realistic dummy content so every section renders (no placeholders).
// Usage: npm run mock:seed   (restore the test seed afterwards with: npx supabase db reset)
import { readFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/.test(url)) {
  throw new Error(`mock-seed only runs against a local Supabase, got "${url}"`)
}
const sb = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })

// --- tiny PNG encoder (no deps): diagonal gradient with soft circles ---
const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc = (buf) => {
  let c = 0xffffffff
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
const chunk = (type, data) => {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const td = Buffer.concat([Buffer.from(type), data])
  const c = Buffer.alloc(4)
  c.writeUInt32BE(crc(td))
  return Buffer.concat([len, td, c])
}
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
function png(w, h, from, to, seed = 1) {
  const [a, b] = [hex(from), hex(to)]
  const circles = Array.from({ length: 4 }, (_, i) => ({
    x: ((seed * 37 + i * 53) % 100) / 100 * w,
    y: ((seed * 61 + i * 29) % 100) / 100 * h,
    r: (0.15 + ((seed + i) % 5) * 0.05) * Math.min(w, h),
  }))
  const raw = Buffer.alloc((w * 3 + 1) * h)
  for (let y = 0; y < h; y++) {
    raw[y * (w * 3 + 1)] = 0
    for (let x = 0; x < w; x++) {
      const t = (x / w + y / h) / 2
      let light = 0
      for (const c of circles) if ((x - c.x) ** 2 + (y - c.y) ** 2 < c.r ** 2) light += 0.12
      const o = y * (w * 3 + 1) + 1 + x * 3
      for (let k = 0; k < 3; k++) raw[o + k] = Math.min(255, Math.round(a[k] + (b[k] - a[k]) * t + 255 * light))
    }
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(w, 0)
  ihdr.writeUInt32BE(h, 4)
  ihdr.set([8, 2, 0, 0, 0], 8)
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}

const palettes = [['#1e3a8a', '#38bdf8'], ['#312e81', '#a78bfa'], ['#064e3b', '#34d399'], ['#7c2d12', '#fbbf24'], ['#831843', '#f472b6'], ['#0f172a', '#2f68e8']]
async function upload(bucket, path, body, contentType) {
  const { error } = await sb.storage.from(bucket).upload(path, body, { contentType, upsert: true })
  if (error) throw error
  return sb.storage.from(bucket).getPublicUrl(path).data.publicUrl
}
const img = (path, w, h, i) => upload('media', `mock/${path}.png`, png(w, h, ...palettes[i % palettes.length], i + 1), 'image/png')

// --- wipe content (children cascade from projects) ---
const none = '00000000-0000-0000-0000-000000000000'
for (const t of ['projects', 'skills', 'experiences', 'credentials', 'messages']) {
  const { error } = await sb.from(t).delete().neq('id', none)
  if (error) throw error
}

// --- profile ---
const cv = await upload('cv', 'mock/cv.pdf', readFileSync('public/placeholder-cv.pdf'), 'application/pdf')
{
  const { error } = await sb.from('profile').upsert({
    id: 1,
    name: 'Gregorius Frederick Jefferson',
    roles_id: 'Full Stack Developer · UI/UX Designer',
    roles_en: 'Full Stack Developer · UI/UX Designer',
    bio_id: 'Mahasiswa Sistem Informasi yang membangun aplikasi web end-to-end, dari riset pengguna dan desain di Figma sampai API dan database yang siap produksi.',
    bio_en: 'Information Systems student building web apps end to end, from user research and Figma design to production-ready APIs and databases.',
    campus: 'UPN "Veteran" Jawa Timur',
    photo_url: await img('profile', 480, 600, 5),
    photo_alt: 'Foto Gregorius Frederick Jefferson',
    cv_url: cv,
    email: 'halo@contoh.dev',
    whatsapp: '6281234567890',
    socials: { github: 'https://github.com/contoh', linkedin: 'https://www.linkedin.com/in/contoh', instagram: 'https://www.instagram.com/contoh' },
    stats: [
      { value: '12', label_id: 'Project selesai', label_en: 'Projects shipped' },
      { value: '3', label_id: 'Tahun belajar', label_en: 'Years learning' },
      { value: '8', label_id: 'Sertifikat', label_en: 'Certificates' },
    ],
  })
  if (error) throw error
}

// --- skills ---
const skillRows = [
  ['React', 'frontend'], ['Next.js', 'frontend'], ['TypeScript', 'frontend'], ['Tailwind CSS', 'frontend'],
  ['Node.js', 'backend'], ['Laravel', 'backend'], ['REST API', 'backend'],
  ['PostgreSQL', 'database'], ['MySQL', 'database'], ['Supabase', 'database'],
  ['Figma', 'uiux'], ['User Research', 'uiux'], ['Prototyping', 'uiux'], ['Design System', 'uiux'],
  ['Git', 'tools'], ['Docker', 'tools'], ['Vercel', 'tools'],
].map(([name, category], i) => ({ name, category, sort_order: i + 1 }))
const { data: skills, error: skErr } = await sb.from('skills').insert(skillRows).select('id,name')
if (skErr) throw skErr
const skill = Object.fromEntries(skills.map((s) => [s.name, s.id]))

// --- projects ---
const projects = [
  { slug: 'kampus-connect', type: 'fullstack', featured: true, title_id: 'Kampus Connect', title_en: 'Kampus Connect', summary_id: 'Platform informasi kegiatan kampus dengan pendaftaran acara dan notifikasi real-time.', summary_en: 'Campus events platform with event registration and real-time notifications.', role_id: 'Full Stack Developer', role_en: 'Full Stack Developer', year: 2026, skills: ['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS'], github: true, demo: true },
  { slug: 'umkm-kasir', type: 'fullstack', title_id: 'Kasir UMKM', title_en: 'SME Point of Sale', summary_id: 'Aplikasi kasir web untuk UMKM dengan laporan penjualan harian dan manajemen stok.', summary_en: 'Web point-of-sale for small businesses with daily sales reports and stock management.', role_id: 'Backend Developer', role_en: 'Backend Developer', year: 2025, skills: ['Laravel', 'MySQL', 'REST API'], github: true },
  { slug: 'sehat-jiwa', type: 'both', title_id: 'Sehat Jiwa', title_en: 'Sehat Jiwa', summary_id: 'Aplikasi jurnal suasana hati untuk mahasiswa, dirancang dan dibangun dari riset hingga rilis.', summary_en: 'Mood journaling app for students, designed and built from research to release.', role_id: 'Designer & Developer', role_en: 'Designer & Developer', year: 2025, skills: ['React', 'Figma', 'Node.js', 'PostgreSQL'], github: true, demo: true, figma: true, caseStudy: true },
  { slug: 'redesain-siakad', type: 'uiux', title_id: 'Redesain SIAKAD', title_en: 'Academic Portal Redesign', summary_id: 'Redesain portal akademik agar pengisian KRS lebih cepat dan minim salah.', summary_en: 'Academic portal redesign that makes course enrolment faster and less error-prone.', role_id: 'UI/UX Designer', role_en: 'UI/UX Designer', year: 2026, skills: ['Figma', 'User Research', 'Prototyping'], figma: true, caseStudy: true },
  { slug: 'pasar-tani', type: 'uiux', title_id: 'Pasar Tani', title_en: 'Pasar Tani', summary_id: 'Aplikasi mobile yang menghubungkan petani lokal langsung dengan pembeli.', summary_en: 'Mobile app connecting local farmers directly with buyers.', role_id: 'UI/UX Designer', role_en: 'UI/UX Designer', year: 2025, skills: ['Figma', 'Design System', 'Prototyping'], figma: true, caseStudy: true },
  { slug: 'dashboard-iot', type: 'fullstack', title_id: 'Dashboard IoT Greenhouse', title_en: 'Greenhouse IoT Dashboard', summary_id: 'Dashboard pemantauan suhu dan kelembapan greenhouse dengan grafik historis.', summary_en: 'Greenhouse temperature and humidity monitoring dashboard with historical charts.', role_id: 'Full Stack Developer', role_en: 'Full Stack Developer', year: 2024, skills: ['React', 'Node.js', 'PostgreSQL', 'Docker'], github: true },
]
const sections = [
  ['problem', 'Pengguna kesulitan menemukan informasi penting karena navigasi yang berlapis dan istilah yang tidak konsisten.', 'Users struggled to find key information because of nested navigation and inconsistent wording.'],
  ['research', 'Wawancara 12 mahasiswa dan uji kegunaan pada versi lama: 7 dari 12 gagal menyelesaikan tugas utama tanpa bantuan.', 'Interviewed 12 students and ran usability tests on the old version: 7 of 12 could not finish the main task unaided.'],
  ['persona', 'Rina, mahasiswi semester 4 yang mengakses semuanya lewat ponsel di sela jadwal kuliah yang padat.', 'Rina, a fourth-semester student who does everything on her phone between busy lectures.'],
  ['flow', 'Alur dipangkas dari 9 langkah menjadi 4 dengan ringkasan di setiap langkah sebelum konfirmasi.', 'The flow was cut from 9 steps to 4, with a summary at each step before confirming.'],
  ['wireframe', 'Wireframe low-fidelity diuji ke 5 pengguna sebelum masuk ke desain visual.', 'Low-fidelity wireframes were tested with 5 users before visual design.'],
  ['final', 'Desain akhir memakai design system dengan komponen yang konsisten, kontras AA, dan target sentuh 44px.', 'The final design uses a design system with consistent components, AA contrast and 44px touch targets.'],
  ['result', 'Waktu penyelesaian tugas turun 48% dan tingkat keberhasilan naik dari 42% menjadi 92% pada uji ulang.', 'Task time dropped 48% and success rate rose from 42% to 92% in the re-test.'],
  ['learning', 'Menguji lebih awal dengan prototipe kasar menghemat banyak iterasi di tahap desain visual.', 'Testing early with rough prototypes saved many iterations in visual design.'],
]
for (const [i, p] of projects.entries()) {
  const { data, error } = await sb
    .from('projects')
    .insert({
      slug: p.slug, type: p.type, status: 'published', featured: !!p.featured, sort_order: i + 1,
      title_id: p.title_id, title_en: p.title_en, summary_id: p.summary_id, summary_en: p.summary_en,
      role_id: p.role_id, role_en: p.role_en, year: p.year,
      cover_url: await img(`cover-${p.slug}`, 960, 600, i), cover_alt: `Tampilan utama ${p.title_id}`,
      github_url: p.github ? `https://github.com/contoh/${p.slug}` : null,
      demo_url: p.demo ? `https://${p.slug}.contoh.dev` : null,
      figma_url: p.figma ? 'https://www.figma.com/proto/contoh' : null,
    })
    .select('id')
    .single()
  if (error) throw error
  const id = data.id
  const kids = [
    sb.from('project_skills').insert(p.skills.map((s) => ({ project_id: id, skill_id: skill[s] }))),
    sb.from('project_images').insert(
      await Promise.all([0, 1, 2].map(async (n) => ({ project_id: id, url: await img(`gallery-${p.slug}-${n}`, 960, 600, i + n + 1), alt: `${p.title_id} — layar ${n + 1}`, sort_order: n }))),
    ),
  ]
  if (p.caseStudy) kids.push(sb.from('project_sections').insert(sections.map(([kind, body_id, body_en], n) => ({ project_id: id, kind, body_id, body_en, sort_order: n }))))
  for (const { error: e } of await Promise.all(kids)) if (e) throw e
}
// One draft: visible in admin only.
await sb.from('projects').insert({ slug: 'draft-aplikasi-absensi', type: 'fullstack', status: 'draft', sort_order: 99, title_id: 'Aplikasi Absensi (draft)', summary_id: 'Masih dikerjakan.', role_id: 'Full Stack Developer', year: 2026 })

// --- experiences ---
{
  const { error } = await sb.from('experiences').insert([
    { kind: 'work', title_id: 'Frontend Developer Intern', title_en: 'Frontend Developer Intern', org: 'PT Teknologi Nusantara', start_date: '2026-02-01', end_date: '2026-07-31', description_id: 'Membangun fitur dashboard internal dengan Next.js dan TypeScript.', description_en: 'Built internal dashboard features with Next.js and TypeScript.', bullets_id: ['Memangkas waktu muat halaman laporan 40%', 'Membuat 20+ komponen design system', 'Menulis test e2e untuk alur kritis'], bullets_en: ['Cut report page load time by 40%', 'Built 20+ design system components', 'Wrote e2e tests for critical flows'] },
    { kind: 'work', title_id: 'Freelance UI/UX Designer', title_en: 'Freelance UI/UX Designer', org: 'Mandiri', start_date: '2025-01-01', end_date: null, description_id: 'Mendesain aplikasi dan landing page untuk UMKM dan startup lokal.', description_en: 'Designing apps and landing pages for local SMEs and startups.', bullets_id: ['6 klien selesai', 'Riset pengguna dan prototipe interaktif'], bullets_en: ['6 clients delivered', 'User research and interactive prototypes'] },
    { kind: 'organization', title_id: 'Kepala Divisi Teknologi', title_en: 'Head of Technology Division', org: 'Himpunan Mahasiswa Sistem Informasi', start_date: '2024-03-01', end_date: '2025-03-01', description_id: 'Memimpin 8 anggota membangun website dan sistem pendaftaran acara himpunan.', description_en: 'Led 8 members building the association website and event registration system.', bullets_id: ['Sistem pendaftaran dipakai 600+ peserta'], bullets_en: ['Registration system used by 600+ attendees'] },
    { kind: 'education', title_id: 'S1 Sistem Informasi', title_en: 'B.Sc. Information Systems', org: 'UPN "Veteran" Jawa Timur', start_date: '2023-08-01', end_date: null, description_id: 'IPK 3.80. Fokus pada rekayasa perangkat lunak dan interaksi manusia-komputer.', description_en: 'GPA 3.80. Focus on software engineering and human-computer interaction.', bullets_id: [], bullets_en: [] },
  ])
  if (error) throw error
}

// --- credentials ---
{
  const rows = [
    ['achievement', 'Juara 2 UI/UX Competition', 'KSM Multimedia UPN Jakarta', '2026-11-15'],
    ['achievement', 'Finalis Hackathon Smart City', 'Dinas Kominfo Surabaya', '2025-09-20'],
    ['certificate', 'Google UX Design Certificate', 'Google', '2025-06-10'],
    ['certificate', 'Meta Front-End Developer', 'Meta', '2025-03-02'],
    ['certificate', 'AWS Cloud Practitioner', 'Amazon Web Services', '2024-12-01'],
    ['certificate', 'Dicoding Belajar Back-End Pemula', 'Dicoding', '2024-08-18'],
  ]
  const { error } = await sb.from('credentials').insert(
    await Promise.all(rows.map(async ([kind, title, issuer, date], i) => ({
      kind, title, issuer, date, sort_order: i + 1,
      image_url: await img(`credential-${i}`, 800, 600, i + 2), image_alt: `Sertifikat ${title}`,
      verify_url: `https://contoh.dev/verify/${i + 1}`,
    }))),
  )
  if (error) throw error
}

// --- inbox messages for the admin ---
{
  const { error } = await sb.from('messages').insert([
    { name: 'Budi Santoso', email: 'budi@contoh.dev', body: 'Halo, saya tertarik bekerja sama untuk proyek website toko online. Bisa diskusi minggu ini?', ip_hash: 'mock', is_read: false, email_sent: false },
    { name: 'Sarah Lim', email: 'sarah@contoh.dev', body: 'Hi! Loved your case study on the academic portal. Are you open to a design internship?', ip_hash: 'mock', is_read: false, email_sent: false },
    { name: 'Andi Pratama', email: 'andi@contoh.dev', body: 'Terima kasih atas bantuannya kemarin, desainnya sudah kami pakai.', ip_hash: 'mock', is_read: true, email_sent: true },
  ])
  if (error) throw error
}

console.log('mock data seeded: profile, 17 skills, 6 projects (+1 draft), 4 experiences, 6 credentials, 3 messages')
