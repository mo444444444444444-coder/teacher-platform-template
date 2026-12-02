-- ملفات الكورسات (PDF وصور) خاصة: بتتفتح للمشتركين بس. وملفات تسليم الواجبات خاصة بالطالب والفريق.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
 ('materials','materials',false,20971520,array['application/pdf','image/png','image/jpeg','image/webp']),
 ('submissions','submissions',false,10485760,array['application/pdf','image/png','image/jpeg','image/webp'])
on conflict (id) do update set public=false, file_size_limit=excluded.file_size_limit, allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "materials read" on storage.objects;
drop policy if exists "materials teacher insert" on storage.objects;
drop policy if exists "materials teacher update" on storage.objects;
drop policy if exists "materials teacher delete" on storage.objects;
drop policy if exists "submissions read" on storage.objects;
drop policy if exists "submissions owner insert" on storage.objects;
drop policy if exists "submissions owner delete" on storage.objects;
create policy "materials read" on storage.objects for select to authenticated using (bucket_id='materials' and (public.is_staff() or ((storage.foldername(name))[1] ~ '^[0-9a-f-]{36}$' and public.has_access(((storage.foldername(name))[1])::uuid))));
create policy "materials teacher insert" on storage.objects for insert to authenticated with check (bucket_id='materials' and public.is_teacher());
create policy "materials teacher update" on storage.objects for update to authenticated using (bucket_id='materials' and public.is_teacher());
create policy "materials teacher delete" on storage.objects for delete to authenticated using (bucket_id='materials' and public.is_teacher());
create policy "submissions read" on storage.objects for select to authenticated using (bucket_id='submissions' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_assistant()));
create policy "submissions owner insert" on storage.objects for insert to authenticated with check (bucket_id='submissions' and (storage.foldername(name))[1]=auth.uid()::text and public.session_ok());
create policy "submissions owner delete" on storage.objects for delete to authenticated using (bucket_id='submissions' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_teacher()));
