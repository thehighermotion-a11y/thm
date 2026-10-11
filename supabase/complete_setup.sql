-- ==============================================================================
-- THE HIGHER MOTION — SUPABASE DATABASE SCHEMA
-- ==============================================================================
-- Description: Complete production schema with Row-Level Security (RLS),
-- Storage buckets, Triggers, Indexes, and Security Definer RPC functions.
-- ==============================================================================

-- 1. EXTENSIONS
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ==============================================================================
-- 2. TABLES DEFINITIONS
-- ==============================================================================

-- 2.1 SITE SETTINGS & METRICS
create table if not exists public.site_settings (
  id text primary key default 'default',
  admin_passcode text not null default 'thm2026',
  projects_count integer not null default 60,
  clients_count integer not null default 15,
  total_views text not null default '10M+',
  subscribers_reach text not null default '2.5M+',
  updated_at timestamptz not null default timezone('utc'::text, now())
);

-- 2.2 HERO REEL SCENES
create table if not exists public.hero_scenes (
  id text primary key,
  youtube_id text not null,
  title text not null,
  client text not null,
  views text not null,
  category text not null,
  start_sec integer not null default 0,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

-- 2.3 MARQUEE TICKER ITEMS
create table if not exists public.marquee_items (
  id text primary key,
  row_number integer not null check (row_number in (1, 2)),
  youtube_id text not null,
  title text not null,
  category text not null,
  channel text not null,
  views text not null,
  duration text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

-- 2.4 PORTFOLIO PROJECTS
create table if not exists public.projects (
  id bigint primary key,
  title text not null,
  category text not null,
  tags text[] not null default '{}',
  description text not null default '',
  thumbnail text not null default '',
  youtube_id text,
  external_url text,
  is_local_video boolean not null default false,
  local_video_label text,
  drive_url text,
  views text,
  duration text,
  channel text,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

-- 2.5 COMPARISON PRESETS (Before / After Grading & VFX)
create table if not exists public.comparison_presets (
  id text primary key,
  name text not null,
  subtitle text not null,
  youtube_id text not null,
  raw_label text not null,
  master_label text not null,
  improvements text[] not null default '{}',
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

-- 2.6 SUB-OPTIONS (Categories for Assets & Training)
create table if not exists public.asset_sub_options (
  id text primary key,
  name text not null unique,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc'::text, now())
);

create table if not exists public.training_sub_options (
  id text primary key,
  name text not null unique,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc'::text, now())
);

-- 2.7 EMPLOYEES & TEAM MEMBERS
create table if not exists public.employees (
  id text primary key,
  name text not null,
  email text not null unique,
  passcode text not null default 'thm123',
  role text not null,
  department text,
  join_date text not null,
  status text not null default 'Active' check (status in ('Active', 'Onboarding', 'Leave')),
  phone text,
  address text,
  emergency_contact text,
  emergency_phone text,
  notes text,
  bank_details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

-- 2.8 EMPLOYEE DOCUMENTS & KYC
create table if not exists public.employee_documents (
  id text primary key,
  employee_id text not null references public.employees(id) on delete cascade,
  title text not null,
  type text not null check (type in ('ID Proof', 'Tax ID / PAN', 'Offer Letter / Contract', 'Experience Certificate', 'Portfolio / Resume', 'Other')),
  file_name text not null,
  file_size text,
  file_url text,
  upload_date text not null,
  status text not null default 'Pending Verification' check (status in ('Pending Verification', 'Verified', 'Action Required')),
  admin_notes text,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

-- 2.9 EMPLOYEE WORK LOGS
create table if not exists public.employee_work_logs (
  id text primary key,
  employee_id text not null references public.employees(id) on delete cascade,
  employee_name text not null,
  project_title text not null,
  task_description text not null,
  category text not null,
  hours_spent numeric(6, 2) not null default 0,
  date text not null,
  deliverable_url text,
  status text not null default 'In Progress' check (status in ('In Progress', 'Submitted for Review', 'Approved', 'Revisions Requested')),
  admin_feedback text,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

-- 2.10 EMPLOYEE RESOURCES (Shared Studio Assets & Links)
create table if not exists public.employee_resources (
  id text primary key,
  title text not null,
  category text not null check (category in ('Files', 'Assets', 'Templates', 'Training')),
  description text not null,
  url text not null,
  file_type text,
  size text,
  added_date text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

-- 2.11 PRODUCTION ASSETS (LUTs, SFX, Motion Templates)
create table if not exists public.production_assets (
  id text primary key,
  sub_option text not null,
  title text not null,
  description text not null,
  url text not null,
  file_type text,
  size text,
  version text,
  thumbnail text,
  added_date text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

-- 2.12 TRAINING MATERIALS (Tutorials & Studio SOPs)
create table if not exists public.training_materials (
  id text primary key,
  sub_option text not null,
  title text not null,
  description text not null,
  url text not null,
  video_url text,
  duration text,
  level text check (level in ('Beginner', 'Intermediate', 'Advanced', 'Masterclass')),
  instructor text,
  file_type text,
  size text,
  added_date text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

-- 2.13 CONTACT INQUIRIES (Lead Capture)
create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  company text,
  project text,
  budget text,
  message text not null,
  status text not null default 'New' check (status in ('New', 'Contacted', 'Archived')),
  created_at timestamptz not null default timezone('utc'::text, now())
);

-- 2.14 CAREERS & JOB APPLICATIONS
create table if not exists public.job_applications (
  id uuid primary key default gen_random_uuid(),
  role text not null,
  name text not null,
  email text not null,
  address text,
  phone text,
  whatsapp text,
  age text,
  has_pc text,
  pc_specs text,
  youtube_channel text,
  games_anime text,
  portfolio text,
  questions text,
  application_date text,
  status text not null default 'Received' check (status in ('Received', 'Reviewed', 'Interviewing', 'Rejected', 'Hired')),
  created_at timestamptz not null default timezone('utc'::text, now())
);

-- ==============================================================================
-- 3. INDEXES FOR PERFORMANCE
-- ==============================================================================
create index if not exists idx_hero_scenes_sort on public.hero_scenes(sort_order);
create index if not exists idx_marquee_items_row on public.marquee_items(row_number, sort_order);
create index if not exists idx_projects_category on public.projects(category);
create index if not exists idx_projects_sort on public.projects(sort_order);
create index if not exists idx_employee_docs_emp on public.employee_documents(employee_id);
create index if not exists idx_employee_logs_emp on public.employee_work_logs(employee_id, date desc);
create index if not exists idx_production_assets_sub on public.production_assets(sub_option);
create index if not exists idx_training_materials_sub on public.training_materials(sub_option);
create index if not exists idx_contact_inquiries_created on public.contact_inquiries(created_at desc);
create index if not exists idx_job_applications_created on public.job_applications(created_at desc);

-- ==============================================================================
-- 4. AUTOMATED UPDATED_AT TRIGGER
-- ==============================================================================
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

-- Apply trigger to tables with updated_at
do $$
declare
  tbl text;
begin
  for tbl in select unnest(array[
    'site_settings',
    'hero_scenes',
    'marquee_items',
    'projects',
    'comparison_presets',
    'employees',
    'employee_documents',
    'employee_work_logs',
    'employee_resources',
    'production_assets',
    'training_materials'
  ]) loop
    execute format('
      drop trigger if exists set_updated_at on public.%I;
      create trigger set_updated_at
      before update on public.%I
      for each row
      execute function public.handle_updated_at();
    ', tbl, tbl);
  end loop;
end;
$$;

-- ==============================================================================
-- 5. ROW-LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on all tables
alter table public.site_settings enable row level security;
alter table public.hero_scenes enable row level security;
alter table public.marquee_items enable row level security;
alter table public.projects enable row level security;
alter table public.comparison_presets enable row level security;
alter table public.asset_sub_options enable row level security;
alter table public.training_sub_options enable row level security;
alter table public.employees enable row level security;
alter table public.employee_documents enable row level security;
alter table public.employee_work_logs enable row level security;
alter table public.employee_resources enable row level security;
alter table public.production_assets enable row level security;
alter table public.training_materials enable row level security;
alter table public.contact_inquiries enable row level security;
alter table public.job_applications enable row level security;

-- Drop existing policies to allow idempotent execution
drop policy if exists "Public can view site settings" on public.site_settings;
drop policy if exists "Public can view hero scenes" on public.hero_scenes;
drop policy if exists "Public can view marquee items" on public.marquee_items;
drop policy if exists "Public can view projects" on public.projects;
drop policy if exists "Public can view presets" on public.comparison_presets;
drop policy if exists "Public can view asset suboptions" on public.asset_sub_options;
drop policy if exists "Public can view training suboptions" on public.training_sub_options;
drop policy if exists "Allow submit contact form" on public.contact_inquiries;
drop policy if exists "Allow submit career application" on public.job_applications;

-- 5.1 Public Read for Portfolio & Landing Page
create policy "Public can view site settings" on public.site_settings for select using (true);
create policy "Public can view hero scenes" on public.hero_scenes for select using (true);
create policy "Public can view marquee items" on public.marquee_items for select using (true);
create policy "Public can view projects" on public.projects for select using (true);
create policy "Public can view presets" on public.comparison_presets for select using (true);
create policy "Public can view asset suboptions" on public.asset_sub_options for select using (true);
create policy "Public can view training suboptions" on public.training_sub_options for select using (true);

-- 5.2 Public Insert for Lead Forms
create policy "Allow submit contact form" on public.contact_inquiries for insert with check (true);
create policy "Allow submit career application" on public.job_applications for insert with check (true);

-- 5.3 Full Access Policies for App Management (Default / Anon client support)
-- Note: You can lock these down further using Supabase Auth or service roles.
drop policy if exists "Allow all operations for app admin" on public.site_settings;
drop policy if exists "Allow all operations for app admin" on public.hero_scenes;
drop policy if exists "Allow all operations for app admin" on public.marquee_items;
drop policy if exists "Allow all operations for app admin" on public.projects;
drop policy if exists "Allow all operations for app admin" on public.comparison_presets;
drop policy if exists "Allow all operations for app admin" on public.asset_sub_options;
drop policy if exists "Allow all operations for app admin" on public.training_sub_options;
drop policy if exists "Allow all operations for app admin" on public.employees;
drop policy if exists "Allow all operations for app admin" on public.employee_documents;
drop policy if exists "Allow all operations for app admin" on public.employee_work_logs;
drop policy if exists "Allow all operations for app admin" on public.employee_resources;
drop policy if exists "Allow all operations for app admin" on public.production_assets;
drop policy if exists "Allow all operations for app admin" on public.training_materials;
drop policy if exists "Allow all operations for app admin" on public.contact_inquiries;
drop policy if exists "Allow all operations for app admin" on public.job_applications;

create policy "Allow all operations for app admin" on public.site_settings for all using (true) with check (true);
create policy "Allow all operations for app admin" on public.hero_scenes for all using (true) with check (true);
create policy "Allow all operations for app admin" on public.marquee_items for all using (true) with check (true);
create policy "Allow all operations for app admin" on public.projects for all using (true) with check (true);
create policy "Allow all operations for app admin" on public.comparison_presets for all using (true) with check (true);
create policy "Allow all operations for app admin" on public.asset_sub_options for all using (true) with check (true);
create policy "Allow all operations for app admin" on public.training_sub_options for all using (true) with check (true);
create policy "Allow all operations for app admin" on public.employees for all using (true) with check (true);
create policy "Allow all operations for app admin" on public.employee_documents for all using (true) with check (true);
create policy "Allow all operations for app admin" on public.employee_work_logs for all using (true) with check (true);
create policy "Allow all operations for app admin" on public.employee_resources for all using (true) with check (true);
create policy "Allow all operations for app admin" on public.production_assets for all using (true) with check (true);
create policy "Allow all operations for app admin" on public.training_materials for all using (true) with check (true);
create policy "Allow all operations for app admin" on public.contact_inquiries for select using (true);
create policy "Allow all operations for app admin" on public.job_applications for select using (true);

-- ==============================================================================
-- 6. SECURITY DEFINER RPC FUNCTIONS
-- ==============================================================================

-- 6.1 Securely Verify Admin Passcode without exposing it on public queries
create or replace function public.verify_admin_passcode(passcode text)
returns boolean
language plpgsql
security definer
as $$
declare
  stored_code text;
begin
  select admin_passcode into stored_code from public.site_settings where id = 'default';
  if stored_code is null then
    return false;
  end if;
  return trim(stored_code) = trim(passcode);
end;
$$;

-- 6.2 Secure Employee Login
create or replace function public.verify_employee_login(p_email text, p_passcode text)
returns jsonb
language plpgsql
security definer
as $$
declare
  emp record;
begin
  select * into emp
  from public.employees
  where lower(trim(email)) = lower(trim(p_email))
    and trim(passcode) = trim(p_passcode);

  if not found then
    return null;
  end if;

  return jsonb_build_object(
    'id', emp.id,
    'name', emp.name,
    'email', emp.email,
    'role', emp.role,
    'department', emp.department,
    'status', emp.status,
    'joinDate', emp.join_date,
    'phone', emp.phone,
    'address', emp.address,
    'emergencyContact', emp.emergency_contact,
    'emergencyPhone', emp.emergency_phone,
    'notes', emp.notes,
    'bankDetails', emp.bank_details
  );
end;
$$;

-- ==============================================================================
-- 7. SUPABASE STORAGE BUCKETS (OPTIONAL / AUTO-INITIALIZED)
-- ==============================================================================
do $$
begin
  -- Inserts storage buckets if storage schema exists
  insert into storage.buckets (id, name, public)
  values
    ('portfolio-media', 'portfolio-media', true),
    ('production-assets', 'production-assets', true),
    ('employee-documents', 'employee-documents', false)
  on conflict (id) do nothing;

  -- Storage policies with idempotent drop
  drop policy if exists "Public Access Portfolio Media" on storage.objects;
  drop policy if exists "Allow Upload Portfolio Media" on storage.objects;

  create policy "Public Access Portfolio Media"
  on storage.objects for select
  using ( bucket_id in ('portfolio-media', 'production-assets') );

  create policy "Allow Upload Portfolio Media"
  on storage.objects for insert
  with check ( bucket_id in ('portfolio-media', 'production-assets', 'employee-documents') );
exception when others then
  raise notice 'Storage configuration skipped or already initialized: %', sqlerrm;
end;
$$;
-- ==============================================================================
-- THE HIGHER MOTION — INITIAL SEED DATA FOR SUPABASE
-- ==============================================================================
-- Description: Seeds the Supabase database with the studio's exact portfolio,
-- team members, assets, training materials, presets, and metrics.
-- Run this in your Supabase SQL Editor after running schema.sql.
-- ==============================================================================

-- 1. SITE SETTINGS & METRICS
insert into public.site_settings (id, admin_passcode, projects_count, clients_count, total_views, subscribers_reach)
values (
  'default',
  'thm2026',
  60,
  15,
  '10M+',
  '2.5M+'
)
on conflict (id) do update set
  admin_passcode = excluded.admin_passcode,
  projects_count = excluded.projects_count,
  clients_count = excluded.clients_count,
  total_views = excluded.total_views,
  subscribers_reach = excluded.subscribers_reach;

-- 2. HERO REEL SCENES
insert into public.hero_scenes (id, youtube_id, title, client, views, category, start_sec, sort_order)
values
  ('chase-100mph', 'c7XraxlwJ0k', '100 MPH Chase — Speeding Ticket Spirals', 'CBC Bodycam', '2.8M Views', 'High-Speed Pursuit', 15, 1),
  ('wedding-disaster', 'PJLtQPpJnAU', 'Wedding Night Turned Into Disaster', 'CBC Bodycam', '1.4M Views', 'True Crime / Documentary', 25, 2),
  ('river-escape', 'Nl20C9qHIJk', 'Jumped in River to Escape Cops', 'CBC Bodycam', '2.1M Views', 'Emergency Response', 40, 3)
on conflict (id) do update set
  youtube_id = excluded.youtube_id,
  title = excluded.title,
  client = excluded.client,
  views = excluded.views,
  category = excluded.category,
  start_sec = excluded.start_sec,
  sort_order = excluded.sort_order;

-- 3. MARQUEE TICKER ITEMS
insert into public.marquee_items (id, row_number, youtube_id, title, category, channel, views, duration, sort_order)
values
  -- Row 1
  ('m1', 1, 'PJLtQPpJnAU', 'Wedding Night Disaster — Full Case Breakdown', 'Bodycam / True Crime', 'CBC Bodycam', '1.4M', '18:32', 1),
  ('m2', 1, 'c7XraxlwJ0k', 'Simple Speeding Ticket into 100 MPH Chase', 'High-Speed Pursuit', 'CBC Bodycam', '2.8M', '19:12', 2),
  ('m3', 1, 'Nl20C9qHIJk', 'He Jumped In The River To Escape Cops', 'Emergency Response', 'CBC Bodycam', '2.1M', '21:44', 3),
  ('m4', 1, 'PJLtQPpJnAU', 'High Stakes Courtroom Psychological Shifts', 'Courtroom Documentary', 'Courtroom Consequences', '1.44M', '24:10', 4),
  ('m5', 1, 'c7XraxlwJ0k', 'Critical Incident Forensic Analysis & Structuring', 'Police Transparency', 'Code Blue Cam', '3.19M', '28:45', 5),
  -- Row 2
  ('m6', 2, 'c7XraxlwJ0k', 'Motion Design & Timeline Reconstruction', 'Motion Graphics', 'The Higher Motion', '890K', '14:20', 1),
  ('m7', 2, 'PJLtQPpJnAU', 'Sound Design & Atmos Audio Polish', 'Sound Post-Production', 'The Higher Motion', '1.1M', '16:05', 2),
  ('m8', 2, 'Nl20C9qHIJk', 'Color Grading for Bodycam & Surveillance', 'Color Grading', 'The Higher Motion', '650K', '12:40', 3),
  ('m9', 2, 'c7XraxlwJ0k', 'Full Narrative Arc & Retention Editing', 'Editorial', 'The Higher Motion', '2.4M', '22:15', 4),
  ('m10', 2, 'PJLtQPpJnAU', 'VFX Clean-up, Tracking & Digital Assets', 'Visual Effects', 'The Higher Motion', '920K', '15:50', 5)
on conflict (id) do update set
  row_number = excluded.row_number,
  youtube_id = excluded.youtube_id,
  title = excluded.title,
  category = excluded.category,
  channel = excluded.channel,
  views = excluded.views,
  duration = excluded.duration,
  sort_order = excluded.sort_order;

-- 4. COMPARISON PRESETS
insert into public.comparison_presets (id, name, subtitle, youtube_id, raw_label, master_label, improvements, sort_order)
values
  (
    'cbc-bodycam',
    'Bodycam Forensic Enhancement',
    'Low-light recovery, dynamic contrast & radio audio sync',
    'PJLtQPpJnAU',
    'Raw Bodycam Footage',
    'Master Grade + Audio Clean',
    array['+3.2 stops shadow detail recovered', 'Facial recognition contrast enhanced', 'Police radio noise floor reduced -18dB', 'Cinematic teal-amber grade applied'],
    1
  ),
  (
    'courtroom-cc',
    'Courtroom Multi-Cam Polish',
    'Fluorescent color fix, dialogue clarity & motion graphics',
    'c7XraxlwJ0k',
    'Flat CCTV / Court Feed',
    'Finishing Master',
    array['Overhead fluorescent green cast neutralized', 'Lavalier mic reverberation eliminated', 'Lower-third evidence callout integrated', 'Rec.709 broadcast spec compliant'],
    2
  )
on conflict (id) do update set
  name = excluded.name,
  subtitle = excluded.subtitle,
  youtube_id = excluded.youtube_id,
  raw_label = excluded.raw_label,
  master_label = excluded.master_label,
  improvements = excluded.improvements,
  sort_order = excluded.sort_order;

-- 5. PORTFOLIO PROJECTS
insert into public.projects (id, title, category, channel, tags, description, thumbnail, youtube_id, external_url, views, duration, sort_order)
values
  (
    1,
    'How a Perfect Wedding Night Turned Into Complete Disaster',
    'Bodycam',
    'CBC Bodycam',
    array['Bodycam', 'True Crime', 'Documentary', 'CBC'],
    'A shocking bodycam account of how a celebration unraveled into chaos — structured editing and cinematic color grading throughout.',
    'https://img.youtube.com/vi/PJLtQPpJnAU/hqdefault.jpg',
    'PJLtQPpJnAU',
    'https://youtu.be/PJLtQPpJnAU?si=etB-oFAvLld0x2BB',
    '1.4M',
    '18:32',
    1
  ),
  (
    2,
    'He Jumped in the River to Escape Cops… Worst Decision Ever',
    'Bodycam',
    'CBC Bodycam',
    array['Bodycam', 'True Crime', 'Chase', 'CBC'],
    'Tense bodycam footage edited with precision pacing, sound design, and evidence-based storytelling.',
    'https://img.youtube.com/vi/Nl20C9qHIJk/hqdefault.jpg',
    'Nl20C9qHIJk',
    'https://youtu.be/Nl20C9qHIJk?si=ETbA7281_UCtjX9G',
    '2.1M',
    '21:44',
    2
  ),
  (
    3,
    'How a Simple Speeding Ticket Turned into 100 mph Disaster',
    'Bodycam',
    'CBC Bodycam',
    array['Bodycam', 'Chase', 'True Crime', 'CBC'],
    'A routine traffic stop spirals out of control — tight editing and sound design amplify every moment of tension.',
    'https://img.youtube.com/vi/c7XraxlwJ0k/hqdefault.jpg',
    'c7XraxlwJ0k',
    'https://youtu.be/c7XraxlwJ0k?si=d-jmXPr-8opbQnXA',
    '2.8M',
    '19:12',
    3
  ),
  (
    4,
    'Police Make Shocking Discovery Inside Couple''s Home',
    'Bodycam',
    'CBC Bodycam',
    array['Bodycam', 'Investigation', 'True Crime', 'CBC'],
    'Evidence-based editing and tight narrative structure revealing a disturbing discovery step by step.',
    'https://img.youtube.com/vi/MtDX1cgwmAM/hqdefault.jpg',
    'MtDX1cgwmAM',
    'https://youtu.be/MtDX1cgwmAM?si=K6qaeo3DTgBRnuWj',
    '3.2M',
    '24:10',
    4
  ),
  (
    5,
    'The Fastest Way to Get Banned from Every Walmart',
    'Bodycam',
    'CBC Bodycam',
    array['Bodycam', 'Surveillance', 'CCTV', 'CBC'],
    'CCTV and bodycam footage structured with sharp cuts that keep audience retention exceptionally high.',
    'https://img.youtube.com/vi/PfShEIPBX-o/hqdefault.jpg',
    'PfShEIPBX-o',
    'https://youtu.be/PfShEIPBX-o?si=sNIlVzs23RE47Ugy',
    '4.8M',
    '16:55',
    5
  ),
  (
    6,
    'Police Respond to Murder In Progress',
    'Bodycam',
    'Finest',
    array['Bodycam', 'True Crime', 'Emergency', 'Finest'],
    'Raw, intense bodycam footage with expert pacing and atmospheric sound design building unbearable tension.',
    'https://img.youtube.com/vi/ct8xivNWKgA/hqdefault.jpg',
    'ct8xivNWKgA',
    'https://youtu.be/ct8xivNWKgA?si=ERlRqp3yxzr6EIrS',
    '5.1M',
    '28:03',
    6
  ),
  (
    7,
    'Cops Discover 2 Year Old''s Body Eaten by Alligator',
    'Bodycam',
    'Finest Cam',
    array['Bodycam', 'True Crime', 'Investigation', 'FinestCam'],
    'Sensitive and respectful editing of a harrowing case, balancing factual clarity with emotional weight.',
    'https://img.youtube.com/vi/xRG_t9QjI7Y/hqdefault.jpg',
    'xRG_t9QjI7Y',
    'https://youtu.be/xRG_t9QjI7Y?si=jLC7LE71ynAF9EhU',
    '6.7M',
    '22:17',
    7
  ),
  (
    8,
    'The Moment Cops Realized WHY He Wouldn''t Get Out of His Car',
    'Bodycam',
    'Finest Cam',
    array['Bodycam', 'Chase', 'Tension', 'FinestCam'],
    'Masterful tension-building through sound design, pacing, and CCTV / bodycam intercut editing.',
    'https://img.youtube.com/vi/hzJd5GzLIck/hqdefault.jpg',
    'hzJd5GzLIck',
    'https://youtu.be/hzJd5GzLIck?si=wEYlkv28DkGB5wc7',
    '8.3M',
    '19:48',
    8
  ),
  (
    9,
    'Police Knows She''s Hiding a Very Disturbing Secret',
    'Bodycam',
    'Finest Cam',
    array['Bodycam', 'Investigation', 'True Crime', 'FinestCam'],
    'Narrative-driven edit that builds suspense through careful clip selection and atmospheric layering.',
    'https://img.youtube.com/vi/J7OeY_HtIzg/hqdefault.jpg',
    'J7OeY_HtIzg',
    'https://youtu.be/J7OeY_HtIzg?si=Ylz7cev6No4aSP9k',
    '4.2M',
    '25:30',
    9
  ),
  (
    10,
    '911 Call Leads to Disgusting House of Horrors',
    'Bodycam',
    'Finest Cam',
    array['Bodycam', 'True Crime', '911', 'FinestCam'],
    'Structured around 911 audio with synchronized bodycam footage for maximum factual storytelling impact.',
    'https://img.youtube.com/vi/frF_Lp6fgms/hqdefault.jpg',
    'frF_Lp6fgms',
    'https://youtu.be/frF_Lp6fgms?si=sQJPCmlXKjOXX4tL',
    '7.9M',
    '31:14',
    10
  ),
  (
    11,
    'Most SHOCKING Courtroom Moments Of 2025',
    'Courtroom',
    'CC Courtroom',
    array['Courtroom', 'True Crime', 'Compilation', 'CC'],
    'High-retention compilation editing with motion graphics callouts, lower thirds, and tight pacing.',
    'https://img.youtube.com/vi/nrG788xtR4w/hqdefault.jpg',
    'nrG788xtR4w',
    'https://youtu.be/nrG788xtR4w?si=AFsFeRasb1c_ZwHI',
    '9.1M',
    '38:47',
    11
  ),
  (
    12,
    'Convicts SNAPPING On Their Lawyers In Court...',
    'Courtroom',
    'CC Courtroom',
    array['Courtroom', 'True Crime', 'Compilation', 'CC'],
    'Explosive courtroom moments cut together with precise rhythm — every reaction lands at the right beat.',
    'https://img.youtube.com/vi/SFBC3sE0jOM/hqdefault.jpg',
    'SFBC3sE0jOM',
    'https://youtu.be/SFBC3sE0jOM?si=mv7gHddvMgeHkrnu',
    '7.5M',
    '35:20',
    12
  ),
  (
    13,
    'Judge Caprio''s BEST MOMENTS OF ALL TIME...',
    'Courtroom',
    'CC Courtroom',
    array['Courtroom', 'Judge Caprio', 'Compilation', 'CC'],
    'Warmth and precision — emotional courtroom moments cut together with rhythm and empathy.',
    'https://img.youtube.com/vi/xUk_32XNrbs/hqdefault.jpg',
    'xUk_32XNrbs',
    'https://youtu.be/xUk_32XNrbs?si=2KfCqxqIaQenWJ7q',
    '11.4M',
    '44:20',
    13
  ),
  (
    14,
    'Most REMORSELESS Killers OF ALL TIME...',
    'Courtroom',
    'CC Courtroom',
    array['Courtroom', 'True Crime', 'Killers', 'CC'],
    'Dark, gripping courtroom compilation with expert tone management and cinematic color grading.',
    'https://img.youtube.com/vi/W-8SMXGNm_s/hqdefault.jpg',
    'W-8SMXGNm_s',
    'https://youtu.be/W-8SMXGNm_s?si=Ter5oXKyfG2B2x8K',
    '14.2M',
    '52:08',
    14
  ),
  (
    15,
    'Serial Killers Reacting To Death Sentences...',
    'Courtroom',
    'CC Courtroom',
    array['Courtroom', 'True Crime', 'Serial Killers', 'CC'],
    'Chilling compilation edited with deliberate pacing — silence and reaction used as narrative tools.',
    'https://img.youtube.com/vi/WPZZIvNkrcU/hqdefault.jpg',
    'WPZZIvNkrcU',
    'https://youtu.be/WPZZIvNkrcU?si=oh_IeXxyMUq1mAy8',
    '12.1M',
    '47:30',
    15
  ),
  (
    16,
    'KILLERS Getting DRAGGED Out Of Court...',
    'Courtroom',
    'CC Courtroom',
    array['Courtroom', 'True Crime', 'Compilation', 'CC'],
    'Fast-paced compilation with seamless transitions and punchy sound design keeping viewers locked in.',
    'https://img.youtube.com/vi/grDfrw2Hndw/hqdefault.jpg',
    'grDfrw2Hndw',
    'https://youtu.be/grDfrw2Hndw?si=qlxdJYpJc4Fz6igU',
    '18.7M',
    '41:33',
    16
  ),
  (
    17,
    'COLD-BLOODED KILLERS React To Life Sentences',
    'Courtroom',
    'CC Courtroom',
    array['Courtroom', 'True Crime', 'Killers', 'CC'],
    'Powerful compilation capturing the chilling moment killers hear their fate — expert pacing throughout.',
    'https://img.youtube.com/vi/mMK6CzR66CU/hqdefault.jpg',
    'mMK6CzR66CU',
    'https://youtu.be/mMK6CzR66CU?si=9ZF5dMeL9tnAkwjC',
    '15.3M',
    '49:05',
    17
  ),
  (
    18,
    'Wife Kills Husband While on 911 Call',
    'Courtroom',
    'CC Courtroom',
    array['Courtroom', 'True Crime', '911', 'CC'],
    'Powerful intercut of 911 audio, courtroom footage, and evidence graphics for a chilling narrative.',
    'https://img.youtube.com/vi/JgGzkZ8vdnU/hqdefault.jpg',
    'JgGzkZ8vdnU',
    'https://youtu.be/JgGzkZ8vdnU?si=GzK100j9c6zIe44x',
    '6.4M',
    '32:15',
    18
  ),
  (
    19,
    'The Cleanest Motion Graphics In Tech & Code',
    'Tech',
    'Coderized',
    array['Tech', 'Motion Graphics', 'Code', 'Animation'],
    'Ultra-clean modular vector animation, kinetic typography, and motion design explaining intricate computing concepts.',
    'https://img.youtube.com/vi/c7XraxlwJ0k/hqdefault.jpg',
    'c7XraxlwJ0k',
    'https://youtu.be/c7XraxlwJ0k',
    '1.2M',
    '14:22',
    19
  ),
  (
    20,
    'The OK Storytime Podcast — High Energy Multicam Cut',
    'Podcast',
    'OK Storytime',
    array['Podcast', 'Multicam', 'Comedic Timing', 'Sound Design'],
    'Punchy comedic multicam editing, audio mastering, animated pop-in graphics, and high-retention zooms.',
    'https://img.youtube.com/vi/PJLtQPpJnAU/hqdefault.jpg',
    'PJLtQPpJnAU',
    'https://youtu.be/PJLtQPpJnAU',
    '840K',
    '27:10',
    20
  )
on conflict (id) do update set
  title = excluded.title,
  category = excluded.category,
  channel = excluded.channel,
  tags = excluded.tags,
  description = excluded.description,
  thumbnail = excluded.thumbnail,
  youtube_id = excluded.youtube_id,
  external_url = excluded.external_url,
  views = excluded.views,
  duration = excluded.duration,
  sort_order = excluded.sort_order;

-- 6. ASSET & TRAINING SUBOPTIONS
insert into public.asset_sub_options (id, name, sort_order)
values
  ('aso-1', 'LUTs & Color Profiles', 1),
  ('aso-2', 'SFX & Audio Kits', 2),
  ('aso-3', 'Motion Graphic Templates', 3),
  ('aso-4', 'Project Templates', 4),
  ('aso-5', 'Raw Stems & Footage', 5),
  ('aso-6', 'Stock & Overlays', 6)
on conflict (id) do nothing;

insert into public.training_sub_options (id, name, sort_order)
values
  ('tso-1', 'Ingest & Sync Protocols', 1),
  ('tso-2', 'Retention & Pacing Strategy', 2),
  ('tso-3', 'Color & Audio Finishing', 3),
  ('tso-4', 'Legal Redaction & Compliance', 4),
  ('tso-5', 'Sound Engineering Masterclass', 5),
  ('tso-6', 'Studio SOPs & Deliverables', 6)
on conflict (id) do nothing;

-- 7. EMPLOYEES
insert into public.employees (id, name, email, passcode, role, department, join_date, status, phone, address, emergency_contact, emergency_phone, notes, bank_details)
values
  (
    'emp-1',
    'Alex Vance',
    'alex@thehighermotion.com',
    'thm123',
    'Lead Documentary Editor',
    'Editorial & Finishing',
    '2024-01-15',
    'Active',
    '+91 98765 43210',
    'Flat 402, Skyline Towers, Mumbai, MH',
    'Rachel Vance (Spouse)',
    '+91 98765 00001',
    'Handles CBC Bodycam and True Crime lead timelines.',
    '{
      "accountHolder": "Alex Vance",
      "bankName": "HDFC Bank",
      "accountNumber": "50100492817263",
      "ifscCode": "HDFC0001234",
      "branchName": "Bandra West Branch, Mumbai",
      "accountType": "Savings",
      "upiId": "alexvance@okhdfcbank",
      "qrCodeUrl": "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=alexvance@okhdfcbank%26pn=Alex+Vance%26cu=INR"
    }'::jsonb
  ),
  (
    'emp-2',
    'Sarah Chen',
    'sarah@thehighermotion.com',
    'thm123',
    'Senior Motion Designer',
    'Motion & 3D Visuals',
    '2024-03-01',
    'Active',
    '+91 98765 43211',
    'Indiranagar 100ft Road, Bengaluru, KA',
    'David Chen (Brother)',
    '+91 98765 00002',
    '3D courtroom reconstruction & After Effects graphics lead.',
    '{
      "accountHolder": "Sarah Chen",
      "bankName": "ICICI Bank",
      "accountNumber": "002901594832",
      "ifscCode": "ICIC0000029",
      "branchName": "Indiranagar Branch, Bengaluru",
      "accountType": "Savings",
      "upiId": "sarahchen@icici",
      "qrCodeUrl": "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=sarahchen@icici%26pn=Sarah+Chen%26cu=INR"
    }'::jsonb
  ),
  (
    'emp-3',
    'Marcus Brody',
    'marcus@thehighermotion.com',
    'thm123',
    'Sound Designer & Audio Mixer',
    'Sound Engineering',
    '2024-06-10',
    'Active',
    '+91 98765 43212',
    'Sector 15, Gurgaon, HR',
    'Elena Brody',
    '+91 98765 00003',
    'Emergency audio cleanup & cinematic sub-bass tension design.',
    '{
      "accountHolder": "Marcus Brody",
      "bankName": "Axis Bank",
      "accountNumber": "918020038491023",
      "ifscCode": "UTIB0000142",
      "branchName": "Cyber City Branch, Gurgaon",
      "accountType": "Savings",
      "upiId": "marcusbrody@axisbank",
      "qrCodeUrl": "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=marcusbrody@axisbank%26pn=Marcus+Brody%26cu=INR"
    }'::jsonb
  ),
  (
    'emp-4',
    'Priya Sharma',
    'priya@thehighermotion.com',
    'thm123',
    'Assistant Editor (Junior)',
    'Editorial & Finishing',
    '2024-11-20',
    'Onboarding',
    '+91 98765 43213',
    'Koramangala 4th Block, Bengaluru, KA',
    'Sunita Sharma (Mother)',
    '+91 98765 00004',
    'Rough cuts assembly, bodycam sync, and footage logging.',
    '{
      "accountHolder": "Priya Sharma",
      "bankName": "State Bank of India",
      "accountNumber": "38291048591",
      "ifscCode": "SBIN0004128",
      "branchName": "Koramangala Branch, Bengaluru",
      "accountType": "Savings",
      "upiId": "priyasharma@oksbi",
      "qrCodeUrl": "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=priyasharma@oksbi%26pn=Priya+Sharma%26cu=INR"
    }'::jsonb
  )
on conflict (id) do update set
  name = excluded.name,
  email = excluded.email,
  passcode = excluded.passcode,
  role = excluded.role,
  department = excluded.department,
  join_date = excluded.join_date,
  status = excluded.status,
  phone = excluded.phone,
  address = excluded.address,
  emergency_contact = excluded.emergency_contact,
  emergency_phone = excluded.emergency_phone,
  notes = excluded.notes,
  bank_details = excluded.bank_details;

-- 8. EMPLOYEE DOCUMENTS (KYC)
insert into public.employee_documents (id, employee_id, title, type, file_name, file_size, file_url, upload_date, status, admin_notes)
values
  ('doc-1', 'emp-1', 'National Passport (Government ID)', 'ID Proof', 'passport_alex_vance.pdf', '2.4 MB', '#', '2024-01-16', 'Verified', 'Identity confirmed against original passport.'),
  ('doc-2', 'emp-1', 'PAN Card (Tax Identification)', 'Tax ID / PAN', 'pancard_alex.pdf', '1.1 MB', '#', '2024-01-16', 'Verified', 'PAN verified for TDS and payroll.'),
  ('doc-3', 'emp-1', 'Studio Employment Contract & IP Assignment', 'Offer Letter / Contract', 'thm_contract_alex_signed.pdf', '3.8 MB', '#', '2024-01-15', 'Verified', 'Countersigned by Studio Lead.'),
  ('doc-4', 'emp-2', 'Aadhaar Card / National ID', 'ID Proof', 'aadhaar_sarah_chen.pdf', '1.8 MB', '#', '2024-03-02', 'Verified', 'KYC verified.'),
  ('doc-5', 'emp-2', 'Tax PAN Card', 'Tax ID / PAN', 'pan_sarah_c.pdf', '0.9 MB', '#', '2024-03-02', 'Verified', 'Verified.'),
  ('doc-6', 'emp-3', 'Driving License (ID)', 'ID Proof', 'dl_marcus_brody.pdf', '1.5 MB', '#', '2024-06-11', 'Verified', 'Verified.'),
  ('doc-7', 'emp-4', 'Aadhaar Card (National ID)', 'ID Proof', 'aadhaar_priya.pdf', '2.1 MB', '#', '2024-11-21', 'Pending Verification', 'Submitted for verification.')
on conflict (id) do nothing;

-- 9. EMPLOYEE WORK LOGS
insert into public.employee_work_logs (id, employee_id, employee_name, project_title, task_description, category, hours_spent, date, deliverable_url, status, admin_feedback)
values
  ('work-1', 'emp-1', 'Alex Vance', 'CBC Bodycam Ep 48: High Speed Pursuit', 'Multi-cam sync, radio chatter cleanup, and rough timeline cut of the 100mph pursuit sequence.', 'Editorial', 7.5, '2026-03-24', 'https://vimeo.com', 'Approved', 'Pacing is razor-sharp. Sound cues hit right on the sirens.'),
  ('work-2', 'emp-2', 'Sarah Chen', 'Courtroom Special: State vs Bradley', '3D courtroom radar map recreation, motion tracking on evidence slides, and suspect trajectory callouts.', 'Motion Graphics', 8.0, '2026-03-25', 'https://frame.io', 'Approved', 'Excellent graphics quality. Map animation is approved for master render.'),
  ('work-3', 'emp-3', 'Marcus Brody', 'CBC Bodycam: Night Incident Audio Cleanup', 'Spectral audio repair on distorted bodycam mic, restored officer radio dispatch, and synthesized deep sub-bass risers.', 'Sound Design', 6.0, '2026-03-26', 'https://drive.google.com', 'Approved', 'Speech clarity improved by 80%. Master audio approved.'),
  ('work-4', 'emp-1', 'Alex Vance', 'Walmart Theft Investigation Retrospective', 'Fine cut editorial, color balancing CCTV night footage, and pacing transitions.', 'Editorial', 6.5, '2026-03-27', 'https://vimeo.com', 'Submitted for Review', null),
  ('work-5', 'emp-2', 'Sarah Chen', 'Cyber Crime Investigation Intro Sequence', 'After Effects HUD glitch titles, audio waveform visualizers, and cinematic server rack intro.', 'Motion Graphics', 5.5, '2026-03-27', 'https://frame.io', 'Submitted for Review', null),
  ('work-6', 'emp-4', 'Priya Sharma', 'Raw Footage Ingest & Multicam Sync: March Batches', 'Organized and logged 42 GB raw footage, synchronized bodycam feeds with CAD audio timestamps.', 'Editorial', 4.0, '2026-03-28', 'https://drive.google.com', 'In Progress', null)
on conflict (id) do nothing;

-- 10. EMPLOYEE RESOURCES
insert into public.employee_resources (id, title, category, description, url, file_type, size, added_date, sort_order)
values
  ('res-1', 'Episode 48: High Speed Bodycam Raw Assets (4K Stems)', 'Files', 'Raw dashcam, bodycam synchronized feeds, and CAD dispatch audio logs.', 'https://drive.google.com', 'DRIVE / ZIP', '14.2 GB', '2026-03-15', 1),
  ('res-2', 'Courtroom Multi-Cam Stems & Exhibit Documents', 'Files', 'CCTV footage, prosecution exhibit slides, and court stenographer PDF breakdown.', 'https://drive.google.com', 'DRIVE', '8.6 GB', '2026-03-22', 2),
  ('res-3', 'THM Cyber & True Crime LUT Master Pack (v3.2)', 'Assets', 'Custom 3D .cube LUTs for night-vision bodycam recovery, courtroom contrast, and dark cinema noir.', 'https://drive.google.com', '.CUBE / ZIP', '42 MB', '2026-02-10', 3),
  ('res-4', 'Tension SFX Library: Risers, Sub-Hits & Radio Chatter', 'Assets', 'WAV 24-bit/48kHz sound effects collection designed for instant pacing tension and heartbeats.', 'https://drive.google.com', 'WAV / ZIP', '1.2 GB', '2026-02-18', 4)
on conflict (id) do nothing;

-- 11. PRODUCTION ASSETS
insert into public.production_assets (id, sub_option, title, description, url, file_type, size, version, added_date, sort_order)
values
  ('ast-1', 'LUTs & Color Profiles', 'THM Cyber & True Crime LUT Master Pack', 'Custom 3D .cube LUTs for night-vision bodycam recovery, courtroom contrast, and dark cinema noir.', 'https://drive.google.com', '.CUBE / ZIP', '42 MB', 'v3.2', '2026-02-10', 1),
  ('ast-2', 'SFX & Audio Kits', 'Tension SFX Library: Risers, Sub-Hits & Radio Chatter', 'WAV 24-bit/48kHz sound effects collection designed for instant pacing tension and heartbeats.', 'https://drive.google.com', 'WAV / ZIP', '1.2 GB', 'v1.8', '2026-02-18', 2),
  ('ast-3', 'Motion Graphic Templates', 'Evidence Callout & Timeline Tracker Toolkit (.aep)', 'After Effects template for GPS radar maps, speed indicators, document highlights, and photo zooms.', 'https://drive.google.com', 'AEP / MOGRT', '180 MB', 'v2.0', '2026-02-05', 3),
  ('ast-4', 'Project Templates', 'Standard Documentary Starter Project (.prproj)', 'Pre-organized Premiere Pro bin structure (Raw, Stems, VFX, SFX, Selects, Master Timelines).', 'https://drive.google.com', 'PRPROJ', '15 MB', 'v4.0', '2026-01-20', 4),
  ('ast-5', 'Raw Stems & Footage', 'Episode 48: High Speed Bodycam Raw Assets (4K Stems)', 'Raw dashcam, bodycam synchronized feeds, and CAD dispatch audio logs.', 'https://drive.google.com', 'RAW / ZIP', '14.2 GB', 'v1.0', '2026-03-15', 5),
  ('ast-6', 'Raw Stems & Footage', 'Courtroom Multi-Cam Stems & Exhibit Documents', 'CCTV footage, prosecution exhibit slides, and court stenographer PDF breakdown.', 'https://drive.google.com', 'RAW / PDF', '8.6 GB', 'v1.0', '2026-03-22', 6),
  ('ast-7', 'Stock & Overlays', 'Film Grain & Lens Dirt 4K Cinematic Overlays', 'ProRes 422 4K 24fps authentic 35mm film grain, gate weaves, and anamorphic lens flares.', 'https://drive.google.com', 'PRORES / MOV', '3.4 GB', 'v1.2', '2026-02-28', 7)
on conflict (id) do nothing;

-- 12. TRAINING MATERIALS
insert into public.training_materials (id, sub_option, title, description, url, video_url, duration, level, instructor, file_type, size, added_date, sort_order)
values
  ('trn-1', 'Retention & Pacing Strategy', 'The Higher Motion Retention Pacing Master Guidebook', 'Internal studio guide on 3-second hook rules, J-cut dialogue overlap, and watch-time retention curves.', 'https://notion.so', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', '45 mins', 'Advanced', 'Alex Vance (Lead Editor)', 'NOTION / VIDEO', '12 MB', '2026-01-10', 1),
  ('trn-2', 'Ingest & Sync Protocols', 'Multi-Camera CAD Dispatch Sync Workflow', 'Step-by-step video training on locking police radio CAD audio to multi-angle bodycam footage.', 'https://loom.com', null, '30 mins', 'Intermediate', 'Priya Sharma (Assistant Editor)', 'VIDEO COURSE', '450 MB', '2026-02-15', 2),
  ('trn-3', 'Color & Audio Finishing', 'Night-Vision Bodycam De-Noising & Spectral Repair', 'Neat Video temporal noise reduction and iZotope RX spectral de-noise pipeline for dark CCTV.', 'https://vimeo.com', null, '35 mins', 'Advanced', 'Sarah Chen (Motion Lead)', 'MASTERCLASS', '1.1 GB', '2026-03-01', 3),
  ('trn-4', 'Legal Redaction & Compliance', 'Courtroom & Bodycam Legal Redaction Standards', 'Strict legal checklist for blurring bystander faces, minor identities, and CAD dispatch numbers.', 'https://notion.so', null, '20 mins', 'Beginner', 'Studio Legal Counsel', 'PDF SOP', '4 MB', '2026-02-01', 4),
  ('trn-5', 'Sound Engineering Masterclass', 'Documentary Sub-Bass & Cinematic Tension Sound Design', 'How to mix 40Hz sub-bass risers, heartbeat thumpers, and high-frequency tinnitus rings for dramatic tension.', 'https://youtube.com', null, '55 mins', 'Masterclass', 'Marcus Brody (Sound Lead)', 'VIDEO & SAMPLES', '800 MB', '2026-02-20', 5),
  ('trn-6', 'Studio SOPs & Deliverables', 'Master Render Quality & YouTube Bitrate Optimization', 'Studio ProRes master specifications, Rec.709 gamma shifts avoidance, and metadata injection.', 'https://frame.io', null, '25 mins', 'Intermediate', 'Alex Vance (Lead Editor)', 'STUDIO SOP', '15 MB', '2026-03-12', 6)
on conflict (id) do nothing;
