-- DEV ONLY placeholder content (PRD §7). Every text starts with "[" so it is obvious. Never apply to production.

insert into public.profile (id, name, roles_id, roles_en, bio_id, bio_en, campus, photo_url, photo_alt, cv_url, email, whatsapp, socials, stats) values
(1, 'Gregorius Frederick Jefferson',
 'Full Stack Developer · UI/UX Designer', 'Full Stack Developer · UI/UX Designer',
 '[Deskripsi 1–2 kalimat tentang apa yang dibangun dan untuk siapa.]', '[1–2 sentence description of what you build and for whom.]',
 'UPN "Veteran" Jawa Timur',
 null, '[Foto 4:5]', '/placeholder-cv.pdf', '[email]@example.com', '6281234567890',
 '{"github":"https://github.com/","linkedin":"https://www.linkedin.com/","instagram":"https://www.instagram.com/"}',
 '[{"value":"[6]","label_id":"[Jumlah project]","label_en":"[Projects]"},{"value":"[3]","label_id":"[Tahun belajar]","label_en":"[Years learning]"},{"value":"[3]","label_id":"[Sertifikat]","label_en":"[Certificates]"}]');

insert into public.skills (id, name, category, sort_order) values
('00000000-0000-0000-0000-000000000101', 'React', 'frontend', 1),
('00000000-0000-0000-0000-000000000102', 'Next.js', 'frontend', 2),
('00000000-0000-0000-0000-000000000103', 'Tailwind CSS', 'frontend', 3),
('00000000-0000-0000-0000-000000000104', 'Node.js', 'backend', 1),
('00000000-0000-0000-0000-000000000105', 'Laravel', 'backend', 2),
('00000000-0000-0000-0000-000000000106', 'PostgreSQL', 'database', 1),
('00000000-0000-0000-0000-000000000107', 'MySQL', 'database', 2),
('00000000-0000-0000-0000-000000000108', 'Figma', 'uiux', 1),
('00000000-0000-0000-0000-000000000109', 'User Research', 'uiux', 2),
('00000000-0000-0000-0000-000000000110', 'Prototyping', 'uiux', 3),
('00000000-0000-0000-0000-000000000111', 'Git', 'tools', 1),
('00000000-0000-0000-0000-000000000112', 'Docker', 'tools', 2);

insert into public.projects (id, slug, type, status, featured, sort_order, title_id, title_en, summary_id, summary_en, role_id, role_en, year, cover_url, cover_alt, github_url, demo_url, figma_url) values
('00000000-0000-0000-0000-000000000001', 'nama-project-1', 'fullstack', 'published', true, 1, '[Nama Project 1]', '[Project Name 1]', '[Ringkasan singkat project full stack.]', '[Short full stack project summary.]', '[Full Stack Developer]', '[Full Stack Developer]', 2026, null, '[Cover 16:10]', 'https://github.com/', 'https://example.com', null),
('00000000-0000-0000-0000-000000000002', 'nama-project-2', 'fullstack', 'published', false, 2, '[Nama Project 2]', null, '[Ringkasan singkat project full stack.]', null, '[Backend Developer]', null, 2025, null, '[Cover 16:10]', 'https://github.com/', null, null),
('00000000-0000-0000-0000-000000000003', 'nama-project-3', 'both', 'published', false, 3, '[Nama Project 3]', '[Project Name 3]', '[Project yang mencakup desain dan pengembangan.]', '[Project covering design and development.]', '[Designer & Developer]', '[Designer & Developer]', 2025, null, '[Cover 16:10]', 'https://github.com/', 'https://example.com', 'https://www.figma.com/proto/example'),
('00000000-0000-0000-0000-000000000004', 'nama-project-4', 'uiux', 'published', false, 4, '[Nama Project 4]', '[Project Name 4]', '[Studi kasus UI/UX.]', '[UI/UX case study.]', '[UI/UX Designer]', '[UI/UX Designer]', 2026, null, '[Cover 16:10]', null, null, 'https://www.figma.com/proto/example'),
('00000000-0000-0000-0000-000000000005', 'nama-project-5', 'uiux', 'published', false, 5, '[Nama Project 5]', '[Project Name 5]', '[Studi kasus UI/UX.]', '[UI/UX case study.]', '[UI/UX Designer]', null, 2025, null, '[Cover 16:10]', null, null, 'https://www.figma.com/design/example'),
('00000000-0000-0000-0000-000000000006', 'nama-project-6', 'uiux', 'published', false, 6, '[Nama Project 6]', null, '[Redesain aplikasi.]', null, '[UI/UX Designer]', null, 2024, null, '[Cover 16:10]', null, null, null),
('00000000-0000-0000-0000-000000000009', 'draft-placeholder', 'fullstack', 'draft', false, 9, '[Draft Project]', null, '[Tidak boleh tampil di publik.]', null, '[Peran]', null, 2026, null, '[Cover 16:10]', null, null, null);

insert into public.project_skills (project_id, skill_id) values
('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000102'),
('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000106'),
('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000105'),
('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000107'),
('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000101'),
('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000108'),
('00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000108'),
('00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000109'),
('00000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000108'),
('00000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000110');

insert into public.project_sections (project_id, kind, body_id, body_en) values
('00000000-0000-0000-0000-000000000004', 'problem', '[Masalah yang diselesaikan]', '[Problem being solved]'),
('00000000-0000-0000-0000-000000000004', 'research', '[Ringkasan riset]', '[Research summary]'),
('00000000-0000-0000-0000-000000000004', 'persona', '[Persona utama]', '[Primary persona]'),
('00000000-0000-0000-0000-000000000004', 'flow', '[Alur pengguna]', '[User flow]'),
('00000000-0000-0000-0000-000000000004', 'wireframe', '[Wireframe]', '[Wireframe]'),
('00000000-0000-0000-0000-000000000004', 'final', '[Desain akhir]', '[Final design]'),
('00000000-0000-0000-0000-000000000004', 'result', '[Hasil]', '[Outcome]'),
('00000000-0000-0000-0000-000000000004', 'learning', '[Pembelajaran]', '[Learnings]'),
('00000000-0000-0000-0000-000000000005', 'problem', '[Masalah yang diselesaikan]', null),
('00000000-0000-0000-0000-000000000005', 'final', '[Desain akhir]', null),
('00000000-0000-0000-0000-000000000005', 'result', '[Hasil]', null),
('00000000-0000-0000-0000-000000000009', 'problem', '[Draft section]', null);

insert into public.experiences (kind, title_id, title_en, org, start_date, end_date, description_id, description_en, bullets_id, bullets_en) values
('education', '[Program studi]', '[Study program]', 'UPN "Veteran" Jawa Timur', '2024-08-01', null, '[Deskripsi pendidikan]', null, '{}', '{}'),
('work', '[Posisi]', '[Position]', '[Proyek kampus]', '2025-09-01', null, '[Deskripsi]', null, '{"[Poin pencapaian 1]","[Poin pencapaian 2]"}', '{"[Achievement 1]","[Achievement 2]"}'),
('organization', '[Posisi]', '[Position]', '[Organisasi]', '2025-02-01', '2025-08-31', '[Deskripsi]', null, '{"[Poin 1]"}', '{"[Point 1]"}');

insert into public.credentials (kind, title, issuer, date, image_url, image_alt, verify_url, sort_order) values
('certificate', '[Nama Sertifikat 1]', '[Penerbit]', '2025-06-01', null, '[Gambar sertifikat]', 'https://example.com/verify', 1),
('certificate', '[Nama Sertifikat 2]', '[Penerbit]', '2025-03-01', null, '[Gambar sertifikat]', null, 2),
('achievement', '[Nama Prestasi]', '[Penyelenggara]', '2024-11-01', null, '[Gambar prestasi]', null, 3);
