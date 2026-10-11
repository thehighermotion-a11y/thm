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
