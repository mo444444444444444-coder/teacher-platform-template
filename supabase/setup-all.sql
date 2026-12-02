-- ملف التركيب الكامل (ملف واحد). الصقه كله في SQL Editor واضغط Run.
-- مخطط قاعدة البيانات (Supabase Free). شغّله مرة واحدة من SQL Editor.
-- آمن لإعادة التشغيل أكتر من مرة، وبيشتغل حتى لو في جدول profiles قديم من قالب سوبابيز.

create table if not exists profiles(
  id uuid primary key references auth.users on delete cascade,
  name text not null, phone text unique, is_teacher boolean not null default false,
  parent_token text not null default replace(gen_random_uuid()::text,'-',''),
  created_at timestamptz default now());
-- لو جدول profiles كان موجود من قبل (مثلاً من قالب سوبابيز) نضيف الأعمدة الناقصة
alter table profiles add column if not exists name text not null default '';
alter table profiles add column if not exists phone text;
alter table profiles add column if not exists is_teacher boolean not null default false;
alter table profiles add column if not exists parent_token text not null default replace(gen_random_uuid()::text,'-','');
alter table profiles add column if not exists created_at timestamptz default now();
alter table profiles alter column parent_token set default replace(gen_random_uuid()::text,'-','');
create unique index if not exists profiles_phone_key on profiles(phone);
-- نمسح أي سياسات قديمة على جداولنا علشان ما يفضلش سياسة تسمح بحاجة غير مقصودة
do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies where schemaname='public' loop
    execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;
create table if not exists courses(id uuid primary key default gen_random_uuid(), title text not null, descr text default '', grade text, subject text, price text default '', old_price text default '', month text default '', starts date, is_free boolean default false, ord int default 0);
create table if not exists lessons(id uuid primary key default gen_random_uuid(), course_id uuid references courses on delete cascade, title text not null, video text default '', pdf_url text default '', notes text default '', ord int default 0, free boolean default false);
create table if not exists quizzes(id uuid primary key default gen_random_uuid(), course_id uuid references courses on delete cascade, lesson_id uuid references lessons on delete set null, title text not null, minutes int default 0, opens_at text, closes_at text, questions jsonb not null default '[]');
create table if not exists codes(code text primary key, course_id uuid references courses on delete cascade, used_by uuid references profiles, used_at timestamptz, created_at timestamptz default now());
create table if not exists enrollments(student_id uuid references profiles on delete cascade, course_id uuid references courses on delete cascade, primary key(student_id,course_id));
create table if not exists progress(student_id uuid references profiles on delete cascade, lesson_id uuid references lessons on delete cascade, at timestamptz default now(), primary key(student_id,lesson_id));
create table if not exists attempts(id uuid primary key default gen_random_uuid(), student_id uuid references profiles on delete cascade, quiz_id uuid references quizzes on delete cascade, score int, total int, at timestamptz default now());
create table if not exists questions(id uuid primary key default gen_random_uuid(), student_id uuid references profiles on delete cascade, lesson_id uuid references lessons on delete cascade, text text, answer text default '', at timestamptz default now());
create table if not exists announcements(id uuid primary key default gen_random_uuid(), text text, link text default '', at timestamptz default now());
create table if not exists homework(id uuid primary key default gen_random_uuid(), course_id uuid references courses on delete cascade, title text, descr text, due text, at timestamptz default now());
create table if not exists submissions(id uuid primary key default gen_random_uuid(), student_id uuid references profiles on delete cascade, homework_id uuid references homework on delete cascade, text text, grade text default '', comment text default '', at timestamptz default now(), unique(student_id,homework_id));
create table if not exists activity(id bigserial primary key, student_id uuid references profiles on delete cascade, lesson_id uuid references lessons on delete cascade, at timestamptz default now());
create table if not exists settings(id int primary key default 1 check(id=1), data jsonb not null default '{}');
insert into settings(id) values(1) on conflict do nothing;

create or replace function is_teacher() returns boolean language plpgsql stable security definer set search_path=public as
$$ begin return coalesce((select p.is_teacher from public.profiles p where p.id=auth.uid()),false); end $$;

-- تقرير ولي الأمر بدون تسجيل دخول (بالتوكن فقط)
create or replace function parent_report(p_token text) returns jsonb language sql security definer set search_path=public as $$
  select jsonb_build_object('student',jsonb_build_object('name',p.name),
   'enrollments',(select coalesce(jsonb_agg(jsonb_build_object('course_id',course_id)),'[]') from enrollments where student_id=p.id),
   'progress',(select coalesce(jsonb_agg(jsonb_build_object('lesson_id',lesson_id)),'[]') from progress where student_id=p.id),
   'attempts',(select coalesce(jsonb_agg(jsonb_build_object('quiz_id',quiz_id,'score',score,'total',total,'at',(extract(epoch from at)*1000)::bigint)),'[]') from attempts where student_id=p.id),
   'activity',(select coalesce(jsonb_agg(jsonb_build_object('at',(extract(epoch from at)*1000)::bigint)),'[]') from activity where student_id=p.id),
   'submissions',(select coalesce(jsonb_agg(jsonb_build_object('hw',h.title,'grade',sb.grade)),'[]') from submissions sb join homework h on h.id=sb.homework_id where sb.student_id=p.id),
   'courses',(select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'title',c.title)),'[]') from courses c where c.id in (select course_id from enrollments where student_id=p.id)),
   'lessons',(select coalesce(jsonb_agg(jsonb_build_object('id',l.id,'course_id',l.course_id)),'[]') from lessons l where l.course_id in (select course_id from enrollments where student_id=p.id)),
   'quizzes',(select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'title',q.title)),'[]') from quizzes q where q.course_id in (select course_id from enrollments where student_id=p.id)))
  from profiles p where p.parent_token=p_token $$;

alter table profiles enable row level security; alter table courses enable row level security; alter table lessons enable row level security;
alter table quizzes enable row level security; alter table codes enable row level security; alter table enrollments enable row level security;
alter table progress enable row level security; alter table attempts enable row level security; alter table questions enable row level security;
alter table announcements enable row level security; alter table homework enable row level security; alter table submissions enable row level security;
alter table activity enable row level security; alter table settings enable row level security;

create policy p_prof_self on profiles for select using (id=auth.uid() or is_teacher());
-- لا توجد سياسة insert/update على profiles: الإنشاء بالـ trigger فقط، فلا يقدر أي مستخدم يرقّي نفسه لمدرس.
create policy p_courses_r on courses for select using (true);
create policy p_courses_w on courses for all using (is_teacher()) with check (is_teacher());
create policy p_lessons_r on lessons for select using (free or is_teacher() or exists(select 1 from enrollments e where e.student_id=auth.uid() and e.course_id=lessons.course_id) or exists(select 1 from courses c where c.id=lessons.course_id and c.is_free and auth.uid() is not null));
create policy p_lessons_w on lessons for all using (is_teacher()) with check (is_teacher());
create policy p_quiz_r on quizzes for select using (is_teacher() or exists(select 1 from enrollments e where e.student_id=auth.uid() and e.course_id=quizzes.course_id) or exists(select 1 from courses c where c.id=quizzes.course_id and c.is_free and auth.uid() is not null));
create policy p_quiz_w on quizzes for all using (is_teacher()) with check (is_teacher());
create policy p_codes_t on codes for all using (is_teacher()) with check (is_teacher());
create policy p_enr_r on enrollments for select using (student_id=auth.uid() or is_teacher());
create policy p_prog_r on progress for select using (student_id=auth.uid() or is_teacher());
create policy p_prog_w on progress for insert with check (student_id=auth.uid());
create policy p_prog_d on progress for delete using (student_id=auth.uid());
create policy p_att_r on attempts for select using (student_id=auth.uid() or is_teacher());
create policy p_att_w on attempts for insert with check (student_id=auth.uid());
create policy p_q_r on questions for select using (student_id=auth.uid() or is_teacher());
create policy p_q_w on questions for insert with check (student_id=auth.uid());
create policy p_q_t on questions for update using (is_teacher());
create policy p_ann_r on announcements for select using (true);
create policy p_ann_w on announcements for all using (is_teacher()) with check (is_teacher());
create policy p_hw_r on homework for select using (true);
create policy p_hw_w on homework for all using (is_teacher()) with check (is_teacher());
create policy p_sub_r on submissions for select using (student_id=auth.uid() or is_teacher());
create policy p_sub_w on submissions for insert with check (student_id=auth.uid());
create policy p_sub_u on submissions for update using (student_id=auth.uid() or is_teacher());
create policy p_act_w on activity for insert with check (student_id=auth.uid());
create policy p_act_r on activity for select using (student_id=auth.uid() or is_teacher());
create policy p_set_r on settings for select using (true);
create policy p_set_w on settings for update using (is_teacher());
-- بعد إنشاء حساب المدرس: update profiles set is_teacher=true where phone='01xxxxxxxxx';

-- إنشاء الملف الشخصي بالـ trigger (is_teacher دايماً false، والتوكن بيتولد في السيرفر)
create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into profiles(id,name,phone,is_teacher,parent_token)
  values(new.id, left(coalesce(new.raw_user_meta_data->>'name','طالب'),80), left(regexp_replace(coalesce(new.raw_user_meta_data->>'phone',''),'\D','','g'),15), false, replace(gen_random_uuid()::text,'-',''))
  on conflict do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

-- تغيير لينك ولي الأمر (لو اتسرّب)
create or replace function rotate_parent_token() returns text language plpgsql security definer set search_path=public as $$
declare t text := replace(gen_random_uuid()::text,'-','');
begin update profiles set parent_token=t where id=auth.uid(); return t; end $$;

-- منع تخمين الأكواد: 10 محاولات غلط في الساعة لكل مستخدم
create table if not exists code_attempts(user_id uuid, at timestamptz default now());
alter table code_attempts enable row level security;
create or replace function redeem_code(p_code text) returns uuid language plpgsql security definer set search_path=public as $$
declare k codes; n int;
begin
  if auth.uid() is null then raise exception 'سجل دخول الأول'; end if;
  select count(*) into n from code_attempts where user_id=auth.uid() and at>now()-interval '1 hour';
  if n>=10 then raise exception 'محاولات كتير، جرب بعد ساعة'; end if;
  select * into k from codes where code=upper(trim(p_code)) for update;
  if not found or k.used_by is not null then
    insert into code_attempts(user_id) values(auth.uid());
    raise exception 'الكود غلط أو اتستخدم قبل كده';
  end if;
  update codes set used_by=auth.uid(), used_at=now() where code=k.code;
  insert into enrollments values(auth.uid(),k.course_id) on conflict do nothing;
  return k.course_id;
end $$;

-- لوحة الشرف: اسمين فقط ونقاط (الطالب مش بيقدر يقرأ نتايج غيره مباشرة)
create or replace function leaderboard() returns table(name text, points bigint) language sql security definer set search_path=public as $$
  select split_part(p.name,' ',1)||' '||split_part(p.name,' ',2), (coalesce(a.s,0)+coalesce(g.c,0)*10)::bigint
  from profiles p
  left join (select student_id,sum(best) s from (select student_id,quiz_id,max(round(100.0*score/nullif(total,0))) best from attempts group by 1,2) x group by 1) a on a.student_id=p.id
  left join (select student_id,count(*) c from progress group by 1) g on g.student_id=p.id
  where p.is_teacher=false and (coalesce(a.s,0)+coalesce(g.c,0))>0
  order by 2 desc limit 10 $$;
revoke all on function redeem_code(text), rotate_parent_token(), leaderboard() from public;
grant execute on function redeem_code(text), rotate_parent_token(), leaderboard(), parent_report(text) to anon, authenticated;

-- حماية: الطالب ما يقدرش يكتب تقدير ولا رد المدرس بنفسه (حتى لو بعتها مباشرة للـ API)
create or replace function guard_teacher_fields() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if not is_teacher() then
    if tg_table_name='submissions' then
      if tg_op='INSERT' then new.grade:=''; new.comment:=''; else new.grade:=old.grade; new.comment:=old.comment; new.student_id:=old.student_id; new.homework_id:=old.homework_id; end if;
    elsif tg_table_name='questions' then
      if tg_op='INSERT' then new.answer:=''; end if;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists guard_submissions on submissions;
create trigger guard_submissions before insert or update on submissions for each row execute function guard_teacher_fields();
drop trigger if exists guard_questions on questions;
create trigger guard_questions before insert on questions for each row execute function guard_teacher_fields();

-- صلاحيات الجداول (مشاريع سوبابيز الجديدة مابتديهاش تلقائي). الحماية الفعلية بتتم بسياسات RLS اللي فوق.
grant usage on schema public to anon, authenticated;
grant select on courses, lessons, announcements, homework, settings to anon;
grant select, insert, update, delete on profiles, courses, lessons, quizzes, codes, enrollments, progress, attempts, questions, announcements, homework, submissions, activity, settings to authenticated;
grant usage, select on all sequences in schema public to authenticated;
revoke all on code_attempts from anon, authenticated;
-- الجزء الثاني: انتهاء الاشتراكات، تصحيح الامتحانات على السيرفر، طلبات الدفع، التعليقات، جهاز واحد، وفريق العمل.
-- بيتشغل بعد schema.sql (أو استخدم schema-full.sql اللي فيه الاتنين). آمن لإعادة التشغيل.

-- ========== أعمدة جديدة ==========
alter table profiles add column if not exists parent_phone text default '';
alter table profiles add column if not exists grade text default '';
alter table profiles add column if not exists governorate text default '';
alter table enrollments add column if not exists expires_at timestamptz;
alter table enrollments add column if not exists granted_at timestamptz default now();
alter table codes add column if not exists days int;
alter table codes add column if not exists valid_until timestamptz;
alter table codes add column if not exists extra_courses uuid[] not null default '{}';
alter table quizzes add column if not exists max_attempts int not null default 0;
alter table quizzes add column if not exists pass_mark int not null default 0;
alter table quizzes add column if not exists bank_size int not null default 0;
do $$ begin
  if (select data_type from information_schema.columns where table_schema='public' and table_name='quizzes' and column_name='opens_at')='text' then
    alter table quizzes alter column opens_at type timestamptz using nullif(opens_at,'')::timestamptz;
    alter table quizzes alter column closes_at type timestamptz using nullif(closes_at,'')::timestamptz;
  end if;
end $$;

create table if not exists staff(user_id uuid primary key references profiles on delete cascade, role text not null check (role in ('assistant','moderator')), added_at timestamptz default now());
create table if not exists user_sessions(user_id uuid primary key references profiles on delete cascade, session_key text not null, updated_at timestamptz default now());
create table if not exists quiz_sessions(id uuid primary key default gen_random_uuid(), quiz_id uuid references quizzes on delete cascade, student_id uuid references profiles on delete cascade, qidx int[] not null, perms jsonb not null, started_at timestamptz default now(), submitted_at timestamptz, score int, total int);
create table if not exists payment_requests(id uuid primary key default gen_random_uuid(), student_id uuid references profiles on delete cascade, course_id uuid references courses on delete cascade, amount text default '', reference text default '', note text default '', status text not null default 'pending' check (status in ('pending','approved','rejected')), created_at timestamptz default now(), decided_at timestamptz);
create table if not exists lesson_comments(id uuid primary key default gen_random_uuid(), lesson_id uuid references lessons on delete cascade, student_id uuid references profiles on delete cascade, parent_id uuid references lesson_comments on delete cascade, body text not null check (length(body) between 1 and 500), hidden boolean not null default false, created_at timestamptz default now());
alter table staff enable row level security; alter table user_sessions enable row level security; alter table quiz_sessions enable row level security;
alter table payment_requests enable row level security; alter table lesson_comments enable row level security;

-- ========== الأدوار ==========
-- المالك = is_teacher (حساب واحد بيتعمل بسطر SQL مرة واحدة). الفريق = جدول staff. الفريق مايقدرش يغيّر المالك ولا يضيف فريق.
create or replace function is_staff() returns boolean language plpgsql stable security definer set search_path=public as
$$ begin return is_teacher() or exists(select 1 from public.staff s where s.user_id=auth.uid()); end $$;
create or replace function is_assistant() returns boolean language plpgsql stable security definer set search_path=public as
$$ begin return is_teacher() or exists(select 1 from public.staff s where s.user_id=auth.uid() and s.role='assistant'); end $$;

-- ========== جهاز واحد: السيرفر نفسه بيرفض الطلبات من أي جهاز غير آخر جهاز دخل ==========
create or replace function session_ok() returns boolean language plpgsql stable security definer set search_path=public as $$
declare k text; h text;
begin
  select session_key into k from user_sessions where user_id=auth.uid();
  if k is null then return true; end if;
  begin h:=(current_setting('request.headers',true))::json->>'x-session-key'; exception when others then h:=null; end;
  return h is not null and h=k;
end $$;
create or replace function claim_session(p_key text) returns void language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null then raise exception 'سجل دخول الأول'; end if;
  if length(coalesce(p_key,''))<16 then raise exception 'مفتاح غير صالح'; end if;
  insert into user_sessions(user_id,session_key) values(auth.uid(),p_key)
  on conflict(user_id) do update set session_key=excluded.session_key, updated_at=now();
end $$;
create or replace function session_valid() returns boolean language sql stable security definer set search_path=public as $$ select session_ok() $$;

-- كل مستخدم جديد بيتولد له مفتاح عشوائي، فمفيش دخول من غير ما التطبيق يستلم الجلسة
create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into profiles(id,name,phone,is_teacher,parent_token)
  values(new.id, left(coalesce(new.raw_user_meta_data->>'name','طالب'),80), left(regexp_replace(coalesce(new.raw_user_meta_data->>'phone',''),'\D','','g'),15), false, replace(gen_random_uuid()::text,'-',''))
  on conflict do nothing;
  insert into user_sessions(user_id,session_key) values(new.id, replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-','')) on conflict do nothing;
  return new;
end $$;
insert into user_sessions(user_id,session_key) select id, replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-','') from profiles on conflict do nothing;

-- ========== صلاحية الدخول للكورس (اشتراك ساري أو كورس مجاني أو فريق العمل) ==========
create or replace function has_access(cid uuid) returns boolean language plpgsql stable security definer set search_path=public as $$
begin
  if is_staff() then return true; end if;
  if auth.uid() is null or not session_ok() then return false; end if;
  return exists(select 1 from courses c where c.id=cid and c.is_free)
      or exists(select 1 from enrollments e where e.student_id=auth.uid() and e.course_id=cid and (e.expires_at is null or e.expires_at>now()));
end $$;

-- ========== سياسات جديدة (بتستبدل القديمة) ==========
do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies where schemaname='public' loop
    execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;
create policy p_prof_r on profiles for select using (id=auth.uid() or is_teacher());
create policy p_courses_r on courses for select using (true);
create policy p_courses_w on courses for all using (is_teacher()) with check (is_teacher());
create policy p_lessons_r on lessons for select using (free or has_access(course_id));
create policy p_lessons_w on lessons for all using (is_teacher()) with check (is_teacher());
-- الكويزات (فيها الإجابات الصح): للفريق بس. الطالب بيعدي من دوال start_quiz/submit_quiz.
create policy p_quiz_r on quizzes for select using (is_staff());
create policy p_quiz_w on quizzes for all using (is_teacher()) with check (is_teacher());
create policy p_codes_r on codes for select using (is_assistant());
create policy p_codes_i on codes for insert with check (is_assistant());
create policy p_codes_u on codes for update using (is_teacher());
create policy p_codes_d on codes for delete using (is_teacher());
create policy p_enr_r on enrollments for select using (student_id=auth.uid() or is_assistant());
create policy p_prog_r on progress for select using (student_id=auth.uid() or is_assistant());
create policy p_prog_w on progress for insert with check (student_id=auth.uid());
create policy p_prog_d on progress for delete using (student_id=auth.uid());
create policy p_att_r on attempts for select using (student_id=auth.uid() or is_assistant());
create policy p_q_r on questions for select using (student_id=auth.uid() or is_staff());
create policy p_q_w on questions for insert with check (student_id=auth.uid());
create policy p_q_t on questions for update using (is_staff());
create policy p_ann_r on announcements for select using (true);
create policy p_ann_w on announcements for all using (is_teacher()) with check (is_teacher());
create policy p_hw_r on homework for select using (true);
create policy p_hw_w on homework for all using (is_teacher()) with check (is_teacher());
create policy p_sub_r on submissions for select using (student_id=auth.uid() or is_assistant());
create policy p_sub_w on submissions for insert with check (student_id=auth.uid());
create policy p_sub_u on submissions for update using (student_id=auth.uid() or is_assistant());
create policy p_act_w on activity for insert with check (student_id=auth.uid());
create policy p_act_r on activity for select using (student_id=auth.uid() or is_assistant());
create policy p_set_r on settings for select using (true);
create policy p_set_w on settings for update using (is_teacher());
create policy p_staff_r on staff for select using (is_teacher() or user_id=auth.uid());
create policy p_pay_r on payment_requests for select using (student_id=auth.uid() or is_assistant());
create policy p_com_r on lesson_comments for select using (student_id=auth.uid() or is_staff());
create policy p_com_u on lesson_comments for update using (is_staff());
create policy p_com_d on lesson_comments for delete using (student_id=auth.uid() or is_staff());

-- التقدير ورد المدرس: الطالب مايكتبهمش (نفس الحارس القديم، بيشتغل مع الفريق كمان)
create or replace function guard_teacher_fields() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if not is_assistant() then
    if tg_table_name='submissions' then
      if tg_op='INSERT' then new.grade:=''; new.comment:=''; else new.grade:=old.grade; new.comment:=old.comment; new.student_id:=old.student_id; new.homework_id:=old.homework_id; end if;
    elsif tg_table_name='questions' then
      if tg_op='INSERT' then new.answer:=''; end if;
    end if;
  end if;
  return new;
end $$;
create or replace function guard_question_answer() returns trigger language plpgsql security definer set search_path=public as $$
begin if not is_staff() and tg_op='INSERT' then new.answer:=''; end if; return new; end $$;
drop trigger if exists guard_questions on questions;
create trigger guard_questions before insert on questions for each row execute function guard_question_answer();

-- ========== الأكواد: مدة اشتراك، صلاحية، باقة كورسات ==========
create or replace function redeem_code(p_code text) returns uuid language plpgsql security definer set search_path=public as $$
declare k codes; n int; cid uuid; exp timestamptz;
begin
  if auth.uid() is null then raise exception 'سجل دخول الأول'; end if;
  select count(*) into n from code_attempts where user_id=auth.uid() and at>now()-interval '1 hour';
  if n>=10 then raise exception 'محاولات كتير، جرب بعد ساعة'; end if;
  select * into k from codes where code=upper(trim(p_code)) for update;
  if not found or k.used_by is not null or (k.valid_until is not null and k.valid_until<now()) then
    insert into code_attempts(user_id) values(auth.uid());
    raise exception 'الكود غلط أو اتستخدم قبل كده أو انتهت صلاحيته';
  end if;
  update codes set used_by=auth.uid(), used_at=now() where code=k.code;
  exp := case when k.days is null then null else now()+make_interval(days=>k.days) end;
  foreach cid in array (array[k.course_id]||k.extra_courses) loop
    insert into enrollments(student_id,course_id,expires_at) values(auth.uid(),cid,exp)
    on conflict(student_id,course_id) do update set expires_at=case when enrollments.expires_at is null or excluded.expires_at is null then null else greatest(enrollments.expires_at,excluded.expires_at) end;
  end loop;
  return k.course_id;
end $$;

-- ========== الامتحانات: التصحيح على السيرفر ==========
create or replace function quiz_info(p_quiz uuid) returns jsonb language plpgsql security definer set search_path=public as $$
declare z quizzes; used int;
begin
  select * into z from quizzes where id=p_quiz; if not found then return null; end if;
  select count(*) into used from quiz_sessions where quiz_id=p_quiz and student_id=auth.uid() and submitted_at is not null;
  return jsonb_build_object('id',z.id,'title',z.title,'course_id',z.course_id,'lesson_id',z.lesson_id,'minutes',z.minutes,
    'questions',case when z.bank_size>0 and z.bank_size<jsonb_array_length(z.questions) then z.bank_size else jsonb_array_length(z.questions) end,
    'max_attempts',z.max_attempts,'attempts_used',used,'pass_mark',z.pass_mark,
    'opens_at',(extract(epoch from z.opens_at)*1000)::bigint,'closes_at',(extract(epoch from z.closes_at)*1000)::bigint,'access',has_access(z.course_id));
end $$;
create or replace function course_quizzes(p_course uuid) returns jsonb language sql stable security definer set search_path=public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id',z.id,'title',z.title,'lesson_id',z.lesson_id,'course_id',z.course_id,'minutes',z.minutes,
    'n',jsonb_array_length(z.questions),'max_attempts',z.max_attempts) order by z.title),'[]') from quizzes z where z.course_id=p_course $$;

create or replace function start_quiz(p_quiz uuid) returns jsonb language plpgsql security definer set search_path=public as $$
declare z quizzes; used int; s quiz_sessions; total int; take int; idx int[]; perms jsonb:='[]'::jsonb; pos int; oc int; pm int[]; qs jsonb:='[]'::jsonb; q jsonb; opts jsonb; j int;
begin
  if auth.uid() is null then raise exception 'سجل دخول الأول'; end if;
  select * into z from quizzes where id=p_quiz; if not found then raise exception 'الكويز مش موجود'; end if;
  if not has_access(z.course_id) then raise exception 'لازم تفعّل الكورس الأول'; end if;
  if not is_staff() then
    if z.opens_at is not null and z.opens_at>now() then raise exception 'الكويز لسه ما اتفتحش'; end if;
    if z.closes_at is not null and z.closes_at<now() then raise exception 'الكويز اتقفل'; end if;
  end if;
  select * into s from quiz_sessions where quiz_id=p_quiz and student_id=auth.uid() and submitted_at is null
     and (z.minutes=0 or started_at+make_interval(mins=>z.minutes)>now()) order by started_at desc limit 1;
  if not found then
    select count(*) into used from quiz_sessions where quiz_id=p_quiz and student_id=auth.uid() and submitted_at is not null;
    if z.max_attempts>0 and used>=z.max_attempts and not is_staff() then raise exception 'خلصت محاولاتك في الكويز ده'; end if;
    total:=jsonb_array_length(z.questions);
    if total=0 then raise exception 'الكويز فاضي'; end if;
    take:=case when z.bank_size>0 and z.bank_size<total then z.bank_size else total end;
    if take<total then select array_agg(i) into idx from (select i from generate_series(0,total-1) i order by random() limit take) x;
    else select array_agg(i order by i) into idx from generate_series(0,total-1) i; end if;
    for pos in 1..array_length(idx,1) loop
      oc:=jsonb_array_length(z.questions->idx[pos]->'options');
      select array_agg(o order by random()) into pm from generate_series(0,oc-1) o;
      perms:=perms||jsonb_build_array(to_jsonb(pm));
    end loop;
    insert into quiz_sessions(quiz_id,student_id,qidx,perms,total) values(p_quiz,auth.uid(),idx,perms,array_length(idx,1)) returning * into s;
  end if;
  for pos in 1..array_length(s.qidx,1) loop
    q:=z.questions->s.qidx[pos]; opts:='[]'::jsonb;
    for j in 0..jsonb_array_length(s.perms->(pos-1))-1 loop
      opts:=opts||jsonb_build_array(q->'options'->((s.perms->(pos-1)->>j)::int));
    end loop;
    qs:=qs||jsonb_build_array(jsonb_build_object('q',q->'q','img',coalesce(q->'img','null'::jsonb),'options',opts));
  end loop;
  return jsonb_build_object('session_id',s.id,'title',z.title,'minutes',z.minutes,'pass_mark',z.pass_mark,'course_id',z.course_id,
    'started_at',(extract(epoch from s.started_at)*1000)::bigint,'now',(extract(epoch from now())*1000)::bigint,'questions',qs);
end $$;

create or replace function submit_quiz(p_session uuid, p_answers jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare s quiz_sessions; z quizzes; pos int; a int; orig int; sc int:=0; tot int; rev jsonb:='[]'::jsonb; q jsonb; cdisp int; j int; pm jsonb;
begin
  select * into s from quiz_sessions where id=p_session and student_id=auth.uid() and submitted_at is null for update;
  if not found then raise exception 'الجلسة دي خلصت أو مش بتاعتك'; end if;
  select * into z from quizzes where id=s.quiz_id;
  if z.minutes>0 and now()>s.started_at+make_interval(mins=>z.minutes)+interval '60 seconds' then
    update quiz_sessions set submitted_at=now(), score=0, total=s.total where id=s.id;
    insert into attempts(student_id,quiz_id,score,total) values(auth.uid(),s.quiz_id,0,s.total);
    raise exception 'انتهى وقت الكويز';
  end if;
  tot:=s.total;
  for pos in 1..array_length(s.qidx,1) loop
    q:=z.questions->s.qidx[pos]; pm:=s.perms->(pos-1);
    a:=coalesce((p_answers->>(pos-1))::int,-1); cdisp:=-1;
    for j in 0..jsonb_array_length(pm)-1 loop
      if (pm->>j)::int=(q->>'answer')::int then cdisp:=j; end if;
    end loop;
    if a>=0 and a<jsonb_array_length(pm) then orig:=(pm->>a)::int; if orig=(q->>'answer')::int then sc:=sc+1; end if; end if;
    rev:=rev||jsonb_build_array(jsonb_build_object('correct',cdisp,'explanation',coalesce(q->>'explanation','')));
  end loop;
  update quiz_sessions set submitted_at=now(), score=sc where id=s.id;
  insert into attempts(student_id,quiz_id,score,total) values(auth.uid(),s.quiz_id,sc,tot);
  return jsonb_build_object('score',sc,'total',tot,'passed',(z.pass_mark=0 or (100*sc/greatest(tot,1))>=z.pass_mark),'pass_mark',z.pass_mark,'review',rev);
end $$;

-- ========== الدفع اليدوي: الطالب يبعت مرجع التحويل والفريق يوافق ==========
create or replace function request_payment(p_course uuid, p_reference text, p_amount text, p_note text) returns uuid language plpgsql security definer set search_path=public as $$
declare id uuid; n int;
begin
  if auth.uid() is null then raise exception 'سجل دخول الأول'; end if;
  if length(trim(coalesce(p_reference,'')))<3 then raise exception 'اكتب رقم أو مرجع التحويل'; end if;
  select count(*) into n from payment_requests where student_id=auth.uid() and created_at>now()-interval '1 day';
  if n>=5 then raise exception 'طلبات كتير النهاردة، استنى الرد'; end if;
  insert into payment_requests(student_id,course_id,reference,amount,note) values(auth.uid(),p_course,left(p_reference,80),left(coalesce(p_amount,''),40),left(coalesce(p_note,''),200)) returning payment_requests.id into id;
  return id;
end $$;
create or replace function grant_access(p_student uuid, p_course uuid, p_days int) returns void language plpgsql security definer set search_path=public as $$
begin
  if not is_assistant() then raise exception 'مش مسموح'; end if;
  insert into enrollments(student_id,course_id,expires_at) values(p_student,p_course,case when p_days is null or p_days<=0 then null else now()+make_interval(days=>p_days) end)
  on conflict(student_id,course_id) do update set expires_at=excluded.expires_at;
end $$;
create or replace function revoke_access(p_student uuid, p_course uuid) returns void language plpgsql security definer set search_path=public as $$
begin if not is_assistant() then raise exception 'مش مسموح'; end if; delete from enrollments where student_id=p_student and course_id=p_course; end $$;
create or replace function decide_payment(p_id uuid, p_approve boolean, p_days int) returns void language plpgsql security definer set search_path=public as $$
declare r payment_requests;
begin
  if not is_assistant() then raise exception 'مش مسموح'; end if;
  select * into r from payment_requests where id=p_id and status='pending' for update; if not found then raise exception 'الطلب ده اتقرر قبل كده'; end if;
  if p_approve then perform grant_access(r.student_id,r.course_id,p_days); end if;
  update payment_requests set status=case when p_approve then 'approved' else 'rejected' end, decided_at=now() where id=p_id;
end $$;
create or replace function staff_payments() returns jsonb language plpgsql stable security definer set search_path=public as $$
begin
  if not is_assistant() then raise exception 'مش مسموح'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'student',p.name,'phone',p.phone,'course',c.title,'course_id',r.course_id,'amount',r.amount,'reference',r.reference,'note',r.note,'status',r.status,'at',(extract(epoch from r.created_at)*1000)::bigint) order by r.created_at desc),'[]')
    from payment_requests r join profiles p on p.id=r.student_id join courses c on c.id=r.course_id);
end $$;

-- ========== التعليقات ==========
create or replace function post_comment(p_lesson uuid, p_body text, p_parent uuid) returns uuid language plpgsql security definer set search_path=public as $$
declare cid uuid; n int; new_id uuid;
begin
  if auth.uid() is null then raise exception 'سجل دخول الأول'; end if;
  select course_id into cid from lessons where id=p_lesson; if not found then raise exception 'الدرس مش موجود'; end if;
  if not has_access(cid) then raise exception 'لازم تفعّل الكورس الأول'; end if;
  if not is_staff() then
    select count(*) into n from lesson_comments where student_id=auth.uid() and created_at>now()-interval '1 hour';
    if n>=10 then raise exception 'تعليقات كتير، استنى شوية'; end if;
  end if;
  insert into lesson_comments(lesson_id,student_id,parent_id,body) values(p_lesson,auth.uid(),p_parent,left(trim(p_body),500)) returning lesson_comments.id into new_id;
  return new_id;
end $$;
create or replace function list_comments(p_lesson uuid) returns jsonb language plpgsql stable security definer set search_path=public as $$
declare cid uuid;
begin
  select course_id into cid from lessons where id=p_lesson;
  if not has_access(cid) then return '[]'::jsonb; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'parent_id',c.parent_id,'body',c.body,'hidden',c.hidden,'at',(extract(epoch from c.created_at)*1000)::bigint,
      'author',case when exists(select 1 from staff s where s.user_id=c.student_id) or p.is_teacher then 'فريق المدرس' else split_part(p.name,' ',1) end,
      'staff',(exists(select 1 from staff s where s.user_id=c.student_id) or p.is_teacher),'mine',c.student_id=auth.uid()) order by c.created_at),'[]')
    from lesson_comments c join profiles p on p.id=c.student_id
    where c.lesson_id=p_lesson and (not c.hidden or is_staff() or c.student_id=auth.uid()));
end $$;
create or replace function moderate_comment(p_id uuid, p_hidden boolean) returns void language plpgsql security definer set search_path=public as $$
begin if not is_staff() then raise exception 'مش مسموح'; end if; update lesson_comments set hidden=p_hidden where id=p_id; end $$;

-- ========== فريق العمل (المالك بس يضيف ويشيل) ==========
create or replace function add_staff(p_phone text, p_role text) returns void language plpgsql security definer set search_path=public as $$
declare u uuid;
begin
  if not is_teacher() then raise exception 'المالك بس يقدر يضيف فريق'; end if;
  if p_role not in ('assistant','moderator') then raise exception 'دور غير صالح'; end if;
  select id into u from profiles where phone=regexp_replace(coalesce(p_phone,''),'\D','','g') and is_teacher=false;
  if not found then raise exception 'مفيش حساب بالرقم ده. لازم يسجل في المنصة الأول'; end if;
  insert into staff(user_id,role) values(u,p_role) on conflict(user_id) do update set role=excluded.role;
end $$;
create or replace function remove_staff(p_user uuid) returns void language plpgsql security definer set search_path=public as $$
begin if not is_teacher() then raise exception 'المالك بس'; end if; delete from staff where user_id=p_user; end $$;
create or replace function list_staff() returns jsonb language plpgsql stable security definer set search_path=public as $$
begin
  if not is_teacher() then raise exception 'المالك بس'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('user_id',s.user_id,'name',p.name,'phone',p.phone,'role',s.role)),'[]') from staff s join profiles p on p.id=s.user_id);
end $$;
create or replace function my_role() returns text language plpgsql stable security definer set search_path=public as $$
declare r text;
begin
  if is_teacher() then return 'owner'; end if;
  select role into r from staff where user_id=auth.uid(); return coalesce(r,'student');
end $$;
-- قايمة الطلاب للمساعدين (من غير لينك ولي الأمر)
create or replace function staff_students() returns jsonb language plpgsql stable security definer set search_path=public as $$
begin
  if not is_assistant() then raise exception 'مش مسموح'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'phone',p.phone,'parent_phone',p.parent_phone,'grade',p.grade,'governorate',p.governorate,'created_at',(extract(epoch from p.created_at)*1000)::bigint) order by p.created_at desc),'[]')
    from profiles p where p.is_teacher=false and not exists(select 1 from staff s where s.user_id=p.id));
end $$;
create or replace function staff_questions() returns jsonb language plpgsql stable security definer set search_path=public as $$
begin
  if not is_staff() then raise exception 'مش مسموح'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'student',p.name,'lesson',l.title,'text',q.text,'answer',q.answer,'at',(extract(epoch from q.at)*1000)::bigint) order by q.at),'[]')
    from questions q join profiles p on p.id=q.student_id left join lessons l on l.id=q.lesson_id);
end $$;
create or replace function update_profile(p_name text, p_parent_phone text, p_grade text, p_gov text) returns void language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null then raise exception 'سجل دخول الأول'; end if;
  if length(trim(coalesce(p_name,'')))<3 then raise exception 'اكتب اسمك الثلاثي'; end if;
  update profiles set name=left(trim(p_name),80), parent_phone=left(regexp_replace(coalesce(p_parent_phone,''),'\D','','g'),15), grade=left(coalesce(p_grade,''),40), governorate=left(coalesce(p_gov,''),40) where id=auth.uid();
end $$;

-- ========== الصلاحيات ==========
revoke all on function claim_session(text), session_valid(), quiz_info(uuid), course_quizzes(uuid), start_quiz(uuid), submit_quiz(uuid,jsonb), request_payment(uuid,text,text,text),
  grant_access(uuid,uuid,int), revoke_access(uuid,uuid), decide_payment(uuid,boolean,int), staff_payments(), post_comment(uuid,text,uuid), list_comments(uuid), moderate_comment(uuid,boolean),
  add_staff(text,text), remove_staff(uuid), list_staff(), my_role(), staff_students(), staff_questions(), update_profile(text,text,text,text), session_ok(), has_access(uuid), is_staff(), is_assistant() from public;
grant execute on function claim_session(text), session_valid(), quiz_info(uuid), course_quizzes(uuid), start_quiz(uuid), submit_quiz(uuid,jsonb), request_payment(uuid,text,text,text),
  grant_access(uuid,uuid,int), revoke_access(uuid,uuid), decide_payment(uuid,boolean,int), staff_payments(), post_comment(uuid,text,uuid), list_comments(uuid), moderate_comment(uuid,boolean),
  add_staff(text,text), remove_staff(uuid), list_staff(), my_role(), staff_students(), staff_questions(), update_profile(text,text,text,text) to authenticated;
-- السياسات بتنادي الدوال دي باسم المستخدم، فلازم تتنفذ لـ anon و authenticated
grant execute on function session_ok(), has_access(uuid), is_staff(), is_assistant(), is_teacher() to anon, authenticated;
grant execute on function quiz_info(uuid), course_quizzes(uuid) to anon;

grant usage on schema public to anon, authenticated;
grant select on courses, lessons, announcements, homework, settings to anon;
grant select, insert, update, delete on profiles, courses, lessons, quizzes, codes, enrollments, progress, attempts, questions, announcements, homework, submissions, activity, settings, lesson_comments to authenticated;
grant select on staff, payment_requests to authenticated;
revoke all on code_attempts, user_sessions, quiz_sessions from anon, authenticated;
revoke insert, update, delete on attempts, enrollments, staff, payment_requests from authenticated;
revoke insert on lesson_comments from authenticated;
revoke update on profiles from authenticated; revoke insert, delete on profiles from authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- ========== إصلاح: مشروع فيه تريجر تاني بيعمل صف profiles فاضي قبل تريجرنا ==========
-- تريجرنا اسمه بيبدأ بـ zz علشان يتنفذ آخر واحد، وبيكمّل البيانات (الاسم والموبايل) بدل ما يتجاهلها.
create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into profiles(id,name,phone,is_teacher,parent_token)
  values(new.id, left(coalesce(nullif(new.raw_user_meta_data->>'name',''),'طالب'),80), left(regexp_replace(coalesce(new.raw_user_meta_data->>'phone',''),'\D','','g'),15), false, replace(gen_random_uuid()::text,'-',''))
  on conflict (id) do update set name=excluded.name, phone=excluded.phone, is_teacher=profiles.is_teacher;
  return new;
end $$;
drop trigger if exists zz_academy_new_user on auth.users;
create trigger zz_academy_new_user after insert on auth.users for each row execute function handle_new_user();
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

-- رقم المدرس (بيتحط تلقائي من المولّد):
insert into owner_claim(phone) values('__OWNER_PHONE__') on conflict do nothing;
