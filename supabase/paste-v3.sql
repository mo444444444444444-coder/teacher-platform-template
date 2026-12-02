-- الجزء الثالث: حضور وغياب، شهادات بكود تحقق، متجر، إحصائيات، وملفات (PDF وتسليم واجبات).
-- بيتشغل بعد schema-v2.sql. آمن لإعادة التشغيل. لو أعدت تشغيل schema-v2.sql لازم تعيد تشغيل الملف ده بعده.

alter table lessons add column if not exists file_path text default '';
alter table submissions add column if not exists file_path text default '';

-- ========== الحضور ==========
create table if not exists attendance(id uuid primary key default gen_random_uuid(), course_id uuid references courses on delete cascade, student_id uuid references profiles on delete cascade, day date not null, status text not null check (status in ('present','late','absent')), note text default '', unique(course_id,student_id,day));
alter table attendance enable row level security;
drop policy if exists p_att3_r on attendance;
create policy p_att3_r on attendance for select using (student_id=auth.uid() or is_assistant());

create or replace function mark_attendance(p_course uuid, p_day date, p_marks jsonb) returns int language plpgsql security definer set search_path=public as $$
declare m jsonb; n int:=0;
begin
  if not is_assistant() then raise exception 'مش مسموح'; end if;
  if p_day is null or p_day>current_date+1 then raise exception 'تاريخ غير صالح'; end if;
  for m in select * from jsonb_array_elements(coalesce(p_marks,'[]'::jsonb)) loop
    if (m->>'status') not in ('present','late','absent') then continue; end if;
    insert into attendance(course_id,student_id,day,status,note) values(p_course,(m->>'student_id')::uuid,p_day,m->>'status',left(coalesce(m->>'note',''),120))
    on conflict(course_id,student_id,day) do update set status=excluded.status, note=excluded.note;
    n:=n+1;
  end loop;
  return n;
end $$;
create or replace function attendance_sheet(p_course uuid, p_day date) returns jsonb language plpgsql stable security definer set search_path=public as $$
begin
  if not is_assistant() then raise exception 'مش مسموح'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('student_id',p.id,'name',p.name,'phone',p.phone,'status',a.status,'note',coalesce(a.note,'')) order by p.name),'[]')
    from profiles p join enrollments e on e.student_id=p.id and e.course_id=p_course and (e.expires_at is null or e.expires_at>now())
    left join attendance a on a.student_id=p.id and a.course_id=p_course and a.day=p_day where p.is_teacher=false);
end $$;
create or replace function attendance_summary(p_course uuid) returns jsonb language plpgsql stable security definer set search_path=public as $$
begin
  if not is_assistant() then raise exception 'مش مسموح'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('student_id',p.id,'name',p.name,'present',x.pr,'late',x.lt,'absent',x.ab) order by p.name),'[]')
    from profiles p join (select student_id, count(*) filter (where status='present') pr, count(*) filter (where status='late') lt, count(*) filter (where status='absent') ab from attendance where course_id=p_course group by student_id) x on x.student_id=p.id);
end $$;

-- ========== الشهادات ==========
create table if not exists certificates(code text primary key, student_id uuid references profiles on delete cascade, course_id uuid references courses on delete cascade, issued_at timestamptz default now(), unique(student_id,course_id));
alter table certificates enable row level security;
drop policy if exists p_cert_r on certificates;
create policy p_cert_r on certificates for select using (student_id=auth.uid() or is_assistant());
create or replace function issue_certificate(p_course uuid) returns text language plpgsql security definer set search_path=public as $$
declare total int; done int; c text;
begin
  if auth.uid() is null then raise exception 'سجل دخول الأول'; end if;
  if not has_access(p_course) then raise exception 'لازم تفعّل الكورس الأول'; end if;
  select code into c from certificates where student_id=auth.uid() and course_id=p_course;
  if found then return c; end if;
  select count(*) into total from lessons where course_id=p_course;
  select count(*) into done from progress pr join lessons l on l.id=pr.lesson_id where pr.student_id=auth.uid() and l.course_id=p_course;
  if total=0 or done<total then raise exception 'لازم تخلص كل الدروس الأول'; end if;
  c:='C-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,12));
  insert into certificates(code,student_id,course_id) values(c,auth.uid(),p_course);
  return c;
end $$;
create or replace function verify_certificate(p_code text) returns jsonb language plpgsql stable security definer set search_path=public as $$
declare r jsonb;
begin
  select jsonb_build_object('name',p.name,'course',co.title,'issued_at',(extract(epoch from c.issued_at)*1000)::bigint,'code',c.code) into r
    from certificates c join profiles p on p.id=c.student_id join courses co on co.id=c.course_id where c.code=upper(trim(coalesce(p_code,'')));
  return r;
end $$;

-- ========== المتجر (طلب يدوي، التسليم والدفع بينك وبين الطالب) ==========
create table if not exists products(id uuid primary key default gen_random_uuid(), title text not null, descr text default '', price text default '', image text default '', active boolean not null default true, ord int default 0, created_at timestamptz default now());
create table if not exists orders(id uuid primary key default gen_random_uuid(), student_id uuid references profiles on delete cascade, product_id uuid references products on delete cascade, phone text default '', address text default '', note text default '', status text not null default 'new' check (status in ('new','confirmed','delivered','cancelled')), created_at timestamptz default now());
alter table products enable row level security; alter table orders enable row level security;
drop policy if exists p_prod_r on products; drop policy if exists p_prod_w on products; drop policy if exists p_ord_r on orders;
create policy p_prod_r on products for select using (active or is_teacher());
create policy p_prod_w on products for all using (is_teacher()) with check (is_teacher());
create policy p_ord_r on orders for select using (student_id=auth.uid() or is_assistant());
create or replace function place_order(p_product uuid, p_phone text, p_address text, p_note text) returns uuid language plpgsql security definer set search_path=public as $$
declare n int; id uuid;
begin
  if auth.uid() is null then raise exception 'سجل دخول الأول'; end if;
  if not exists(select 1 from products where products.id=p_product and active) then raise exception 'المنتج مش متاح'; end if;
  if length(regexp_replace(coalesce(p_phone,''),'\D','','g'))<10 then raise exception 'اكتب رقم موبايل صحيح'; end if;
  select count(*) into n from orders where student_id=auth.uid() and created_at>now()-interval '1 day';
  if n>=5 then raise exception 'طلبات كتير النهاردة'; end if;
  insert into orders(student_id,product_id,phone,address,note) values(auth.uid(),p_product,left(p_phone,20),left(coalesce(p_address,''),200),left(coalesce(p_note,''),200)) returning orders.id into id;
  return id;
end $$;
create or replace function staff_orders() returns jsonb language plpgsql stable security definer set search_path=public as $$
begin
  if not is_assistant() then raise exception 'مش مسموح'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id',o.id,'student',p.name,'product',pr.title,'price',pr.price,'phone',o.phone,'address',o.address,'note',o.note,'status',o.status,'at',(extract(epoch from o.created_at)*1000)::bigint) order by o.created_at desc),'[]')
    from orders o join profiles p on p.id=o.student_id join products pr on pr.id=o.product_id);
end $$;
create or replace function set_order_status(p_id uuid, p_status text) returns void language plpgsql security definer set search_path=public as $$
begin
  if not is_assistant() then raise exception 'مش مسموح'; end if;
  if p_status not in ('new','confirmed','delivered','cancelled') then raise exception 'حالة غير صالحة'; end if;
  update orders set status=p_status where id=p_id;
end $$;

-- ========== الإحصائيات ==========
create or replace function staff_analytics() returns jsonb language plpgsql stable security definer set search_path=public as $$
declare r jsonb;
begin
  if not is_assistant() then raise exception 'مش مسموح'; end if;
  select jsonb_build_object(
    'students',(select count(*) from profiles p where p.is_teacher=false and not exists(select 1 from staff s where s.user_id=p.id)),
    'new_7d',(select count(*) from profiles p where p.is_teacher=false and p.created_at>now()-interval '7 days'),
    'active_7d',(select count(distinct student_id) from activity where at>now()-interval '7 days'),
    'pending_payments',(select count(*) from payment_requests where status='pending'),
    'new_orders',(select count(*) from orders where status='new'),
    'courses',(select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'title',c.title,'enrolled',(select count(*) from enrollments e where e.course_id=c.id and (e.expires_at is null or e.expires_at>now())),'lessons',(select count(*) from lessons l where l.course_id=c.id)) order by c.ord,c.title),'[]') from courses c),
    'lessons',(select coalesce(jsonb_agg(x),'[]') from (select jsonb_build_object('id',l.id,'title',l.title,'course',c.title,'views',(select count(*) from activity a where a.lesson_id=l.id),'done',(select count(*) from progress pr where pr.lesson_id=l.id)) x from lessons l join courses c on c.id=l.course_id order by (select count(*) from activity a where a.lesson_id=l.id) desc limit 10) t),
    'quizzes',(select coalesce(jsonb_agg(x),'[]') from (select jsonb_build_object('id',z.id,'title',z.title,'attempts',count(a.id),'avg',coalesce(round(avg(100.0*a.score/greatest(a.total,1))),0)) x from quizzes z left join attempts a on a.quiz_id=z.id group by z.id,z.title order by count(a.id) desc limit 10) t),
    'at_risk',(select coalesce(jsonb_agg(x),'[]') from (select jsonb_build_object('id',p.id,'name',p.name,'phone',p.phone,'last',(select (extract(epoch from max(a.at))*1000)::bigint from activity a where a.student_id=p.id)) x from profiles p where p.is_teacher=false and exists(select 1 from enrollments e where e.student_id=p.id and (e.expires_at is null or e.expires_at>now())) and not exists(select 1 from activity a where a.student_id=p.id and a.at>now()-interval '14 days') order by p.name limit 30) t),
    'top',(select coalesce(jsonb_agg(x),'[]') from (select jsonb_build_object('name',q.name,'points',q.pts) x from (select p.name,(select count(*) from progress pr where pr.student_id=p.id)*10+coalesce((select sum(100*a.score/greatest(a.total,1)) from attempts a where a.student_id=p.id),0) pts from profiles p where p.is_teacher=false) q order by q.pts desc limit 5) t)
  ) into r;
  return r;
end $$;

-- ========== الصلاحيات ==========
grant select on products to anon;
grant select on attendance, certificates, orders, products to authenticated;
grant insert, update, delete on products to authenticated;
revoke insert, update, delete on attendance, certificates, orders from authenticated;
revoke all on function mark_attendance(uuid,date,jsonb), attendance_sheet(uuid,date), attendance_summary(uuid), issue_certificate(uuid), verify_certificate(text), place_order(uuid,text,text,text), staff_orders(), set_order_status(uuid,text), staff_analytics() from public;
grant execute on function verify_certificate(text) to anon, authenticated;
grant execute on function mark_attendance(uuid,date,jsonb), attendance_sheet(uuid,date), attendance_summary(uuid), issue_certificate(uuid), place_order(uuid,text,text,text), staff_orders(), set_order_status(uuid,text), staff_analytics() to authenticated;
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
-- الجزء الرابع: ترقية المدرس تلقائيا. رقم المدرس بيتسجل مرة واحدة في الإعداد، وأول حساب يتسجل بنفس الرقم بيبقى مدرس (من غير سطر SQL تاني).
create table if not exists owner_claim(phone text primary key);
alter table owner_claim enable row level security;
revoke all on owner_claim from anon, authenticated;
create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
declare ph text; claimed boolean:=false;
begin
  ph:=left(regexp_replace(coalesce(new.raw_user_meta_data->>'phone',''),'\D','','g'),15);
  if ph<>'' then
    delete from owner_claim where phone=ph returning true into claimed;
  end if;
  insert into profiles(id,name,phone,is_teacher,parent_token)
  values(new.id, left(coalesce(nullif(new.raw_user_meta_data->>'name',''),'طالب'),80), ph, coalesce(claimed,false), replace(gen_random_uuid()::text,'-',''))
  on conflict (id) do update set name=excluded.name, phone=excluded.phone, is_teacher=profiles.is_teacher or coalesce(claimed,false);
  return new;
end $$;
drop trigger if exists zz_academy_new_user on auth.users;
create trigger zz_academy_new_user after insert on auth.users for each row execute function handle_new_user();
