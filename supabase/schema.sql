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
