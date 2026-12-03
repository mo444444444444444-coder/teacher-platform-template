(function(){
const {esc,toast,fdate,wa,intl,C,DB,shell,safeUrl}=window.APP;
const getShell=()=>window.APP.shell;
const sh=(h,a)=>window.APP.shell(h,a);
const me=()=>window.APP.getMe();
window.APP.openFile=async(bucket,path)=>{try{const u=await DB.fileUrl(bucket,path);const a=document.createElement("a");a.href=u;a.target="_blank";a.rel="noopener";a.download=path.split("/").pop().replace(/^\d+-/,"");document.body.appendChild(a);a.click();a.remove()}catch(e){toast(String(e))}};

window.XP={
  async leaderboard(){
    const lb=await DB.leaderboard();
    sh(`<main class="page"><div class="wrap" style="max-width:720px"><h1 class="pt">لوحة الشرف</h1><div class="crumb">أعلى الطلاب نقاطاً (10 نقاط لكل درس + درجات الكويزات). بنعرض الاسم الأول والتاني بس.</div>
    ${lb.map((x,i)=>`<div class="card" style="margin-bottom:10px;display:flex;align-items:center;gap:14px"><span class="n" style="width:42px;height:42px;border-radius:50%;background:${i<3?"var(--gold)":"#eaf0fb"};display:grid;place-items:center;font-weight:800">${["","",""][i]||i+1}</span><b style="flex:1">${esc(x.name)}</b><span class="pill gold">${x.points} نقطة</span></div>`).join("")||`<div class="card empty-state">لسه مفيش نتايج. كون أول واحد!</div>`}
    </div></main>`,"lb");
  },
  async certificate(cid){
    const m=me();const c=await DB.course(cid);
    if(!m||!c){location.hash="#/courses";return}
    let code;try{code=await DB.issueCert(cid)}catch(e){toast(String(e));location.hash="#/course/"+cid;return}
    const mc=(await DB.myCerts()).find(x=>x.code===code);const when=new Date(mc&&(mc.issued_at||mc.at)||Date.now());
    const vurl=location.href.split("#")[0]+"#/verify/"+code;
    sh(`<main class="page"><div class="wrap" style="max-width:820px"><div class="cert" id="cert"><div class="cert-in"><div class="mini" style="letter-spacing:2px">${esc(C.BRAND)}</div><h1>شهادة إتمام</h1><p>تشهد ${esc(C.BRAND)} بأن الطالب/ة</p><h2>${esc(m.name)}</h2><p>قد أتم/ت بنجاح كورس</p><h3>${esc(c.title)}</h3><p class="mini">تحت إشراف ${esc(C.TEACHER_NAME)}<br>${when.toLocaleDateString("ar-EG",{day:"numeric",month:"long",year:"numeric"})}</p><p class="mini" dir="ltr" style="margin-top:10px">رقم الشهادة: <b>${esc(code)}</b></p></div></div>
    <p class="mini" style="text-align:center;margin-top:10px">أي شخص يقدر يتأكد إن الشهادة حقيقية من الرابط: <span dir="ltr">${esc(vurl)}</span></p>
    <div class="row" style="margin-top:16px;justify-content:center"><button class="btn" onclick="window.print()">طباعة / حفظ PDF</button><a class="btn ghost" href="#/course/${cid}">رجوع</a></div></div></main>`,"me");
  },
  async verify(code){
    let r=null,bad=false;if(code){try{r=await DB.verifyCert(code)}catch(e){bad=true}}
    sh(`<main class="page"><div class="wrap" style="max-width:640px"><h1 class="pt">التحقق من شهادة</h1>
    <form id="vf" class="card"><label class="f">رقم الشهادة</label><input class="inp" id="vc" dir="ltr" value="${esc(code||"")}" placeholder="C-XXXXXXXXXXXX" required><button class="btn" style="margin-top:10px">تحقق</button></form>
    ${code?(r?`<div class="card okmsg" style="margin-top:14px"><b>شهادة صحيحة</b><p style="margin-top:6px">${esc(r.name)} أتم/ت كورس <b>${esc(r.course)}</b> بتاريخ ${new Date(+r.issued_at).toLocaleDateString("ar-EG",{day:"numeric",month:"long",year:"numeric"})}</p></div>`:`<div class="err" style="margin-top:14px">${bad?"تعذر التحقق الآن، جرب تاني":"الرقم ده مش موجود. اتأكد من كتابته."}</div>`):""}
    </div></main>`,"");
    const vf=document.getElementById("vf");if(vf)vf.onsubmit=e=>{e.preventDefault();location.hash="#/verify/"+encodeURIComponent(document.getElementById("vc").value.trim())};
  },
  async store(){
    const m=me();const ps=(await DB.products()).filter(p=>p.active!==false);const mo=m?await DB.myOrders():[];
    const st={new:"جديد",confirmed:"تم التأكيد",delivered:"تم التسليم",cancelled:"ملغي"};
    sh(`<main class="page"><div class="wrap"><h1 class="pt">المتجر</h1><div class="crumb">اطلب المنتج وهنتواصل معاك لتأكيد الدفع والتسليم (بدون دفع أونلاين).</div>
    <div class="grid g3">${ps.map(p=>`<div class="card">${p.image?`<img src="${esc(safeUrl(p.image))}" alt="" style="width:100%;height:170px;object-fit:cover;border-radius:12px;margin-bottom:10px">`:""}<h3>${esc(p.title)}</h3><p class="mini" style="margin:6px 0">${esc(p.descr||"")}</p>${p.price?`<span class="pill gold">${esc(p.price)}</span>`:""} <button class="btn sm" data-buy="${p.id}" style="margin-top:8px">اطلب</button></div>`).join("")||`<div class="card empty-state">المتجر فاضي دلوقتي.</div>`}</div>
    <div id="buyform"></div>
    ${mo.length?`<h3 style="margin:20px 0 8px">طلباتي</h3>${mo.map(o=>`<div class="q-item"><b>${esc((ps.find(p=>p.id===o.product_id)||{}).title||"منتج")}</b> <span class="pill">${st[o.status]||o.status}</span> <span class="mini">${fdate(o.at)}</span></div>`).join("")}`:""}
    </div></main>`,"");
    document.querySelectorAll("[data-buy]").forEach(b=>b.onclick=()=>{
      if(!m){location.hash="#/login";return}
      const p=ps.find(x=>x.id===b.dataset.buy);
      document.getElementById("buyform").innerHTML=`<form id="bf" class="card" style="margin-top:16px;max-width:520px"><h3>طلب: ${esc(p.title)}</h3>${fld("bph","رقم موبايلك للتواصل",m.phone||"")}${fld("bad","العنوان (لو هيتوصل)","")}${fld("bnote","ملاحظات","")}<button class="btn" style="margin-top:10px">تأكيد الطلب</button></form>`;
      document.getElementById("bf").onsubmit=async e=>{e.preventDefault();try{await DB.placeOrder(p.id,document.getElementById("bph").value,document.getElementById("bad").value,document.getElementById("bnote").value);toast("تم استلام طلبك");XP.store()}catch(x){toast(String(x))}};
      document.getElementById("buyform").scrollIntoView({behavior:"smooth"});
    });
  },
  async homework(hid){
    const m=me();const all=[];for(const c of await DB.courses()) all.push(...await DB.homeworkFor(c.id));
    const h=all.find(x=>x.id===hid);if(!h){location.hash="#/courses";return}
    const sub=m?await DB.mySubmission(m.id,hid):null;
    sh(`<main class="page"><div class="wrap" style="max-width:720px"><div class="crumb"><a href="#/course/${h.course_id}">رجوع للكورس</a></div><h1 class="pt">${esc(h.title)}</h1>
    ${h.due?`<span class="pill gold">آخر ميعاد: ${esc(h.due)}</span>`:""}
    <div class="card" style="margin:14px 0"><p style="white-space:pre-wrap">${esc(h.desc||"")}</p></div>
    ${m?`<div class="card"><h3>تسليمك</h3><form id="hf"><textarea class="inp" id="ht" placeholder="اكتب إجابتك، أو حط لينك الملف (صورة الحل على Google Drive مثلاً)" >${esc(sub?sub.text:"")}</textarea><label class="f">أو ارفع صورة/ملف الحل (حتى 10 ميجا)</label><input class="inp" type="file" id="hfile" accept="image/*,.pdf,.doc,.docx">${sub&&sub.file_path?`<div class="mini">اتسلم ملف قبل كده. رفع ملف جديد هيستبدله.</div>`:""}<button class="btn" style="margin-top:10px">${sub?"تحديث التسليم":"تسليم الواجب"}</button></form>
    ${sub&&sub.grade?`<div class="okmsg">التقدير: ${esc(sub.grade)} ${sub.comment?"- "+esc(sub.comment):""}</div>`:sub?`<div class="mini" style="margin-top:8px">اتسلم ${fdate(sub.at)}، في انتظار التصحيح</div>`:""}</div>`:`<a class="btn" href="#/login">سجل دخول للتسليم</a>`}
    </div></main>`,"courses");
    const f=document.getElementById("hf");if(f)f.onsubmit=async e=>{e.preventDefault();try{const fl=document.getElementById("hfile").files[0];const txt=document.getElementById("ht").value;if(!fl&&!txt.trim()){toast("اكتب إجابة أو ارفع ملف");return}let fp="";if(fl)fp=await DB.uploadFile("submissions",m.id,fl);await DB.submitHomework(m.id,hid,txt||"(ملف مرفق)",fp);toast("تم التسليم ");XP.homework(hid)}catch(x){toast(String(x))}};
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
    <h3 style="margin:18px 0 8px">التسليمات (${subs.length})</h3>${subs.slice().reverse().map(x=>`<div class="q-item"><div class="mini">${esc(x.student||"")} - ${esc(x.hw||"")} - ${fdate(x.at)}</div><p style="margin:6px 0;white-space:pre-wrap">${esc(x.text)}</p>${x.file_path?`<button type="button" class="btn sm dark" data-sf="${esc(x.file_path)}">فتح الملف المرفق</button>`:""}<form data-g="${x.id}" class="row"><input class="inp" style="width:110px" placeholder="التقدير" value="${esc(x.grade||"")}" required><input class="inp sp" placeholder="تعليق" value="${esc(x.comment||"")}"><button class="btn sm">حفظ</button>${x.phone?`<a class="btn sm dark" target="_blank" rel="noopener" href="${wa(intl(x.phone),"تم تصحيح واجب "+(x.hw||"")+". التقدير: "+(x.grade||""))}"></a>`:""}</form></div>`).join("")||`<div class="empty-state">لسه مفيش تسليمات.</div>`}`;
  },
  async settings(){
    const s=Object.assign({},C);
    const exp=window.XT.exportCfg();
    return `<div class="card"><h3>هوية المنصة</h3><p class="mini" style="margin:4px 0 10px">التعديلات هنا بتتطبق على المنصة فوراً (في وضع التجربة على جهازك). لنسخة العميل النهائية: اضغط "تصدير" والصق الناتج في js/config.js.</p><form id="sf">
    ${fld("s_BRAND","اسم المنصة",s.BRAND)}${fld("s_TEACHER_NAME","اسم المدرس",s.TEACHER_NAME)}${fld("s_TAGLINE","العنوان الرئيسي",s.TAGLINE)}${fld("s_HERO_BADGE","الشارة الصغيرة",s.HERO_BADGE)}
    <label class="f">نبذة عن المدرس</label><textarea class="inp" id="s_BIO">${esc(s.BIO)}</textarea>
    ${fld("s_GRADE","الصف",s.GRADE)}${fld("s_SUBJECTS","المواد (افصل بينهم بفاصلة)",(s.SUBJECTS||[]).join("، "))}
    <div class="imgs"><div class="imgbox"><label class="f">اللوجو</label><div class="imgp sq" id="p_LOGO_URL">${s.LOGO_URL?`<img src="${esc(safeUrl(s.LOGO_URL))}" alt="">`:`<span>${esc(s.LOGO_LETTER||"")}</span>`}</div><input type="hidden" id="s_LOGO_URL" value="${esc(s.LOGO_URL||"")}"><div class="row"><button type="button" class="btn sm dark" data-up="LOGO_URL">رفع صورة</button><button type="button" class="btn sm ghost" data-rm="LOGO_URL">حذف</button></div><p class="mini">يُفضّل صورة مربعة. هتتقص وتتظبط تلقائياً.</p></div>
    <div class="imgbox"><label class="f">صورة المدرس</label><div class="imgp tall" id="p_PHOTO_URL">${s.PHOTO_URL?`<img src="${esc(safeUrl(s.PHOTO_URL))}" alt="">`:`<span>بدون صورة</span>`}</div><input type="hidden" id="s_PHOTO_URL" value="${esc(s.PHOTO_URL||"")}"><div class="row"><button type="button" class="btn sm dark" data-up="PHOTO_URL">رفع صورة</button><button type="button" class="btn sm ghost" data-rm="PHOTO_URL">حذف</button></div><p class="mini">يُفضّل صورة عمودية واضحة (الوجه في النص).</p></div></div>
    ${fld("s_LOGO_LETTER","حرف اللوجو لو مفيش صورة",s.LOGO_LETTER)}
    <div class="row" style="margin-top:10px"><label class="f" style="margin:0">اللون الأساسي <input type="color" id="s_COLOR_PRIMARY" value="${esc(s.COLOR_PRIMARY)}"></label><label class="f" style="margin:0">لون التمييز <input type="color" id="s_COLOR_ACCENT" value="${esc(s.COLOR_ACCENT)}"></label></div>
    ${fld("s_WHATSAPP","واتساب المدرس (دولي بدون +)",s.WHATSAPP,"201012345678")}
    <h3 style="margin:18px 0 4px">حصة لايف (كارت "لايف دلوقتي" في الرئيسية)</h3><p class="mini">استخدم YouTube Live أو Google Meet (مجانيين). سيب اللينك فاضي علشان الكارت يختفي.</p>
    ${fld("s_LIVE_TITLE","عنوان الحصة",s.LIVE_TITLE,"مراجعة Unit 1")}${fld("s_LIVE_AT","الميعاد (نص)",s.LIVE_AT,"الخميس 8 مساءً")}${fld("s_LIVE_LINK","لينك الحصة",s.LIVE_LINK,"https://...")}
    <label class="f">طريقة الدفع / الاشتراك</label><textarea class="inp" id="s_PAYMENT_INFO">${esc(s.PAYMENT_INFO)}</textarea>
    <div class="row" style="margin-top:14px"><button class="btn">حفظ</button><button type="button" class="btn ghost" id="s_reset">رجوع للإعدادات الأصلية</button></div></form></div>
    <div class="card" style="margin-top:16px"><h3>تغيير باسورد الدخول</h3><form id="pwf">${fld("pw_cur","الباسورد الحالي","","","password")}${fld("pw_new","الباسورد الجديد (8 حروف أو أرقام على الأقل)","","","password")}${fld("pw_new2","تأكيد الباسورد الجديد","","","password")}<div id="pw_msg"></div><button class="btn" style="margin-top:12px">تغيير الباسورد</button></form></div>
    <div class="card" style="margin-top:16px"><h3>تصدير للنسخة النهائية</h3><textarea class="inp" id="s_exp" dir="ltr" readonly style="min-height:160px;font-family:monospace;font-size:12px">${esc(exp)}</textarea><button class="btn sm" id="s_copy" style="margin-top:8px">نسخ</button></div>`;
  },
  pickImage(key){
    const SP={LOGO_URL:{w:512,h:512,type:"image/png",title:"اللوجو"},PHOTO_URL:{w:960,h:1200,type:"image/jpeg",title:"صورة المدرس"},HERO_IMAGE:{w:1600,h:900,type:"image/jpeg",title:"صورة الغلاف"},FAVICON_URL:{w:192,h:192,type:"image/png",title:"أيقونة المتصفح"}};const spec=SP[key];
    const inp=document.createElement("input");inp.type="file";inp.accept="image/*";
    inp.onchange=()=>{const f=inp.files[0];if(!f)return;if(f.size>15*1024*1024){toast("الصورة كبيرة، اختار أصغر من 15 ميجا");return}
      const url=URL.createObjectURL(f),img=new Image();
      img.onerror=()=>toast("الملف ده مش صورة صالحة");
      img.onload=()=>{
        const PW=300,PH=Math.round(PW*spec.h/spec.w);let zoom=1,ox=0,oy=0;const base=Math.max(PW/img.width,PH/img.height);
        const ov=document.createElement("div");ov.className="crop-ov";
        ov.innerHTML=`<div class="crop-box"><h3>${spec.title}: اسحب الصورة وكبّر زي ما تحب</h3><canvas width="${PW}" height="${PH}" id="cv"></canvas><input type="range" id="zm" min="1" max="3" step="0.01" value="1"><div class="row" style="margin-top:12px"><button class="btn" id="ok">تطبيق ورفع</button><button class="btn ghost" id="no">إلغاء</button></div><div id="cm" class="mini"></div></div>`;
        document.body.appendChild(ov);const cv=ov.querySelector("#cv"),cx=cv.getContext("2d");
        const clamp=()=>{const w=img.width*base*zoom,h=img.height*base*zoom;ox=Math.min(0,Math.max(PW-w,ox));oy=Math.min(0,Math.max(PH-h,oy))};
        const draw=()=>{clamp();cx.fillStyle="#fff";cx.fillRect(0,0,PW,PH);cx.imageSmoothingQuality="high";cx.drawImage(img,ox,oy,img.width*base*zoom,img.height*base*zoom)};
        ox=(PW-img.width*base)/2;oy=(PH-img.height*base)/2;draw();
        ov.querySelector("#zm").oninput=e=>{const c=[PW/2-ox,PH/2-oy],o=zoom;zoom=+e.target.value;ox=PW/2-c[0]*zoom/o;oy=PH/2-c[1]*zoom/o;draw()};
        let dr=null;cv.onpointerdown=e=>{dr=[e.clientX,e.clientY,ox,oy];cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(!dr)return;ox=dr[2]+(e.clientX-dr[0]);oy=dr[3]+(e.clientY-dr[1]);draw()};cv.onpointerup=()=>dr=null;
        const close=()=>{ov.remove();URL.revokeObjectURL(url)};ov.querySelector("#no").onclick=close;
        ov.querySelector("#ok").onclick=async()=>{const bt=ov.querySelector("#ok");bt.disabled=true;ov.querySelector("#cm").textContent="جاري المعالجة والرفع...";
          try{const k=spec.w/PW,out=document.createElement("canvas");out.width=spec.w;out.height=spec.h;const c2=out.getContext("2d");c2.imageSmoothingQuality="high";
            if(spec.type==="image/jpeg"){c2.fillStyle="#fff";c2.fillRect(0,0,spec.w,spec.h)}
            c2.drawImage(img,ox*k,oy*k,img.width*base*zoom*k,img.height*base*zoom*k);
            const blob=await new Promise(r=>out.toBlob(r,spec.type,0.92));const u=await DB.t_uploadImage(blob,key.split("_")[0].toLowerCase());
            document.getElementById("s_"+key).value=u;document.getElementById("p_"+key).innerHTML=`<img src="${u}" alt="">`;C[key]=u;window.APP.applyTheme();
            const cur=Object.assign({},await DB.settings());cur[key]=u;await DB.t_saveSettings(cur);toast("تم رفع الصورة وحفظها");close()
          }catch(x){ov.querySelector("#cm").textContent=String(x);bt.disabled=false}}
      };img.src=url};inp.click()},
  exportCfg(){const keys=["BRAND","TEACHER_NAME","TAGLINE","HERO_BADGE","BIO","GRADE","SUBJECTS","LOGO_URL","LOGO_LETTER","PHOTO_URL","COLOR_PRIMARY","COLOR_ACCENT","WHATSAPP","PAYMENT_INFO","SUPABASE_URL","SUPABASE_ANON_KEY","STORAGE_KEY","DEMO_TEACHER_PASSWORD"];return "window.CONFIG = {\n"+keys.map(k=>"  "+k+": "+JSON.stringify(C[k]===undefined?"":C[k])).join(",\n")+"\n};"},
  wire(tab,arg,cs){
    const $=id=>document.getElementById(id);
    if(tab==="announce"){$("af2").onsubmit=async e=>{e.preventDefault();await DB.t_addAnnouncement($("at").value,$("al").value);toast("تم النشر ");window.APP.route()};
      document.querySelectorAll("[data-da]").forEach(b=>b.onclick=async()=>{await DB.t_delAnnouncement(b.dataset.da);window.APP.route()})}
    if(tab==="homework"){$("hwf").onsubmit=async e=>{e.preventDefault();await DB.t_saveHomework({course_id:$("hc").value,title:$("ht2").value,desc:$("hd").value,due:$("hdue").value});toast("تم ");window.APP.route()};
      document.querySelectorAll("[data-sf]").forEach(b=>b.onclick=()=>window.APP.openFile("submissions",b.dataset.sf));
      document.querySelectorAll("[data-dh]").forEach(b=>b.onclick=async()=>{if(confirm("حذف الواجب؟")){await DB.t_delHomework(b.dataset.dh);window.APP.route()}});
      document.querySelectorAll("[data-g]").forEach(f=>f.onsubmit=async e=>{e.preventDefault();const i=f.querySelectorAll("input");await DB.t_grade(f.dataset.g,i[0].value,i[1].value);toast("تم الحفظ ")})}
    if(tab==="settings"){
      $("sf").onsubmit=async e=>{e.preventDefault();const o=Object.assign({},await DB.settings());["BRAND","TEACHER_NAME","TAGLINE","HERO_BADGE","BIO","GRADE","LOGO_URL","LOGO_LETTER","PHOTO_URL","COLOR_PRIMARY","COLOR_ACCENT","WHATSAPP","PAYMENT_INFO","LIVE_TITLE","LIVE_AT","LIVE_LINK"].forEach(k=>o[k]=$("s_"+k).value.trim());o.SUBJECTS=$("s_SUBJECTS").value.split(/[,،]/).map(x=>x.trim()).filter(Boolean);o.WHATSAPP=o.WHATSAPP.replace(/\D/g,"");await DB.t_saveSettings(o);toast("تم الحفظ ");window.APP.route()};
      document.querySelectorAll("[data-rm]").forEach(b=>b.onclick=()=>{$("s_"+b.dataset.rm).value="";$("p_"+b.dataset.rm).innerHTML="<span>تم الحذف، اضغط حفظ</span>"});
      document.querySelectorAll("[data-up]").forEach(b=>b.onclick=()=>window.XT.pickImage(b.dataset.up));
      $("pwf").onsubmit=async e=>{e.preventDefault();const m=$("pw_msg"),cur=$("pw_cur").value,n1=$("pw_new").value,n2=$("pw_new2").value;
        if(n1.length<8){m.innerHTML=`<div class="err">الباسورد الجديد لازم 8 على الأقل</div>`;return}if(n1!==n2){m.innerHTML=`<div class="err">التأكيد مش مطابق</div>`;return}
        try{await DB.changePassword(cur,n1);m.innerHTML=`<div class="okmsg">تم تغيير الباسورد</div>`;$("pwf").reset()}catch(x){m.innerHTML=`<div class="err">${esc(String(x))}</div>`}};
      $("s_reset").onclick=async()=>{if(confirm("رجوع للإعدادات الأصلية؟")){await DB.t_saveSettings({});window.APP.route()}};
      $("s_copy").onclick=()=>{$("s_exp").select();try{navigator.clipboard.writeText($("s_exp").value)}catch(e){document.execCommand("copy")}toast("تم النسخ ")}}
  }
};
})();
