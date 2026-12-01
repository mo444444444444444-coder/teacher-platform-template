// طبقة البيانات الحقيقية (Supabase). بتشتغل بس لو SUPABASE_URL و SUPABASE_ANON_KEY متحطين في config.js.
// بتستخدم المفتاح العام (publishable/anon) بس. مفيش service_role هنا ولا في أي مكان في الكود.
// كل الحماية الفعلية (مين يشوف إيه ومين يكتب إيه) بتتنفذ في قاعدة البيانات بسياسات RLS (supabase/schema.sql).
(function(){
const CF=window.CONFIG||{};
if(!CF.SUPABASE_URL||!CF.SUPABASE_ANON_KEY) return;
const URL_=CF.SUPABASE_URL.replace(/\/+$/,""),KEY=CF.SUPABASE_ANON_KEY;
const SK=(CF.STORAGE_KEY||"academy")+"_sb";
const norm=p=>(p||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g,"");
const emailOf=ph=>"p"+ph+"@students.academy-app.net";
const ms=t=>t?new Date(t).getTime():0;
let SES=null;try{SES=JSON.parse(localStorage.getItem(SK))}catch(e){}
let P=null,TEACH=false,loaded=false;
const saveS=s=>{SES=s;if(s)localStorage.setItem(SK,JSON.stringify(s));else localStorage.removeItem(SK)};
const arMsg=m=>{m=String(m||"");
  if(/already registered|already been registered/i.test(m)) return "الرقم ده مسجل قبل كده، سجل دخول";
  if(/invalid login|invalid_credentials/i.test(m)) return "الرقم أو الباسورد غلط";
  if(/rate limit|too many/i.test(m)) return "محاولات كتير، استنى شوية وجرب تاني";
  if(/password/i.test(m)&&/6|short|weak/i.test(m)) return "الباسورد ضعيف، اكتب 6 حروف أو أرقام على الأقل";
  if(/Failed to fetch|NetworkError/i.test(m)) return "مفيش نت، جرب تاني";
  return m};
async function raw(path,o){
  o=o||{};const h={apikey:KEY,"Content-Type":"application/json"};
  if(SES&&SES.access_token&&!o.anon) h.Authorization="Bearer "+SES.access_token;
  if(o.prefer) h.Prefer=o.prefer;
  return fetch(URL_+path,{method:o.method||"GET",headers:h,body:o.body===undefined?undefined:JSON.stringify(o.body)});
}
async function refresh(){
  if(!SES||!SES.refresh_token) return false;
  const r=await raw("/auth/v1/token?grant_type=refresh_token",{method:"POST",anon:true,body:{refresh_token:SES.refresh_token}});
  if(!r.ok){saveS(null);P=null;TEACH=false;return false}
  const j=await r.json();saveS({access_token:j.access_token,refresh_token:j.refresh_token,user:j.user});return true;
}
async function api(path,o){
  let r=await raw(path,o);
  if(r.status===401&&SES&&await refresh()) r=await raw(path,o);
  const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}
  if(!r.ok) throw (j&&(j.message||j.msg||j.error_description))||("خطأ "+r.status);
  return j;
}
const q=(t,params)=>api("/rest/v1/"+t+(params?"?"+params:""));
const ins=(t,body,prefer)=>api("/rest/v1/"+t,{method:"POST",body,prefer:prefer||"return=representation"});
const upd=(t,filter,body)=>api("/rest/v1/"+t+"?"+filter,{method:"PATCH",body,prefer:"return=representation"});
const del=(t,filter)=>api("/rest/v1/"+t+"?"+filter,{method:"DELETE"});
const rpc=(f,body)=>api("/rest/v1/rpc/"+f,{method:"POST",body:body||{}});
const eq=v=>"eq."+encodeURIComponent(v);
const pick=(o,keys)=>{const r={};keys.forEach(k=>{if(o[k]!==undefined)r[k]=o[k]});return r};
const course=c=>c&&({...c,desc:c.descr||""});
const nul=v=>v===""||v===undefined?null:v;

async function loadProfile(){
  loaded=true;P=null;TEACH=false;
  if(!SES||!SES.user) return;
  try{const r=await q("profiles","id="+eq(SES.user.id)+"&select=*");P=r&&r[0]||null;TEACH=!!(P&&P.is_teacher)}catch(e){P=null}
}
async function authCall(path,body){
  const r=await raw(path,{method:"POST",anon:true,body});const j=await r.json().catch(()=>({}));
  if(!r.ok) throw arMsg(j.msg||j.message||j.error_description||j.error_code||j.error);
  return j;
}
const D={
  demo:false,
  async me(){
    if(!loaded) await loadProfile();
    if(!P||TEACH) return null;
    return {id:P.id,name:P.name,phone:P.phone,parent_token:P.parent_token};
  },
  isTeacher(){return TEACH},
  async signup({name,phone,password}){
    phone=norm(phone); if(name.trim().length<3) throw "اكتب اسمك الثلاثي";
    if(!/^01[0125]\d{8}$/.test(phone)) throw "رقم الموبايل غير صحيح (11 رقم)";
    if(password.length<6) throw "الباسورد 6 حروف أو أرقام على الأقل";
    const j=await authCall("/auth/v1/signup",{email:emailOf(phone),password,data:{name:name.trim(),phone}});
    if(!j.access_token) throw "الحساب اتعمل بس محتاج تأكيد. كلم المدرس.";
    saveS({access_token:j.access_token,refresh_token:j.refresh_token,user:j.user});await loadProfile();return P;
  },
  async login({phone,password}){
    phone=norm(phone);
    const j=await authCall("/auth/v1/token?grant_type=password",{email:emailOf(phone),password});
    saveS({access_token:j.access_token,refresh_token:j.refresh_token,user:j.user});await loadProfile();
    if(TEACH){await D.logout();throw "ده حساب المدرس، ادخل من صفحة دخول المدرس"}
    return P;
  },
  async teacherLogin(pw,phone){
    phone=norm(phone);
    const j=await authCall("/auth/v1/token?grant_type=password",{email:emailOf(phone),password:pw});
    saveS({access_token:j.access_token,refresh_token:j.refresh_token,user:j.user});await loadProfile();
    if(!TEACH){await D.logout();throw "الحساب ده مش حساب مدرس"}
  },
  async logout(){try{if(SES)await raw("/auth/v1/logout",{method:"POST"})}catch(e){}saveS(null);P=null;TEACH=false;loaded=true},
  async rotateToken(){const t=await rpc("rotate_parent_token");if(P)P.parent_token=t;return t},

  async courses(){return (await q("courses","select=*&order=ord.asc,title.asc")).map(course)},
  async course(id){const r=await q("courses","id="+eq(id)+"&select=*");return course(r[0])},
  async lessons(cid){return q("lessons","course_id="+eq(cid)+"&select=*&order=ord.asc")},
  async lesson(id){const r=await q("lessons","id="+eq(id)+"&select=*");return r[0]},
  async enrolled(sid,cid){
    if(!sid) return false;
    const c=await q("courses","id="+eq(cid)+"&select=is_free");if(c[0]&&c[0].is_free) return true;
    return (await q("enrollments","student_id="+eq(sid)+"&course_id="+eq(cid)+"&select=course_id")).length>0},
  async redeem(sid,c){
    try{return await rpc("redeem_code",{p_code:(c||"").trim().toUpperCase()})}
    catch(e){throw (typeof e==="string"?e:"الكود غلط، اتأكد منه")}},
  async quizzesForCourse(cid){return q("quizzes","course_id="+eq(cid)+"&select=*")},
  async quiz(id){const r=await q("quizzes","id="+eq(id)+"&select=*");return r[0]},
  async setDone(sid,lid,done){
    await del("progress","student_id="+eq(sid)+"&lesson_id="+eq(lid));
    if(done) await ins("progress",{student_id:sid,lesson_id:lid},"return=minimal")},
  async progress(sid){return (await q("progress","student_id="+eq(sid)+"&select=*")).map(p=>({...p,at:ms(p.at)}))},
  async submitAttempt(sid,qid,score,total){await ins("attempts",{student_id:sid,quiz_id:qid,score,total},"return=minimal")},
  async attempts(sid){return (await q("attempts","student_id="+eq(sid)+"&select=*&order=at.asc")).map(a=>({...a,at:ms(a.at)}))},
  async ask(sid,lid,text){await ins("questions",{student_id:sid,lesson_id:lid,text},"return=minimal")},
  async myQuestions(sid,lid){return (await q("questions","student_id="+eq(sid)+(lid?"&lesson_id="+eq(lid):"")+"&select=*&order=at.asc")).map(x=>({...x,at:ms(x.at)}))},
  async parentReport(token){return await rpc("parent_report",{p_token:token})},

  // المدرس
  async t_saveCourse(c){
    const b=pick({title:c.title,descr:c.desc,grade:c.grade,subject:c.subject,price:c.price,old_price:c.old_price,month:c.month,starts:c.starts===""?null:c.starts,is_free:c.is_free},["title","descr","grade","subject","price","old_price","month","starts","is_free"]);
    const r=c.id?await upd("courses","id="+eq(c.id),b):await ins("courses",b);return course(r[0])},
  async t_delCourse(id){await del("courses","id="+eq(id))},
  async t_saveLesson(l){
    const b=pick(l,["course_id","title","video","pdf_url","notes","free"]);
    if(l.id){const r=await upd("lessons","id="+eq(l.id),b);return r[0]}
    const n=(await q("lessons","course_id="+eq(l.course_id)+"&select=id")).length;b.ord=n+1;return (await ins("lessons",b))[0]},
  async t_delLesson(id){await del("lessons","id="+eq(id))},
  async t_saveQuiz(x){
    const b={course_id:x.course_id,lesson_id:nul(x.lesson_id),title:x.title,minutes:x.minutes||0,opens_at:nul(x.opens_at),closes_at:nul(x.closes_at),questions:x.questions};
    const r=x.id?await upd("quizzes","id="+eq(x.id),b):await ins("quizzes",b);return r[0]},
  async t_delQuiz(id){await del("quizzes","id="+eq(id))},
  async t_makeCodes(cid,n){
    const a="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",rows=[];
    for(let i=0;i<n;i++){const u=new Uint8Array(8);crypto.getRandomValues(u);let s="";for(let k=0;k<8;k++)s+=a[u[k]%a.length];rows.push({code:s.slice(0,4)+"-"+s.slice(4),course_id:cid})}
    const r=await ins("codes",rows);return r.map(k=>({...k,used_by:null,created:ms(k.created_at)}))},
  async t_codes(){return (await q("codes","select=*&order=created_at.desc")).map(k=>({...k,created:ms(k.created_at)}))},
  async t_students(){
    const [ps,en,pr,at]=await Promise.all([q("profiles","is_teacher=eq.false&select=*&order=created_at.desc"),q("enrollments","select=*"),q("progress","select=student_id,lesson_id"),q("attempts","select=*")]);
    return ps.map(s=>({...s,created:ms(s.created_at),enrollments:en.filter(e=>e.student_id===s.id),done:pr.filter(p=>p.student_id===s.id).length,attempts:at.filter(a=>a.student_id===s.id).map(a=>({...a,at:ms(a.at)}))}))},
  async t_questions(){
    const [qs,ps,ls]=await Promise.all([q("questions","select=*&order=at.asc"),q("profiles","select=id,name"),q("lessons","select=id,title")]);
    return qs.map(x=>({...x,at:ms(x.at),student:(ps.find(p=>p.id===x.student_id)||{}).name,lesson:(ls.find(l=>l.id===x.lesson_id)||{}).title}))},
  async t_answer(id,text){await upd("questions","id="+eq(id),{answer:text})},

  async settings(){try{const r=await q("settings","id=eq.1&select=data");return (r[0]&&r[0].data)||{}}catch(e){return {}}},
  async t_uploadImage(blob,kind){
    const ext=blob.type==="image/png"?"png":"jpg",name=kind+"-"+Date.now()+"."+ext;
    const go=()=>fetch(URL_+"/storage/v1/object/branding/"+name,{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+(SES&&SES.access_token),"Content-Type":blob.type,"Cache-Control":"public, max-age=31536000"},body:blob});
    let r=await go();if(r.status===401&&await refresh())r=await go();
    if(!r.ok) throw "تعذر رفع الصورة. تأكد إن التخزين متفعّل (ملف supabase/storage.sql) وإنك داخل بحساب المدرس";
    return URL_+"/storage/v1/object/public/branding/"+name},
  async changePassword(cur,nw){
    const em=SES&&SES.user&&SES.user.email;if(!em) throw "سجل دخول تاني الأول";
    try{await authCall("/auth/v1/token?grant_type=password",{email:em,password:cur})}catch(e){throw "الباسورد الحالي غلط"}
    await api("/auth/v1/user",{method:"PUT",body:{password:nw}})},
  async t_saveSettings(o){await upd("settings","id=eq.1",{data:o})},
  async announcements(){return (await q("announcements","select=*&order=at.desc")).map(a=>({...a,at:ms(a.at)}))},
  async t_addAnnouncement(text,link){await ins("announcements",{text,link:link||""},"return=minimal")},
  async t_delAnnouncement(id){await del("announcements","id="+eq(id))},
  async leaderboard(){return (await rpc("leaderboard")).map(r=>({id:r.name,name:r.name,points:+r.points}))},
  async logActivity(sid,lid){try{await ins("activity",{student_id:sid,lesson_id:lid},"return=minimal")}catch(e){}},
  async activity(sid){return (await q("activity","student_id="+eq(sid)+"&select=*&order=at.desc&limit=300")).map(a=>({...a,at:ms(a.at)}))},
  async homeworkFor(cid){return (await q("homework","course_id="+eq(cid)+"&select=*&order=at.asc")).map(h=>({...h,desc:h.descr||"",at:ms(h.at)}))},
  async t_saveHomework(h){
    const b={course_id:h.course_id,title:h.title,descr:h.desc||"",due:h.due||""};
    const r=h.id?await upd("homework","id="+eq(h.id),b):await ins("homework",b);return r[0]},
  async t_delHomework(id){await del("homework","id="+eq(id))},
  async submitHomework(sid,hid,text){
    const ex=await q("submissions","student_id="+eq(sid)+"&homework_id="+eq(hid)+"&select=id");
    if(ex[0]) await upd("submissions","id="+eq(ex[0].id),{text,at:new Date().toISOString()});
    else await ins("submissions",{student_id:sid,homework_id:hid,text},"return=minimal")},
  async mySubmission(sid,hid){const r=await q("submissions","student_id="+eq(sid)+"&homework_id="+eq(hid)+"&select=*");return r[0]?{...r[0],at:ms(r[0].at)}:undefined},
  async t_submissions(){
    const [ss,ps,hs]=await Promise.all([q("submissions","select=*&order=at.asc"),q("profiles","select=id,name,phone"),q("homework","select=id,title")]);
    return ss.map(x=>({...x,at:ms(x.at),student:(ps.find(p=>p.id===x.student_id)||{}).name,phone:(ps.find(p=>p.id===x.student_id)||{}).phone,hw:(hs.find(h=>h.id===x.homework_id)||{}).title}))},
  async t_grade(id,grade,comment){await upd("submissions","id="+eq(id),{grade,comment})},
  async t_resetDemo(){}
};
window.DB=D;
})();
