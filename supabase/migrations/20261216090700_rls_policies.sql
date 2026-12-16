-- Row Level Security policies and view grants.

alter table public.profiles enable row level security;
alter table public.students enable row level security;
alter table public.projects enable row level security;
alter table public.project_creators enable row level security;
alter table public.likes enable row level security;
alter table public.invitations enable row level security;
alter table public.reports enable row level security;

-- profiles: own row or admin; only admin can change roles.
create policy profiles_select on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

create policy profiles_admin_update on public.profiles
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy profiles_admin_delete on public.profiles
  for delete to authenticated
  using (public.is_admin());

-- students: students read/update only their own row; admin reads/updates all.
-- Public reads go through public.public_students view.
create policy students_select on public.students
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

create policy students_update on public.students
  for update to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

create policy students_admin_delete on public.students
  for delete to authenticated
  using (public.is_admin());

-- projects: published readable by signed-in users; owners see their drafts.
create policy projects_select on public.projects
  for select to authenticated
  using (status = 'published' or owner_id = auth.uid() or public.is_admin());

create policy projects_insert on public.projects
  for insert to authenticated
  with check (owner_id = auth.uid() or public.is_admin());

create policy projects_update on public.projects
  for update to authenticated
  using (owner_id = auth.uid() or public.is_admin())
  with check (owner_id = auth.uid() or public.is_admin());

create policy projects_delete on public.projects
  for delete to authenticated
  using (owner_id = auth.uid() or public.is_admin());

-- project_creators: owners manage their project's creators; students may add themselves.
create policy project_creators_select on public.project_creators
  for select to authenticated
  using (true);

create policy project_creators_insert on public.project_creators
  for insert to authenticated
  with check (
    public.is_admin()
    or (
      student_id = auth.uid()
      and exists (
        select 1 from public.projects p
        where p.id = project_id and p.owner_id = auth.uid()
      )
    )
  );

create policy project_creators_update on public.project_creators
  for update to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = auth.uid()
    )
  );

create policy project_creators_delete on public.project_creators
  for delete to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = auth.uid()
    )
  );

-- invitations: admin only.
create policy invitations_admin_all on public.invitations
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- reports: admin can read and moderate; inserts go through submit_report RPC.
create policy reports_admin_select on public.reports
  for select to authenticated
  using (public.is_admin());

create policy reports_admin_update on public.reports
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy reports_admin_delete on public.reports
  for delete to authenticated
  using (public.is_admin());

-- likes has no direct client policies; only toggle_like/like_summary RPCs touch it.
revoke all on public.likes from anon, authenticated;
revoke all on public.reports from anon;
revoke all on public.invitations from anon;

-- Public views are read-only for anon and authenticated.
revoke all on public.public_students from public, anon, authenticated;
revoke all on public.public_projects from public, anon, authenticated;
revoke all on public.public_project_creators from public, anon, authenticated;
grant select on public.public_students to anon, authenticated;
grant select on public.public_projects to anon, authenticated;
grant select on public.public_project_creators to anon, authenticated;
