-- Public RPCs: likes, leaderboard.

create or replace function public.toggle_like(p_item_type text, p_item_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_ok boolean := false;
  v_liked boolean;
  v_total integer;
begin
  if v_uid is null then
    raise exception 'Sign in to like this work.' using errcode = '42501';
  end if;
  if p_item_type = 'portfolio' then
    select exists (
      select 1 from public.students s
      where s.id = p_item_id and s.published and not s.suspended
    ) into v_ok;
  elsif p_item_type = 'project' then
    select exists (
      select 1 from public.projects p
      where p.id = p_item_id and p.status = 'published'
    ) into v_ok;
  end if;
  if not coalesce(v_ok, false) then
    raise exception 'Item not found.' using errcode = 'P0002';
  end if;

  delete from public.likes l
  where l.item_type = p_item_type and l.item_id = p_item_id and l.user_id = v_uid;
  if found then
    v_liked := false;
  else
    insert into public.likes (item_type, item_id, user_id)
    values (p_item_type, p_item_id, v_uid)
    on conflict (item_type, item_id, user_id) do nothing;
    v_liked := true;
  end if;

  select count(*) into v_total
  from public.likes l
  where l.item_type = p_item_type and l.item_id = p_item_id;
  return jsonb_build_object('liked', v_liked, 'total', v_total);
end;
$$;

create or replace function public.like_summary(
  p_portfolio_id uuid default null,
  p_project_ids uuid[] default '{}'
)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'portfolio', coalesce((
      select count(*) from public.likes l
      where l.item_type = 'portfolio' and p_portfolio_id is not null and l.item_id = p_portfolio_id
    ), 0),
    'projects', coalesce((
      select jsonb_object_agg(pid::text, cnt)
      from (
        select pid, (
          select count(*) from public.likes l
          where l.item_type = 'project' and l.item_id = pid
        ) as cnt
        from unnest(coalesce(p_project_ids, '{}'::uuid[])) as pid
      ) counted
    ), '{}'::jsonb),
    'likedPortfolio', (
      auth.uid() is not null and p_portfolio_id is not null and exists (
        select 1 from public.likes l
        where l.item_type = 'portfolio' and l.item_id = p_portfolio_id and l.user_id = auth.uid()
      )
    ),
    'likedProjects', coalesce((
      select jsonb_agg(pid::text)
      from unnest(coalesce(p_project_ids, '{}'::uuid[])) as pid
      where auth.uid() is not null and exists (
        select 1 from public.likes l
        where l.item_type = 'project' and l.item_id = pid and l.user_id = auth.uid()
      )
    ), '[]'::jsonb)
  );
$$;

create or replace function public.leaderboard()
returns table (
  student_id uuid,
  username text,
  name text,
  avatar text,
  areas text[],
  portfolio_likes bigint,
  project_likes bigint,
  total_likes bigint
)
language sql
stable
security definer
set search_path = public
as $$
  with published_students as (
    select s.id, s.username, s.name, s.avatar_path, s.areas_of_interest
    from public.students s
    where s.published and not s.suspended
  ),
  portfolio_counts as (
    select l.item_id, count(*) as c
    from public.likes l
    where l.item_type = 'portfolio'
    group by l.item_id
  ),
  project_counts as (
    select pc.student_id, count(*) as c
    from public.likes l
    join public.projects p on p.id = l.item_id and p.status = 'published'
    join public.project_creators pc on pc.project_id = p.id
    where l.item_type = 'project'
    group by pc.student_id
  )
  select
    ps.id,
    ps.username,
    ps.name,
    ps.avatar_path,
    ps.areas_of_interest,
    coalesce(pc.c, 0),
    coalesce(prc.c, 0),
    coalesce(pc.c, 0) + coalesce(prc.c, 0)
  from published_students ps
  left join portfolio_counts pc on pc.item_id = ps.id
  left join project_counts prc on prc.student_id = ps.id
  order by 8 desc, 7 desc, ps.name asc;
$$;

revoke all on function public.toggle_like(text, uuid) from public, anon;
grant execute on function public.toggle_like(text, uuid) to authenticated;
grant execute on function public.like_summary(uuid, uuid[]) to anon, authenticated;
grant execute on function public.leaderboard() to anon, authenticated;
