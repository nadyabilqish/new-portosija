-- Admin RPCs: stats and featured order.

create or replace function public.admin_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Admin only.' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'totalStudents', (select count(*) from public.students),
    'publishedPortfolios', (select count(*) from public.students s where s.published and not s.suspended),
    'totalProjects', (select count(*) from public.projects),
    'openReports', (select count(*) from public.reports r where r.status = 'open'),
    'activeInvitations', (select count(*) from public.invitations i where i.status = 'active'),
    'featuredProjects', (select count(*) from public.projects p where p.featured and p.status = 'published')
  );
end;
$$;

create or replace function public.move_featured_student(p_id uuid, p_direction integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  ids uuid[];
  swapped uuid[];
  i integer;
  j integer;
  k integer;
begin
  if not public.is_admin() then
    raise exception 'Admin only.' using errcode = '42501';
  end if;
  if p_direction not in (-1, 1) then
    raise exception 'Invalid direction.' using errcode = '22023';
  end if;

  select array_agg(s.id order by s.featured_order nulls last, s.name)
  into ids
  from public.students s
  where s.featured;

  if ids is null then
    return;
  end if;
  i := array_position(ids, p_id);
  if i is null then
    return;
  end if;
  j := i + p_direction;
  if j < 1 or j > array_length(ids, 1) then
    return;
  end if;

  swapped := ids;
  swapped[i] := ids[j];
  swapped[j] := ids[i];
  for k in 1..array_length(swapped, 1) loop
    update public.students s
    set featured_order = k
    where s.id = swapped[k] and s.featured_order is distinct from k;
  end loop;
end;
$$;

revoke all on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;

revoke all on function public.move_featured_student(uuid, integer) from public, anon;
grant execute on function public.move_featured_student(uuid, integer) to authenticated;
