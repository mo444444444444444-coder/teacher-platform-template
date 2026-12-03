// تبويبات الحضور والمتجر والتقارير للمدرس. بتتحمل بعد admin.js.
(function(){
const {esc,toast,fdate,wa,C,DB}=window.APP;const XT=window.XT;const $=id=>document.getElementById(id);
const old=window.AdminTabs;
window.AdminTabs=role=>{
  const base=old(role);const extra=[["attendance","الحضور والغياب"],["store","المتجر"],["reports","التقارير"]];
  const allow={owner:null,assistant:["attendance","store","reports"],moderator:[]}[role];
  const add=allow?extra.filter(t=>allow.includes(t[0])):extra;
  const i=base.findIndex(t=>t[0]==="students");const out=base.slice();out.splice(i<0?out.length:i+1,0,...add);return out;
};
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const ST=[["present","حاضر"],["late","متأخر"],["absent","غايب"]];
let attCourse="",attDay="";
XT.attendance=async(arg,cs)=>{
  if(!cs.length)return `<div class="empty-state">أضف كورس الأول.</div>`;
  attCourse=attCourse&&cs.some(c=>c.id===attCourse)?attCourse:cs[0].id;attDay=attDay||today();
  const sheet=await DB.t_attSheet(attCourse,attDay);const sum=await DB.t_attSummary(attCourse);
  return `<div class="card" style="margin-bottom:16px"><div class="row" style="flex-wrap:wrap"><select class="inp" id="ac" style="width:auto">${cs.map(c=>`<option value="${c.id}" ${c.id===attCourse?"selected":""}>${esc(c.title)}</option>`).join("")}</select><input class="inp" type="date" id="ad" value="${attDay}" style="width:auto"><span class="mini">الطلاب المشتركين في الكورس بس بيظهروا</span></div></div>
  <form id="af2" class="card"><h3 style="margin-bottom:10px">كشف يوم ${esc(attDay)}</h3>${sheet.length?`<div class="scroll-x"><table class="t"><tr><th>الطالب</th><th>الحالة</th><th>ملاحظة</th></tr>${sheet.map(s=>`<tr data-sid="${s.student_id}"><td>${esc(s.name)}</td><td>${ST.map(x=>`<label style="margin-inline-end:10px"><input type="radio" name="st-${s.student_id}" value="${x[0]}" ${s.status===x[0]?"checked":""}> ${x[1]}</label>`).join("")}</td><td><input class="inp" data-note value="${esc(s.note||"")}" maxlength="120"></td></tr>`).join("")}</table></div><div class="row" style="margin-top:12px"><button type="button" class="btn sm ghost" id="allp">الكل حاضر</button><button class="btn sm">حفظ الكشف</button></div>`:`<div class="empty-state">مفيش طلاب مشتركين في الكورس ده.</div>`}</form>
  <h3 style="margin:18px 0 8px">ملخص الحضور للكورس</h3>${sum.length?`<div class="scroll-x"><table class="t"><tr><th>الطالب</th><th>حضر</th><th>اتأخر</th><th>غاب</th></tr>${sum.map(x=>`<tr><td>${esc(x.name)}</td><td>${x.present}</td><td>${x.late}</td><td>${x.absent}</td></tr>`).join("")}</table></div>`:`<div class="empty-state">لسه مفيش حضور مسجل.</div>`}`;
};
const prodForm=p=>`<form id="pf2" class="card" style="margin-bottom:16px"><h3>${p.id?"تعديل منتج":"منتج جديد"}</h3><label class="f">الاسم</label><input class="inp" id="pn" value="${esc(p.title||"")}" required><label class="f">الوصف</label><textarea class="inp" id="pd">${esc(p.descr||"")}</textarea><label class="f">السعر (نص حر)</label><input class="inp" id="pp" value="${esc(p.price||"")}" placeholder="150 جنيه"><label class="f">لينك صورة (اختياري)</label><input class="inp" id="pi" dir="ltr" value="${esc(p.image||"")}"><label class="f"><input type="checkbox" id="pa" ${p.active===false?"":"checked"}> ظاهر في المتجر</label><div class="row" style="margin-top:10px"><button class="btn sm">حفظ</button>${p.id?`<a class="btn sm ghost" href="#/teacher/store">إلغاء</a>`:""}</div></form>`;
const OST={new:"جديد",confirmed:"تم التأكيد",delivered:"تم التسليم",cancelled:"ملغي"};
XT.store=async(arg)=>{
  const ps=await DB.products();const os=await DB.t_orders();const edit=arg?ps.find(p=>p.id===arg):null;
  return `<div class="card" style="margin-bottom:16px"><p class="mini">المتجر طلبات يدوية: الطالب يطلب، وانت بتتواصل معاه على الموبايل وتتفقوا على الدفع والتسليم. مفيش دفع أونلاين.</p></div>${prodForm(edit||{})}
  <h3 style="margin-bottom:8px">المنتجات (${ps.length})</h3>${ps.map(p=>`<div class="q-item"><div class="row"><b>${esc(p.title)}</b><span class="mini">${esc(p.price||"")}</span>${p.active===false?`<span class="pill bad">مخفي</span>`:""}<span class="sp"></span><a class="btn sm ghost" href="#/teacher/store/${p.id}">تعديل</a><button class="btn sm red" data-dp="${p.id}">حذف</button></div></div>`).join("")||`<div class="empty-state">مفيش منتجات.</div>`}
  <h3 style="margin:18px 0 8px">الطلبات (${os.length})</h3>${os.map(o=>`<div class="q-item"><div class="row" style="flex-wrap:wrap"><b>${esc(o.product||"")}</b><span>${esc(o.student||"")}</span><span class="mini" dir="ltr">${esc(o.phone||"")}</span><span class="pill">${OST[o.status]||o.status}</span><span class="sp"></span><select class="inp" data-os="${o.id}" style="width:auto">${Object.keys(OST).map(k=>`<option value="${k}" ${k===o.status?"selected":""}>${OST[k]}</option>`).join("")}</select>${o.phone?`<a class="btn sm dark" target="_blank" rel="noopener" href="${wa(o.phone.replace(/^0/,"20"),"بخصوص طلبك: "+(o.product||""))}">واتساب</a>`:""}</div>${o.address?`<p class="mini" style="margin-top:6px">العنوان: ${esc(o.address)}</p>`:""}${o.note?`<p class="mini">${esc(o.note)}</p>`:""}</div>`).join("")||`<div class="empty-state">مفيش طلبات.</div>`}`;
};
XT.reports=async()=>{
  const a=await DB.t_analytics();
  const bar=(v,m)=>`<div style="background:#ffffff14;border-radius:8px;height:10px;min-width:80px;flex:1"><div style="width:${m?Math.round(100*v/m):0}%;height:100%;border-radius:8px;background:var(--gold,#e8b84a)"></div></div>`;
  const mx=Math.max(1,...(a.courses||[]).map(c=>+c.enrolled));
  return `<div class="grid g3"><div class="card stat"><b>${a.students}</b><span>إجمالي الطلاب</span></div><div class="card stat"><b>${a.new_7d}</b><span>جدد آخر 7 أيام</span></div><div class="card stat"><b>${a.active_7d}</b><span>نشطين آخر 7 أيام</span></div></div>
  <div class="grid g3" style="margin-top:12px"><div class="card stat"><b>${a.pending_payments}</b><span>طلبات دفع معلقة</span></div><div class="card stat"><b>${a.new_orders}</b><span>طلبات متجر جديدة</span></div><div class="card stat"><b>${(a.courses||[]).length}</b><span>كورسات</span></div></div>
  <div class="card" style="margin-top:16px"><h3 style="margin-bottom:10px">المشتركين في كل كورس</h3>${(a.courses||[]).map(c=>`<div class="row" style="margin:8px 0"><span style="min-width:150px">${esc(c.title)}</span>${bar(+c.enrolled,mx)}<b>${c.enrolled}</b><span class="mini">${c.lessons} درس</span></div>`).join("")||`<div class="empty-state">لسه مفيش كورسات.</div>`}</div>
  <div class="card" style="margin-top:16px"><h3 style="margin-bottom:10px">أكتر الدروس مشاهدة</h3>${(a.lessons||[]).map(l=>`<div class="row" style="margin:6px 0"><span style="flex:1">${esc(l.title)} <span class="mini">(${esc(l.course)})</span></span><span class="pill">${l.views} مشاهدة</span><span class="pill ok">${l.done} خلصوه</span></div>`).join("")||`<div class="empty-state">لسه مفيش بيانات.</div>`}</div>
  <div class="card" style="margin-top:16px"><h3 style="margin-bottom:10px">متوسط الكويزات</h3>${(a.quizzes||[]).map(z=>`<div class="row" style="margin:6px 0"><span style="flex:1">${esc(z.title)}</span><span class="mini">${z.attempts} محاولة</span>${bar(+z.avg,100)}<b>${z.avg}%</b></div>`).join("")||`<div class="empty-state">لسه مفيش محاولات.</div>`}</div>
  <div class="card" style="margin-top:16px"><h3 style="margin-bottom:10px">طلاب محتاجين متابعة (مشتركين ومبقاش لهم نشاط 14 يوم)</h3>${(a.at_risk||[]).map(s=>`<div class="row" style="margin:6px 0"><b>${esc(s.name)}</b><span class="mini" dir="ltr">${esc(s.phone||"")}</span><span class="mini">${s.last?"آخر نشاط "+fdate(s.last):"مدخلش خالص"}</span><span class="sp"></span>${s.phone?`<a class="btn sm dark" target="_blank" rel="noopener" href="${wa(String(s.phone).replace(/^0/,"20"),"أهلاً "+s.name+"، معاك "+C.TEACHER_NAME+". واحشنا، تحب نساعدك في حاجة؟")}">واتساب</a>`:""}</div>`).join("")||`<div class="empty-state">ممتاز: مفيش حد متأخر.</div>`}</div>
  <div class="card" style="margin-top:16px"><h3 style="margin-bottom:10px">الأوائل</h3>${(a.top||[]).map((s,i)=>`<div class="row" style="margin:6px 0"><span>${i+1}.</span><b style="flex:1">${esc(s.name)}</b><span class="pill gold">${Math.round(s.points)} نقطة</span></div>`).join("")||`<div class="empty-state">لسه مفيش بيانات.</div>`}</div>`;
};
const prevWire=XT.wire;
XT.wire=(tab,arg,cs)=>{
  if(prevWire)prevWire(tab,arg,cs);const go=()=>window.APP.route();
  if(tab==="attendance"){
    const rr=()=>{attCourse=$("ac").value;attDay=$("ad").value||today();go()};$("ac").onchange=rr;$("ad").onchange=rr;
    const ap=$("allp");if(ap)ap.onclick=()=>document.querySelectorAll('#af2 input[value="present"]').forEach(i=>i.checked=true);
    const f=$("af2");if(f)f.onsubmit=async e=>{e.preventDefault();const marks=[];document.querySelectorAll("#af2 tr[data-sid]").forEach(tr=>{const sel=tr.querySelector("input[type=radio]:checked");if(sel)marks.push({student_id:tr.dataset.sid,status:sel.value,note:tr.querySelector("[data-note]").value})});
      if(!marks.length){toast("اختار حالة لطالب واحد على الأقل");return}try{const n=await DB.t_markAtt(attCourse,attDay,marks);toast("تم حفظ "+n+" طالب");go()}catch(x){toast(String(x))}};
  }
  if(tab==="store"){
    const f=$("pf2");if(f)f.onsubmit=async e=>{e.preventDefault();try{await DB.t_saveProduct({id:arg||undefined,title:$("pn").value,descr:$("pd").value,price:$("pp").value,image:$("pi").value,active:$("pa").checked});toast("تم الحفظ");location.hash="#/teacher/store";go()}catch(x){toast(String(x))}};
    document.querySelectorAll("[data-dp]").forEach(b=>b.onclick=async()=>{if(confirm("حذف المنتج؟")){try{await DB.t_delProduct(b.dataset.dp);toast("تم الحذف");go()}catch(x){toast(String(x))}}});
    document.querySelectorAll("[data-os]").forEach(s=>s.onchange=async()=>{try{await DB.t_setOrder(s.dataset.os,s.value);toast("تم التحديث");go()}catch(x){toast(String(x))}});
  }
};
window.APP.start();
})();
