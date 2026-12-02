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
await db.exec(`create schema storage; create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]); create table storage.objects(id uuid default gen_random_uuid(),bucket_id text,name text); alter table storage.objects enable row level security; create function storage.foldername(n text) returns text[] language sql immutable as $$ select (string_to_array(n,'/'))[1:array_length(string_to_array(n,'/'),1)-1] $$; grant usage on schema storage to anon, authenticated; grant select,insert,update,delete on storage.objects to authenticated;`);
const st3=fs.readFileSync(dir+"storage-v3.sql","utf8");await db.exec(st3);await db.exec(st3);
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

const C2="10000000-0000-0000-0000-000000000002",L2="20000000-0000-0000-0000-000000000002";
await as("T",`insert into courses(id,title) values('${C1}','Course 1'),('${C2}','Course 2')`);
await as("T",`insert into lessons(id,course_id,title) values('${L1}','${C1}','L1'),('${L2}','${C1}','L2')`);
await as("T",`select add_staff('0133','assistant')`);await as("T",`select add_staff('0144','moderator')`);
await as("T",`select grant_access('${U.S1}','${C1}',0)`);
// attendance
const D="2026-12-01";
t("student cannot mark attendance",err(await as("S1",`select mark_attendance('${C1}','${D}','[{"student_id":"${U.S1}","status":"present"}]')`)));
t("moderator cannot mark attendance",err(await as("MD",`select mark_attendance('${C1}','${D}','[]')`)));
t("sheet lists only enrolled students",(await as("AS",`select attendance_sheet('${C1}','${D}') s`))[0].s.length===1);
t("assistant marks attendance",(await as("AS",`select mark_attendance('${C1}','${D}','[{"student_id":"${U.S1}","status":"late","note":"x"}]') n`))[0].n===1);
t("remark updates not duplicates",(await as("AS",`select mark_attendance('${C1}','${D}','[{"student_id":"${U.S1}","status":"present"}]') n`))[0].n===1&&(await as("T","select count(*)::int c from attendance"))[0].c===1);
t("invalid status skipped",(await as("AS",`select mark_attendance('${C1}','${D}','[{"student_id":"${U.S1}","status":"hacked"}]') n`))[0].n===0);
t("student sees own attendance only",(await as("S1","select * from attendance")).length===1&&(await as("S2","select * from attendance")).length===0);
t("student cannot insert attendance directly",err(await as("S1",`insert into attendance(course_id,student_id,day,status) values('${C1}','${U.S1}','${D}','present')`)));
t("summary counts",(await as("AS",`select attendance_summary('${C1}') s`))[0].s[0].present===1);
// certificates
t("certificate refused before finishing",err(await as("S1",`select issue_certificate('${C1}')`)));
await as("S1",`insert into progress(student_id,lesson_id) values('${U.S1}','${L1}')`);
t("still refused with 1 of 2 lessons",err(await as("S1",`select issue_certificate('${C1}')`)));
await as("S1",`insert into progress(student_id,lesson_id) values('${U.S1}','${L2}')`);
const cert=await as("S1",`select issue_certificate('${C1}') c`);t("certificate issued after all lessons",!err(cert)&&/^C-[0-9A-F]{12}$/.test(cert[0].c));
t("issuing again returns same code",(await as("S1",`select issue_certificate('${C1}') c`))[0].c===cert[0].c);
t("not-enrolled student cannot get certificate",err(await as("S2",`select issue_certificate('${C1}')`)));
await db.exec("set role anon");const vr=(await db.query(`select verify_certificate('${cert[0].c.toLowerCase()}') v`)).rows[0].v;const bad=(await db.query(`select verify_certificate('C-NOPE') v`)).rows[0].v;await db.exec("reset role");
t("anyone can verify a certificate by code (lowercase ok)",vr&&vr.course==="Course 1"&&vr.name==="S1 user");
t("wrong code returns nothing",bad===null);
t("student cannot insert certificate directly",err(await as("S2",`insert into certificates(code,student_id,course_id) values('C-FAKE','${U.S2}','${C1}')`)));
// store
const P1="40000000-0000-0000-0000-000000000001",P2="40000000-0000-0000-0000-000000000002";
t("student cannot create product",err(await as("S1",`insert into products(id,title) values('${P1}','x')`)));
t("assistant cannot create product",err(await as("AS",`insert into products(id,title) values('${P1}','x')`)));
await as("T",`insert into products(id,title,price) values('${P1}','Book','100 EGP')`);await as("T",`insert into products(id,title,active) values('${P2}','Hidden',false)`);
await db.exec("select set_config('request.uid','',false); set role anon");const pa=(await db.query("select * from products")).rows;await db.exec("reset role");
t("anon sees only active products",pa.length===1&&pa[0].title==="Book");
t("order needs a valid phone",err(await as("S1",`select place_order('${P1}','123','addr','')`)));
t("cannot order inactive product",err(await as("S1",`select place_order('${P2}','01011112222','addr','')`)));
const od=await as("S1",`select place_order('${P1}','01011112222','Cairo','') id`);t("student places order",!err(od));
t("other student cannot see order",(await as("S2","select * from orders")).length===0);
t("student cannot change order status",err(await as("S1",`select set_order_status('${od[0].id}','delivered')`)));
t("student cannot list all orders",err(await as("S1","select staff_orders()")));
t("assistant lists and updates orders",(await as("AS","select staff_orders() o"))[0].o.length===1&&!err(await as("AS",`select set_order_status('${od[0].id}','confirmed')`))&&(await as("S1","select status from orders"))[0].status==="confirmed");
t("invalid order status rejected",err(await as("AS",`select set_order_status('${od[0].id}','bogus')`)));
// analytics
t("student cannot read analytics",err(await as("S1","select staff_analytics()")));
t("moderator cannot read analytics",err(await as("MD","select staff_analytics()")));
const an=await as("AS","select staff_analytics() a");t("assistant reads analytics",!err(an)&&an[0].a.students===2&&an[0].a.courses.length===2&&an[0].a.new_orders===0);
// storage
const MP=`${C1}/doc.pdf`,MP2=`${C2}/doc.pdf`;
t("teacher uploads material",!err(await as("T",`insert into storage.objects(bucket_id,name) values('materials','${MP}'),('materials','${MP2}')`)));
t("student cannot upload material",err(await as("S1",`insert into storage.objects(bucket_id,name) values('materials','${C1}/x.pdf')`)));
t("enrolled student reads material of own course only",(await as("S1","select name from storage.objects where bucket_id='materials'")).length===1);
t("non-enrolled student reads nothing",(await as("S2","select name from storage.objects where bucket_id='materials'")).length===0);
t("owner reads everything",(await as("T","select name from storage.objects where bucket_id='materials'")).length===2);
t("student uploads own submission",!err(await as("S1",`insert into storage.objects(bucket_id,name) values('submissions','${U.S1}/hw1.pdf')`)));
t("student cannot upload into another student's folder",err(await as("S1",`insert into storage.objects(bucket_id,name) values('submissions','${U.S2}/hw1.pdf')`)));
t("other student cannot read submission",(await as("S2","select name from storage.objects where bucket_id='submissions'")).length===0);
t("assistant reads submission",(await as("AS","select name from storage.objects where bucket_id='submissions'")).length===1);
t("submission upload from another device refused",err(await as("S1",`insert into storage.objects(bucket_id,name) values('submissions','${U.S1}/hw2.pdf')`,"wrongkey")));
console.log(`TOTAL ${pass}/${pass+fail}`);
