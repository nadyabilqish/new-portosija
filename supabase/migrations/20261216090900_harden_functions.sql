-- Harden helper and trigger functions: fixed search_path, no public execute.

alter function public.set_updated_at() set search_path = public;
alter function public.prepare_invitation() set search_path = public;
alter function public.prepare_invitation() security definer;

revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.prepare_invitation() from public, anon, authenticated;
revoke all on function public.guard_student_update() from public, anon, authenticated;
revoke all on function public.guard_project_write() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.generate_invitation_code() from public, anon, authenticated;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
