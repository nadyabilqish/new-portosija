-- Public RPCs: reports, overview, filter options.

create or replace function public.submit_report(
  p_target_type text,
  p_target_name text,
  p_target_url text,
  p_reason text,
  p_details text,
  p_reporter text default null
)
returns public.reports
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_ip text;
  v_hash text;
  v_count integer;
  v_row public.reports;
begin
  if p_target_type not in ('portfolio', 'project') then
    raise exception 'Invalid report target.' using errcode = '22023';
  end if;
  if p_details is null or char_length(trim(p_details)) < 10 then
    raise exception 'Please describe the issue in at least 10 characters.' using errcode = '22023';
  end if;

  select split_part(
    coalesce(nullif(current_setting('request.headers', true), '')::jsonb->>'x-forwarded-for', ''),
    ',', 1
  ) into v_ip;
  v_hash := encode(
    digest(coalesce(nullif(trim(v_ip), ''), auth.uid()::text, 'anonymous'), 'sha256'),
    'hex'
  );

  select count(*) into v_count
  from public.reports r
  where r.reporter_ip_hash = v_hash and r.created_at > now() - interval '1 hour';
  if v_count >= 5 then
    raise exception 'Too many reports. Please try again later.' using errcode = '54000';
  end if;

  insert into public.reports (
    target_type, target_name, target_url, reason, details, reporter, reporter_id, reporter_ip_hash
  ) values (
    p_target_type, p_target_name, p_target_url, p_reason, trim(p_details),
    coalesce(nullif(trim(p_reporter), ''), case when auth.uid() is null then 'Anonymous visitor' else 'Signed-in visitor' end),
    auth.uid(),
    v_hash
  )
  returning * into v_row;
  return v_row;
end;
$$;

create or replace function public.platform_overview()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'totalStudents', (select count(*) from public.students),
    'areas', (
      select count(distinct lower(area))
      from public.students s, unnest(s.areas_of_interest) as area
      where not s.suspended
    ),
    'projects', (select count(*) from public.projects p where p.status = 'published'),
    'generation', '8th Generation'
  );
$$;

create or replace function public.student_filter_options()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'skills', coalesce((
      select jsonb_agg(skill order by skill)
      from (
        select distinct skill
        from public.students s, unnest(s.skills) as skill
        where s.published and not s.suspended and trim(skill) <> ''
      ) skills
    ), '[]'::jsonb),
    'areas', coalesce((
      select jsonb_agg(area order by area)
      from (
        select distinct area
        from public.students s, unnest(s.areas_of_interest) as area
        where s.published and not s.suspended and trim(area) <> ''
      ) areas
    ), '[]'::jsonb)
  );
$$;

grant execute on function public.submit_report(text, text, text, text, text, text) to anon, authenticated;
grant execute on function public.platform_overview() to anon, authenticated;
grant execute on function public.student_filter_options() to anon, authenticated;
