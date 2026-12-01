import {PGlite} from "@electric-sql/pglite";
import {pgcrypto} from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "fs";
const schema=fs.readFileSync("/downloads/felefal-academy/supabase/schema.sql","utf8");
const pre=`create role anon; create role authenticated; create schema auth;
create table auth.users(id uuid primary key default gen_random_uuid(), raw_user_meta_data jsonb);
create or replace function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid',true),'')::uuid $$;`;
for (const variant of ["fresh","preexisting"]) {
 const db=new PGlite({extensions:{pgcrypto}});
 await db.exec("create extension if not exists pgcrypto;"+pre);
 if(variant==="preexisting") await db.exec("create table profiles(id uuid primary key references auth.users on delete cascade, full_name text); alter table profiles enable row level security; create policy own on profiles for update using (id=auth.uid());");
 try{ await db.exec(schema); await db.exec(schema); console.log(variant,"OK (ran twice)"); }catch(e){console.log(variant,"FAIL",e.message);continue}
 // functional tests
 const q=async(sql)=>{try{return (await db.query(sql)).rows}catch(e){return "ERR "+e.message}};
 await db.exec("insert into auth.users(id,raw_user_meta_data) values('00000000-0000-0000-0000-00000000000a','{\"name\":\"A A\",\"phone\":\"0100\"}'),('00000000-0000-0000-0000-00000000000b','{\"name\":\"B B\",\"phone\":\"0111\"}')");
 console.log(variant,"profiles",JSON.stringify(await q("select name,phone,is_teacher from profiles order by phone")));
 console.log(variant,"is_teacher fn",JSON.stringify(await q("select is_teacher()")));
 if(variant==="fresh"){
  await db.exec("insert into courses(id,title) values('10000000-0000-0000-0000-000000000001','c1'),('10000000-0000-0000-0000-000000000002','c2'); insert into lessons(course_id,title,free) values('10000000-0000-0000-0000-000000000001','l1',false),('10000000-0000-0000-0000-000000000002','l2',true); insert into codes(code,course_id) values('AAAA-1111','10000000-0000-0000-0000-000000000001');");
  const as=async(uid,sql)=>{await db.exec(`set request.uid='${uid}'; set role authenticated`);const r=await q(sql);await db.exec("reset role");return r};
  const A='00000000-0000-0000-0000-00000000000a',B='00000000-0000-0000-0000-00000000000b';
  console.log("A sees lessons (expect only free):",JSON.stringify(await as(A,"select title from lessons")));
  console.log("A reads codes (expect []):",JSON.stringify(await as(A,"select * from codes")));
  console.log("A self-promote:",JSON.stringify(await as(A,"update profiles set is_teacher=true where id='"+A+"' returning id")));
  console.log("A insert profile:",JSON.stringify(await as(A,"insert into profiles(id,name,is_teacher) values(gen_random_uuid(),'x',true)")));
  console.log("A write course:",JSON.stringify(await as(A,"insert into courses(title) values('hack') returning id")));
  console.log("A update course:",JSON.stringify(await as(A,"update courses set title='h' returning id")));
  console.log("A insert code:",JSON.stringify(await as(A,"insert into codes(code,course_id) values('X','10000000-0000-0000-0000-000000000001')")));
  console.log("A self-enroll:",JSON.stringify(await as(A,"insert into enrollments values('"+A+"','10000000-0000-0000-0000-000000000001')")));
  console.log("A redeem good:",JSON.stringify(await as(A,"select redeem_code('aaaa-1111')")));
  console.log("A sees lessons now:",JSON.stringify(await as(A,"select title from lessons order by title")));
  console.log("B sees lessons (expect free only):",JSON.stringify(await as(B,"select title from lessons order by title")));
  console.log("B redeem used code:",JSON.stringify(await as(B,"select redeem_code('AAAA-1111')")));
  await as(A,"insert into progress(student_id,lesson_id) select '"+A+"',id from lessons limit 1");
  console.log("B reads A progress (expect []):",JSON.stringify(await as(B,"select * from progress")));
  console.log("B insert progress as A:",JSON.stringify(await as(B,"insert into progress(student_id,lesson_id) select '"+A+"',id from lessons limit 1")));
  console.log("B reads profiles (expect only self):",JSON.stringify(await as(B,"select name from profiles")));
  console.log("B read A attempts:",JSON.stringify(await as(B,"select * from attempts")));
  await as(A,"insert into homework(id,course_id,title) values('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','h')").catch(()=>{});
  await db.exec("insert into homework(id,course_id,title) values('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','h')");
  console.log("A submit hw with fake grade (grade must be empty):",JSON.stringify(await as(A,"insert into submissions(student_id,homework_id,text,grade,comment) values('"+A+"','20000000-0000-0000-0000-000000000001','t','A+','great') returning grade,comment")));
  console.log("A update own grade (must stay empty):",JSON.stringify(await as(A,"update submissions set grade='A+',text='t2' where student_id='"+A+"' returning grade,text")));
  console.log("A ask question with fake answer (answer empty):",JSON.stringify(await as(A,"insert into questions(student_id,lesson_id,text,answer) select '"+A+"',id,'q','fake' from lessons limit 1 returning answer")));
  console.log("B update A question (expect []):",JSON.stringify(await as(B,"update questions set answer='x' returning id")));
  console.log("parent_report with real token:",JSON.stringify(await q("select parent_report(parent_token)->'student' s, jsonb_array_length(parent_report(parent_token)->'courses') c from profiles where phone='0100'")));
  console.log("B update settings:",JSON.stringify(await as(B,"update settings set data='{\"x\":1}' returning id")));
  await db.exec("update profiles set is_teacher=true where phone='0100'");
  console.log("A (teacher) write course:",JSON.stringify(await as(A,"insert into courses(title) values('ok') returning title")));
  console.log("A teacher sees all codes/profiles:",JSON.stringify(await as(A,"select (select count(*) from codes) c,(select count(*) from profiles) p")));
  console.log("anon parent_report bad token:",JSON.stringify(await q("select parent_report('zzz')")));
  console.log("leaderboard:",JSON.stringify(await as(A,"select * from leaderboard()")));
 }
}
