-- Portfolio schema (PRD §10). Public reads published content; admin (app_metadata.role = 'admin') writes.

create type public.project_type as enum ('fullstack', 'uiux', 'both');
create type public.content_status as enum ('draft', 'published');
-- enum order = display order of case-study sections (PRD US-004)
create type public.section_kind as enum ('problem', 'research', 'persona', 'flow', 'wireframe', 'final', 'result', 'learning');
create type public.experience_kind as enum ('work', 'education', 'organization');
create type public.credential_kind as enum ('certificate', 'achievement');
create type public.skill_category as enum ('frontend', 'backend', 'database', 'uiux', 'tools');

-- Admin = authenticated user whose app_metadata.role is 'admin' (only service role can set app_metadata).
create function public.is_admin() returns boolean
language sql stable
set search_path = ''
as $$
  select coalesce((select auth.jwt()) -> 'app_metadata' ->> 'role', '') = 'admin'
$$;

create function public.touch_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profile (
  id int primary key default 1 check (id = 1),
  name text not null,
  roles_id text not null default '',
  roles_en text,
  bio_id text not null default '',
  bio_en text,
  campus text not null default '',
  photo_url text,
  photo_alt text,
  cv_url text,
  email text,
  whatsapp text,
  socials jsonb not null default '{}'::jsonb,
  stats jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  type public.project_type not null,
  status public.content_status not null default 'draft',
  featured boolean not null default false,
  sort_order int not null default 0,
  title_id text not null,
  title_en text,
  summary_id text not null default '',
  summary_en text,
  role_id text not null default '',
  role_en text,
  year int check (year between 2000 and 2100),
  cover_url text,
  cover_alt text,
  github_url text,
  demo_url text,
  figma_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index projects_status_idx on public.projects (status, featured desc, sort_order);

create table public.project_sections (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  kind public.section_kind not null,
  body_id text not null default '',
  body_en text,
  sort_order int not null default 0
);
create index project_sections_project_idx on public.project_sections (project_id);

create table public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  url text not null,
  alt text not null,
  sort_order int not null default 0
);
create index project_images_project_idx on public.project_images (project_id);

create table public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  category public.skill_category not null,
  icon text,
  sort_order int not null default 0
);

create table public.project_skills (
  project_id uuid not null references public.projects (id) on delete cascade,
  skill_id uuid not null references public.skills (id) on delete cascade,
  primary key (project_id, skill_id)
);
create index project_skills_skill_idx on public.project_skills (skill_id);

create table public.experiences (
  id uuid primary key default gen_random_uuid(),
  kind public.experience_kind not null,
  title_id text not null,
  title_en text,
  org text not null,
  start_date date not null,
  end_date date check (end_date is null or end_date >= start_date),
  description_id text not null default '',
  description_en text,
  bullets_id text[] not null default '{}',
  bullets_en text[] not null default '{}'
);

create table public.credentials (
  id uuid primary key default gen_random_uuid(),
  kind public.credential_kind not null,
  title text not null,
  issuer text not null,
  date date,
  image_url text,
  image_alt text,
  verify_url text,
  sort_order int not null default 0
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) <= 254),
  body text not null check (char_length(body) between 10 and 2000),
  ip_hash text not null,
  is_read boolean not null default false,
  email_sent boolean not null default false,
  created_at timestamptz not null default now()
);
create index messages_rate_idx on public.messages (ip_hash, created_at desc);
create index messages_created_idx on public.messages (created_at desc);

create trigger profile_touch before update on public.profile for each row execute function public.touch_updated_at();
create trigger projects_touch before update on public.projects for each row execute function public.touch_updated_at();

-- RLS
alter table public.profile enable row level security;
alter table public.projects enable row level security;
alter table public.project_sections enable row level security;
alter table public.project_images enable row level security;
alter table public.skills enable row level security;
alter table public.project_skills enable row level security;
alter table public.experiences enable row level security;
alter table public.credentials enable row level security;
alter table public.messages enable row level security;

create policy "public read" on public.profile for select to anon, authenticated using (true);
create policy "public read" on public.skills for select to anon, authenticated using (true);
create policy "public read" on public.experiences for select to anon, authenticated using (true);
create policy "public read" on public.credentials for select to anon, authenticated using (true);

create policy "public read published" on public.projects for select to anon, authenticated
  using (status = 'published' or (select public.is_admin()));
create policy "public read published" on public.project_sections for select to anon, authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and (p.status = 'published' or (select public.is_admin()))));
create policy "public read published" on public.project_images for select to anon, authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and (p.status = 'published' or (select public.is_admin()))));
create policy "public read published" on public.project_skills for select to anon, authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and (p.status = 'published' or (select public.is_admin()))));

-- admin writes (insert/update/delete) on every content table
do $$
declare t text;
begin
  foreach t in array array['profile','projects','project_sections','project_images','skills','project_skills','experiences','credentials'] loop
    execute format('create policy "admin insert" on public.%I for insert to authenticated with check ((select public.is_admin()))', t);
    execute format('create policy "admin update" on public.%I for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    execute format('create policy "admin delete" on public.%I for delete to authenticated using ((select public.is_admin()))', t);
  end loop;
end $$;

-- messages: inserted by server (service role bypasses RLS); only admin reads/updates/deletes
create policy "admin read" on public.messages for select to authenticated using ((select public.is_admin()));
create policy "admin update" on public.messages for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin delete" on public.messages for delete to authenticated using ((select public.is_admin()));
revoke all on public.messages from anon;

-- Storage buckets
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('media', 'media', true, 2097152, array['image/jpeg','image/png','image/webp','image/avif']),
  ('cv', 'cv', true, 5242880, array['application/pdf']);

create policy "admin upload" on storage.objects for insert to authenticated
  with check (bucket_id in ('media','cv') and (select public.is_admin()));
create policy "admin update" on storage.objects for update to authenticated
  using (bucket_id in ('media','cv') and (select public.is_admin()));
create policy "admin delete" on storage.objects for delete to authenticated
  using (bucket_id in ('media','cv') and (select public.is_admin()));
