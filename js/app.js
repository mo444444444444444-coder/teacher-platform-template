(function(){
const C=window.CONFIG,BASE=Object.assign({},window.CONFIG),DB=window.DB,$app=document.getElementById("app");
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeUrl=u=>{u=String(u||"").trim();return /^(https?:\/\/|icons\/|assets\/|\.\/|data:image\/(png|jpeg|webp);base64,)/i.test(u)?u:""};
const toast=m=>{const t=document.getElementById("toast");t.textContent=m;t.classList.add("show");clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove("show"),2400)};
const driveId=v=>{const m=(v||"").match(/drive\.google\.com\/file\/d\/([\w-]+)/);return m?m[1]:""};
const ytId=v=>{v=(v||"").trim();if(!v)return"";const m=v.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);return m?m[1]:(/^[\w-]{11}$/.test(v)?v:"")};
const fdate=t=>new Date(t).toLocaleDateString("ar-EG",{day:"numeric",month:"short"});
let me=null;
const wa=(num,text)=>"https://wa.me/"+num+(text?"?text="+encodeURIComponent(text):"");
const intl=p=>"20"+String(p).replace(/^0/,"");
function shade(hex,amt){const n=parseInt(hex.replace("#",""),16);let r=(n>>16)+amt,g=(n>>8&255)+amt,b=(n&255)+amt;const c=v=>Math.max(0,Math.min(255,v));return "#"+((1<<24)+(c(r)<<16)+(c(g)<<8)+c(b)).toString(16).slice(1)}
function applyTheme(){const r=document.documentElement.style;const p=C.COLOR_PRIMARY||"#0b1f3a",a=C.COLOR_ACCENT||"#f5b83d";
 r.setProperty("--gold",a);r.setProperty("--gold2",shade(a,-34));r.setProperty("--goldl",shade(a,70));
 document.documentElement.dataset.theme=localStorage.getItem("acad_theme")||(C.THEME_DEFAULT==="light"?"light":"dark");
 const FONTS=window.FONT_CHOICES||{};const fh=C.FONT_HEAD&&FONTS[C.FONT_HEAD],fb=C.FONT_BODY&&FONTS[C.FONT_BODY];
 [[fh,"--disp",C.FONT_HEAD],[fb,"--body",C.FONT_BODY]].forEach(([f,v,n])=>{if(f){r.setProperty(v,`'${n}',system-ui,Tahoma,sans-serif`);if(f!=="builtin"&&!document.querySelector(`link[data-f="${n}"]`)){const l=document.createElement("link");l.rel="stylesheet";l.dataset.f=n;l.href="https://fonts.googleapis.com/css2?family="+f+"&display=swap";document.head.appendChild(l)}}else r.removeProperty(v)});
 if(C.RADIUS!==undefined&&C.RADIUS!==""&&!isNaN(+C.RADIUS))r.setProperty("--r",Math.max(0,Math.min(32,+C.RADIUS))+"px");else r.removeProperty("--r");
 if(C.FAVICON_URL&&safeUrl(C.FAVICON_URL)){let l=document.querySelector("link[rel=icon]");if(!l){l=document.createElement("link");l.rel="icon";document.head.appendChild(l)}l.href=safeUrl(C.FAVICON_URL)}
 document.title=C.BRAND+" | "+(C.GRADE||"");const m=document.querySelector('meta[name=theme-color]');if(m)m.content=p}
window.APP={applyTheme,safeUrl,esc,toast,ytId,fdate,wa,intl,C,DB,shell:null,getMe:()=>me,route:()=>route(),start:()=>route()};

async function refreshMe(){me=await DB.me()}
const logoHtml=()=>C.LOGO_URL?`<img src="${esc(safeUrl(C.LOGO_URL))}" alt="" style="width:40px;height:40px;border-radius:13px;object-fit:cover;box-shadow:0 6px 20px rgba(232,184,74,.25)">`:`<i>${esc(C.LOGO_LETTER||(C.BRAND||"A")[0])}</i>`;

function shell(inner,active){
  const teacher=DB.isStaff();
  document.body.classList.toggle("staff",active==="teacher");
  const nav=`<nav class="main">
   <a href="#/" class="hide-m ${active==="home"?"on":""}">الرئيسية</a>
   <a href="#/courses" class="hide-m ${active==="courses"?"on":""}">الكورسات</a><a href="#/leaderboard" class="hide-m ${active==="lb"?"on":""}">لوحة الشرف</a>
   ${me?`<a href="#/me" class="hide-m ${active==="me"?"on":""}">حسابي</a>`:""}
   ${teacher?`<a href="#/teacher" class="hide-m ${active==="teacher"?"on":""}">${DB.role()==="owner"?"لوحة المدرس":"لوحة الفريق"}</a>`:""}
   <button id="th" aria-label="الوضع الليلي" title="الوضع الليلي"></button>${me||teacher?`<button id="lo">خروج</button>`:`<a href="#/login" class="on">دخول</a>`}
  </nav>`;
  const tb=`<div class="tabbar">
    <a href="#/" class="${active==="home"?"on":""}"><b><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8v10H3z"/></svg></b>الرئيسية</a>
    <a href="#/courses" class="${active==="courses"?"on":""}"><b><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h7a3 3 0 013 3v12a3 3 0 00-3-3H4zM20 5h-6"/></svg></b>الكورسات</a>
    ${me?`<a href="${me?"#/plan":"#/login"}" class="${active==="plan"?"on":""}"><b><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg></b>${me?"خطتي":"دخول"}</a>`:""}
    <a href="${me?"#/me":"#/login"}" class="${active==="me"?"on":""}"><b><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg></b>${me?"حسابي":"دخول"}</a>
    ${teacher?`<a href="#/teacher" class="${active==="teacher"?"on":""}"><b><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg></b>المدرس</a>`:""}
  </div>`;
  const waBtn=C.WHATSAPP?`<a class="wa" href="${wa(esc(C.WHATSAPP),"أهلاً "+C.TEACHER_NAME+"، عندي استفسار")}" target="_blank" rel="noopener" aria-label="واتساب"><svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg></a>`:"";
  $app.innerHTML=`<header class="top"><div class="wrap"><a class="logo" href="#/">${logoHtml()}<span>${esc(C.BRAND)}</span></a>${nav}</div></header>${inner}${tb}${waBtn}`;
  const th=document.getElementById("th");if(th)th.onclick=()=>{localStorage.setItem("acad_theme",document.documentElement.dataset.theme==="dark"?"light":"dark");applyTheme()};
  const lo=document.getElementById("lo");if(lo)lo.onclick=async()=>{await DB.logout();me=null;location.hash="#/";toast("تم تسجيل الخروج")};
  window.scrollTo(0,0);
}
window.APP.shell=shell;
const demoNote=()=>DB.demo?`<div class="note">وضع التجربة: البيانات محفوظة على جهازك بس، ومحدش تاني هيشوفها. بعد ربط قاعدة البيانات هتبقى حقيقية لكل الطلاب.</div>`:"";
const footer=()=>`<footer><div class="wrap fgrid"><div><b class="fb">${esc(C.BRAND)}</b><p>${esc(C.BIO||"")}</p></div><div><h4>روابط</h4><a href="#/">الرئيسية</a><a href="#/courses">الكورسات</a><a href="#/leaderboard">لوحة الشرف</a><a href="#/store">المتجر</a><a href="#/verify">التحقق من شهادة</a><a href="#/login">تسجيل الدخول</a></div><div><h4>تواصل</h4><span>${esc(C.TEACHER_NAME)}</span>${(C.SUBJECTS||[]).length?`<span>${esc(C.SUBJECTS.join(" - "))}${C.GRADE?" - "+esc(C.GRADE):""}</span>`:""}${C.WHATSAPP?`<a target="_blank" rel="noopener" href="${wa(esc(C.WHATSAPP),"أهلاً")}">واتساب</a>`:""}</div></div><div class="wrap fcopy">جميع الحقوق محفوظة ${new Date().getFullYear()} - ${esc(C.BRAND)}</div></footer>`;

// ---------- الصفحات ----------
async function lastLesson(){
  const act=(await DB.activity(me.id)).slice().sort((a,b)=>b.at-a.at)[0]; if(!act) return null;
  const l=await DB.lesson(act.lesson_id); if(!l) return null;
  return (await DB.enrolled(me.id,l.course_id))?l:null;
}
async function plan(){
  if(!me){location.hash="#/login";return}
  const per=+(localStorage.getItem("plan_per_"+me.id)||1);const pr=await DB.progress(me.id);const todo=[];
  for(const c of await DB.courses()){ if(!(await DB.enrolled(me.id,c.id)))continue; for(const l of await DB.lessons(c.id)) if(!pr.some(p=>p.lesson_id===l.id)) todo.push({l,c}) }
  const days=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];const t0=new Date();
  const rows=[];for(let i=0;i<7;i++){const d=new Date(t0.getTime()+i*864e5);rows.push(`<div class="card" style="margin-bottom:8px"><b>${days[d.getDay()]}</b> <span class="mini">${d.toLocaleDateString("ar-EG",{day:"numeric",month:"long"})}</span>${todo.slice(i*per,i*per+per).map(x=>`<div style="margin-top:6px"><a href="#/lesson/${x.l.id}">${esc(x.l.title)}</a> <span class="mini">(${esc(x.c.title)})</span></div>`).join("")||`<div class="mini" style="margin-top:6px">راحة أو مراجعة </div>`}</div>`)}
  shell(`<main class="page"><div class="wrap" style="max-width:720px"><h1 class="pt">خطة المذاكرة الأسبوعية</h1><div class="crumb">دروسك الجاية متوزعة على 7 أيام. باقي ${todo.length} درس.</div>
   <div class="card" style="margin-bottom:12px"><label class="f" style="margin:0">عدد الدروس في اليوم <select class="inp" id="per">${[1,2,3,4].map(n=>`<option ${n===per?"selected":""}>${n}</option>`).join("")}</select></label></div>${rows.join("")}</div></main>${footer()}`,"plan");
  document.getElementById("per").onchange=e=>{localStorage.setItem("plan_per_"+me.id,e.target.value);plan()};
}
const IC={
 play:'<path d="M5 4h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2zM10 9l5 3-5 3z"/>',
 file:'<path d="M6 3h8l5 5v13H6zM14 3v5h5M9 13h6M9 17h6"/>',
 check:'<path d="M9 11l3 3 8-8M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h9"/>',
 chat:'<path d="M21 12a8 8 0 01-11.5 7.2L4 21l1.8-5.5A8 8 0 1121 12zM9 11h6M9 14h4"/>',
 shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4"/>',
 phone:'<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2"/>',
 award:'<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 21l5-3 5 3-1.5-7"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 5a3.5 3.5 0 010 7M18 14.5c2 .6 3.5 2.2 3.5 5"/>',
 chart:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 live:'<circle cx="12" cy="12" r="3"/><path d="M6.3 6.3a8 8 0 000 11.4M17.7 6.3a8 8 0 010 11.4M3.5 3.5a12 12 0 000 17M20.5 3.5a12 12 0 010 17"/>',
 lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>'};
const ic=(k,s)=>`<svg viewBox="0 0 24 24" width="${s||26}" height="${s||26}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;
const DEF_FAQ=[["إزاي أشترك في الكورس؟","سجّل حساب برقم موبايلك، واطلب كود الاشتراك من المدرس، واكتبه في صفحة الكورس وكل الدروس بتتفتح."],["أقدر أذاكر من الموبايل؟","أكيد. المنصة بتشتغل على أي موبايل، وتقدر تضيفها على الشاشة الرئيسية وتفتحها زي التطبيق."],["الكويزات بتتصحح إزاي؟","بعد التسليم بتشوف درجتك وإجاباتك الصح والغلط فوراً، وتقدر تعيد الكويز."],["ولي الأمر يقدر يتابعني؟","أيوه. كل طالب له لينك خاص يشوف منه تقدمه ودرجاته من غير ما يحتاج حساب."],["لو واجهت مشكلة أعمل إيه؟","اكتب سؤالك تحت الدرس أو كلّم المدرس على واتساب وهتلاقي الرد."]];
const DEF_TEST=[["طالبة ثانوي","الشرح منظم والكويزات بتفهمني غلطاتي فوراً. بقيت أذاكر من الموبايل في أي وقت.","assets/s1.jpg"],["طالب ثانوي","أحلى حاجة إني أعيد الدرس كل ما أحتاج، وأسأل وألاقي الرد تحت الدرس.","assets/s2.jpg"],["ولي أمر","لينك المتابعة خلاني أشوف مستوى ابني ودرجاته بدون ما أسأل كل شوية.",""]];
function reveal(){const els=document.querySelectorAll(".rv");if(!("IntersectionObserver" in window)||localStorage.acad_noanim==="1"||matchMedia("(prefers-reduced-motion:reduce)").matches){els.forEach(e=>e.classList.add("in"));document.querySelectorAll("[data-n]").forEach(e=>e.textContent=e.dataset.n);return}
 const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}}),{threshold:.12});els.forEach(e=>io.observe(e));
 const cio=new IntersectionObserver(es=>es.forEach(x=>{if(!x.isIntersecting)return;cio.unobserve(x.target);const el=x.target,t=+el.dataset.n,s=performance.now();(function f(n){const p=Math.min(1,(n-s)/1100);el.textContent=Math.round(t*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(s)}),{threshold:.6});
 document.querySelectorAll("[data-n]").forEach(e=>cio.observe(e))}
async function home(){
  const cs=await DB.courses();const ann=await DB.announcements();const resume=me?await lastLesson():null;
  let nl=0;for(const c of cs){try{nl+=(await DB.lessons(c.id)).length}catch(e){}}
  const heroImg=safeUrl(C.PHOTO_URL)||safeUrl(C.HERO_IMAGE)||"assets/hero.jpg";
  const faqs=C.FAQ||DEF_FAQ,tests=C.TESTIMONIALS||DEF_TEST;
  const nameRaw=(C.TEACHER_NAME||"").trim();
  shell(`
  <section class="hero"><div class="wrap">
    <div class="hc rv"><span class="badge">${esc(C.HERO_BADGE||"")}</span>
    <h1>${esc(C.TAGLINE)}</h1>
    <p>${esc(C.BIO||"")}</p>
    <div class="cta"><a class="btn lg" href="${me?"#/courses":"#/signup"}">${me?"روح للكورسات":"سجل دلوقتي مجانا"}</a><a class="btn lg light" href="#/courses">شوف الكورسات</a></div>
    <div class="trust"><div class="stack"><img src="assets/s1.jpg" alt=""><img src="assets/s2.jpg" alt=""><i>${ic("users",18)}</i></div><span>دروس، كويزات، ومتابعة ولي الأمر في مكان واحد</span></div></div>
    <div class="hv rv"><div class="frame"><img src="${esc(heroImg)}" alt="${esc(nameRaw)}" fetchpriority="high"><div class="shade"></div>
      <div class="plate"><b>${esc(nameRaw)}</b><span>${esc((C.SUBJECTS||[]).join(" - "))}${C.GRADE?" - "+esc(C.GRADE):""}</span></div></div>
      <div class="chip c1"><span class="ring" style="--p:92"><b>92%</b></span><div><b>نتيجة الكويز</b><span>اتصحح فوراً</span></div></div>
      <div class="chip c2"><i>${ic("shield",20)}</i><div><b>تقرير ولي الأمر</b><span>جاهز بلينك خاص</span></div></div>
      <div class="chip c3"><i>${ic("play",20)}</i><div><b>كمّل من حيث وقفت</b><span>الدرس التالي</span></div></div></div>
  </div></section>
  <section class="band" data-sec="band"><div class="wrap"><div class="in">
    <div><b data-n="${cs.length}">0</b><span>كورس متاح</span></div><div><b data-n="${nl}">0</b><span>درس ومحتوى</span></div><div><b>24/7</b><span>متاح في أي وقت</span></div><div><b>100%</b><span>على الموبايل</span></div></div></div></section>
  ${safeUrl(C.LIVE_LINK)?`<section class="block" style="padding-bottom:0"><div class="wrap"><div class="card" style="border-color:#e0245e"><div class="row"><b>لايف دلوقتي: ${esc(C.LIVE_TITLE||"حصة لايف")}</b><span class="sp"></span>${C.LIVE_AT?`<span class="mini">${esc(C.LIVE_AT)}</span>`:""}<a class="btn sm" target="_blank" rel="noopener" href="${esc(safeUrl(C.LIVE_LINK))}">ادخل الحصة</a></div></div></div></section>`:""}
  ${resume?`<section class="block" style="padding-bottom:0"><div class="wrap"><div class="card" style="border-color:var(--ok)"><div class="row"><b>كمّل من حيث وقفت: ${esc(resume.title)}</b><span class="sp"></span><a class="btn sm" href="#/lesson/${resume.id}">كمّل</a><a class="btn sm ghost" href="#/plan">خطتي</a></div></div></div></section>`:""}
  ${ann.length?`<section class="block" style="padding-bottom:0"><div class="wrap"><div class="card" style="border-color:var(--gold)"><h3>إعلانات</h3>${ann.slice(0,3).map(a=>`<div style="padding:8px 0;border-bottom:1px solid var(--line)">${esc(a.text)} <span class="mini">(${fdate(a.at)})</span>${safeUrl(a.link)?` <a class="btn sm" href="${esc(safeUrl(a.link))}" target="_blank" rel="noopener">ادخل</a>`:""}</div>`).join("")}</div></div></section>`:""}
  <section class="block" data-sec="bento"><div class="wrap"><div class="sh rv"><span class="eyebrow">المميزات</span><h2>كل اللي محتاجه للمذاكرة في مكان واحد</h2><p class="sub">تجربة مصممة علشان الطالب يفهم ويتابع، وولي الأمر يطمن.</p></div>
   <div class="bento">
    <div class="card b1 rv"><div class="vis v-video"><div class="scr"><span class="pl">${ic("play",22)}</span><div class="pb"><i style="width:62%"></i></div></div><div class="ls"><u></u><u class="on"></u><u></u></div></div><h3>دروس فيديو منظمة</h3><p>كل درس بالترتيب، وتقدر تعيده وتكمل من حيث وقفت.</p></div>
    <div class="card b2 rv"><div class="vis v-quiz"><div class="q"><b>سؤال 3 من 10</b><u class="r"></u><u class="r s"></u><u class="r"></u></div><span class="ring" style="--p:88"><b>88%</b></span></div><h3>كويزات بتتصحح فوراً</h3><p>اعرف مستواك وغلطاتك بعد كل درس.</p></div>
    <div class="card feat rv"><div class="ic">${ic("file")}</div><h3>ملفات PDF</h3><p>ملازم وملخصات تحملها وتذاكر منها.</p></div>
    <div class="card feat rv"><div class="ic">${ic("chat")}</div><h3>اسأل المدرس</h3><p>اكتب سؤالك تحت الدرس وهتلاقي الرد.</p></div>
    <div class="card b3 rv"><div class="vis v-rep"><i style="height:38%"></i><i style="height:60%"></i><i style="height:48%"></i><i style="height:78%"></i><i style="height:92%"></i></div><h3>تقرير ولي الأمر</h3><p>لينك خاص يتابع منه ولي الأمر تقدمك ودرجاتك من غير حساب.</p></div>
    <div class="card feat rv"><div class="ic">${ic("phone")}</div><h3>على الموبايل</h3><p>ضيفها على شاشتك وتشتغل زي التطبيق.</p></div>
    <div class="card feat rv"><div class="ic">${ic("award")}</div><h3>شهادات</h3><p>شهادة إتمام بعد إنهاء الكورس.</p></div>
       </div></div></section>
  <section class="block" data-sec="courses" style="padding-top:0"><div class="wrap"><div class="sh rv"><span class="eyebrow">الكورسات</span><h2>اختار كورسك</h2></div>
   <div class="grid g3">${cs.map(courseCard).join("")||`<div class="empty-state">لسه مفيش كورسات.</div>`}</div></div></section>
  <section class="block" data-sec="steps" style="padding-top:0"><div class="wrap"><div class="sh rv"><span class="eyebrow">ابدأ</span><h2>إزاي تشترك؟</h2><p class="sub">3 خطوات بس</p></div>
   <div class="steps">${[["1","سجل حساب","برقم موبايلك وباسورد."],["2","خد كود الاشتراك",esc(C.PAYMENT_INFO||"")],["3","اكتب الكود وذاكر","وكل الدروس تفتحلك على طول."]].map((x,i)=>`<div class="step rv"><span class="num">${x[0]}</span><h3>${x[1]}</h3><p>${x[2]}</p>${i===1&&C.WHATSAPP?`<a class="btn sm" style="margin-top:10px" target="_blank" rel="noopener" href="${wa(esc(C.WHATSAPP),"أهلاً "+C.TEACHER_NAME+"، عايز أشترك وأخد كود التفعيل")}">اطلب الكود على واتساب</a>`:""}</div>`).join("")}</div></div></section>
  ${tests.length?`<section class="block" data-sec="tests" style="padding-top:0"><div class="wrap"><div class="sh rv"><span class="eyebrow">آراء</span><h2>الطلاب بيقولوا إيه</h2></div>
   <div class="grid g3">${tests.map(t=>`<div class="card tst rv"><div class="stars">${"★".repeat(5)}</div><p>${esc(t[1])}</p><div class="who">${t[2]?`<img src="${esc(safeUrl(t[2]))}" alt="">`:`<i>${ic("users",18)}</i>`}<b>${esc(t[0])}</b></div></div>`).join("")}</div>${DB.demo?`<p class="mini" style="margin-top:12px">آراء نموذجية للتجربة. استبدلها بآراء حقيقية في config.js (TESTIMONIALS) أو احذفها.</p>`:""}</div></section>`:""}
  <section class="block" data-sec="faq" style="padding-top:0"><div class="wrap faqw"><div class="sh rv"><span class="eyebrow">أسئلة</span><h2>أسئلة شائعة</h2></div>
   <div class="faq rv">${faqs.map(f=>`<details><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join("")}</div></div></section>
  <section class="block" data-sec="cta" style="padding-top:0"><div class="wrap"><div class="cta-band rv"><div><h2>جاهز تبدأ؟</h2><p>سجل حسابك دلوقتي وابدأ أول درس مجاناً.</p></div><div class="row"><a class="btn lg dk" href="${me?"#/courses":"#/signup"}">${me?"روح للكورسات":"سجل دلوقتي"}</a>${C.WHATSAPP?`<a class="btn lg light" target="_blank" rel="noopener" href="${wa(esc(C.WHATSAPP),"أهلاً "+C.TEACHER_NAME+"، عندي استفسار")}">كلمنا على واتساب</a>`:""}</div></div></div></section>
  ${footer()}`,"home");
  const SEC=C.SECTIONS||{};document.querySelectorAll("[data-sec]").forEach(e=>{if(SEC[e.dataset.sec]===false)e.remove()});
  reveal();
}
function priceBadge(c){
  const out=[];
  if(c.is_free) out.push(`<span class="pill ok">كورس مجاني</span>`);
  else if(c.price) out.push(`<span class="pill ok">${c.old_price?`<s style="opacity:.6;margin-inline-end:6px">${esc(c.old_price)}</s>`:""}${esc(c.price)}</span>`);
  if(c.month) out.push(`<span class="pill">${esc(c.month)}</span>`);
  if(c.starts){const d=new Date(c.starts);if(!isNaN(d))out.push(`<span class="pill gold">${d>new Date()?"يبدأ ":"بدأ "}${d.toLocaleDateString("ar-EG",{day:"numeric",month:"long"})}</span>`)}
  return out.length?`<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0">${out.join("")}</div>`:""
}
function courseCard(c){return `<a class="card course" href="#/course/${c.id}"><div class="thumb"><svg viewBox="0 0 24 24" width="60" height="60" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" style="position:relative;filter:drop-shadow(0 6px 24px rgba(232,184,74,.55))"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/></svg></div><span class="pill gold">${esc(c.grade||"")}</span><h3>${esc(c.title)}</h3><p>${esc(c.desc)}</p>${priceBadge(c)}<span class="btn sm dark">ادخل الكورس</span></a>`}

async function courses(){
  let cs=await DB.courses();const hasDemo=cs.some(c=>c.is_demo);const subj=decodeURIComponent((location.hash.split("?s=")[1]||""));const subs=[...new Set(cs.map(c=>c.subject).filter(Boolean))];if(subj)cs=cs.filter(c=>c.subject===subj);
  shell(`<main class="page"><div class="wrap"><h1 class="pt">الكورسات</h1><div class="crumb">اختار الكورس اللي عايزه</div>${demoNote()}${hasDemo?`<div class="note">الكورسات اللي تحت تجريبية للعرض، وهتتشال لوحدها أول ما حساب المدرس يتعمل.</div>`:""}${subs.length>1?`<div class="tabs"><a href="#/courses" class="${subj?"":"on"}">الكل</a>${subs.map(x=>`<a href="#/courses?s=${encodeURIComponent(x)}" class="${x===subj?"on":""}">${esc(x)}</a>`).join("")}</div>`:""}
  <div class="grid g3">${cs.map(courseCard).join("")||`<div class="empty-state">لسه مفيش كورسات.</div>`}</div></div></main>${footer()}`,"courses");
}

async function course(id){
  const [c,ls,en,pr,qs,hws]=await Promise.all([DB.course(id),DB.lessons(id),me?DB.enrolled(me.id,id):false,me?DB.progress(me.id):[],DB.quizzesForCourse(id),DB.homeworkFor(id)]);
  if(!c) return notFound();
  const can=l=>en||l.free||DB.isStaff();
  let payBlock="";
  if(me&&!en&&!DB.isStaff()&&!c.is_free){const mp=(await DB.myPayments()).filter(x=>x.course_id===id);const pend=mp.find(x=>x.status==="pending"),rej=mp.find(x=>x.status==="rejected");
    payBlock=`<div class="card" style="margin-bottom:16px"><h3>اشترك بالتحويل</h3><p class="mini" style="margin:6px 0 10px;white-space:pre-wrap">${esc(C.PAYMENT_INFO||"")}</p>
    ${pend?`<div class="okmsg">طلبك وصل (رقم التحويل ${esc(pend.reference)}) وفي انتظار موافقة المدرس. هيتفتحلك الكورس أول ما يتراجع.</div>`:`${rej&&!pend?`<div class="err">آخر طلب اترفض، راجع رقم التحويل وابعت تاني أو كلم المدرس.</div>`:""}<form id="pf"><label class="f">رقم أو مرجع التحويل</label><input class="inp" id="pref" required minlength="3" maxlength="80"><label class="f">المبلغ المحوّل (اختياري)</label><input class="inp" id="pamt" maxlength="40"><label class="f">ملاحظة (اختياري)</label><input class="inp" id="pnote" maxlength="200"><div id="pm"></div><button class="btn" style="margin-top:12px">ابعت طلب التفعيل</button></form>`}</div>`}
  const doneN=ls.filter(l=>pr.some(p=>p.lesson_id===l.id)).length;
  shell(`<main class="page"><div class="wrap"><div class="crumb"><a href="#/courses">الكورسات</a> / ${esc(c.title)}</div>
   <h1 class="pt">${esc(c.title)}</h1><p style="color:var(--mute);margin-bottom:8px">${esc(c.desc)}</p>${priceBadge(c)}
   ${me&&en?`<div class="card" style="margin-bottom:16px"><div class="row"><b>تقدمك</b><span class="sp"></span><span class="mini">${doneN} من ${ls.length} درس</span></div><div class="bar" style="margin-top:8px"><i style="width:${ls.length?Math.round(doneN/ls.length*100):0}%"></i></div></div>`:""}
   ${me&&en&&ls.length&&doneN===ls.length?`<div class="card" style="margin-bottom:16px;border-color:var(--ok)"><div class="row"><b>مبروك! خلصت الكورس</b><span class="sp"></span><a class="btn sm" href="#/certificate/${id}">احصل على الشهادة</a></div></div>`:""}
   ${!en&&!DB.isStaff()?`<div class="card" style="margin-bottom:16px;border-color:var(--gold)"><h3>فعّل الكورس بكود الاشتراك</h3>
     ${me?`<form id="rf" class="row" style="margin-top:10px"><input class="inp sp" id="code" dir="ltr" placeholder="XXXX-XXXX" style="text-transform:uppercase;min-width:160px"><button class="btn">تفعيل</button></form><div id="rm"></div>`
     :`<p class="mini" style="margin:6px 0 10px">سجل دخول الأول علشان تفعّل الكود. أول درس مجاني للتجربة.</p><a class="btn" href="#/login">تسجيل الدخول</a>`}</div>`:""}
   ${payBlock}
   <div class="lesson-list">${ls.map((l,i)=>{const d=pr.some(p=>p.lesson_id===l.id);return `<a class="lrow ${d?"done":""}" href="${can(l)?"#/lesson/"+l.id:"javascript:void 0"}" data-lock="${can(l)?0:1}"><span class="n">${d?"":i+1}</span><span class="t">${esc(l.title)}</span>${l.free&&!en?`<span class="pill ok">مجاني</span>`:""}${can(l)?"":`<span class="lock"></span>`}</a>`}).join("")||`<div class="empty-state">الدروس لسه هتتضاف.</div>`}</div>
   ${qs.length?`<h2 style="margin:26px 0 10px;font-size:22px">الكويزات</h2><div class="lesson-list">${qs.map(q=>`<a class="lrow" href="${en||DB.isStaff()?"#/quiz/"+q.id:"javascript:void 0"}" data-lock="${en||DB.isStaff()?0:1}"><span class="n">?</span><span class="t">${esc(q.title)}</span><span class="pill">${q.questions.length} أسئلة</span>${en||DB.isTeacher()?"":`<span class="lock"></span>`}</a>`).join("")}</div>`:""}
${hws.length&&(en||DB.isStaff())?`<h2 style="margin:26px 0 10px;font-size:22px">الواجبات</h2><div class="lesson-list">${hws.map(h=>`<a class="lrow" href="#/homework/${h.id}"><span class="n"></span><span class="t">${esc(h.title)}</span>${h.due?`<span class="pill gold">آخر ميعاد ${esc(h.due)}</span>`:""}</a>`).join("")}</div>`:""}
  </div></main>${footer()}`,"courses");
  document.querySelectorAll('[data-lock="1"]').forEach(a=>a.onclick=()=>toast("فعّل الكورس بالكود الأول "));
  const pf=document.getElementById("pf"); if(pf) pf.onsubmit=async e=>{e.preventDefault();try{await DB.requestPayment(id,document.getElementById("pref").value,document.getElementById("pamt").value,document.getElementById("pnote").value);toast("اتبعت طلب التفعيل");course(id)}catch(x){document.getElementById("pm").innerHTML=`<div class="err">${esc(String(x))}</div>`}};
  const rf=document.getElementById("rf"); if(rf) rf.onsubmit=async e=>{e.preventDefault();try{await DB.redeem(me.id,document.getElementById("code").value);toast("تم تفعيل الكورس ");course(id)}catch(x){document.getElementById("rm").innerHTML=`<div class="err">${esc(x)}</div>`}};
}

const cmHtml=cm=>{const top=cm.filter(x=>!x.parent_id),one=x=>`<div class="q-item" style="${x.hidden?"opacity:.55":""}"><div class="mini"><b>${esc(x.author||"")}</b>${x.staff?` <span class="pill gold">فريق المدرس</span>`:""} - ${fdate(x.at)}${x.hidden?" (مخفي)":""}</div><p style="margin:4px 0;white-space:pre-wrap">${esc(x.body)}</p>${DB.isStaff()?`<button class="btn sm ghost" data-hide="${x.id}" data-v="${x.hidden?0:1}">${x.hidden?"إظهار":"إخفاء"}</button>`:""}</div>`;
  return top.map(x=>one(x)+cm.filter(r=>r.parent_id===x.id).map(r=>`<div style="margin-inline-start:24px">${one(r)}</div>`).join("")+(DB.isStaff()?`<form data-rp="${x.id}" class="row" style="margin:6px 24px 12px"><input class="inp sp" placeholder="رد..." maxlength="500" required><button class="btn sm">رد</button></form>`:"")).join("")||`<p class="mini">مفيش تعليقات لسه. كن أول واحد.</p>`};
async function lesson(id){
  const l=await DB.lesson(id); if(!l) return notFound();
  const c=await DB.course(l.course_id); const en=me?await DB.enrolled(me.id,c.id):false;
  if(!(en||l.free||DB.isStaff())){toast("الدرس ده محتاج تفعيل الكورس");location.hash="#/course/"+c.id;return}
  const ls=await DB.lessons(c.id); const i=ls.findIndex(x=>x.id===l.id);
  const pr=me?await DB.progress(me.id):[]; const done=pr.some(p=>p.lesson_id===l.id);
  const qs=(await DB.quizzesForCourse(c.id)).filter(q=>q.lesson_id===l.id);
  const mq=me?await DB.myQuestions(me.id,l.id):[];let cm=[];try{cm=await DB.comments(l.id)||[]}catch(e){} const v=ytId(l.video),dv=driveId(l.video);if(me&&en)DB.logActivity(me.id,l.id);
  shell(`<main class="page"><div class="wrap"><div class="crumb"><a href="#/courses">الكورسات</a> / <a href="#/course/${c.id}">${esc(c.title)}</a></div>
   <h1 class="pt">${esc(l.title)}</h1>
   <div class="player ${v||dv?"":"empty"}">${dv?`<iframe src="https://drive.google.com/file/d/${dv}/preview" allow="autoplay;fullscreen" allowfullscreen loading="lazy" title="${esc(l.title)}"></iframe>`:v?`<iframe src="https://www.youtube-nocookie.com/embed/${v}?rel=0&modestbranding=1" allow="accelerometer;encrypted-media;picture-in-picture;fullscreen" allowfullscreen loading="lazy" title="${esc(l.title)}"></iframe>`:"الفيديو هيتضاف قريب "}${(v||dv)&&me?`<div class="wm">${esc(me.phone)}</div>`:""}</div>
   <div class="row" style="margin:16px 0">
     ${me?`<button class="btn ${done?"light":""}" id="dn">${done?"خلصت الدرس (إلغاء)":"علّم إنك خلصت الدرس"}</button>`:`<a class="btn" href="#/login">سجل دخول لحفظ تقدمك</a>`}
     ${safeUrl(l.pdf_url)?`<a class="btn dark" href="${esc(safeUrl(l.pdf_url))}" target="_blank" rel="noopener">حمّل الملف PDF</a>`:""}
     ${l.file_path?`<button class="btn dark" id="lfp">تحميل الملف المرفق</button>`:""}
     ${qs.map(q=>`<a class="btn ghost" href="#/quiz/${q.id}">${esc(q.title)}</a>`).join("")}
   </div>
   ${l.notes?`<div class="card" style="margin-bottom:16px"><h3 style="margin-bottom:6px">ملاحظات الدرس</h3><p style="white-space:pre-wrap">${esc(l.notes)}</p></div>`:""}
   <div class="row" style="margin-bottom:20px">${i>0?`<a class="btn sm ghost" href="#/lesson/${ls[i-1].id}">→ الدرس السابق</a>`:""}<span class="sp"></span>${i<ls.length-1?`<a class="btn sm ghost" href="#/lesson/${ls[i+1].id}">الدرس التالي ←</a>`:""}</div>
   <div class="card" style="margin-bottom:16px"><h3 style="margin-bottom:8px">التعليقات (${cm.filter(x=>!x.hidden).length})</h3>
    ${me||DB.isStaff()?`<form id="cmf"><textarea class="inp" id="cmt" maxlength="500" placeholder="اكتب تعليقك أو ملاحظتك..." required></textarea><button class="btn sm" style="margin-top:10px">نشر التعليق</button></form>`:`<p class="mini">سجل دخول علشان تكتب تعليق.</p>`}
    <div style="margin-top:12px">${cmHtml(cm)}</div></div>
   <div class="card"><h3 style="margin-bottom:8px">اسأل المدرس عن الدرس</h3>
    ${me?`<form id="qf"><textarea class="inp" id="qt" placeholder="اكتب سؤالك هنا..." required></textarea><button class="btn" style="margin-top:10px">ابعت السؤال</button></form>`:`<p class="mini">سجل دخول علشان تبعت سؤال.</p>`}
    <div style="margin-top:14px">${mq.map(q=>`<div class="q-item"><b>سؤالك:</b> ${esc(q.text)}${q.answer?`<div class="a"><b>رد المدرس:</b> ${esc(q.answer)}</div>`:`<div class="mini" style="margin-top:6px">في انتظار الرد</div>`}</div>`).join("")}</div></div>
  </div></main>${footer()}`,"courses");
  const cmf=document.getElementById("cmf"); if(cmf) cmf.onsubmit=async e=>{e.preventDefault();try{await DB.postComment(l.id,document.getElementById("cmt").value.trim(),null);toast("تم النشر");lesson(id)}catch(x){toast(String(x))}};
  document.querySelectorAll("[data-rp]").forEach(f=>f.onsubmit=async e=>{e.preventDefault();try{await DB.postComment(l.id,f.querySelector("input").value.trim(),f.dataset.rp);lesson(id)}catch(x){toast(String(x))}});
  document.querySelectorAll("[data-hide]").forEach(b=>b.onclick=async()=>{await DB.moderateComment(b.dataset.hide,b.dataset.v==="1");lesson(id)});
  const lfp=document.getElementById("lfp"); if(lfp) lfp.onclick=()=>window.APP.openFile("materials",l.file_path);
  const dn=document.getElementById("dn"); if(dn) dn.onclick=async()=>{await DB.setDone(me.id,l.id,!done);toast(done?"اتلغى":"برافو! خلصت الدرس ");lesson(id)};
  const qf=document.getElementById("qf"); if(qf) qf.onsubmit=async e=>{e.preventDefault();await DB.ask(me.id,l.id,document.getElementById("qt").value.trim());toast("اتبعت السؤال ");lesson(id)};
}

async function quiz(id){
  const info=await DB.quizInfo(id); if(!info) return notFound();
  const staff=DB.isStaff(),en=staff||(me?await DB.enrolled(me.id,info.course_id):false);
  if(!en){location.hash="#/course/"+info.course_id;return}
  const back=`<div class="crumb"><a href="#/course/${info.course_id}">رجوع للكورس</a></div>`;
  const page=h=>shell(`<main class="page"><div class="wrap" style="max-width:720px">${back}<h1 class="pt">${esc(info.title)}</h1>${h}</div></main>${footer()}`,"courses");
  const now=Date.now(),o=info.opens_at||0,cl=info.closes_at||0;
  const closed=!staff&&((o&&now<o)||(cl&&now>cl));
  const left_=info.max_attempts>0?Math.max(0,info.max_attempts-info.attempts_used):null;
  const intro=()=>{
    page(`<div class="card" style="text-align:center">
      <p>${info.questions} سؤال${info.minutes?` - الوقت ${info.minutes} دقيقة`:" - بدون وقت"}${info.pass_mark?` - درجة النجاح ${info.pass_mark}%`:""}</p>
      ${info.max_attempts>0?`<p class="mini">المحاولات المتاحة: ${left_} من ${info.max_attempts}</p>`:""}
      ${closed?`<p class="err" style="margin-top:10px">${o&&now<o?"الكويز هيتفتح "+fdate(o):"الكويز اتقفل "+fdate(cl)}</p>`:left_===0&&!staff?`<p class="err" style="margin-top:10px">خلصت محاولاتك في الكويز ده</p>`:`<button class="btn" id="go" style="margin-top:12px">ابدأ الكويز</button>`}
      <div id="qe"></div></div>`);
    const g=document.getElementById("go"); if(g) g.onclick=async()=>{g.disabled=true;try{run(await DB.startQuiz(id))}catch(x){g.disabled=false;document.getElementById("qe").innerHTML=`<div class="err">${esc(String(x))}</div>`}};
  };
  const run=st=>{
    const qs=st.questions,ans=new Array(qs.length).fill(-1);let tm=null,sent=false;
    const end=st.minutes?st.started_at+(Date.now()-st.now>5000?0:0)+st.minutes*60000:0;
    const skew=st.now-Date.now();const deadline=st.minutes?st.started_at+st.minutes*60000-skew:0;
    const finish=async()=>{if(sent)return;sent=true;clearInterval(tm);
      try{const r=await DB.submitQuiz(st.session_id,ans);result(st,qs,ans,r)}catch(x){page(`<div class="err">${esc(String(x))}</div><a class="btn" href="#/course/${info.course_id}">رجوع</a>`)}};
    const render=()=>{
      const rem=deadline?Math.max(0,Math.round((deadline-Date.now())/1000)):0;
      shell(`<main class="page"><div class="wrap" style="max-width:720px">${back}<h1 class="pt">${esc(st.title)}</h1>
      ${deadline?`<div class="card" style="text-align:center;margin:10px 0;position:sticky;top:64px;z-index:5"><b>الوقت المتبقي: <span id="tl">${Math.floor(rem/60)}:${String(rem%60).padStart(2,"0")}</span></b></div>`:""}
      ${qs.map((x,i)=>`<div class="card quiz-q"><h4>${i+1}. ${esc(x.q)}</h4>${safeUrl(x.img)?`<img src="${esc(safeUrl(x.img))}" alt="" style="max-width:100%;border-radius:12px;margin:8px 0">`:""}${x.options.map((op,j)=>`<button class="opt ${ans[i]===j?"sel":""}" data-i="${i}" data-j="${j}">${esc(op)}</button>`).join("")}</div>`).join("")}
      <button class="btn" id="sub">إنهاء وتصحيح</button></div></main>${footer()}`,"courses");
      document.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{ans[+b.dataset.i]=+b.dataset.j;const y=window.scrollY;render();window.scrollTo(0,y)});
      document.getElementById("sub").onclick=()=>{if(ans.includes(-1)&&!confirm("في أسئلة من غير إجابة. تنهي برضه؟"))return;finish()};
      if(deadline&&!tm)tm=setInterval(()=>{const r=Math.round((deadline-Date.now())/1000),e=document.getElementById("tl");if(!e){clearInterval(tm);tm=null;return}e.textContent=Math.floor(Math.max(r,0)/60)+":"+String(Math.max(r,0)%60).padStart(2,"0");if(r<=0){toast("انتهى الوقت");finish()}},1000);
    };render();
  };
  const result=(st,qs,ans,r)=>{
    shell(`<main class="page"><div class="wrap" style="max-width:720px">${back}<h1 class="pt">${esc(st.title)}</h1>
    <div class="card" style="text-align:center;margin:14px 0"><div class="score">${r.score} / ${r.total}</div>${r.pass_mark?`<p><b class="${r.passed?"okmsg":"err"}" style="display:inline-block;padding:4px 14px">${r.passed?"نجحت":"لسه ما وصلتش لدرجة النجاح ("+r.pass_mark+"%)"}</b></p>`:`<p>${r.score===r.total?"ممتاز! ":r.score>=r.total/2?"كويس، راجع الغلطات ":"محتاج مراجعة، شوف الدرس تاني "}</p>`}<div class="bar" style="margin-top:10px"><i style="width:${Math.round(r.score/Math.max(r.total,1)*100)}%"></i></div></div>
    ${qs.map((x,i)=>{const rv=r.review[i]||{};return `<div class="card quiz-q"><h4>${i+1}. ${esc(x.q)}</h4>${x.options.map((op,j)=>`<button class="opt ${j===rv.correct?"right":ans[i]===j?"wrong":""}" disabled>${esc(op)}</button>`).join("")}${rv.explanation?`<p class="mini" style="margin-top:8px">${esc(rv.explanation)}</p>`:""}</div>`}).join("")}
    <div class="row"><button class="btn" id="again">محاولة جديدة</button><a class="btn ghost" href="#/course/${info.course_id}">رجوع</a></div></div></main>${footer()}`,"courses");
    window.scrollTo(0,0);document.getElementById("again").onclick=()=>quiz(id);
  };
  intro();
}

async function authPage(mode){
  const su=mode==="signup";
  shell(`<main class="page"><div class="wrap"><div class="form card"><h1 class="pt" style="text-align:center">${su?"إنشاء حساب":"تسجيل الدخول"}</h1><p class="crumb" style="text-align:center">${su?"سجل ببياناتك وابدأ المذاكرة":"أهلاً بيك تاني"}</p>${demoNote()}
   <form id="af">${su?`<label class="f">الاسم الثلاثي</label><input class="inp" id="nm" autocomplete="name" required>`:""}
   <label class="f">رقم الموبايل</label><input class="inp" id="ph" inputmode="numeric" autocomplete="tel" dir="ltr" placeholder="01xxxxxxxxx" required>
   <label class="f">الباسورد</label><input class="inp" id="pw" type="password" autocomplete="${su?"new-password":"current-password"}" dir="ltr" required>
   <div id="em"></div><button class="btn" style="width:100%;margin-top:14px">${su?"إنشاء الحساب":"دخول"}</button></form>
   <p style="text-align:center;margin-top:16px" class="mini">${su?`عندك حساب؟ <a href="#/login" style="color:var(--gold);font-weight:700">سجل دخول</a>`:`معندكش حساب؟ <a href="#/signup" style="color:var(--gold);font-weight:700">سجل الآن</a>`}<br><a href="#/teacher-login" style="color:var(--mute)">دخول المدرس</a></p></div></div></main>`,"me");
  document.getElementById("af").onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector("button");b.disabled=true;
    try{await (su?DB.signup({name:document.getElementById("nm").value,phone:document.getElementById("ph").value,password:document.getElementById("pw").value}):DB.login({phone:document.getElementById("ph").value,password:document.getElementById("pw").value}));await refreshMe();toast("أهلاً بيك ");location.hash="#/courses"}
    catch(x){document.getElementById("em").innerHTML=`<div class="err">${esc(x)}</div>`;b.disabled=false}};
}
async function teacherLogin(){
  shell(`<main class="page"><div class="wrap"><div class="form card"><h1 class="pt" style="text-align:center">دخول المدرس</h1>${demoNote()}
  <form id="tf">${DB.demo?"":`<label class="f">رقم موبايل المدرس</label><input class="inp" id="tph" inputmode="numeric" dir="ltr" required>`}<label class="f">الباسورد</label><input class="inp" id="tp" type="password" dir="ltr" required><div id="em"></div><button class="btn" style="width:100%;margin-top:14px">دخول</button></form>${DB.demo?"":`<p style="text-align:center;margin-top:14px" class="mini">أول مرة؟ <a href="#/teacher-signup" style="color:var(--gold);font-weight:700">اعمل حساب المدرس</a></p>`}</div></div></main>`,"me");
  document.getElementById("tf").onsubmit=async e=>{e.preventDefault();try{await DB.teacherLogin(document.getElementById("tp").value,(document.getElementById("tph")||{}).value);me=null;location.hash="#/teacher"}catch(x){document.getElementById("em").innerHTML=`<div class="err">${esc(x)}</div>`}};
}

async function mePage(){
  if(!me){location.hash="#/login";return}
  const [cs,pr,at]=await Promise.all([DB.courses(),DB.progress(me.id),DB.attempts(me.id)]);
  const en=[];for(const c of cs) if(await DB.enrolled(me.id,c.id)) en.push(c);
  const link=location.origin+location.pathname+"#/parent/"+me.parent_token;
  shell(`<main class="page"><div class="wrap"><h1 class="pt">أهلاً ${esc(me.name.split(" ")[0])} </h1><div class="crumb">${esc(me.phone)}</div>
   <div class="grid g3" style="margin-bottom:18px"><div class="card stat"><b>${en.length}</b><span>كورسات مفعّلة</span></div><div class="card stat"><b>${pr.length}</b><span>دروس خلصتها</span></div><div class="card stat"><b>${at.length}</b><span>كويزات حليتها</span></div></div>
   <div class="card" style="margin-bottom:18px"><h3>كورساتي</h3><div class="lesson-list" style="margin-top:10px">${en.map(c=>`<a class="lrow" href="#/course/${c.id}"><span class="n">&#9654;</span><span class="t">${esc(c.title)}</span></a>`).join("")||`<p class="mini">لسه مفعلتش كورس. افتح كورس واكتب كود الاشتراك.</p>`}</div></div>
   <div class="card" style="margin-bottom:18px"><h3>لينك ولي الأمر</h3><p class="mini" style="margin:4px 0 10px">ابعت اللينك ده لولي أمرك يتابع تقدمك ودرجاتك (بدون باسورد).</p><input class="inp" id="pl" readonly dir="ltr" value="${esc(link)}"><div class="row" style="margin-top:10px"><button class="btn sm" id="cp">نسخ اللينك</button><a class="btn sm dark" target="_blank" rel="noopener" href="${wa("","تقرير متابعة "+me.name+" على "+C.BRAND+": "+link)}">إرسال لولي الأمر على واتساب</a></div></div>
   <div class="card"><h3>آخر الكويزات</h3>${at.slice(-5).reverse().map(a=>`<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)"><span>${fdate(a.at)}</span><span class="sp"></span><b>${a.score}/${a.total}</b></div>`).join("")||`<p class="mini">لسه مفيش.</p>`}</div>
  </div></main>${footer()}`,"me");
  document.getElementById("cp").onclick=()=>{const i=document.getElementById("pl");i.select();try{navigator.clipboard.writeText(i.value)}catch(e){document.execCommand("copy")}toast("تم النسخ ")};
}

async function parent(token){
  const r=await DB.parentReport(token);
  if(!r) return shell(`<main class="page"><div class="wrap"><div class="card empty-state">اللينك غير صحيح أو انتهى.</div></div></main>`,"");
  const rows=r.attempts.slice().reverse();
  shell(`<main class="page"><div class="wrap"><h1 class="pt">تقرير الطالب: ${esc(r.student.name)}</h1><div class="crumb">${esc(C.BRAND)} - تقرير متابعة لولي الأمر</div>
  ${r.courses.filter(c=>r.enrollments.some(e=>e.course_id===c.id)).map(c=>{const ls=r.lessons.filter(l=>l.course_id===c.id);const d=ls.filter(l=>r.progress.some(p=>p.lesson_id===l.id)).length;
    return `<div class="card" style="margin-bottom:14px"><div class="row"><b>${esc(c.title)}</b><span class="sp"></span><span class="pill ok">${d} / ${ls.length} درس</span></div><div class="bar" style="margin-top:10px"><i style="width:${ls.length?Math.round(d/ls.length*100):0}%"></i></div></div>`}).join("")||`<div class="card empty-state">الطالب لسه مفعّلش أي كورس.</div>`}
  ${r.activity&&r.activity.length?`<div class="card" style="margin-bottom:14px"><b>آخر نشاط:</b> ${fdate(Math.max(...r.activity.map(x=>x.at)))} <span class="mini">(عدد مرات فتح الدروس: ${r.activity.length})</span></div>`:""}
  ${r.submissions&&r.submissions.length?`<div class="card" style="margin-bottom:14px"><h3>الواجبات</h3>${r.submissions.map(x=>`<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>${esc(x.hw||"")}</span><span class="sp"></span><b>${esc(x.grade||"لسه بدون تقدير")}</b></div>`).join("")}</div>`:""}
  <div class="card"><h3 style="margin-bottom:8px">درجات الكويزات</h3>${rows.length?`<table class="t"><tr><th>التاريخ</th><th>الكويز</th><th>الدرجة</th></tr>${rows.map(a=>{const q=r.quizzes.find(x=>x.id===a.quiz_id);return `<tr><td>${fdate(a.at)}</td><td>${esc(q?q.title:"-")}</td><td><b>${a.score}/${a.total}</b></td></tr>`}).join("")}</table>`:`<p class="mini">لسه مفيش كويزات.</p>`}</div>
  </div></main>${footer()}`,"");
}


async function teacherSignup(){
  if(DB.demo){location.hash="#/teacher-login";return}
  shell(`<main class="page"><div class="wrap"><div class="form card"><h1 class="pt" style="text-align:center">حساب المدرس</h1>
  <p class="crumb" style="text-align:center">الصفحة دي لأول مرة بس: أول حساب يتعمل من هنا بيبقى هو حساب المدرس.</p>
  <form id="tsf"><label class="f">اسم المدرس</label><input class="inp" id="tn" required><label class="f">رقم الموبايل</label><input class="inp" id="tph2" inputmode="numeric" dir="ltr" required><label class="f">الباسورد</label><input class="inp" id="tpw2" type="password" dir="ltr" required><div id="em"></div><button class="btn" style="width:100%;margin-top:14px">إنشاء حساب المدرس</button></form>
  <p style="text-align:center;margin-top:14px" class="mini"><a href="#/teacher-login">عندك حساب؟ دخول المدرس</a></p></div></div></main>`,"me");
  document.getElementById("tsf").onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector("button");b.disabled=true;
    try{await DB.signup({name:document.getElementById("tn").value,phone:document.getElementById("tph2").value,password:document.getElementById("tpw2").value});
      const ok=await DB.claimTeacher();await refreshMe();
      if(ok){toast("تم إنشاء حساب المدرس");location.hash="#/teacher"}
      else{document.getElementById("em").innerHTML='<div class="err">فيه حساب مدرس بالفعل على المنصة. سجل دخول من صفحة دخول المدرس.</div>';b.disabled=false}}
    catch(x){document.getElementById("em").innerHTML=`<div class="err">${esc(x)}</div>`;b.disabled=false}};
}
// ---------- لوحة المدرس ----------
async function teacher(tab,arg){
  if(!DB.isStaff()){location.hash="#/teacher-login";return}
  const ROLETABS=window.AdminTabs?AdminTabs(DB.role()):null;
  tab=tab||(ROLETABS?ROLETABS[0][0]:"home");
  if(ROLETABS&&!ROLETABS.some(t=>t[0]===tab)){location.hash="#/teacher/"+ROLETABS[0][0];return}
  const tabs=ROLETABS||[["home","نظرة عامة"],["courses","الكورسات والدروس"],["quizzes","الكويزات"],["codes","أكواد الاشتراك"],["students","الطلاب"],["questions","أسئلة الطلاب"],["announce","الإعلانات"],["homework","الواجبات"],["settings","الهوية والإعدادات"]];
  const head=`<main class="page"><div class="wrap"><h1 class="pt">لوحة تحكم المدرس</h1>${demoNote()}<div class="tabs">${tabs.map(t=>`<a href="#/teacher/${t[0]}" class="${tab===t[0]?"on":""}">${t[1]}</a>`).join("")}</div>`;
  let body="";
  const cs=await DB.courses();
  if(tab==="home"&&DB.role()==="owner"||tab==="home"&&DB.role()==="assistant"){
    const [st,qs,codes]=await Promise.all([DB.t_students(),DB.t_questions(),DB.t_codes()]);
    let lessons=0;for(const c of cs) lessons+=(await DB.lessons(c.id)).length;
    const site=location.origin+location.pathname;
    const shared=localStorage.getItem(C.STORAGE_KEY+"_shared")==="1";
    const steps=[
      {done:cs.length>0,t:"ضيف أول كورس",h:"من تبويب الكورسات والدروس. اسم الكورس والسعر، وبس.",href:"#/teacher/courses"},
      {done:lessons>0,t:"ضيف أول درس جوه الكورس",h:"لينك فيديو يوتيوب Unlisted، أو ملف PDF ترفعه من جهازك.",href:cs[0]?"#/teacher/courses/"+cs[0].id:"#/teacher/courses"},
      {done:codes.length>0,t:"اطلع أول كود اشتراك",h:"الطالب بيدفع، انت بتديله كود، والكود بيفتح الكورس.",href:"#/teacher/codes"},
      {done:shared,t:"ابعت لينك المنصة لأول طالب",h:"اللينك تحت. انسخه وابعته على واتساب.",href:""}
    ];
    const doneCount=steps.filter(s=>s.done).length;
    const pct=Math.round(doneCount/steps.length*100);
    const checklist=doneCount===steps.length
      ? `<div class="card" style="margin-top:16px"><div class="row"><b>منصتك جاهزة</b><span class="sp"></span><span class="pill ok">${steps.length} / ${steps.length}</span></div><p class="mini" style="margin-top:6px">الطلاب بيفتحوا اللينك، يسجلوا بموبايلهم، ويستخدموا الكود اللي انت بتبعته.</p></div>`
      : `<div class="card" style="margin-top:16px"><div class="row"><h3>ابدأ من هنا</h3><span class="sp"></span><span class="mini">${doneCount} من ${steps.length}</span></div><div class="bar" style="margin:10px 0 4px"><i style="width:${pct}%"></i></div>${steps.map((s,i)=>`<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line);gap:10px;align-items:flex-start"><span class="pill ${s.done?"ok":"gold"}">${s.done?"تم":i+1}</span><div style="flex:1"><b style="${s.done?"color:var(--mute)":""}">${s.t}</b><div class="mini">${s.h}</div></div>${s.done?"":(s.href?`<a class="btn sm ghost" href="${s.href}">افتح</a>`:`<button class="btn sm ghost" id="shc2">انسخ اللينك</button>`)}</div>`).join("")}</div>`;
    body=`<div class="grid g3s"><div class="card stat"><b>${st.length}</b><span>طالب مسجل</span></div><div class="card stat"><b>${qs.filter(q=>!q.answer).length}</b><span>أسئلة محتاجة رد</span></div><div class="card stat"><b>${codes.filter(c=>!c.used_by).length}</b><span>أكواد متاحة</span></div></div>
    ${checklist}
    <div class="card" style="margin-top:16px"><h3>لينك منصتك</h3><p class="mini" style="margin:4px 0 10px">ده اللينك اللي تبعته للطلاب. يفتح على أي موبايل من غير تحميل.</p><input class="inp" id="shl" readonly dir="ltr" value="${esc(site)}"><div class="row" style="margin-top:10px"><button class="btn sm" id="shc">نسخ اللينك</button><a class="btn sm dark" target="_blank" rel="noopener" id="shw" href="${wa("","لينك منصتنا: "+site)}">إرسال على واتساب</a></div></div>
    ${DB.demo?`<div class="row" style="margin-top:16px"><button class="btn sm red" id="rs">إعادة ضبط بيانات التجربة</button></div>`:""}`;
  }
  if(tab==="courses"){
    if(arg){const c=cs.find(x=>x.id===arg);const ls=await DB.lessons(arg);
      body=`<div class="crumb"><a href="#/teacher/courses">كل الكورسات</a> / ${esc(c.title)}</div>
      <div class="card" style="margin-bottom:16px"><h3>بيانات الكورس</h3><form id="cf"><label class="f">اسم الكورس</label><input class="inp" id="ct" value="${esc(c.title)}" required><label class="f">السعر (نص يظهر للطلاب، مثال: 300 جنيه للترم)</label><input class="inp" id="cpr" value="${esc(c.price||"")}"><label class="f">السعر القديم (اختياري، بيظهر متشطب)</label><input class="inp" id="cpo" value="${esc(c.old_price||"")}"><label class="f">الشهر / الباقة (مثال: الشهر الأول)</label><input class="inp" id="cmo" value="${esc(c.month||"")}"><label class="f">تاريخ بداية الكورس (اختياري)</label><input class="inp" id="cst" type="date" value="${esc(c.starts||"")}"><label class="f"><input type="checkbox" id="cfr" ${c.is_free?"checked":""}> كورس مجاني (أي طالب مسجل يفتحه من غير كود)</label><label class="f">المادة</label><input class="inp" id="cs" list="sbj" value="${esc(c.subject||"")}"><datalist id="sbj">${(C.SUBJECTS||[]).map(x=>`<option value="${esc(x)}">`).join("")}</datalist><label class="f">وصف</label><textarea class="inp" id="cd">${esc(c.desc)}</textarea><div class="row" style="margin-top:12px"><button class="btn sm">حفظ</button><button type="button" class="btn sm red" id="cdel">حذف الكورس</button></div></form></div>
      <div class="row" style="margin-bottom:10px"><h3>الدروس (${ls.length})</h3><span class="sp"></span><button class="btn sm" id="nl">+ درس جديد</button></div>
      <div id="lf"></div>
      <div class="lesson-list">${ls.map(l=>`<div class="lrow"><span class="n">${l.ord}</span><span class="t">${esc(l.title)}${l.free?` <span class="pill ok">مجاني</span>`:""}</span><button class="btn sm ghost" data-e="${l.id}">تعديل</button></div>`).join("")}</div>`;
    } else body=`<div class="row" style="margin-bottom:12px"><h3>الكورسات</h3><span class="sp"></span><button class="btn sm" id="nc">+ كورس جديد</button></div><div class="lesson-list">${cs.map(c=>`<a class="lrow" href="#/teacher/courses/${c.id}"><span class="n">&#9654;</span><span class="t">${esc(c.title)}</span><span class="mini">تعديل ←</span></a>`).join("")}</div>`;
  }
  if(tab==="quizzes"){
    const qz=[];for(const c of cs) qz.push(...await DB.quizzesForCourse(c.id));
    if(arg){const q=arg==="new"?{questions:[{q:"",options:["","","",""],answer:0}],course_id:cs[0]&&cs[0].id,title:""}:await DB.t_quiz(arg);const ls=q.course_id?await DB.lessons(q.course_id):[];
      body=`<div class="crumb"><a href="#/teacher/quizzes">كل الكويزات</a></div><form id="qzf" class="card"><label class="f">اسم الكويز</label><input class="inp" id="qn" value="${esc(q.title)}" required>
      <label class="f">مدة الكويز بالدقائق (0 = بدون وقت)</label><input class="inp" id="qm" type="number" min="0" max="180" value="${q.minutes||0}"><label class="f">يفتح في (اختياري)</label><input class="inp" id="qo" type="datetime-local" value="${esc(dtl(q.opens_at))}"><label class="f">يقفل في (اختياري، مثال: متاح 48 ساعة)</label><input class="inp" id="qx" type="datetime-local" value="${esc(dtl(q.closes_at))}"><div class="grid g3" style="gap:10px"><div><label class="f">أقصى عدد محاولات (0 = بلا حد)</label><input class="inp" id="qma" type="number" min="0" max="50" value="${q.max_attempts||0}"></div><div><label class="f">درجة النجاح % (0 = بدون)</label><input class="inp" id="qpm" type="number" min="0" max="100" value="${q.pass_mark||0}"></div><div><label class="f">عدد أسئلة عشوائية من البنك (0 = كلها)</label><input class="inp" id="qbs" type="number" min="0" max="500" value="${q.bank_size||0}"></div></div><p class="mini">لو حطيت عدد أسئلة عشوائية أقل من عدد الأسئلة، كل طالب بياخد أسئلة مختلفة وترتيب اختيارات مختلف.</p><label class="f">الكورس</label><select class="inp" id="qc">${cs.map(c=>`<option value="${c.id}" ${c.id===q.course_id?"selected":""}>${esc(c.title)}</option>`).join("")}</select>
      <label class="f">مربوط بدرس (اختياري)</label><select class="inp" id="ql"><option value="">بدون</option>${ls.map(l=>`<option value="${l.id}" ${l.id===q.lesson_id?"selected":""}>${esc(l.title)}</option>`).join("")}</select>
      <div id="qs">${q.questions.map(qq=>qRow(qq)).join("")}</div><div class="row" style="margin-top:12px"><button type="button" class="btn sm ghost" id="aq">+ سؤال</button><button class="btn sm">حفظ الكويز</button>${q.id?`<button type="button" class="btn sm red" id="dq">حذف</button>`:""}</div></form>`;
      window._quiz=q;
    } else body=`<div class="row" style="margin-bottom:12px"><h3>الكويزات</h3><span class="sp"></span><a class="btn sm" href="#/teacher/quizzes/new">+ كويز جديد</a></div><div class="lesson-list">${qz.map(q=>`<a class="lrow" href="#/teacher/quizzes/${q.id}"><span class="n">?</span><span class="t">${esc(q.title)}</span><span class="pill">${q.questions.length} أسئلة</span></a>`).join("")||`<div class="empty-state">مفيش كويزات.</div>`}</div>`;
  }
  if(tab==="codes"){
    const codes=await DB.t_codes();
    body=`<div class="card" style="margin-bottom:16px"><h3>اطلع أكواد جديدة</h3><form id="kf" class="row" style="margin-top:10px"><select class="inp sp" id="kc">${cs.map(c=>`<option value="${c.id}">${esc(c.title)}</option>`).join("")}</select><input class="inp" id="kn" type="number" min="1" max="100" value="5" style="width:100px"><button class="btn">إنشاء</button></form></div>
    <div class="scroll-x"><table class="t"><tr><th>الكود</th><th>الكورس</th><th>الحالة</th></tr>${codes.slice().reverse().map(k=>`<tr><td><span class="codebox">${k.code}</span></td><td>${esc((cs.find(c=>c.id===k.course_id)||{}).title||"")}</td><td>${k.used_by?`<span class="pill bad">مستخدم</span>`:`<span class="pill ok">متاح</span>`}</td></tr>`).join("")||`<tr><td colspan="3" class="empty-state">لسه مفيش أكواد.</td></tr>`}</table></div>
    <div class="row" style="margin-top:12px"><button class="btn sm ghost" id="cpa">نسخ الأكواد المتاحة</button></div>`;
  }
  if(tab==="students"){
    const st=await DB.t_students();
    body=`<div class="scroll-x"><table class="t"><tr><th>الاسم</th><th>الموبايل</th><th>دروس خلصها</th><th>متوسط الكويزات</th><th>واتساب</th></tr>${st.map(s=>{const a=s.attempts;const avg=a.length?Math.round(a.reduce((t,x)=>t+x.score/x.total,0)/a.length*100)+"%":"-";return `<tr><td>${esc(s.name)}</td><td dir="ltr">${esc(s.phone)}</td><td>${s.done}</td><td>${avg}</td><td><a class="btn sm" target="_blank" rel="noopener" href="${wa(intl(s.phone),"أهلاً "+s.name+"، معاك "+C.TEACHER_NAME+" من "+C.BRAND)}"></a></td></tr>`}).join("")||`<tr><td colspan="5" class="empty-state">مفيش طلاب لسه.</td></tr>`}</table></div>`;
  }
  if(tab==="questions"){
    const qs=(await DB.t_questions()).slice().reverse();
    body=qs.map(q=>`<div class="q-item"><div class="mini">${esc(q.student||"")} - ${esc(q.lesson||"")} - ${fdate(q.at)}</div><p style="margin:6px 0">${esc(q.text)}</p>${q.answer?`<div class="a">${esc(q.answer)}</div>`:`<form data-a="${q.id}" class="row"><input class="inp sp" placeholder="اكتب ردك..." required><button class="btn sm">رد</button></form>`}</div>`).join("")||`<div class="empty-state">مفيش أسئلة.</div>`;
  }
  if(window.XT&&XT[tab]) body=await XT[tab](arg,cs);
  shell(head+body+`</div></main>`,"teacher");
  wireTeacher(tab,arg,cs);
  if(window.XT&&XT.wire) XT.wire(tab,arg,cs);
}
const dtl=v=>{if(!v)return "";const d=new Date(v);if(isNaN(d))return "";const p=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())+"T"+p(d.getHours())+":"+p(d.getMinutes())};
const qRow=q=>{const nm="r"+Math.random().toString(36).slice(2,8);return `<div class="card qrow" style="margin-top:12px;background:var(--surface2)"><input class="inp qq" placeholder="نص السؤال" value="${esc(q.q)}" dir="auto" required><input class="inp qi" placeholder="لينك صورة للسؤال (اختياري)" value="${esc(q.img||"")}" dir="ltr" style="margin-top:6px">${q.options.map((o,j)=>`<div class="row" style="margin-top:6px"><input type="radio" name="${nm}" class="rad" ${q.answer===j?"checked":""} data-j="${j}"><input class="inp sp qo" dir="auto" placeholder="اختيار ${j+1}" value="${esc(o)}" required></div>`).join("")}<div class="mini" style="margin-top:6px">علّم الدايرة جنب الإجابة الصح</div><input class="inp qe" placeholder="شرح الإجابة (يظهر للطالب بعد التصحيح)" value="${esc(q.explanation||"")}" dir="auto" style="margin-top:6px"><button type="button" class="btn sm red rmq" style="margin-top:6px">حذف السؤال</button></div>`};
function wireTeacher(tab,arg,cs){
  const $=id=>document.getElementById(id);
  const markShared=()=>{try{localStorage.setItem(C.STORAGE_KEY+"_shared","1")}catch(e){}};
  const copySite=()=>{const i=$("shl");if(!i)return;i.select();try{navigator.clipboard.writeText(i.value)}catch(e){document.execCommand("copy")}markShared();toast("تم النسخ")};
  const shc=$("shc"); if(shc) shc.onclick=copySite;
  const shc2=$("shc2"); if(shc2) shc2.onclick=copySite;
  const shw=$("shw"); if(shw) shw.onclick=()=>{markShared()};
  const rs=$("rs"); if(rs) rs.onclick=async()=>{if(confirm("متأكد؟ هيمسح كل بيانات التجربة")){await DB.t_resetDemo();toast("تم");teacher("home")}};
  const nc=$("nc"); if(nc) nc.onclick=async()=>{const c=await DB.t_saveCourse({title:"كورس جديد",desc:"",grade:C.GRADE,subject:(C.SUBJECTS||[""])[0]});location.hash="#/teacher/courses/"+c.id};
  const cf=$("cf"); if(cf){cf.onsubmit=async e=>{e.preventDefault();await DB.t_saveCourse({id:arg,title:$("ct").value,desc:$("cd").value,subject:$("cs").value,price:$("cpr").value,old_price:$("cpo").value,month:$("cmo").value,starts:$("cst").value,is_free:$("cfr").checked});toast("تم الحفظ ")};
    $("cdel").onclick=async()=>{if(confirm("حذف الكورس وكل دروسه؟")){await DB.t_delCourse(arg);location.hash="#/teacher/courses"}};
    const form=async l=>{ $("lf").innerHTML=`<form id="lform" class="card" style="margin-bottom:14px"><h3>${l.id?"تعديل الدرس":"درس جديد"}</h3><label class="f">عنوان الدرس</label><input class="inp" id="lt" value="${esc(l.title||"")}" required><label class="f">لينك فيديو يوتيوب (Unlisted)</label><input class="inp" id="lv" dir="ltr" value="${esc(l.video||"")}" placeholder="https://youtu.be/..."><label class="f">لينك ملف PDF (Google Drive أو غيره)</label><input class="inp" id="lp" dir="ltr" value="${esc(l.pdf_url||"")}"><label class="f">أو ارفع ملف (PDF أو صورة، حتى 10 ميجا، للمشتركين بس)</label><input class="inp" type="file" id="lfile" accept=".pdf,image/*,.doc,.docx,.ppt,.pptx"> ${l.file_path?`<div class="mini">فيه ملف مرفوع. رفع ملف جديد هيستبدله.</div>`:""}<label class="f">ملاحظات</label><textarea class="inp" id="ln">${esc(l.notes||"")}</textarea><label class="f"><input type="checkbox" id="lfree" ${l.free?"checked":""}> درس مجاني للتجربة</label><div class="row" style="margin-top:12px"><button class="btn sm">حفظ</button>${l.id?`<button type="button" class="btn sm red" id="ld">حذف</button>`:""}</div></form>`;
      $("lform").onsubmit=async e=>{e.preventDefault();let fp=l.file_path||"";const lf=$("lfile").files[0];if(lf){try{fp=await DB.uploadFile("materials",arg,lf)}catch(x){toast(String(x));return}}await DB.t_saveLesson({...l,course_id:arg,title:$("lt").value,video:$("lv").value,pdf_url:$("lp").value,notes:$("ln").value,free:$("lfree").checked,file_path:fp});toast("تم ");teacher("courses",arg)};
      const ld=$("ld"); if(ld) ld.onclick=async()=>{if(confirm("حذف الدرس؟")){await DB.t_delLesson(l.id);teacher("courses",arg)}};
      $("lf").scrollIntoView({behavior:"smooth"})};
    $("nl").onclick=()=>form({});
    document.querySelectorAll("[data-e]").forEach(b=>b.onclick=async()=>form(await DB.lesson(b.dataset.e)));
  }
  const qzf=$("qzf"); if(qzf){
    const q=window._quiz;
    const bind=()=>document.querySelectorAll(".rmq").forEach(b=>b.onclick=()=>{if(document.querySelectorAll(".qrow").length>1)b.closest(".qrow").remove()});bind();
    $("aq").onclick=()=>{$("qs").insertAdjacentHTML("beforeend",qRow({q:"",options:["","","",""],answer:0}));bind()};
    $("qc").onchange=async e=>{const ls=await DB.lessons(e.target.value);$("ql").innerHTML=`<option value="">بدون</option>`+ls.map(l=>`<option value="${l.id}">${esc(l.title)}</option>`).join("")};
    qzf.onsubmit=async e=>{e.preventDefault();const qs=[...document.querySelectorAll(".qrow")].map(r=>({q:r.querySelector(".qq").value,options:[...r.querySelectorAll(".qo")].map(i=>i.value),answer:Math.max(0,[...r.querySelectorAll(".rad")].findIndex(x=>x.checked)),explanation:r.querySelector(".qe").value.trim(),img:r.querySelector(".qi").value.trim()||undefined}));
      await DB.t_saveQuiz({id:q.id,course_id:$("qc").value,lesson_id:$("ql").value||null,title:$("qn").value,minutes:+$("qm").value||0,max_attempts:+$("qma").value||0,pass_mark:+$("qpm").value||0,bank_size:+$("qbs").value||0,opens_at:$("qo").value,closes_at:$("qx").value,questions:qs});toast("تم حفظ الكويز ");location.hash="#/teacher/quizzes"};
    const dq=$("dq"); if(dq) dq.onclick=async()=>{if(confirm("حذف الكويز؟")){await DB.t_delQuiz(q.id);location.hash="#/teacher/quizzes"}};
  }
  const kf=$("kf"); if(kf) kf.onsubmit=async e=>{e.preventDefault();await DB.t_makeCodes($("kc").value,Math.min(100,+$("kn").value||1));toast("تم إنشاء الأكواد ");teacher("codes")};
  const cpa=$("cpa"); if(cpa) cpa.onclick=async()=>{const t=(await DB.t_codes()).filter(k=>!k.used_by).map(k=>k.code).join("\n");try{await navigator.clipboard.writeText(t);toast("تم نسخ الأكواد المتاحة")}catch(e){toast("النسخ مش متاح")}};
  document.querySelectorAll("[data-a]").forEach(f=>f.onsubmit=async e=>{e.preventDefault();await DB.t_answer(f.dataset.a,f.querySelector("input").value);toast("تم الرد ");teacher("questions")});
}

function notFound(){shell(`<main class="page"><div class="wrap"><div class="card empty-state"><h2>الصفحة مش موجودة</h2><br><a class="btn" href="#/">الرئيسية</a></div></div></main>`,"")}

async function route(){
  if(!$app.innerHTML.trim())$app.innerHTML='<div style="display:grid;place-items:center;min-height:70vh;color:var(--mute)">جاري التحميل...</div>';
  const [st,,sok]=await Promise.all([DB.settings(),refreshMe(),DB.sessionOk()]);
  Object.assign(C,BASE,st);applyTheme();
  const h=location.hash.replace(/^#\/?/,"").split("/");const [p,a,b]=h;
  if(me&&!sok){await DB.logout();me=null;toast("اتسجل دخول من جهاز تاني، سجل دخول من جديد");location.hash="#/login";return}
  try{
    if(!p) return home();
    if(p.split("?")[0]==="courses") return courses();
    if(p==="course") return course(a);
    if(p==="lesson") return lesson(a);
    if(p==="quiz") return quiz(a);
    if(p==="login") return authPage("login");
    if(p==="signup") return authPage("signup");
    if(p==="teacher-login") return teacherLogin();
    if(p==="teacher-signup") return teacherSignup();
    if(p==="me") return mePage();
    if(p==="parent") return parent(a);
    if(p==="plan") return plan();
    if(p==="leaderboard") return XP.leaderboard();
    if(p==="certificate") return XP.certificate(a);
    if(p==="verify") return XP.verify(a);
    if(p==="store") return XP.store();
    if(p==="homework") return XP.homework(a);
    if(p==="teacher") return teacher(a,b);
    notFound();
  }catch(e){console.error(e);shell(`<main class="page"><div class="wrap"><div class="err">حصل خطأ، جرب تاني.</div></div></main>`,"")}
}
window.addEventListener("hashchange",route);
if("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(()=>{});
})();

