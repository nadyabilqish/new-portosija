-- Service-role RPCs for invitation registration.

create or replace function public.reserve_invitation(p_code text, p_email text)
returns public.invitations
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.invitations;
begin
  update public.invitations i
  set status = 'used', used_at = now()
  where upper(i.code) = upper(trim(p_code))
    and i.status = 'active'
    and lower(i.email) = lower(trim(p_email))
  returning * into v_row;

  if not found then
    raise exception 'That invitation code is invalid, expired, or does not match this email.' using errcode = 'P0001';
  end if;
  return v_row;
end;
$$;

-- Create a draft portfolio with the default student record.
create or replace function public.create_student_draft(
  p_user_id uuid,
  p_name text,
  p_email text
)
returns public.students
language plpgsql
security definer
set search_path = public
as $$
declare
  v_base text;
  v_username text;
  v_counter integer := 2;
  v_row public.students;
begin
  insert into public.profiles (id, role)
  values (p_user_id, 'student')
  on conflict (id) do nothing;

  v_base := coalesce(
    nullif(trim(both '-' from lower(regexp_replace(trim(p_name), '[^a-zA-Z0-9]+', '-', 'g'))), ''),
    'student'
  );
  v_username := v_base;
  while exists (select 1 from public.students s where s.username = v_username) loop
    v_username := v_base || '-' || v_counter;
    v_counter := v_counter + 1;
  end loop;

  insert into public.students (
    id, username, name, class_name, cohort, tagline, bio, avatar_path,
    areas_of_interest, skills, interests, tools, languages,
    location, email, socials, education, experience, achievements, theme
  ) values (
    p_user_id,
    v_username,
    trim(p_name),
    'X SIJA',
    '8th Generation · 2026',
    'New talent, currently writing their story.',
    'This portfolio was just created. The student can personalise this introduction, add projects, and publish when ready.',
    '',
    array['Web Development'],
    array['HTML', 'CSS', 'JavaScript'],
    array['Learning', 'Collaboration'],
    array['VS Code', 'Git', 'Figma'],
    array['TypeScript', 'JavaScript', 'PHP'],
    'Bekasi, Indonesia',
    lower(trim(p_email)),
    '[]'::jsonb,
    jsonb_build_array(
      jsonb_build_object(
        'id', v_username || '-edu-1',
        'school', 'SMK Negeri 9 Bekasi',
        'program', 'Sistem Informasi Jaringan & Aplikasi (SIJA)',
        'period', '2023 — 2026',
        'description', 'Project-based learning across software development, networking, databases, and digital product design.'
      ),
      jsonb_build_object(
        'id', v_username || '-edu-2',
        'school', 'SIJA Digital Lab',
        'program', 'Peer mentorship & studio practice',
        'period', '2024 — 2026',
        'description', 'Collaborative studio where each cohort builds and critiques real digital products.'
      )
    ),
    '[]'::jsonb,
    '[]'::jsonb,
    jsonb_build_object(
      'template', 'minimal',
      'background', '#F5F3EE',
      'text', '#1D1D1B',
      'accent', '#526BFF',
      'font', 'sans',
      'heading', 'Hello, I am just getting started.',
      'intro', 'This is a new portfolio on SIJA Nine. The student will add their projects, skills, and story here.',
      'sections', jsonb_build_array(
        jsonb_build_object('id', 'sec-hero', 'type', 'hero', 'label', 'Hero', 'visible', true),
        jsonb_build_object('id', 'sec-about', 'type', 'about', 'label', 'About', 'visible', true),
        jsonb_build_object('id', 'sec-skills', 'type', 'skills', 'label', 'Skills & interests', 'visible', true),
        jsonb_build_object('id', 'sec-projects', 'type', 'projects', 'label', 'Selected projects', 'visible', true),
        jsonb_build_object('id', 'sec-experience', 'type', 'experience', 'label', 'Experience', 'visible', true),
        jsonb_build_object('id', 'sec-achievements', 'type', 'achievements', 'label', 'Achievements', 'visible', true),
        jsonb_build_object('id', 'sec-contact', 'type', 'contact', 'label', 'Contact', 'visible', true)
      )
    )
  )
  returning * into v_row;
  return v_row;
end;
$$;

revoke all on function public.reserve_invitation(text, text) from public, anon, authenticated;
grant execute on function public.reserve_invitation(text, text) to service_role;

revoke all on function public.create_student_draft(uuid, text, text) from public, anon, authenticated;
grant execute on function public.create_student_draft(uuid, text, text) to service_role;
