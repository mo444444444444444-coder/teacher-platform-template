// Usage: node create-teacher.mjs --slug arabic-demo --brand "أكاديمية" --teacher "أ. محمد" --subject "اللغة العربية" --grade "ثانوي" --phone 01000000000 --wa 2010... [--project-ref REF] [--org ORG_ID] [--color1 #..] [--color2 #..] [--photo path]
// Env: SB_TOKEN_FILE (Supabase access token file), GH_TOKEN_FILE (GitHub token file). Tokens are read from files, never printed.
import fs from "fs";import path from "path";import crypto from "crypto";import {execSync} from "child_process";
const BOOL=new Set(["dry-run"]);
const A=Object.fromEntries(process.argv.slice(2).reduce((a,x,i,r)=>{if(!x.startsWith("--"))return a;const k=x.slice(2);return BOOL.has(k)?[...a,[k,"true"]]:[...a,[k,r[i+1]]]},[]));
const DRY=!!A["dry-run"];
const SB=DRY?"":fs.readFileSync(process.env.SB_TOKEN_FILE,"utf8").trim(),GH=DRY?"":fs.readFileSync(process.env.GH_TOKEN_FILE,"utf8").trim();
const ROOT=path.resolve(new URL("..",import.meta.url).pathname);const GHU="mo444444444444444-coder";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const log=(...a)=>console.log(new Date().toISOString().slice(11,19),...a);
const sb=async(m,p,b)=>{const r=await fetch("https://api.supabase.com"+p,{method:m,headers:{Authorization:"Bearer "+SB,"content-type":"application/json"},body:b?JSON.stringify(b):undefined});const t=await r.text();let j;try{j=JSON.parse(t)}catch{j=t}if(!r.ok)throw new Error(m+" "+p+" "+r.status+" "+String(t).slice(0,300));return j};
const gh=async(m,p,b)=>{const r=await fetch("https://api.github.com"+p,{method:m,headers:{Authorization:"Bearer "+GH,Accept:"application/vnd.github+json"},body:b?JSON.stringify(b):undefined});const t=await r.text();if(!r.ok&&r.status!==422)throw new Error(m+" "+p+" "+r.status+" "+t.slice(0,200));return t?JSON.parse(t):{}};
for(const k of ["slug","brand","teacher","phone"])if(!A[k])throw new Error("missing --"+k);
if(!/^01[0-9]{9}$/.test(A.phone))throw new Error("bad phone");
if(!/^[a-z0-9-]{3,40}$/.test(A.slug))throw new Error("bad slug");
const t0=Date.now();
if(DRY){
  // Offline rehearsal: validate inputs, prove the site render, no API calls.
  const sql0=fs.readFileSync(path.join(ROOT,"supabase/setup-all.sql"),"utf8");
  if(!sql0.includes("__OWNER_PHONE__"))throw new Error("setup-all.sql missing __OWNER_PHONE__ placeholder");
  const ref="dryrunref";
  const out="/tmp/site-"+A.slug;fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
  execSync(`cd ${ROOT} && git archive HEAD | tar -x -C ${out} && rm -rf ${out}/supabase/tests ${out}/ops ${out}/tests`);
  const q=JSON.stringify;
  fs.writeFileSync(out+"/js/config.js",`window.CONFIG = {
  BRAND: ${q(A.brand)},
  TEACHER_NAME: ${q(A.teacher)},
  TAGLINE: ${q(A.tagline||"تعليم بمستوى عالمي، من موبايلك")},
  HERO_BADGE: "منصة تعليمية متكاملة",
  BIO: ${q(A.bio||"")},
  GRADE: ${q(A.grade||"")},
  SUBJECTS: ${q(A.subject?[A.subject]:[])},
  LOGO_URL: "",
  LOGO_LETTER: ${q([...A.brand][0])},
  PHOTO_URL: ${q(A.photo?"icons/teacher.jpg":"")},
  COLOR_PRIMARY: ${q(A.color1||"#070b14")},
  COLOR_ACCENT: ${q(A.color2||"#e8b84a")},
  WHATSAPP: ${q(A.wa||"")},
  PAYMENT_INFO: ${q(A.pay||"حوّل على فودافون كاش أو إنستاباي وابعت صورة التحويل على واتساب، وهتستلم كود التفعيل.")},
  SUPABASE_URL: ${q("https://"+ref+".supabase.co")},
  SUPABASE_ANON_KEY: "sb_publishable_DRYRUN",
  STORAGE_KEY: ${q("academy_"+A.slug.replace(/-/g,"_"))},
  DEMO_TEACHER_PASSWORD: ""
};
`);
  if(A.photo)fs.copyFileSync(A.photo,out+"/icons/teacher.jpg");
  fs.writeFileSync(out+"/sw.js",fs.readFileSync(out+"/sw.js","utf8").replace(/const V="[^"]*"/,'const V="'+A.slug+'-v1"'));
  const files=execSync(`cd ${out} && find . -type f | wc -l`).toString().trim();
  console.log(JSON.stringify({dry_run:true,slug:A.slug,owner_phone:A.phone,site_files:+files,out,url_would_be:"https://"+GHU+".github.io/"+A.slug+"/"}));
  process.exit(0);
}
// 1) project
let ref=A["project-ref"];
if(!ref){
  const projs=await sb("GET","/v1/projects");log("existing projects:",projs.length,projs.map(p=>p.name+":"+p.status).join(", "));
  const orgs=await sb("GET","/v1/organizations");const org=A.org||orgs[0].slug||orgs[0].id;
  const pass=crypto.randomBytes(18).toString("base64url");
  let p;try{p=await sb("POST","/v1/projects",{name:"teacher-"+A.slug,organization_slug:org,db_pass:pass,region:A.region||"eu-central-1"})}
  catch(e){log("create with region failed, retrying default region:",e.message.slice(0,120));p=await sb("POST","/v1/projects",{name:"teacher-"+A.slug,organization_slug:org,db_pass:pass})}
  ref=p.id||p.ref;log("project created",ref)}
for(let i=0;i<60;i++){const p=await sb("GET","/v1/projects/"+ref);if(p.status==="ACTIVE_HEALTHY"){log("project healthy");break}if(i===59)throw new Error("project not healthy: "+p.status);await sleep(10000)}
// 2) auth config: no email confirmation (students sign up with phone-based emails)
await sb("PATCH","/v1/projects/"+ref+"/config/auth",{mailer_autoconfirm:true,site_url:"https://"+GHU+".github.io/"+A.slug+"/"});log("auth configured");
// 3) schema (setup-all + owner phone)
let sql=fs.readFileSync(path.join(ROOT,"supabase/setup-all.sql"),"utf8").replace("__OWNER_PHONE__",A.phone);
for(let i=0;i<10;i++){try{await sb("POST","/v1/projects/"+ref+"/database/query",{query:sql});log("schema applied");break}catch(e){if(i===9)throw e;log("retry sql:",e.message.slice(0,120));await sleep(8000)}}
// 4) key
const keys=await sb("GET","/v1/projects/"+ref+"/api-keys?reveal=true");const pk=keys.find(k=>k.type==="publishable"||/^sb_publishable_/.test(k.api_key||""));
if(!pk||!/^sb_publishable_/.test(pk.api_key))throw new Error("no publishable key found; keys: "+keys.map(k=>k.name+":"+k.type).join(","));
// 5) site
const out="/tmp/site-"+A.slug;fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
execSync(`cd ${ROOT} && git archive HEAD | tar -x -C ${out} && rm -rf ${out}/supabase/tests ${out}/ops ${out}/tests`);
const q=JSON.stringify;
fs.writeFileSync(out+"/js/config.js",`window.CONFIG = {
  BRAND: ${q(A.brand)},
  TEACHER_NAME: ${q(A.teacher)},
  TAGLINE: ${q(A.tagline||"تعليم بمستوى عالمي، من موبايلك")},
  HERO_BADGE: "منصة تعليمية متكاملة",
  BIO: ${q(A.bio||"")},
  GRADE: ${q(A.grade||"")},
  SUBJECTS: ${q(A.subject?[A.subject]:[])},
  LOGO_URL: "",
  LOGO_LETTER: ${q([...A.brand][0])},
  PHOTO_URL: ${q(A.photo?"icons/teacher.jpg":"")},
  COLOR_PRIMARY: ${q(A.color1||"#070b14")},
  COLOR_ACCENT: ${q(A.color2||"#e8b84a")},
  WHATSAPP: ${q(A.wa||"")},
  PAYMENT_INFO: ${q(A.pay||"حوّل على فودافون كاش أو إنستاباي وابعت صورة التحويل على واتساب، وهتستلم كود التفعيل.")},
  SUPABASE_URL: ${q("https://"+ref+".supabase.co")},
  SUPABASE_ANON_KEY: ${q(pk.api_key)},
  STORAGE_KEY: ${q("academy_"+A.slug.replace(/-/g,"_"))},
  DEMO_TEACHER_PASSWORD: ""
};
`);
if(A.photo)fs.copyFileSync(A.photo,out+"/icons/teacher.jpg");
fs.writeFileSync(out+"/sw.js",fs.readFileSync(out+"/sw.js","utf8").replace(/const V="[^"]*"/,'const V="'+A.slug+'-v1"'));
// 6) repo + pages (the site files contain only the publishable key)
const rc=await gh("POST","/user/repos",{name:A.slug,description:"Teacher platform",private:false});log("repo",rc.full_name||"exists");
const ask="/tmp/ask-"+A.slug+".sh";fs.writeFileSync(ask,`#!/bin/sh\ncase "$1" in Username*) echo ${GHU};; *) cat ${process.env.GH_TOKEN_FILE};; esac\n`,{mode:0o700});
execSync(`cd ${out} && rm -rf .git && git init -q -b main && git add -A && git -c user.name=platform -c user.email=p@x.co commit -qm "Platform" && GIT_ASKPASS=${ask} GIT_TERMINAL_PROMPT=0 git push -f https://github.com/${GHU}/${A.slug}.git main 2>&1 | tail -1`,{stdio:"inherit"});
fs.rmSync(ask);
await gh("POST","/repos/"+GHU+"/"+A.slug+"/pages",{source:{branch:"main",path:"/"}});
const url="https://"+GHU+".github.io/"+A.slug+"/";
log("DONE in",Math.round((Date.now()-t0)/1000),"s");console.log(JSON.stringify({url,ref,supabase_url:"https://"+ref+".supabase.co",out}));
