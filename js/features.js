(function(){
const {esc,toast,fdate,wa,intl,C,DB,shell}=window.APP;
const getShell=()=>window.APP.shell;
const sh=(h,a)=>window.APP.shell(h,a);
const me=()=>window.APP.getMe();

window.XP={
  async leaderboard(){
    const lb=await DB.leaderboard();
    sh(`<main class="page"><div class="wrap" style="max-width:720px"><h1 class="pt">🏆 لوحة الشرف</h1><div class="crumb">أعلى الطلاب نقاطاً (10 نقاط لكل درس + درجات الكويزات). بنعرض الاسم الأول والتاني بس.</div>
    ${lb.map((x,i)=>`<div class="card" style="margin-bottom:10px;display:flex;align-items:center;gap:14px"><span class="n" style="width:42px;height:42px;border-radius:50%;background:${i<3?"var(--gold)":"#eaf0fb"};display:grid;place-items:center;font-weight:800">${["🥇","🥈","🥉"][i]||i+1}</span><b style="flex:1">${esc(x.name)}</b><span class="pill gold">${x.points} نقطة</span></div>`).join("")||`<div class="card empty-state">لسه مفيش نتايج. كون أول واحد!</div>`}
    </div></main>`,"lb");
  },
  async certificate(cid){
    const m=me();const c=await DB.course(cid);
    if(!m||!c){location.hash="#/courses";return}
    const ls=await DB.lessons(cid);const pr=await DB.progress(m.id);
    if(!ls.length||!ls.every(l=>pr.some(p=>p.lesson_id===l.id))){toast("لازم تخلص كل الدروس الأول");location.hash="#/course/"+cid;return}
    sh(`<main class="page"><div class="wrap" style="max-width:820px"><div class="cert" id="cert"><div class="cert-in"><div class="mini" style="letter-spacing:2px">${esc(C.BRAND)}</div><h1>شهادة إتمام</h1><p>تشهد ${esc(C.BRAND)} بأن الطالب/ة</p><h2>${esc(m.name)}</h2><p>قد أتم/ت بنجاح كورس</p><h3>${esc(c.title)}</h3><p class="mini">تحت إشراف ${esc(C.TEACHER_NAME)}<br>${new Date().toLocaleDateString("ar-EG",{day:"numeric",month:"long",year:"numeric"})}</p></div></div>
    <div class="row" style="margin-top:16px;justify-content:center"><button class="btn" onclick="window.print()">🖨️ طباعة / حفظ PDF</button><a class="btn ghost" href="#/course/${cid}">رجوع</a></div></div></main>`,"me");
  },
  async homework(hid){
    const m=me();const all=[];for(const c of await DB.courses()) all.push(...await DB.homeworkFor(c.id));
    const h=all.find(x=>x.id===hid);if(!h){location.hash="#/courses";return}
    const sub=m?await DB.mySubmission(m.id,hid):null;
    sh(`<main class="page"><div class="wrap" style="max-width:720px"><div class="crumb"><a href="#/course/${h.course_id}">رجوع للكورس</a></div><h1 class="pt">📝 ${esc(h.title)}</h1>
    ${h.due?`<span class="pill gold">آخر ميعاد: ${esc(h.due)}</span>`:""}
    <div class="card" style="margin:14px 0"><p style="white-space:pre-wrap">${esc(h.desc||"")}</p></div>
    ${m?`<div class="card"><h3>تسليمك</h3><form id="hf"><textarea class="inp" id="ht" placeholder="اكتب إجابتك، أو حط لينك الملف (صورة الحل على Google Drive مثلاً)" required>${esc(sub?sub.text:"")}</textarea><button class="btn" style="margin-top:10px">${sub?"تحديث التسليم":"تسليم الواجب"}</button></form>
    ${sub&&sub.grade?`<div class="okmsg">التقدير: ${esc(sub.grade)} ${sub.comment?"- "+esc(sub.comment):""}</div>`:sub?`<div class="mini" style="margin-top:8px">✔ اتسلم ${fdate(sub.at)}، في انتظار التصحيح</div>`:""}</div>`:`<a class="btn" href="#/login">سجل دخول للتسليم</a>`}
    </div></main>`,"courses");
    const f=document.getElementById("hf");if(f)f.onsubmit=async e=>{e.preventDefault();await DB.submitHomework(m.id,hid,document.getElementById("ht").value);toast("تم التسليم ✅");XP.homework(hid)};
  }
};

const fld=(id,l,v,ph="",t="text")=>`<label class="f">${l}</label><input class="inp" id="${id}" type="${t}" value="${esc(v||"")}" placeholder="${esc(ph)}">`;
window.XT={
  async announce(){
    const a=await DB.announcements();
    return `<div class="card" style="margin-bottom:16px"><h3>إعلان جديد</h3><form id="af2"><textarea class="inp" id="at" placeholder="مثال: حصة مراجعة لايف الخميس 8 مساءً" required></textarea>${fld("al","لينك (اختياري) مثل لينك بث يوتيوب لايف أو Google Meet","","https://")}<button class="btn" style="margin-top:10px">نشر</button></form>
    <p class="mini" style="margin-top:8px">الحصص اللايف: استخدم YouTube Live أو Google Meet (مجانيين) وانشر اللينك هنا.</p></div>
    ${a.map(x=>`<div class="q-item"><div class="mini">${fdate(x.at)}</div><p>${esc(x.text)}</p>${window.APP.safeUrl(x.link)?`<a class="mini" dir="ltr" href="${esc(window.APP.safeUrl(x.link))}" target="_blank" rel="noopener">${esc(x.link)}</a>`:""}<div><button class="btn sm red" data-da="${x.id}" style="margin-top:6px">حذف</button></div></div>`).join("")||`<div class="empty-state">مفيش إعلانات.</div>`}`;
  },
  async homework(arg,cs){
    const subs=await DB.t_submissions();const hws=[];for(const c of cs) hws.push(...await DB.homeworkFor(c.id));
    return `<div class="card" style="margin-bottom:16px"><h3>واجب جديد</h3><form id="hwf"><label class="f">الكورس</label><select class="inp" id="hc">${cs.map(c=>`<option value="${c.id}">${esc(c.title)}</option>`).join("")}</select>${fld("ht2","عنوان الواجب","")}<label class="f">التفاصيل</label><textarea class="inp" id="hd"></textarea>${fld("hdue","آخر ميعاد (نص حر)","","مثال: الجمعة 10 مساءً")}<button class="btn" style="margin-top:10px">نشر الواجب</button></form></div>
    <h3 style="margin-bottom:8px">الواجبات (${hws.length})</h3>${hws.map(h=>`<div class="q-item"><b>${esc(h.title)}</b> <button class="btn sm red" data-dh="${h.id}">حذف</button></div>`).join("")}
    <h3 style="margin:18px 0 8px">التسليمات (${subs.length})</h3>${subs.slice().reverse().map(x=>`<div class="q-item"><div class="mini">${esc(x.student||"")} - ${esc(x.hw||"")} - ${fdate(x.at)}</div><p style="margin:6px 0;white-space:pre-wrap">${esc(x.text)}</p><form data-g="${x.id}" class="row"><input class="inp" style="width:110px" placeholder="التقدير" value="${esc(x.grade||"")}" required><input class="inp sp" placeholder="تعليق" value="${esc(x.comment||"")}"><button class="btn sm">حفظ</button>${x.phone?`<a class="btn sm dark" target="_blank" rel="noopener" href="${wa(intl(x.phone),"تم تصحيح واجب "+(x.hw||"")+". التقدير: "+(x.grade||""))}">💬</a>`:""}</form></div>`).join("")||`<div class="empty-state">لسه مفيش تسليمات.</div>`}`;
  },
  async settings(){
    const s=Object.assign({},C);
    const exp=window.XT.exportCfg();
    return `<div class="card"><h3>هوية المنصة</h3><p class="mini" style="margin:4px 0 10px">التعديلات هنا بتتطبق على المنصة فوراً (في وضع التجربة على جهازك). لنسخة العميل النهائية: اضغط "تصدير" والصق الناتج في js/config.js.</p><form id="sf">
    ${fld("s_BRAND","اسم المنصة",s.BRAND)}${fld("s_TEACHER_NAME","اسم المدرس",s.TEACHER_NAME)}${fld("s_TAGLINE","العنوان الرئيسي",s.TAGLINE)}${fld("s_HERO_BADGE","الشارة الصغيرة",s.HERO_BADGE)}
    <label class="f">نبذة عن المدرس</label><textarea class="inp" id="s_BIO">${esc(s.BIO)}</textarea>
    ${fld("s_GRADE","الصف",s.GRADE)}${fld("s_SUBJECTS","المواد (افصل بينهم بفاصلة)",(s.SUBJECTS||[]).join("، "))}
    ${fld("s_LOGO_URL","رابط اللوجو (اختياري)",s.LOGO_URL,"https://...")}${fld("s_LOGO_LETTER","حرف اللوجو لو مفيش صورة",s.LOGO_LETTER)}${fld("s_PHOTO_URL","رابط صورة المدرس (اختياري)",s.PHOTO_URL,"https://...")}
    <div class="row" style="margin-top:10px"><label class="f" style="margin:0">اللون الأساسي <input type="color" id="s_COLOR_PRIMARY" value="${esc(s.COLOR_PRIMARY)}"></label><label class="f" style="margin:0">لون التمييز <input type="color" id="s_COLOR_ACCENT" value="${esc(s.COLOR_ACCENT)}"></label></div>
    ${fld("s_WHATSAPP","واتساب المدرس (دولي بدون +)",s.WHATSAPP,"201012345678")}
    <h3 style="margin:18px 0 4px">🔴 حصة لايف (كارت "لايف دلوقتي" في الرئيسية)</h3><p class="mini">استخدم YouTube Live أو Google Meet (مجانيين). سيب اللينك فاضي علشان الكارت يختفي.</p>
    ${fld("s_LIVE_TITLE","عنوان الحصة",s.LIVE_TITLE,"مراجعة Unit 1")}${fld("s_LIVE_AT","الميعاد (نص)",s.LIVE_AT,"الخميس 8 مساءً")}${fld("s_LIVE_LINK","لينك الحصة",s.LIVE_LINK,"https://...")}
    <label class="f">طريقة الدفع / الاشتراك</label><textarea class="inp" id="s_PAYMENT_INFO">${esc(s.PAYMENT_INFO)}</textarea>
    <div class="row" style="margin-top:14px"><button class="btn">حفظ</button><button type="button" class="btn ghost" id="s_reset">رجوع للإعدادات الأصلية</button></div></form></div>
    <div class="card" style="margin-top:16px"><h3>تصدير للنسخة النهائية</h3><textarea class="inp" id="s_exp" dir="ltr" readonly style="min-height:160px;font-family:monospace;font-size:12px">${esc(exp)}</textarea><button class="btn sm" id="s_copy" style="margin-top:8px">نسخ</button></div>`;
  },
  exportCfg(){const keys=["BRAND","TEACHER_NAME","TAGLINE","HERO_BADGE","BIO","GRADE","SUBJECTS","LOGO_URL","LOGO_LETTER","PHOTO_URL","COLOR_PRIMARY","COLOR_ACCENT","WHATSAPP","PAYMENT_INFO","SUPABASE_URL","SUPABASE_ANON_KEY","STORAGE_KEY","DEMO_TEACHER_PASSWORD"];return "window.CONFIG = {\n"+keys.map(k=>"  "+k+": "+JSON.stringify(C[k]===undefined?"":C[k])).join(",\n")+"\n};"},
  wire(tab,arg,cs){
    const $=id=>document.getElementById(id);
    if(tab==="announce"){$("af2").onsubmit=async e=>{e.preventDefault();await DB.t_addAnnouncement($("at").value,$("al").value);toast("تم النشر ✅");window.APP.route()};
      document.querySelectorAll("[data-da]").forEach(b=>b.onclick=async()=>{await DB.t_delAnnouncement(b.dataset.da);window.APP.route()})}
    if(tab==="homework"){$("hwf").onsubmit=async e=>{e.preventDefault();await DB.t_saveHomework({course_id:$("hc").value,title:$("ht2").value,desc:$("hd").value,due:$("hdue").value});toast("تم ✅");window.APP.route()};
      document.querySelectorAll("[data-dh]").forEach(b=>b.onclick=async()=>{if(confirm("حذف الواجب؟")){await DB.t_delHomework(b.dataset.dh);window.APP.route()}});
      document.querySelectorAll("[data-g]").forEach(f=>f.onsubmit=async e=>{e.preventDefault();const i=f.querySelectorAll("input");await DB.t_grade(f.dataset.g,i[0].value,i[1].value);toast("تم الحفظ ✅")})}
    if(tab==="settings"){
      $("sf").onsubmit=async e=>{e.preventDefault();const o={};["BRAND","TEACHER_NAME","TAGLINE","HERO_BADGE","BIO","GRADE","LOGO_URL","LOGO_LETTER","PHOTO_URL","COLOR_PRIMARY","COLOR_ACCENT","WHATSAPP","PAYMENT_INFO","LIVE_TITLE","LIVE_AT","LIVE_LINK"].forEach(k=>o[k]=$("s_"+k).value.trim());o.SUBJECTS=$("s_SUBJECTS").value.split(/[,،]/).map(x=>x.trim()).filter(Boolean);o.WHATSAPP=o.WHATSAPP.replace(/\D/g,"");await DB.t_saveSettings(o);toast("تم الحفظ ✅");window.APP.route()};
      $("s_reset").onclick=async()=>{if(confirm("رجوع للإعدادات الأصلية؟")){await DB.t_saveSettings({});window.APP.route()}};
      $("s_copy").onclick=()=>{$("s_exp").select();try{navigator.clipboard.writeText($("s_exp").value)}catch(e){document.execCommand("copy")}toast("تم النسخ ✅")}}
  }
};
window.APP.start();
})();
