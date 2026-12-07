-- v5: ملكية المدرس بلا رقم + محتوى تجريبي بيتشال لوحده
drop table if exists owner_claim;
create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
declare ph text;
begin
  ph:=left(regexp_replace(coalesce(new.raw_user_meta_data->>'phone',''),'\D','','g'),15);
  insert into profiles(id,name,phone,is_teacher,parent_token)
  values(new.id, left(coalesce(nullif(new.raw_user_meta_data->>'name',''),'طالب'),80), nullif(ph,''), false, replace(gen_random_uuid()::text,'-',''))
  on conflict (id) do update set name=excluded.name, phone=excluded.phone;
  return new;
end $$;

create or replace function claim_teacher() returns boolean language plpgsql security definer set search_path=public as $$
declare has_t boolean; ok boolean:=false;
begin
  if auth.uid() is null then return false; end if;
  select exists(select 1 from profiles where is_teacher) into has_t;
  if has_t then return false; end if;
  update profiles set is_teacher=true where id=auth.uid();
  delete from courses where is_demo;
  ok:=true;
  return ok;
end $$;
revoke all on function claim_teacher() from public;
grant execute on function claim_teacher() to authenticated;

alter table courses add column if not exists is_demo boolean not null default false;
alter table lessons add column if not exists is_demo boolean not null default false;
alter table quizzes add column if not exists is_demo boolean not null default false;

delete from courses where is_demo;
insert into courses(id,title,descr,grade,subject,price,old_price,month,is_free,ord,is_demo) values
 ('11111111-1111-4111-8111-111111111111','كورس تجريبي: اللغة الإنجليزية — الصف الثالث الثانوي','شرح مبسط لكل وحدات المنهج مع تدريبات وكويز بعد كل درس. (محتوى تجريبي للعرض)','الصف الثالث الثانوي','اللغة الإنجليزية','300 جنيه للترم','400 جنيه','الترم الأول',false,1,true),
 ('22222222-2222-4222-8222-222222222222','مراجعة نهائية تجريبية','ملخصات مركزة وتدريبات على كل أجزاء المنهج قبل الامتحان. (محتوى تجريبي للعرض)','الصف الثالث الثانوي','اللغة الإنجليزية','250 جنيه',null,'المراجعة',false,2,true),
 ('33333333-3333-4333-8333-333333333333','كورس مجاني للتجربة','ابدأ من هنا: أول درس مجاني لكل الطلاب. (محتوى تجريبي للعرض)','الصف الثالث الثانوي','اللغة الإنجليزية','',null,'',true,3,true);
insert into lessons(id,course_id,title,video,pdf_url,notes,ord,free,is_demo) values
 ('41111111-1111-4111-8111-111111111111','11111111-1111-4111-8111-111111111111','الوحدة الأولى: الدرس الأول','','','في الدرس ده بنشرح أساسيات الوحدة الأولى بأمثلة من الامتحانات.',1,false,true),
 ('42222222-2222-4222-8222-222222222222','11111111-1111-4111-8111-111111111111','الوحدة الأولى: الدرس الثاني','','','تدريبات على الوحدة الأولى مع حل مفصّل.',2,false,true),
 ('43333333-3333-4333-8333-333333333333','11111111-1111-4111-8111-111111111111','الوحدة الثانية: الدرس الأول','','','شرح قواعد الوحدة الثانية خطوة بخطوة.',3,false,true),
 ('44444444-4444-4444-8444-444444444444','11111111-1111-4111-8111-111111111111','الوحدة الثانية: مراجعة وتدريبات','','','مراجعة سريعة وأسئلة متنوعة.',4,false,true),
 ('45555555-5555-4555-8555-555555555555','22222222-2222-4222-8222-222222222222','مراجعة: الوحدات 1 و2','','','ملخص سريع لأهم نقط الامتحان.',1,false,true),
 ('46666666-6666-4666-8666-666666666666','22222222-2222-4222-8222-222222222222','مراجعة: الوحدات 3 و4','','','ملخص وتدريبات.',2,false,true),
 ('47777777-7777-4777-8777-777777777777','33333333-3333-4333-8333-333333333333','درس مجاني: مقدمة الكورس','','','شوف شكل الشرح قبل ما تشترك.',1,true,true);
insert into quizzes(id,course_id,lesson_id,title,minutes,questions,is_demo) values
 ('51111111-1111-4111-8111-111111111111','11111111-1111-4111-8111-111111111111','41111111-1111-4111-8111-111111111111','كويز تجريبي على الوحدة الأولى',0,
  '[{"q":"أفضل وقت لمراجعة الدرس يكون:","options":["بعد الشرح مباشرة","قبل الامتحان بليلة","مفيش داعي للمراجعة","بعد شهر"],"answer":0},{"q":"لما تسأل المدرس سؤال، بتلاقي الرد فين؟","options":["تحت الدرس في المنصة","في الإعلانات بس","مفيش رد","في تقرير ولي الأمر"],"answer":0},{"q":"الكويز بيتصحح:","options":["فوراً بعد التسليم","بعد أسبوع","يدوياً بس","مش بيتصحح"],"answer":0}]'::jsonb,true);
insert into announcements(id,text,link,at) values
 ('61111111-1111-4111-8111-111111111111','أهلاً بيكم في المنصة. ده محتوى تجريبي للعرض، وأول ما حساب المدرس يتعمل هيبدأ المحتوى الحقيقي.','',now())
on conflict (id) do nothing;
