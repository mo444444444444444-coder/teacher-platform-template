import {PGlite} from "@electric-sql/pglite";
import {pgcrypto} from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "fs";
const dir=new URL("..",import.meta.url).pathname;
const full=fs.readFileSync(dir+"schema-full.sql","utf8");
const pre=`create role anon; create role authenticated; create schema auth;
create table auth.users(id uuid primary key default gen_random_uuid(), raw_user_meta_data jsonb);
create or replace function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid',true),'')::uuid $$;`;
const db=new PGlite({extensions:{pgcrypto}});
await db.exec("create extension if not exists pgcrypto;"+pre);
await db.exec(full); await db.exec(full);
await db.exec(`create or replace function other_new() returns trigger language plpgsql as $$ begin insert into profiles(id,name) values(new.id,'') on conflict do nothing; return new; end $$; drop trigger if exists a_other on auth.users; create trigger a_other after insert on auth.users for each row execute function other_new();`);
const U={T:"00000000-0000-0000-0000-0000000000a1",S1:"00000000-0000-0000-0000-0000000000b1",S2:"00000000-0000-0000-0000-0000000000b2",AS:"00000000-0000-0000-0000-0000000000c1",MD:"00000000-0000-0000-0000-0000000000c2"};
const ph={T:"0100",S1:"0111",S2:"0122",AS:"0133",MD:"0144"};
for(const k in U) await db.exec(`insert into auth.users(id,raw_user_meta_data) values('${U[k]}','{"name":"${k} user","phone":"${ph[k]}"}')`);
await db.exec(`update profiles set is_teacher=true where id='${U.T}'`);
const C1="10000000-0000-0000-0000-000000000001",L1="20000000-0000-0000-0000-000000000001",Z="30000000-0000-0000-0000-000000000001";
const KEY={};for(const k in U)KEY[k]=("key-"+k).padEnd(20,"x");
let pass=0,fail=0;const t=(n,c,d)=>{console.log((c?"PASS":"FAIL")+" | "+n+(d?" | "+d:""));c?pass++:fail++};
const as=async(who,sql,hdr=true)=>{
  await db.exec(`select set_config('request.uid','${U[who]}',false); select set_config('request.headers','${hdr===true?JSON.stringify({"x-session-key":KEY[who]}):hdr===false?"{}":JSON.stringify({"x-session-key":hdr})}',false); set role authenticated`);
  let r;try{r=(await db.query(sql)).rows}catch(e){r="ERR "+e.message}
  await db.exec("reset role");return r};
const err=r=>typeof r==="string";
for(const k in U) await as(k,`select claim_session('${KEY[k]}')`);
t("profile name/phone filled even if another trigger created the row first",(await db.query("select count(*)::int c from profiles where name like '% user' and phone is not null and phone<>''")).rows[0].c===5);
// owner data
await as("T",`insert into courses(id,title,price) values('${C1}','Course 1','100')`);
await as("T",`insert into lessons(id,course_id,title,video) values('${L1}','${C1}','L1','vid')`);
await as("T",`insert into quizzes(id,course_id,title,minutes,bank_size,max_attempts,pass_mark,questions) values('${Z}','${C1}','Z',10,2,2,50,'[{"q":"a","options":["1","2","3","4"],"answer":1,"explanation":"e1"},{"q":"b","options":["1","2","3"],"answer":0},{"q":"c","options":["x","y"],"answer":1}]')`);
t("owner created course/lesson/quiz",(await as("T","select count(*)::int c from quizzes"))[0].c===1);
await as("T",`insert into codes(code,course_id,days) values('AAAA-0001','${C1}',30),('AAAA-0002','${C1}',null)`);
// access & session
t("student without enrollment sees no lessons",(await as("S1","select * from lessons")).length===0);
t("student cannot read quizzes table directly (answers hidden)",(await as("S1","select * from quizzes")).length===0);
t("redeem 30-day code",!err(await as("S1","select redeem_code('aaaa-0001')")));
t("enrolled student sees lesson",(await as("S1","select * from lessons")).length===1);
t("same account from another device (wrong session key) sees nothing",(await as("S1","select * from lessons","wrongkey")).length===0);
t("request with no session header sees nothing",(await as("S1","select * from lessons",false)).length===0);
t("student 2 not enrolled sees nothing",(await as("S2","select * from lessons")).length===0);
await db.exec(`update enrollments set expires_at=now()-interval '1 day' where student_id='${U.S1}'`);
t("expired subscription loses access",(await as("S1","select * from lessons")).length===0);
t("re-redeem forever code restores access (and used code rejected for others)",!err(await as("S1","select redeem_code('AAAA-0002')"))&&err(await as("S2","select redeem_code('AAAA-0002')")));
t("S1 access again",(await as("S1","select * from lessons")).length===1);
// quiz
const st=await as("S1",`select start_quiz('${Z}') j`);
const j=st[0].j;t("start_quiz works, 2 of 3 questions (bank)",j.questions.length===2);
t("no answer key leaked in start_quiz payload",!JSON.stringify(j).includes('"answer"')&&!JSON.stringify(j).includes("explanation"));
const st2=await as("S1",`select start_quiz('${Z}') j`);t("restarting resumes the same session",st2[0].j.session_id===j.session_id);
const sub=await as("S1",`select submit_quiz('${j.session_id}','[0,0]') r`);t("submit_quiz grades server-side",!err(sub)&&typeof sub[0].r.score==="number"&&sub[0].r.review.length===2,JSON.stringify(sub).slice(0,120));
t("cannot submit twice",err(await as("S1",`select submit_quiz('${j.session_id}','[0,0]')`)));
t("attempt recorded",(await as("S1","select * from attempts")).length===1);
const s3=(await as("S1",`select start_quiz('${Z}') j`))[0].j;await as("S1",`select submit_quiz('${s3.session_id}','[1,1]')`);
t("max attempts enforced",err(await as("S1",`select start_quiz('${Z}')`)));
t("student cannot insert attempts directly",err(await as("S1",`insert into attempts(student_id,quiz_id,score,total) values('${U.S1}','${Z}',99,99)`)));
t("student cannot insert enrollment directly",err(await as("S1",`insert into enrollments(student_id,course_id) values('${U.S1}','${C1}')`)));
t("S2 cannot start quiz without access",err(await as("S2",`select start_quiz('${Z}')`)));
// comments
const cm=await as("S1",`select post_comment('${L1}','hello',null) id`);t("enrolled student posts comment",!err(cm));
t("non-enrolled cannot comment",err(await as("S2",`select post_comment('${L1}','hi',null)`)));
t("student cannot hide comments",err(await as("S1",`select moderate_comment('${cm[0].id}',true)`)));
await as("T",`select add_staff('0144','moderator')`);await as("T",`select add_staff('0133','assistant')`);
t("student cannot add staff",err(await as("S1",`select add_staff('0122','assistant')`)));
t("assistant cannot add staff",err(await as("AS",`select add_staff('0122','assistant')`)));
t("moderator hides comment",!err(await as("MD",`select moderate_comment('${cm[0].id}',true)`)));
t("author still sees own hidden comment",(await as("S1",`select list_comments('${L1}') l`))[0].l.length===1);
await as("T",`select grant_access('${U.S2}','${C1}',30)`);
t("other student does not see hidden comment",(await as("S2",`select list_comments('${L1}') l`))[0].l.length===0);
t("staff comment labelled as staff",(await as("MD",`select post_comment('${L1}','reply',null) id`)).length===1&&(await as("S2",`select list_comments('${L1}') l`))[0].l.some(c=>c.author==="فريق المدرس"));
// staff powers
t("assistant can create codes",!err(await as("AS",`insert into codes(code,course_id) values('ASST-0001','${C1}')`)));
t("assistant cannot delete codes",(await as("AS",`delete from codes where code='ASST-0001' returning code`)).length===0);
t("assistant cannot create courses",err(await as("AS",`insert into courses(title) values('x')`)));
t("assistant cannot edit settings",(await as("AS",`update settings set data='{"a":1}' returning id`)).length===0);
t("assistant cannot self-promote to owner",err(await as("AS",`update profiles set is_teacher=true where id='${U.AS}'`)));
t("assistant lists students (no parent token)",!err(await as("AS","select staff_students() s"))&&!JSON.stringify(await as("AS","select staff_students() s")).includes("parent_token"));
t("moderator cannot read codes",(await as("MD","select * from codes")).length===0);
t("moderator cannot list students",err(await as("MD","select staff_students()")));
t("moderator can read questions list",!err(await as("MD","select staff_questions()")));
t("student cannot read other staff/payments",err(await as("S1","select staff_payments()"))&&err(await as("S1","select list_staff()")));
t("owner lists staff",(await as("T","select list_staff() l"))[0].l.length===2);
// payments
const pr=await as("S2",`select request_payment('${C1}','VC123456','100','paid') id`);t("student requests payment",!err(pr));
t("student cannot approve own payment",err(await as("S2",`select decide_payment('${pr[0].id}',true,30)`)));
t("moderator cannot approve",err(await as("MD",`select decide_payment('${pr[0].id}',true,30)`)));
t("assistant approves payment -> enrollment",!err(await as("AS",`select decide_payment('${pr[0].id}',true,30)`))&&(await as("S2","select * from enrollments")).length>=1);
t("approved twice rejected",err(await as("AS",`select decide_payment('${pr[0].id}',true,30)`)));
// profile
t("student updates own profile via function",!err(await as("S2",`select update_profile('Sara Ahmed Ali','01011111111','3rd','Cairo')`)));
t("student cannot update profile table directly",err(await as("S2",`update profiles set name='x' where id='${U.S2}'`)));
t("anon cannot call staff functions",err(await(async()=>{await db.exec("set role anon");try{await db.query("select staff_students()");await db.exec("reset role");return 1}catch(e){await db.exec("reset role");return "ERR"}})()));
console.log(`TOTAL ${pass}/${pass+fail}`);
