import {PGlite} from "@electric-sql/pglite";import {pgcrypto} from "@electric-sql/pglite/contrib/pgcrypto";import fs from "fs";
const dir=new URL("..",import.meta.url).pathname;
const pre=`create role anon; create role authenticated; create schema auth;
create table auth.users(id uuid primary key default gen_random_uuid(), raw_user_meta_data jsonb);
create or replace function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid',true),'')::uuid $$;
create schema storage; create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]); create table storage.objects(id uuid default gen_random_uuid(),bucket_id text,name text); create function storage.foldername(n text) returns text[] language sql immutable as $$ select (string_to_array(n,'/'))[1:array_length(string_to_array(n,'/'),1)-1] $$; grant usage on schema storage to anon, authenticated; grant select,insert,update,delete on storage.objects to authenticated;
alter table storage.objects enable row level security;`;
const db=new PGlite({extensions:{pgcrypto}});await db.exec("create extension if not exists pgcrypto;"+pre);
const all=fs.readFileSync(dir+"setup-all.sql","utf8").replace("__OWNER_PHONE__","01012345678");
let pass=0,fail=0;const t=(n,c)=>{console.log((c?"PASS":"FAIL")+" | "+n);c?pass++:fail++};
try{await db.exec(all);t("setup-all runs on empty db",true)}catch(e){t("setup-all runs: "+e.message,false)}
try{await db.exec(all.replace("01012345678","01099999999"));t("setup-all re-runs",true)}catch(e){t("re-run: "+e.message,false)}
const ins=(id,ph)=>db.exec(`insert into auth.users(id,raw_user_meta_data) values('${id}','{"name":"x","phone":"${ph}"}')`);
await ins("00000000-0000-0000-0000-0000000000a1","01111111111");
t("other phone is not teacher",(await db.query("select is_teacher from profiles where phone='01111111111'")).rows[0].is_teacher===false);
await ins("00000000-0000-0000-0000-0000000000a2","0101 234 5678");
t("owner phone becomes teacher (formatting ignored)",(await db.query("select is_teacher from profiles where phone='01012345678'")).rows[0].is_teacher===true);
try{await ins("00000000-0000-0000-0000-0000000000a3","01012345678")}catch(e){}
t("claim used once, duplicate phone cannot make a 2nd teacher",(await db.query("select count(*) c from profiles where is_teacher")).rows[0].c==1);
await db.exec("set role authenticated");let r;try{r=(await db.query("select * from owner_claim")).rows}catch(e){r="ERR"}
t("students cannot read owner_claim",typeof r==="string");await db.exec("reset role");
console.log(`TOTAL ${pass}/${pass+fail}`);
