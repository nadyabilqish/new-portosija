-- Views that hide private fields from public responses.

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
  s.experience,
  s.achievements,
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

create or replace view public.public_projects
with (security_barrier = true, security_invoker = false)
as
select
  p.id,
  p.title,
  p.slug,
  p.category,
  p.excerpt,
  p.description,
  p.tech,
  p.team_name,
  p.year,
  p.role,
  p.timeline,
  p.contribution,
  p.links,
  p.featured,
  p.featured_order,
  p.accent,
  p.images,
  p.visual,
  p.gallery,
  p.status,
  p.created_at,
  p.updated_at,
  coalesce(
    array_agg(pc.student_id order by pc.position) filter (where pc.student_id is not null),
    '{}'
  ) as creator_ids
from public.projects p
left join public.project_creators pc on pc.project_id = p.id
where p.status = 'published'
group by p.id;

create or replace view public.public_project_creators
with (security_barrier = true, security_invoker = false)
as
select
  pc.project_id,
  s.id,
  s.username,
  s.name,
  s.avatar_path,
  s.areas_of_interest
from public.project_creators pc
join public.students s on s.id = pc.student_id
where not s.suspended;
