-- Anonymous likes: one identity per item, either an auth user or a visitor id.

alter table public.likes alter column user_id drop not null;
alter table public.likes add column if not exists visitor_id text;
alter table public.likes drop constraint if exists likes_item_type_item_id_user_id_key;

create unique index if not exists likes_user_unique
  on public.likes (item_type, item_id, user_id)
  where user_id is not null;

create unique index if not exists likes_visitor_unique
  on public.likes (item_type, item_id, visitor_id)
  where visitor_id is not null;

alter table public.likes drop constraint if exists likes_identity_check;
alter table public.likes add constraint likes_identity_check check (
  (user_id is not null and visitor_id is null)
  or (user_id is null and visitor_id is not null)
);

drop function if exists public.toggle_like(text, uuid);
drop function if exists public.like_summary(uuid, uuid[]);

create or replace function public.toggle_like(
  p_item_type text,
  p_item_id uuid,
  p_visitor_id text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_visitor text := nullif(trim(p_visitor_id), '');
  v_ok boolean := false;
  v_liked boolean;
  v_total integer;
begin
  if v_uid is null then
    if v_visitor is null or v_visitor !~ '^[A-Za-z0-9-]{8,100}$' then
      raise exception 'Anonymous visitor id is required.' using errcode = '22023';
    end if;
  else
    v_visitor := null;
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
  where l.item_type = p_item_type
    and l.item_id = p_item_id
    and (
      (v_uid is not null and l.user_id = v_uid)
      or (v_uid is null and l.visitor_id = v_visitor)
    );

  if found then
    v_liked := false;
  else
    if v_uid is not null then
      insert into public.likes (item_type, item_id, user_id)
      values (p_item_type, p_item_id, v_uid);
    else
      insert into public.likes (item_type, item_id, visitor_id)
      values (p_item_type, p_item_id, v_visitor);
    end if;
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
  p_project_ids uuid[] default '{}',
  p_visitor_id text default null
)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with identity as (
    select
      auth.uid() as uid,
      case
        when auth.uid() is null then nullif(trim(p_visitor_id), '')
        else null
      end as visitor
  )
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
      p_portfolio_id is not null and exists (
        select 1 from public.likes l, identity i
        where l.item_type = 'portfolio' and l.item_id = p_portfolio_id
          and (
            (i.uid is not null and l.user_id = i.uid)
            or (i.uid is null and i.visitor is not null and l.visitor_id = i.visitor)
          )
      )
    ),
    'likedProjects', coalesce((
      select jsonb_agg(pid::text)
      from unnest(coalesce(p_project_ids, '{}'::uuid[])) as pid
      where exists (
        select 1 from public.likes l, identity i
        where l.item_type = 'project' and l.item_id = pid
          and (
            (i.uid is not null and l.user_id = i.uid)
            or (i.uid is null and i.visitor is not null and l.visitor_id = i.visitor)
          )
      )
    ), '[]'::jsonb)
  );
$$;

revoke all on function public.toggle_like(text, uuid, text) from public;
grant execute on function public.toggle_like(text, uuid, text) to anon, authenticated;
grant execute on function public.like_summary(uuid, uuid[], text) to anon, authenticated;
