-- Storage buckets and object policies.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 2097152, array['image/png', 'image/jpeg', 'image/webp', 'image/avif']),
  ('project-images', 'project-images', true, 5242880, array['image/png', 'image/jpeg', 'image/webp', 'image/avif']),
  ('achievement-proofs', 'achievement-proofs', false, 5242880, array['image/png', 'image/jpeg', 'image/webp', 'image/avif']),
  ('experience-attachments', 'experience-attachments', false, 10485760, array['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'application/pdf'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Anyone can read public buckets.
create policy "storage public read avatars and project images"
on storage.objects
for select
to anon, authenticated
using (bucket_id in ('avatars', 'project-images'));

-- Private buckets: owner or admin can read.
create policy "storage private read owner or admin"
on storage.objects
for select
to authenticated
using (
  bucket_id in ('achievement-proofs', 'experience-attachments')
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_admin()
  )
);

-- Any signed-in user can upload into their own folder in any of the four buckets.
create policy "storage owner insert"
on storage.objects
for insert
to authenticated
with check (
  bucket_id in ('avatars', 'project-images', 'achievement-proofs', 'experience-attachments')
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "storage owner update"
on storage.objects
for update
to authenticated
using (
  bucket_id in ('avatars', 'project-images', 'achievement-proofs', 'experience-attachments')
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id in ('avatars', 'project-images', 'achievement-proofs', 'experience-attachments')
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "storage owner delete"
on storage.objects
for delete
to authenticated
using (
  bucket_id in ('avatars', 'project-images', 'achievement-proofs', 'experience-attachments')
  and (storage.foldername(name))[1] = auth.uid()::text
);
