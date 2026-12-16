-- Core schema: helpers, profiles, students, projects, project_creators.

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

-- Every auth user gets a profile row. Admin role is set manually or by service role.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role)
  values (new.id, 'student')
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create table public.students (
  id uuid primary key references public.profiles(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name text not null,
  class_name text not null default 'X SIJA',
  cohort text not null default '8th Generation · 2026',
  tagline text not null default '',
  bio text not null default '',
  avatar_path text not null default '',
  areas_of_interest text[] not null default '{}' check (cardinality(areas_of_interest) <= 3),
  skills text[] not null default '{}',
  interests text[] not null default '{}',
  tools text[] not null default '{}',
  languages text[] not null default '{}',
  location text not null default '',
  email text not null,
  phone text,
  date_of_birth date,
  facebook text,
  line text,
  telegram text,
  privacy jsonb not null default '{"phone": false, "dateOfBirth": false, "email": true, "location": true, "socials": true}'::jsonb,
  socials jsonb not null default '[]'::jsonb,
  education jsonb not null default '[]'::jsonb,
  experience jsonb not null default '[]'::jsonb,
  achievements jsonb not null default '[]'::jsonb,
  theme jsonb not null default '{}'::jsonb,
  featured_project_ids uuid[] not null default '{}',
  published boolean not null default false,
  verified boolean not null default false,
  featured boolean not null default false,
  featured_order integer,
  suspended boolean not null default false,
  suspended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index students_published_idx on public.students (published) where published;
create index students_featured_idx on public.students (featured, featured_order);

create trigger students_set_updated_at
before update on public.students
for each row execute function public.set_updated_at();

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.students(id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null,
  category text not null default 'Other',
  excerpt text not null default '',
  description text not null default '',
  tech text[] not null default '{}',
  team_name text,
  year text not null default '',
  role text not null default '',
  timeline text not null default '',
  contribution text not null default '',
  links jsonb not null default '[]'::jsonb,
  featured boolean not null default false,
  featured_order integer,
  accent text not null default '#526BFF',
  images text[] not null default '{}' check (cardinality(images) <= 8),
  visual text,
  gallery text[] not null default '{}',
  status text not null default 'draft' check (status in ('published', 'draft')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index projects_status_idx on public.projects (status);
create index projects_owner_idx on public.projects (owner_id);
create index projects_featured_idx on public.projects (featured, featured_order);

create trigger projects_set_updated_at
before update on public.projects
for each row execute function public.set_updated_at();

create table public.project_creators (
  project_id uuid not null references public.projects(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  position integer not null default 0,
  primary key (project_id, student_id)
);

create index project_creators_student_idx on public.project_creators (student_id);
