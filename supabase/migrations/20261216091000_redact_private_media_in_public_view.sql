-- Public views must never expose private storage paths (achievement proofs, experience files).

create or replace view public.public_students
with (security_barrier = true, security_invoker = false)
as
select
  s.id,
  s.username,
  s.name,
  s.class_name,
  s.cohort,
  s.tagline,
  s.bio,
  s.avatar_path,
  s.areas_of_interest,
  s.skills,
  s.interests,
  s.tools,
  s.languages,
  case when coalesce((s.privacy->>'location')::boolean, true) then s.location else null end as location,
  case when coalesce((s.privacy->>'email')::boolean, true) then s.email else null end as email,
  case when coalesce((s.privacy->>'phone')::boolean, false) then s.phone else null end as phone,
  case when coalesce((s.privacy->>'dateOfBirth')::boolean, false) then s.date_of_birth else null end as date_of_birth,
  case when coalesce((s.privacy->>'socials')::boolean, true) then s.facebook else null end as facebook,
  case when coalesce((s.privacy->>'socials')::boolean, true) then s.line else null end as line,
  case when coalesce((s.privacy->>'socials')::boolean, true) then s.telegram else null end as telegram,
  s.privacy,
  case when coalesce((s.privacy->>'socials')::boolean, true) then s.socials else '[]'::jsonb end as socials,
  s.education,
  coalesce((
    select jsonb_agg(
      case
        when jsonb_typeof(a) = 'object' and a ? 'attachments'
          then jsonb_set(a, '{attachments}', coalesce((
            select jsonb_agg(att)
            from jsonb_array_elements(a->'attachments') att
            where att->>'url' ~* '^https?://'
          ), '[]'::jsonb))
        else a
      end
    )
    from jsonb_array_elements(s.experience) a
  ), '[]'::jsonb) as experience,
  coalesce((
    select jsonb_agg(a - 'image')
    from jsonb_array_elements(s.achievements) a
  ), '[]'::jsonb) as achievements,
  s.featured_project_ids,
  s.published,
  s.verified,
  s.featured,
  s.featured_order,
  s.theme,
  s.created_at,
  s.updated_at
from public.students s
where s.published and not s.suspended;

create or replace view public.public_project_creators
with (security_barrier = true, security_invoker = false)
as
select
  pc.project_id,
  s.id,
  s.username,
  s.name,
  s.avatar_path,
  s.areas_of_interest,
  pc.position
from public.project_creators pc
join public.students s on s.id = pc.student_id
where not s.suspended;

revoke all on public.public_students from public, anon, authenticated;
revoke all on public.public_project_creators from public, anon, authenticated;
grant select on public.public_students to anon, authenticated;
grant select on public.public_project_creators to anon, authenticated;
