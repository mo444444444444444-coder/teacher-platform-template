// لوحة التحكم الكاملة: الطلاب، الدفع، الفريق، والمظهر. بتتحمل بعد features.js وبتضيف تابات على window.XT.
(function(){
const {esc,toast,fdate,wa,C,DB,safeUrl}=window.APP;
const XT=window.XT;
const $=id=>document.getElementById(id);
const fld=(id,l,v,ph="",t="text")=>`<label class="f">${l}</label><input class="inp" id="${id}" type="${t}" value="${esc(v||"")}" placeholder="${esc(ph)}">`;

// الخطوط المتاحة (Google Fonts المجانية). "builtin" = محمّل أصلاً مع المنصة.
window.FONT_CHOICES={
  "Cairo":"builtin","El Messiri":"builtin",
  "Tajawal":"Tajawal:wght@400;500;700;800","Almarai":"Almarai:wght@400;700;800","IBM Plex Sans Arabic":"IBM+Plex+Sans+Arabic:wght@400;500;700",
  "Noto Kufi Arabic":"Noto+Kufi+Arabic:wght@400;600;700;800","Amiri":"Amiri:wght@400;700","Readex Pro":"Readex+Pro:wght@400;500;700",
  "Changa":"Changa:wght@400;600;800","Harmattan":"Harmattan:wght@400;700","Lemonada":"Lemonada:wght@400;600;700","Reem Kufi":"Reem+Kufi:wght@400;600;700"
};
const PALETTES=[
  ["ذهبي ملكي","#0b1f3a","#e8b84a"],["زمردي","#062b24","#2fcf8b"],["أزرق سماوي","#0a1d3d","#4aa3ff"],
  ["وردي","#2a0a1a","#ff6b9a"],["بنفسجي","#1a0d33","#a78bfa"],["برتقالي","#2a1305","#ff9a3d"],["أحمر","#2a0a0a","#ff5a4e"],["فيروزي","#052a2e","#2dd4d0"]
];
const SECS=[["band","شريط الإحصائيات"],["bento","المميزات"],["courses","الكورسات"],["steps","خطوات الاشتراك"],["tests","آراء الطلاب"],["faq","الأسئلة الشائعة"],["cta","دعوة التسجيل في الآخر"]];
const THEME_KEYS=["FONT_HEAD","FONT_BODY","COLOR_PRIMARY","COLOR_ACCENT","RADIUS","THEME_DEFAULT","SECTIONS","HERO_IMAGE","FAVICON_URL"];

window.AdminTabs=role=>{
  const all=[["home","نظرة عامة"],["courses","الكورسات والدروس"],["quizzes","الكويزات"],["codes","أكواد الاشتراك"],["payments","طلبات الدفع"],["students","الطلاب"],["questions","أسئلة الطلاب"],["announce","الإعلانات"],["homework","الواجبات"],["staff","فريق العمل"],["theme","المظهر والتصميم"],["settings","الهوية والإعدادات"]];
  const allow={owner:null,assistant:["home","codes","payments","students","questions"],moderator:["questions"]}[role];
  return allow?all.filter(t=>allow.includes(t[0])):all;
};

const ago=t=>t?fdate(t):"-";
const enrolBadge=(e,cs)=>{const c=cs.find(x=>x.id===e.course_id);const ex=e.expires;const dead=ex&&ex<Date.now();return `<span class="pill ${dead?"bad":"ok"}">${esc(c?c.title:"")}${ex?(dead?" (انتهى)":" حتى "+fdate(ex)):""}</span>`};

XT.payments=async(arg,cs)=>{
  const list=await DB.t_payments();const pend=list.filter(x=>x.status==="pending"),done=list.filter(x=>x.status!=="pending");
  const row=x=>`<div class="q-item"><div class="row"><b>${esc(x.student||"")}</b><span class="mini" dir="ltr">${esc(x.phone||"")}</span><span class="sp"></span><span class="mini">${ago(x.at)}</span></div>
    <p style="margin:6px 0">الكورس: <b>${esc(x.course||"")}</b> - المرجع: <span class="codebox">${esc(x.reference)}</span>${x.amount?" - المبلغ: "+esc(x.amount):""}</p>${x.note?`<p class="mini">${esc(x.note)}</p>`:""}
    ${x.status==="pending"?`<div class="row" style="margin-top:8px"><select class="inp" data-days="${x.id}" style="width:auto"><option value="0">اشتراك مفتوح (بدون انتهاء)</option><option value="30">30 يوم</option><option value="60">60 يوم</option><option value="90">90 يوم</option><option value="120">120 يوم</option><option value="180">180 يوم</option><option value="365">سنة</option></select><button class="btn sm" data-pay="${x.id}" data-ok="1">قبول وتفعيل</button><button class="btn sm red" data-pay="${x.id}" data-ok="0">رفض</button></div>`:`<span class="pill ${x.status==="approved"?"ok":"bad"}">${x.status==="approved"?"تم القبول":"مرفوض"}</span>`}</div>`;
  return `<div class="card" style="margin-bottom:16px"><h3>ازاي بتشتغل؟</h3><p class="mini" style="margin-top:6px">الطالب بيحول (فودافون كاش / إنستاباي...) ويكتب رقم العملية في صفحة الكورس. بتتأكد من التحويل في تطبيق الدفع وتضغط "قبول وتفعيل". الكورس بيتفتح له فوراً ولمدة اللي تحددها. الدفع يدوي: مفيش خصم أوتوماتيك.</p></div>
  <h3 style="margin-bottom:8px">في الانتظار (${pend.length})</h3>${pend.map(row).join("")||`<div class="empty-state">مفيش طلبات جديدة.</div>`}
  ${done.length?`<h3 style="margin:18px 0 8px">آخر القرارات</h3>${done.slice(0,30).map(row).join("")}`:""}`;
};

XT.students=async(arg,cs)=>{
  const st=await DB.t_students();const own=DB.role()==="owner";
  if(arg){
    const s=st.find(x=>x.id===arg);if(!s)return `<div class="empty-state">الطالب مش موجود.</div>`;
    const avg=s.attempts.length?Math.round(s.attempts.reduce((t,x)=>t+x.score/Math.max(x.total,1),0)/s.attempts.length*100)+"%":"-";
    return `<div class="crumb"><a href="#/teacher/students">كل الطلاب</a> / ${esc(s.name)}</div>
    <div class="grid g3"><div class="card stat"><b>${s.done}</b><span>درس خلصه</span></div><div class="card stat"><b>${s.attempts.length}</b><span>محاولة كويز</span></div><div class="card stat"><b>${avg}</b><span>متوسط الدرجات</span></div></div>
    <div class="card" style="margin-top:16px"><h3>البيانات</h3><p style="margin-top:6px">الموبايل: <span dir="ltr">${esc(s.phone||"")}</span> ${s.phone?`<a class="btn sm ghost" target="_blank" rel="noopener" href="${wa(esc("2"+s.phone),"أهلاً "+s.name)}">واتساب</a>`:""}</p>
      ${s.parent_phone?`<p>موبايل ولي الأمر: <span dir="ltr">${esc(s.parent_phone)}</span></p>`:""}${s.grade?`<p>الصف: ${esc(s.grade)}</p>`:""}${s.governorate?`<p>المحافظة: ${esc(s.governorate)}</p>`:""}</div>
    <div class="card" style="margin-top:16px"><h3>الاشتراكات</h3><div style="margin:8px 0;display:flex;flex-wrap:wrap;gap:8px">${s.enrollments.map(e=>`<span>${enrolBadge(e,cs)} <button class="btn sm red" data-rev="${e.course_id}">سحب</button></span>`).join("")||`<span class="mini">مشترك في مفيش كورس.</span>`}</div>
      <form id="gf" class="row" style="margin-top:10px"><select class="inp sp" id="gc">${cs.filter(c=>!c.is_free).map(c=>`<option value="${c.id}">${esc(c.title)}</option>`).join("")}</select><select class="inp" id="gd" style="width:auto"><option value="0">مفتوح</option><option value="30">30 يوم</option><option value="90">90 يوم</option><option value="180">180 يوم</option><option value="365">سنة</option></select><button class="btn">تفعيل يدوي</button></form></div>
    ${s.attempts.length?`<div class="card" style="margin-top:16px"><h3>درجات الكويزات</h3><table class="t"><tr><th>التاريخ</th><th>الدرجة</th></tr>${s.attempts.slice().reverse().map(a=>`<tr><td>${ago(a.at)}</td><td><b>${a.score}/${a.total}</b></td></tr>`).join("")}</table></div>`:""}`;
  }
  return `<div class="row" style="margin-bottom:12px"><h3>الطلاب (${st.length})</h3><span class="sp"></span><button class="btn sm ghost" id="sxp">تصدير Excel/CSV</button><input class="inp" id="sq" placeholder="ابحث بالاسم أو الموبايل" style="max-width:260px"></div>
  <div class="scroll-x"><table class="t" id="stt"><tr><th>الاسم</th><th>الموبايل</th><th>الاشتراكات</th><th>دروس</th><th>متوسط</th><th></th></tr>${st.map(s=>{const a=s.attempts;const avg=a.length?Math.round(a.reduce((t,x)=>t+x.score/Math.max(x.total,1),0)/a.length*100)+"%":"-";
    return `<tr data-s="${esc((s.name||"")+" "+(s.phone||""))}"><td>${esc(s.name)}</td><td dir="ltr">${esc(s.phone||"")}</td><td>${s.enrollments.length}</td><td>${s.done}</td><td>${avg}</td><td><a class="btn sm ghost" href="#/teacher/students/${s.id}">فتح</a></td></tr>`}).join("")||`<tr><td colspan="6" class="empty-state">لسه مفيش طلاب.</td></tr>`}</table></div>`;
};

XT.staff=async()=>{
  if(DB.role()!=="owner") return `<div class="err">المالك بس يقدر يدير الفريق.</div>`;
  const list=await DB.t_staff();const rl={assistant:"مساعد (أكواد وطلاب ودفع وأسئلة)",moderator:"مشرف (أسئلة وتعليقات بس)"};
  return `<div class="card" style="margin-bottom:16px"><h3>إضافة عضو في الفريق</h3><p class="mini" style="margin:6px 0 10px">لازم الشخص يسجل حساب طالب عادي في المنصة الأول، وبعدين اكتب رقمه هنا. المساعد ما يقدرش يعدل الكورسات ولا الإعدادات ولا يضيف فريق. المالك بس هو اللي يضيف ويشيل.</p>
  <form id="stf" class="row"><input class="inp sp" id="stp" inputmode="numeric" dir="ltr" placeholder="رقم الموبايل" required><select class="inp" id="str" style="width:auto"><option value="assistant">مساعد</option><option value="moderator">مشرف</option></select><button class="btn">إضافة</button></form><div id="stm"></div></div>
  ${list.map(x=>`<div class="q-item"><div class="row"><b>${esc(x.name)}</b><span class="mini" dir="ltr">${esc(x.phone||"")}</span><span class="pill">${rl[x.role]||esc(x.role)}</span><span class="sp"></span><button class="btn sm red" data-rs="${x.user_id}">إزالة</button></div></div>`).join("")||`<div class="empty-state">مفيش أعضاء في الفريق.</div>`}`;
};

XT.theme=async()=>{
  const sel=(id,cur)=>`<select class="inp" id="${id}"><option value="">الافتراضي</option>${Object.keys(window.FONT_CHOICES).map(n=>`<option value="${esc(n)}" ${cur===n?"selected":""} style="font-family:'${esc(n)}'">${esc(n)}</option>`).join("")}</select>`;
  const SEC=C.SECTIONS||{};
  const img=(k,l,tall)=>`<div class="imgbox"><label class="f">${l}</label><div class="imgp ${tall||"sq"}" id="p_${k}">${C[k]?`<img src="${esc(safeUrl(C[k]))}" alt="">`:`<span>بدون</span>`}</div><input type="hidden" id="s_${k}" value="${esc(C[k]||"")}"><div class="row"><button type="button" class="btn sm dark" data-up="${k}">رفع صورة</button><button type="button" class="btn sm ghost" data-rm="${k}">حذف</button></div></div>`;
  return `<div class="card" style="margin-bottom:16px"><h3>معاينة مباشرة</h3><p class="mini">أي تغيير تعمله تحت بيظهر هنا وفي الصفحة كلها فوراً، ومش بيتحفظ إلا لما تدوس "حفظ المظهر".</p>
    <div id="tpv" style="margin-top:12px;padding:20px;border:1px solid var(--line2);border-radius:var(--r);background:var(--surface)"><span class="badge">${esc(C.HERO_BADGE||"منصة تعليمية")}</span><h2 style="margin:8px 0">${esc(C.TAGLINE||"عنوان المنصة هنا")}</h2><p style="color:var(--mute)">ده شكل الفقرة العادية بالخط المختار. اكتب أي نص عربي وشوف الفرق بين الخطوط.</p><div class="row" style="margin-top:12px"><a class="btn">زرار رئيسي</a><a class="btn ghost">زرار ثانوي</a><span class="pill ok">مجاني</span></div><div class="card" style="margin-top:12px"><b>كارت تجريبي</b><p class="mini">الزوايا بتتغير حسب الاستدارة.</p></div></div></div>
  <form id="thf" class="card"><h3>الألوان</h3><div class="row" style="margin:10px 0;flex-wrap:wrap">${PALETTES.map((p,i)=>`<button type="button" class="btn sm ghost" data-pal="${i}" style="gap:8px"><i style="width:16px;height:16px;border-radius:50%;background:${p[2]};display:inline-block"></i>${p[0]}</button>`).join("")}</div>
  <div class="row"><label class="f" style="margin:0">لون التمييز <input type="color" id="t_acc" value="${esc(C.COLOR_ACCENT||"#e8b84a")}"></label><label class="f" style="margin:0">اللون الأساسي <input type="color" id="t_pri" value="${esc(C.COLOR_PRIMARY||"#0b1f3a")}"></label></div>
  <label class="f">الوضع الافتراضي للزوار</label><select class="inp" id="t_th"><option value="dark" ${C.THEME_DEFAULT!=="light"?"selected":""}>داكن</option><option value="light" ${C.THEME_DEFAULT==="light"?"selected":""}>فاتح</option></select>
  <h3 style="margin:18px 0 6px">الخطوط</h3><p class="mini">خطوط عربية مجانية من Google Fonts. بتحتاج نت عند الزائر.</p>
  <label class="f">خط العناوين</label>${sel("t_fh",C.FONT_HEAD)}<label class="f">خط النصوص</label>${sel("t_fb",C.FONT_BODY)}
  <h3 style="margin:18px 0 6px">الشكل</h3><label class="f">استدارة الزوايا: <span id="t_rv">${C.RADIUS===undefined||C.RADIUS===""?18:C.RADIUS}</span>px</label><input type="range" id="t_r" min="0" max="32" step="1" value="${C.RADIUS===undefined||C.RADIUS===""?18:C.RADIUS}" style="width:100%">
  <h3 style="margin:18px 0 6px">أقسام الصفحة الرئيسية</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px">${SECS.map(x=>`<label class="row" style="gap:8px"><input type="checkbox" data-sec="${x[0]}" ${SEC[x[0]]===false?"":"checked"}> ${x[1]}</label>`).join("")}</div>
  <div class="row" style="margin-top:18px"><button class="btn">حفظ المظهر</button><button type="button" class="btn ghost" id="t_reset">رجوع للمظهر الافتراضي</button></div><div id="t_msg"></div></form>
  <div class="card" style="margin-top:16px"><h3>الصور</h3><p class="mini">الصور بتتحفظ أول ما ترفعها. اللوجو وصورة المدرس في تاب "الهوية والإعدادات".</p><div class="imgs">${img("HERO_IMAGE","صورة الغلاف (بدل صورة المدرس لو حابب)","tall")}${img("FAVICON_URL","أيقونة المتصفح")}</div></div>`;
};

const draft=()=>{const o={};o.COLOR_ACCENT=$("t_acc").value;o.COLOR_PRIMARY=$("t_pri").value;o.THEME_DEFAULT=$("t_th").value;o.FONT_HEAD=$("t_fh").value;o.FONT_BODY=$("t_fb").value;o.RADIUS=+$("t_r").value;
  const sec={};document.querySelectorAll("[data-sec]").forEach(c=>{if(c.type==="checkbox"&&!c.checked)sec[c.dataset.sec]=false});o.SECTIONS=sec;return o};
const live=()=>{const o=draft();Object.assign(C,o);localStorage.removeItem("acad_theme");window.APP.applyTheme();$("t_rv").textContent=o.RADIUS};

const oldWire=XT.wire;
XT.wire=(tab,arg,cs)=>{
  if(oldWire)oldWire(tab,arg,cs);
  const go=()=>window.APP.route();
  if(tab==="payments"){
    document.querySelectorAll("[data-pay]").forEach(b=>b.onclick=async()=>{const ok=b.dataset.ok==="1";if(!ok&&!confirm("رفض الطلب؟"))return;b.disabled=true;
      try{await DB.t_decidePayment(b.dataset.pay,ok,+document.querySelector(`[data-days="${b.dataset.pay}"]`).value);toast(ok?"تم التفعيل":"تم الرفض");go()}catch(x){b.disabled=false;toast(String(x))}});
  }
  if(tab==="students"){
    const q=$("sq");if(q)q.oninput=()=>{const v=q.value.trim();document.querySelectorAll("#stt tr[data-s]").forEach(r=>{r.style.display=r.dataset.s.includes(v)?"":"none"})};
    const xp=$("sxp");if(xp)xp.onclick=async()=>{const st=await DB.t_students();const esc2=v=>`"${String(v==null?"":v).replace(/"/g,'""')}"`;const rows=[["الاسم","الموبايل","موبايل ولي الأمر","الصف","المحافظة","عدد الاشتراكات","دروس خلصها","متوسط الدرجات"]];for(const s of st){const a=s.attempts;const avg=a.length?Math.round(a.reduce((t,x)=>t+x.score/Math.max(x.total,1),0)/a.length*100)+"%":"-";rows.push([s.name,s.phone,s.parent_phone,s.grade,s.governorate,s.enrollments.length,s.done,avg])}const csv="﻿"+rows.map(r=>r.map(esc2).join(",")).join("\n");const u=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=u;a.download="students.csv";a.click();URL.revokeObjectURL(u);toast("اتنزل ملف الطلاب")};
    const gf=$("gf");if(gf)gf.onsubmit=async e=>{e.preventDefault();try{await DB.t_grant(arg,$("gc").value,+$("gd").value);toast("تم التفعيل");go()}catch(x){toast(String(x))}};
    document.querySelectorAll("[data-rev]").forEach(b=>b.onclick=async()=>{if(confirm("سحب الاشتراك؟")){try{await DB.t_revoke(arg,b.dataset.rev);toast("تم السحب");go()}catch(x){toast(String(x))}}});
  }
  if(tab==="staff"&&DB.role()==="owner"){
    const f=$("stf");f.onsubmit=async e=>{e.preventDefault();try{await DB.t_addStaff($("stp").value,$("str").value);toast("تمت الإضافة");go()}catch(x){$("stm").innerHTML=`<div class="err">${esc(String(x))}</div>`}};
    document.querySelectorAll("[data-rs]").forEach(b=>b.onclick=async()=>{if(confirm("إزالة العضو من الفريق؟")){await DB.t_removeStaff(b.dataset.rs);go()}});
  }
  if(tab==="theme"){
    ["t_acc","t_pri","t_th","t_fh","t_fb","t_r"].forEach(i=>{$(i).oninput=live;$(i).onchange=live});
    document.querySelectorAll("[data-sec]").forEach(c=>{if(c.type==="checkbox")c.onchange=live});
    document.querySelectorAll("[data-pal]").forEach(b=>b.onclick=()=>{const p=PALETTES[+b.dataset.pal];$("t_pri").value=p[1];$("t_acc").value=p[2];live()});
    document.querySelectorAll("[data-up]").forEach(b=>b.onclick=()=>XT.pickImage(b.dataset.up));
    document.querySelectorAll("[data-rm]").forEach(b=>b.onclick=async()=>{const k=b.dataset.rm;const cur=Object.assign({},await DB.settings());delete cur[k];await DB.t_saveSettings(cur);C[k]="";$("p_"+k).innerHTML="<span>بدون</span>";$("s_"+k).value="";window.APP.applyTheme();toast("تم الحذف")});
    $("thf").onsubmit=async e=>{e.preventDefault();try{const cur=Object.assign({},await DB.settings(),draft());await DB.t_saveSettings(cur);toast("تم حفظ المظهر");$("t_msg").innerHTML=`<div class="okmsg">اتحفظ. الزوار هيشوفوه أول ما يفتحوا الموقع.</div>`}catch(x){$("t_msg").innerHTML=`<div class="err">${esc(String(x))}</div>`}};
    $("t_reset").onclick=async()=>{if(!confirm("رجوع للمظهر الافتراضي؟"))return;const cur=Object.assign({},await DB.settings());THEME_KEYS.forEach(k=>delete cur[k]);await DB.t_saveSettings(cur);location.reload()};
  }
};
})();
