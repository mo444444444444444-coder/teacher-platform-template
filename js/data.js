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
    lessons:l.concat(["الدرس الأول","الدرس الثاني"].map((t,i)=>({id:uid(),course_id:c2,title:t,video:"",pdf_url:"",notes:"",ord:i+1,free:i===0})),["مقدمة","الأساسيات"].map((t,i)=>({id:uid(),course_id:c3,title:t,video:"",pdf_url:"",notes:"",ord:i+1,free:true}))),quizzes:[q],codes:[],students:[],enrollments:[],progress:[],attempts:[],questions:[],
    session:null,teacher:false,demo:true,settings:{},announcements:[],homework:[],submissions:[],activity:[]
  };
}
let S; try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||!S.courses) S=seed();["announcements","homework","submissions","activity"].forEach(k=>S[k]=S[k]||[]);S.settings=S.settings||{};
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
  async teacherLogin(pw){ if(pw!==(S.settings.TPW||CF.DEMO_TEACHER_PASSWORD||"teacher123")) throw "الباسورد غلط"; S.teacher=true;S.session=null;save()},
  async logout(){S.session=null;S.teacher=false;save()},
  async courses(){return S.courses},
  async course(id){return S.courses.find(c=>c.id===id)},
  async lessons(cid){return S.lessons.filter(l=>l.course_id===cid).sort((a,b)=>a.ord-b.ord)},
  async lesson(id){return S.lessons.find(l=>l.id===id)},
  async enrolled(sid,cid){const c=S.courses.find(x=>x.id===cid);return !!(sid&&c&&c.is_free)||S.enrollments.some(e=>e.student_id===sid&&e.course_id===cid)},
  async redeem(sid,c){
    c=(c||"").trim().toUpperCase();const k=S.codes.find(x=>x.code===c);
    if(!k) throw "الكود غلط، اتأكد منه"; if(k.used_by) throw "الكود ده اتستخدم قبل كده";
    k.used_by=sid;k.used_at=Date.now();S.enrollments.push({student_id:sid,course_id:k.course_id});save();return k.course_id},
  async quizzesForCourse(cid){return S.quizzes.filter(q=>q.course_id===cid)},
  async quiz(id){return S.quizzes.find(q=>q.id===id)},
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
  async t_students(){return S.students.map(s=>({...s,enrollments:S.enrollments.filter(e=>e.student_id===s.id),done:S.progress.filter(p=>p.student_id===s.id).length,attempts:S.attempts.filter(a=>a.student_id===s.id)}))},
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
  async t_resetDemo(){S=seed();save()}
};
window.DB=D;
})();
