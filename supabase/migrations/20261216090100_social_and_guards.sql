-- Social, invitations, reports, and write guards.

create table public.likes (
  id uuid primary key default gen_random_uuid(),
  item_type text not null check (item_type in ('portfolio', 'project')),
  item_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (item_type, item_id, user_id)
);

create index likes_item_idx on public.likes (item_type, item_id);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  email text not null,
  status text not null default 'active' check (status in ('active', 'used', 'revoked')),
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  used_by uuid references auth.users(id) on delete set null,
  used_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index invitations_status_idx on public.invitations (status);

create trigger invitations_set_updated_at
before update on public.invitations
for each row execute function public.set_updated_at();

create or replace function public.generate_invitation_code()
returns text
language plpgsql
set search_path = public, extensions
as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result text := '';
  i integer;
begin
  for i in 1..6 loop
    result := result || substr(alphabet, 1 + (get_byte(gen_random_bytes(1), 0) % length(alphabet)), 1);
  end loop;
  return 'SIJA-2026-' || result;
end;
$$;

create or replace function public.prepare_invitation()
returns trigger
language plpgsql
as $$
begin
  if new.code is null or trim(new.code) = '' then
    new.code := public.generate_invitation_code();
  end if;
  new.email := lower(trim(new.email));
  return new;
end;
$$;

create trigger invitations_prepare
before insert on public.invitations
for each row execute function public.prepare_invitation();

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('portfolio', 'project')),
  target_name text not null,
  target_url text not null,
  reason text not null,
  details text not null check (char_length(details) between 10 and 4000),
  reporter text not null default 'Anonymous visitor',
  reporter_id uuid references auth.users(id) on delete set null,
  reporter_ip_hash text,
  created_at timestamptz not null default now(),
  status text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  resolved_by uuid references auth.users(id) on delete set null,
  resolved_at timestamptz
);

create index reports_created_idx on public.reports (created_at desc);
create index reports_ip_idx on public.reports (reporter_ip_hash, created_at desc);

-- Non-admin students cannot change protected student fields.
create or replace function public.guard_student_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;
  if new.id <> old.id
    or new.username <> old.username
    or new.verified <> old.verified
    or new.featured <> old.featured
    or new.featured_order is distinct from old.featured_order
    or new.suspended <> old.suspended
    or new.suspended_at is distinct from old.suspended_at
  then
    raise exception 'You are not allowed to change protected profile fields.' using errcode = '42501';
  end if;
  if old.suspended and new.published then
    raise exception 'A suspended profile cannot be published.' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger students_guard_update
before update on public.students
for each row execute function public.guard_student_update();

-- Non-admin students cannot set featured fields or publish while suspended.
create or replace function public.guard_project_write()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;
  if tg_op = 'UPDATE' then
    if new.featured <> old.featured
      or new.featured_order is distinct from old.featured_order
      or new.owner_id <> old.owner_id
    then
      raise exception 'You are not allowed to change protected project fields.' using errcode = '42501';
    end if;
  else
    if new.featured or new.featured_order is not null then
      raise exception 'You are not allowed to change protected project fields.' using errcode = '42501';
    end if;
  end if;
  if new.status = 'published' and exists (
    select 1 from public.students s where s.id = auth.uid() and s.suspended
  ) then
    raise exception 'A suspended student cannot publish projects.' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger projects_guard_write
before insert or update on public.projects
for each row execute function public.guard_project_write();
