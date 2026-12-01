-- رفع صور اللوجو والمدرس من الجهاز (ملف منفصل، شغّله مرة واحدة بعد schema.sql)
-- بيعمل bucket عام للقراءة اسمه branding، والكتابة والحذف للمالك (حساب المدرس) بس. الحد 3 ميجا، صور بس.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('branding','branding',true,3145728,array['image/png','image/jpeg','image/webp'])
on conflict (id) do update set public=true, file_size_limit=excluded.file_size_limit, allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "branding read" on storage.objects;
drop policy if exists "branding owner insert" on storage.objects;
drop policy if exists "branding owner update" on storage.objects;
drop policy if exists "branding owner delete" on storage.objects;
create policy "branding read" on storage.objects for select using (bucket_id='branding');
create policy "branding owner insert" on storage.objects for insert to authenticated with check (bucket_id='branding' and public.is_teacher());
create policy "branding owner update" on storage.objects for update to authenticated using (bucket_id='branding' and public.is_teacher());
create policy "branding owner delete" on storage.objects for delete to authenticated using (bucket_id='branding' and public.is_teacher());
