// طبقة البيانات: وضع التجربة (localStorage). ربط Supabase بيتضاف في المرحلة الجاية بنفس الدوال.
(function(){
const CF=window.CONFIG;const KEY=CF.STORAGE_KEY||"academy_demo_v2";
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
function seed(){
  const c1=uid(),c2=uid(),c3=uid();
  const l=[
   ["مقدمة: إزاي تذاكر المادة دي",""],
   ["الوحدة الأولى: الدرس الأول",""],
   ["الوحدة الأولى: الدرس الثاني",""],
   ["الوحدة الأولى: مراجعة وتدريبات",""]
  ].map((x,i)=>({id:uid(),course_id:c1,title:x[0],video:x[1],pdf_url:"",notes:"",ord:i+1,free:i===0}));
  const q={id:uid(),course_id:c1,lesson_id:l[2].id,title:"كويز تجريبي",minutes:0,questions:[
    {q:"أفضل وقت لمراجعة الدرس يكون:",options:["بعد الشرح مباشرة","قبل الامتحان بليلة بس","مفيش داعي للمراجعة","بعد شهر"],answer:0},
    {q:"لما بتسأل المدرس سؤال، بتلاقي الرد فين؟",options:["تحت الدرس في المنصة","في الإعلانات بس","مفيش رد","في تقرير ولي الأمر"],answer:0},
    {q:"الكويز بيتصحح:",options:["فوراً بعد التسليم","بعد أسبوع","يدوياً بس","مش بيتصحح"],answer:0}]};
  return {
    courses:[{id:c1,title:"كورس تجريبي: "+(CF.SUBJECTS[0]||"المادة"),desc:"شرح مبسط لكل وحدات المنهج مع تدريبات وكويزات بعد كل درس. (ده كورس تجريبي، عدله أو احذفه من لوحة المدرس)",grade:CF.GRADE,subject:CF.SUBJECTS[0]||""},
      {id:c2,title:"مراجعة نهائية",desc:"ملخصات مركزة وتدريبات على كل أجزاء المنهج قبل الامتحان.",grade:CF.GRADE,subject:CF.SUBJECTS[0]||"",price:"250 ج"},
      {id:c3,title:"كورس مجاني: أساسيات",desc:"ابدأ من هنا: شرح الأساسيات بشكل مبسط ومجاني لكل الطلاب.",grade:CF.GRADE,subject:CF.SUBJECTS[0]||"",is_free:true}],
    products:[{id:uid(),title:"ملزمة المراجعة النهائية",descr:"ملخص شامل لكل المنهج في ملزمة واحدة، تتسلم من المدرس أو بالشحن.",price:"120 جنيه",image:"",active:true},
      {id:uid(),title:"كتاب التدريبات",descr:"تدريبات محلولة على كل وحدة مع نماذج امتحانات.",price:"90 جنيه",image:"",active:true}],
    orders:[],
    lessons:l.concat(["الدرس الأول","الدرس الثاني"].map((t,i)=>({id:uid(),course_id:c2,title:t,video:"",pdf_url:"",notes:"",ord:i+1,free:i===0})),["مقدمة","الأساسيات"].map((t,i)=>({id:uid(),course_id:c3,title:t,video:"",pdf_url:"",notes:"",ord:i+1,free:true}))),quizzes:[q],codes:[],students:[],enrollments:[],progress:[],attempts:[],questions:[],
    session:null,teacher:false,demo:true,settings:{},announcements:[],homework:[],submissions:[],activity:[]
  };
}
let S; try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||!S.courses){S=seed();localStorage.setItem(KEY,JSON.stringify(S))}["announcements","homework","submissions","activity","payments","staff","comments","qsessions"].forEach(k=>S[k]=S[k]||[]);S.settings=S.settings||{};
const save=()=>localStorage.setItem(KEY,JSON.stringify(S));
const norm=p=>(p||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g,"");
function code(){const a="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";let s="";for(let i=0;i<8;i++)s+=a[Math.floor(Math.random()*a.length)];return s.slice(0,4)+"-"+s.slice(4)}
const D={
  demo:true,
  async me(){return S.session?S.students.find(s=>s.id===S.session)||null:null},
  isTeacher(){return !!S.teacher},
  async signup({name,phone,password}){
    phone=norm(phone); if(name.trim().length<3) throw "اكتب اسمك الثلاثي";
    if(!/^01[0125]\d{8}$/.test(phone)) throw "رقم الموبايل غير صحيح (11 رقم)";
    if(password.length<6) throw "الباسورد 6 حروف أو أرقام على الأقل";
    if(S.students.some(s=>s.phone===phone)) throw "الرقم ده مسجل قبل كده، سجل دخول";
    const st={id:uid(),name:name.trim(),phone,password,parent_token:uid()+uid(),created:Date.now()};
    S.students.push(st);S.session=st.id;S.teacher=false;save();return st},
  async login({phone,password}){
    phone=norm(phone);const st=S.students.find(s=>s.phone===phone&&s.password===password);
    if(!st) throw "الرقم أو الباسورد غلط"; S.session=st.id;S.teacher=false;save();return st},
  async claimTeacher(){return false},
  async teacherLogin(pw){ if(pw!==(S.settings.TPW||CF.DEMO_TEACHER_PASSWORD||"teacher123")) throw "الباسورد غلط"; S.teacher=true;S.session=null;save()},
  async logout(){S.session=null;S.teacher=false;save()},
  async courses(){return S.courses},
  async course(id){return S.courses.find(c=>c.id===id)},
  async lessons(cid){return S.lessons.filter(l=>l.course_id===cid).sort((a,b)=>a.ord-b.ord)},
  async lesson(id){return S.lessons.find(l=>l.id===id)},
  async enrolled(sid,cid){const c=S.courses.find(x=>x.id===cid);return !!(sid&&c&&c.is_free)||S.enrollments.some(e=>e.student_id===sid&&e.course_id===cid&&(!e.expires||e.expires>Date.now()))},
  async redeem(sid,c){
    c=(c||"").trim().toUpperCase();const k=S.codes.find(x=>x.code===c);
    if(!k) throw "الكود غلط، اتأكد منه"; if(k.used_by) throw "الكود ده اتستخدم قبل كده";
    k.used_by=sid;k.used_at=Date.now();S.enrollments.push({student_id:sid,course_id:k.course_id});save();return k.course_id},
  async quizzesForCourse(cid){return S.quizzes.filter(q=>q.course_id===cid).map(q=>({...q,n:q.questions.length}))},
  async quiz(id){return S.quizzes.find(q=>q.id===id)},
  async t_quiz(id){return S.quizzes.find(q=>q.id===id)},
  async quizInfo(id){const z=S.quizzes.find(q=>q.id===id);if(!z)return null;const used=S.qsessions.filter(x=>x.quiz_id===id&&x.student_id===S.session&&x.done).length;
    return {id:z.id,title:z.title,course_id:z.course_id,minutes:z.minutes||0,questions:z.bank_size>0&&z.bank_size<z.questions.length?z.bank_size:z.questions.length,max_attempts:z.max_attempts||0,attempts_used:used,pass_mark:z.pass_mark||0,opens_at:z.opens_at?new Date(z.opens_at).getTime():null,closes_at:z.closes_at?new Date(z.closes_at).getTime():null,access:true}},
  async startQuiz(id){
    const z=S.quizzes.find(q=>q.id===id);if(!z)throw "الكويز مش موجود";const me=S.session;
    let s=S.qsessions.find(x=>x.quiz_id===id&&x.student_id===me&&!x.done&&(!z.minutes||x.at+z.minutes*60000>Date.now()));
    if(!s){const used=S.qsessions.filter(x=>x.quiz_id===id&&x.student_id===me&&x.done).length;
      if(z.max_attempts>0&&used>=z.max_attempts&&!S.teacher)throw "خلصت محاولاتك في الكويز ده";
      let idx=z.questions.map((_,i)=>i);if(z.bank_size>0&&z.bank_size<idx.length){idx=idx.sort(()=>Math.random()-.5).slice(0,z.bank_size)}
      const perms=idx.map(i=>z.questions[i].options.map((_,j)=>j).sort(()=>Math.random()-.5));
      s={id:uid(),quiz_id:id,student_id:me,idx,perms,at:Date.now(),done:false};S.qsessions.push(s);save()}
    return {session_id:s.id,title:z.title,minutes:z.minutes||0,pass_mark:z.pass_mark||0,course_id:z.course_id,started_at:s.at,now:Date.now(),
      questions:s.idx.map((qi,p)=>({q:z.questions[qi].q,img:z.questions[qi].img||null,options:s.perms[p].map(o=>z.questions[qi].options[o])}))}},
  async submitQuiz(sid,answers){
    const s=S.qsessions.find(x=>x.id===sid&&!x.done);if(!s)throw "الجلسة دي خلصت أو مش بتاعتك";const z=S.quizzes.find(q=>q.id===s.quiz_id);let sc=0;
    const review=s.idx.map((qi,p)=>{const q=z.questions[qi],pm=s.perms[p],a=answers[p]!=null?answers[p]:-1;const cd=pm.findIndex(o=>o===q.answer);if(a>=0&&a<pm.length&&pm[a]===q.answer)sc++;return {correct:cd,explanation:q.explanation||""}});
    s.done=true;const tot=s.idx.length;S.attempts.push({id:uid(),student_id:s.student_id,quiz_id:z.id,score:sc,total:tot,at:Date.now()});save();
    return {score:sc,total:tot,passed:!z.pass_mark||Math.floor(100*sc/Math.max(tot,1))>=z.pass_mark,pass_mark:z.pass_mark||0,review}},
  async setDone(sid,lid,done){
    S.progress=S.progress.filter(p=>!(p.student_id===sid&&p.lesson_id===lid));
    if(done)S.progress.push({student_id:sid,lesson_id:lid,at:Date.now()});save()},
  async progress(sid){return S.progress.filter(p=>p.student_id===sid)},
  async submitAttempt(sid,qid,score,total){S.attempts.push({id:uid(),student_id:sid,quiz_id:qid,score,total,at:Date.now()});save()},
  async attempts(sid){return S.attempts.filter(a=>a.student_id===sid)},
  async ask(sid,lid,text){S.questions.push({id:uid(),student_id:sid,lesson_id:lid,text,answer:"",at:Date.now()});save()},
  async myQuestions(sid,lid){return S.questions.filter(q=>q.student_id===sid&&(!lid||q.lesson_id===lid))},
  async parentReport(token){
    const st=S.students.find(s=>s.parent_token===token); if(!st) return null;
    return {student:{name:st.name},
      enrollments:S.enrollments.filter(e=>e.student_id===st.id),
      progress:S.progress.filter(p=>p.student_id===st.id),
      attempts:S.attempts.filter(a=>a.student_id===st.id),
      activity:S.activity.filter(a=>a.student_id===st.id),
      submissions:S.submissions.filter(a=>a.student_id===st.id).map(x=>({...x,hw:(S.homework.find(h=>h.id===x.homework_id)||{}).title})),
      lessons:S.lessons,quizzes:S.quizzes,courses:S.courses}},
  // المدرس
  async t_saveCourse(c){ if(c.id){Object.assign(S.courses.find(x=>x.id===c.id),c)}else{c.id=uid();S.courses.push(c)} save();return c},
  async t_delCourse(id){S.courses=S.courses.filter(c=>c.id!==id);S.lessons=S.lessons.filter(l=>l.course_id!==id);S.quizzes=S.quizzes.filter(q=>q.course_id!==id);save()},
  async t_saveLesson(l){ if(l.id){Object.assign(S.lessons.find(x=>x.id===l.id),l)}else{l.id=uid();l.ord=S.lessons.filter(x=>x.course_id===l.course_id).length+1;S.lessons.push(l)} save();return l},
  async t_delLesson(id){S.lessons=S.lessons.filter(l=>l.id!==id);save()},
  async t_saveQuiz(q){ if(q.id){Object.assign(S.quizzes.find(x=>x.id===q.id),q)}else{q.id=uid();S.quizzes.push(q)} save();return q},
  async t_delQuiz(id){S.quizzes=S.quizzes.filter(q=>q.id!==id);save()},
  async t_makeCodes(cid,n){const out=[];for(let i=0;i<n;i++){const k={code:code(),course_id:cid,used_by:null,created:Date.now()};S.codes.push(k);out.push(k)}save();return out},
  async t_codes(){return S.codes},
  async t_students(){return S.students.map(s=>({...s,created:s.created,enrollments:S.enrollments.filter(e=>e.student_id===s.id),done:S.progress.filter(p=>p.student_id===s.id).length,attempts:S.attempts.filter(a=>a.student_id===s.id)}))},
  async t_questions(){return S.questions.map(q=>({...q,student:(S.students.find(s=>s.id===q.student_id)||{}).name,lesson:(S.lessons.find(l=>l.id===q.lesson_id)||{}).title}))},
  async t_answer(id,text){S.questions.find(q=>q.id===id).answer=text;save()},

  // ----- مميزات إضافية -----
  async settings(){return S.settings},
  async t_saveSettings(o){const k=S.settings.TPW;S.settings=o;if(k)S.settings.TPW=k;save()},
  async t_uploadImage(blob,kind){return await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no("تعذر قراءة الصورة");r.readAsDataURL(blob)})},
  async changePassword(cur,nw){if(cur!==(S.settings.TPW||CF.DEMO_TEACHER_PASSWORD||"teacher123"))throw "الباسورد الحالي غلط";S.settings.TPW=nw;save()},
  async announcements(){return S.announcements.slice().sort((a,b)=>b.at-a.at)},
  async t_addAnnouncement(text,link){S.announcements.push({id:uid(),text,link:link||"",at:Date.now()});save()},
  async t_delAnnouncement(id){S.announcements=S.announcements.filter(a=>a.id!==id);save()},
  async leaderboard(cid){
    const best={};S.attempts.forEach(a=>{const q=S.quizzes.find(x=>x.id===a.quiz_id);if(!q||(cid&&q.course_id!==cid))return;const k=a.student_id+"|"+a.quiz_id;const pct=a.score/a.total;if(!(best[k]>=pct))best[k]=pct});
    const pts={};Object.keys(best).forEach(k=>{const sid=k.split("|")[0];pts[sid]=(pts[sid]||0)+Math.round(best[k]*100)});
    S.progress.forEach(p=>{pts[p.student_id]=(pts[p.student_id]||0)+10});
    return Object.keys(pts).map(sid=>{const st=S.students.find(s=>s.id===sid);return st?{id:sid,name:st.name.split(" ").slice(0,2).join(" "),points:pts[sid]}:null}).filter(Boolean).sort((a,b)=>b.points-a.points).slice(0,10)},
  async logActivity(sid,lid){S.activity.push({student_id:sid,lesson_id:lid,at:Date.now()});if(S.activity.length>3000)S.activity=S.activity.slice(-2000);save()},
  async activity(sid){return S.activity.filter(a=>a.student_id===sid)},
  async homeworkFor(cid){return S.homework.filter(h=>h.course_id===cid)},
  async t_saveHomework(h){if(h.id){Object.assign(S.homework.find(x=>x.id===h.id),h)}else{h.id=uid();h.at=Date.now();S.homework.push(h)}save();return h},
  async t_delHomework(id){S.homework=S.homework.filter(h=>h.id!==id);S.submissions=S.submissions.filter(x=>x.homework_id!==id);save()},
  async submitHomework(sid,hid,text){S.submissions=S.submissions.filter(x=>!(x.student_id===sid&&x.homework_id===hid));S.submissions.push({id:uid(),student_id:sid,homework_id:hid,text,at:Date.now(),grade:"",comment:""});save()},
  async mySubmission(sid,hid){return S.submissions.find(x=>x.student_id===sid&&x.homework_id===hid)},
  async t_submissions(){return S.submissions.map(x=>({...x,student:(S.students.find(s=>s.id===x.student_id)||{}).name,phone:(S.students.find(s=>s.id===x.student_id)||{}).phone,hw:(S.homework.find(h=>h.id===x.homework_id)||{}).title}))},
  async t_grade(id,grade,comment){const x=S.submissions.find(y=>y.id===id);x.grade=grade;x.comment=comment;save()},
  role(){return S.teacher?"owner":"student"},
  isStaff(){return !!S.teacher},
  async sessionOk(){return true},
  async requestPayment(cid,ref,amount,note){if((ref||"").trim().length<3)throw "اكتب رقم أو مرجع التحويل";const st=S.students.find(x=>x.id===S.session);S.payments.push({id:uid(),student_id:S.session,student:st&&st.name,phone:st&&st.phone,course_id:cid,course:(S.courses.find(c=>c.id===cid)||{}).title,reference:ref,amount:amount||"",note:note||"",status:"pending",at:Date.now()});save()},
  async myPayments(){return S.payments.filter(x=>x.student_id===S.session)},
  async t_payments(){return S.payments.slice().sort((a,b)=>b.at-a.at)},
  async t_decidePayment(id,ok,days){const r=S.payments.find(x=>x.id===id&&x.status==="pending");if(!r)throw "الطلب ده اتقرر قبل كده";if(ok)await D.t_grant(r.student_id,r.course_id,days);r.status=ok?"approved":"rejected";save()},
  async t_grant(sid,cid,days){S.enrollments=S.enrollments.filter(e=>!(e.student_id===sid&&e.course_id===cid));S.enrollments.push({student_id:sid,course_id:cid,expires:days>0?Date.now()+days*864e5:null});save()},
  async t_revoke(sid,cid){S.enrollments=S.enrollments.filter(e=>!(e.student_id===sid&&e.course_id===cid));save()},
  async t_staff(){return S.staff},
  async t_addStaff(phone,role){phone=norm(phone);const st=S.students.find(s=>s.phone===phone);if(!st)throw "مفيش حساب بالرقم ده. لازم يسجل في المنصة الأول";S.staff=S.staff.filter(x=>x.user_id!==st.id);S.staff.push({user_id:st.id,name:st.name,phone,role});save()},
  async t_removeStaff(id){S.staff=S.staff.filter(x=>x.user_id!==id);save()},
  async comments(lid){return S.comments.filter(c=>c.lesson_id===lid&&(!c.hidden||S.teacher||c.student_id===S.session)).map(c=>({...c,mine:c.student_id===S.session}))},
  async postComment(lid,body,parent){if(!S.session&&!S.teacher)throw "سجل دخول الأول";const st=S.students.find(x=>x.id===S.session);S.comments.push({id:uid(),lesson_id:lid,parent_id:parent||null,body:String(body).slice(0,500),hidden:false,at:Date.now(),student_id:S.session||"owner",author:S.teacher?"فريق المدرس":(st&&st.name.split(" ")[0]),staff:!!S.teacher});save()},
  async moderateComment(id,h){const c=S.comments.find(x=>x.id===id);if(c){c.hidden=h;save()}},
  async updateProfile(o){const st=S.students.find(x=>x.id===S.session);if(!st)throw "سجل دخول الأول";Object.assign(st,{name:o.name,parent_phone:o.parent_phone,grade:o.grade,governorate:o.governorate});save()},
  // v3 demo: حضور، شهادات، متجر، إحصائيات، ملفات
  async t_attSheet(cid,day){S.att=S.att||[];return S.students.filter(s=>S.enrollments.some(e=>e.student_id===s.id&&e.course_id===cid&&(!e.expires||e.expires>Date.now()))).map(s=>{const a=S.att.find(x=>x.course_id===cid&&x.student_id===s.id&&x.day===day);return {student_id:s.id,name:s.name,phone:s.phone,status:a?a.status:null,note:a?a.note:""}})},
  async t_markAtt(cid,day,marks){S.att=S.att||[];let n=0;marks.forEach(m=>{if(!["present","late","absent"].includes(m.status))return;S.att=S.att.filter(x=>!(x.course_id===cid&&x.student_id===m.student_id&&x.day===day));S.att.push({course_id:cid,student_id:m.student_id,day,status:m.status,note:m.note||""});n++});save();return n},
  async t_attSummary(cid){S.att=S.att||[];const ids=[...new Set(S.att.filter(x=>x.course_id===cid).map(x=>x.student_id))];return ids.map(id=>{const l=S.att.filter(x=>x.course_id===cid&&x.student_id===id);return {student_id:id,name:(S.students.find(s=>s.id===id)||{}).name,present:l.filter(x=>x.status==="present").length,late:l.filter(x=>x.status==="late").length,absent:l.filter(x=>x.status==="absent").length}})},
  async myAttendance(){S.att=S.att||[];return S.att.filter(x=>x.student_id===S.session).sort((a,b)=>a.day<b.day?1:-1)},
  async issueCert(cid){S.certs=S.certs||[];const e=S.certs.find(c=>c.student_id===S.session&&c.course_id===cid);if(e)return e.code;const ls=S.lessons.filter(l=>l.course_id===cid);const done=ls.filter(l=>S.progress.some(p=>p.student_id===S.session&&p.lesson_id===l.id)).length;if(!ls.length||done<ls.length)throw "لازم تخلص كل الدروس الأول";const code="C-"+Array.from({length:12},()=>"0123456789ABCDEF"[Math.floor(Math.random()*16)]).join("");S.certs.push({code,student_id:S.session,course_id:cid,at:Date.now()});save();return code},
  async verifyCert(code){S.certs=S.certs||[];const c=S.certs.find(x=>x.code===String(code||"").trim().toUpperCase());if(!c)return null;return {name:(S.students.find(s=>s.id===c.student_id)||{}).name,course:(S.courses.find(x=>x.id===c.course_id)||{}).title,issued_at:c.at,code:c.code}},
  async myCerts(){S.certs=S.certs||[];return S.certs.filter(c=>c.student_id===S.session).map(c=>({...c,issued_at:c.at}))},
  async products(){S.products=S.products||[];return S.products.slice()},
  async t_saveProduct(p){S.products=S.products||[];if(p.id){Object.assign(S.products.find(x=>x.id===p.id),{title:p.title,descr:p.descr||"",price:p.price||"",image:p.image||"",active:p.active!==false})}else S.products.push({id:uid(),title:p.title,descr:p.descr||"",price:p.price||"",image:p.image||"",active:p.active!==false});save()},
  async t_delProduct(id){S.products=(S.products||[]).filter(x=>x.id!==id);save()},
  async placeOrder(pid,phone,address,note){S.orders=S.orders||[];const p=(S.products||[]).find(x=>x.id===pid&&x.active!==false);if(!p)throw "المنتج مش متاح";if(!/^01\d{9}$/.test(String(phone||"").replace(/\D/g,"")))throw "اكتب رقم موبايل صحيح";S.orders.push({id:uid(),student_id:S.session,product_id:pid,phone,address:address||"",note:note||"",status:"new",at:Date.now()});save()},
  async myOrders(){return (S.orders||[]).filter(o=>o.student_id===S.session)},
  async t_orders(){return (S.orders||[]).map(o=>({...o,student:(S.students.find(s=>s.id===o.student_id)||{}).name,product:((S.products||[]).find(p=>p.id===o.product_id)||{}).title,created_at:o.at})).sort((a,b)=>b.at-a.at)},
  async t_setOrder(id,status){const o=(S.orders||[]).find(x=>x.id===id);if(!o)throw "الطلب مش موجود";o.status=status;save()},
  async t_analytics(){const now=Date.now();return {students:S.students.length,new_7d:S.students.filter(s=>s.created>now-7*864e5).length,active_7d:new Set((S.activity||[]).filter(a=>a.at>now-7*864e5).map(a=>a.student_id)).size,pending_payments:S.payments.filter(p=>p.status==="pending").length,new_orders:(S.orders||[]).filter(o=>o.status==="new").length,courses:S.courses.map(c=>({id:c.id,title:c.title,enrolled:S.enrollments.filter(e=>e.course_id===c.id).length,lessons:S.lessons.filter(l=>l.course_id===c.id).length})),lessons:[],quizzes:[],at_risk:[],top:[]}},
  async uploadFile(bucket,folder,file){throw "رفع الملفات بيشتغل بس مع قاعدة البيانات الحقيقية. في وضع التجربة الصق لينك."},
  async fileUrl(bucket,path){throw "الملف مش متاح في وضع التجربة"},
  async t_resetDemo(){S=seed();save()}
};
window.DB=D;
})();
