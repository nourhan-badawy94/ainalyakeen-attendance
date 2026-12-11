
/* ====== UI infra ====== */
const A={},C={},IN={};
const BUILD='12-11 · 14:45';
function run(f,el,e){try{const r=f(el,e);if(r&&r.catch)r.catch(err=>{console.error(err);toast('⚠ '+(err&&err.message||err))})}catch(err){console.error(err);toast('⚠ خطأ: '+(err&&err.message||err))}}
window.addEventListener('error',ev=>{try{toast('⚠ '+ev.message)}catch(_){}});
let _pd=null,_skip=0;
document.addEventListener('pointerdown',e=>{_pd={x:e.clientX,y:e.clientY}},true);
document.addEventListener('pointerup',e=>{
 const p=_pd;_pd=null;if(!p||(e.pointerType==='mouse'&&e.button!==0))return;
 if(Math.abs(e.clientX-p.x)>10||Math.abs(e.clientY-p.y)>10)return;
 const t=e.target;if(!t||!t.closest||t.id==='ov')return;
 const el=t.closest('[data-a]');if(!el||el.disabled||/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName))return;
 const f=A[el.dataset.a];if(!f)return;
 _skip=Date.now();run(f,el,e);
});
document.addEventListener('click',e=>{
 if(Date.now()-_skip<700&&e.target.closest&&e.target.closest('[data-a]')){e.preventDefault();return}
 if(e.target.classList&&e.target.classList.contains('ov')&&e.target.id==='ov'){closeModal();return}
 const el=e.target.closest('[data-a]');if(!el)return;
 const f=A[el.dataset.a];if(f){e.preventDefault();run(f,el,e)}
});
document.addEventListener('submit',e=>{const f=e.target.closest&&e.target.closest('form[data-sub]');if(!f)return;e.preventDefault();const fn=A[f.dataset.sub];if(fn)run(fn,f,e)});
document.addEventListener('change',e=>{const el=e.target.closest('[data-c]');if(!el)return;const f=C[el.dataset.c];if(f)run(f,el,e)});
document.addEventListener('input',e=>{const el=e.target.closest('[data-in]');if(!el)return;const f=IN[el.dataset.in];if(f)f(el,e)});
let toastT;
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toastT);toastT=setTimeout(()=>t.style.display='none',2600)}
function openModal(title,html){
 $('#modal').innerHTML=`<div class="ov" id="ov"><div class="sheet"><div class="hd"><h2>${title}</h2><button class="x" data-a="close">✕</button></div>${html}</div></div>`;
}
function closeModal(){$('#modal').innerHTML='';S.ui.prof=null}
A.close=closeModal;
function ask(msg,ok,danger){
 return new Promise(res=>{
  const d=document.createElement('div');d.className='ov';d.style.zIndex=70;d.style.alignItems='center';
  d.innerHTML=`<div class="sheet" style="border-radius:16px;max-width:380px;margin:16px"><p style="margin:6px 0 14px">${esc(msg)}</p><div class="row"><button class="btn ${danger?'danger':'pri'} grow" id="dy">${esc(ok||'تمام')}</button><button class="btn grow" id="dn">لأ</button></div></div>`;
  document.body.appendChild(d);
  d.querySelector('#dy').onclick=()=>{d.remove();res(true)};
  d.querySelector('#dn').onclick=()=>{d.remove();res(false)};
 });
}
function readForm(root){
 const o={};(root||$('#modal')).querySelectorAll('[name]').forEach(el=>{o[el.name]=el.type==='checkbox'?el.checked:el.value.trim()});return o;
}
function setPath(o,p,v){const k=p.split('.');let c=o;for(let i=0;i<k.length-1;i++)c=c[k[i]];c[k[k.length-1]]=v}
C.bind=el=>{
 let v=el.value;
 if(el.type==='checkbox')v=el.checked;else if(el.dataset.t==='n')v=v===''?null:+v;
 setPath(S.cfg,el.dataset.p,v);mark('cfg/main');bump();
 if(el.dataset.r)render();
};
const opts=(arr,sel,fn)=>arr.map(x=>`<option value="${esc(fn?fn(x)[0]:x)}" ${(fn?fn(x)[0]:x)==sel?'selected':''}>${esc(fn?fn(x)[1]:x)}</option>`).join('');
const cohSel=(cur,act,all)=>`<select data-c="csel" data-fa="${act}">${all?`<option value="all" ${cur==='all'?'selected':''}>كل الدفعات</option>`:''}${S.cfg.cohorts.slice().sort((a,b)=>a.order-b.order).map(c=>`<option value="${c.id}" ${cur===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select>`;
C.csel=el=>{const f=A[el.dataset.fa];if(f)f({dataset:{v:el.value}})};
const cohortOpts=sel=>opts(S.cfg.cohorts.slice().sort((a,b)=>a.order-b.order),sel,c=>[c.id,c.name]);
function stack(parts){const t=parts.reduce((a,p)=>a+p.n,0)||1;return`<div class="bar">${parts.map(p=>`<i class="${p.c}" style="width:${p.n/t*100}%"></i>`).join('')}</div>`}
function legend(parts){return`<div class="lg">${parts.map(p=>`<span><b style="background:var(--${{g:'ok',y:'warn',r:'bad',p:'pri',m:'mute'}[p.c]})"></b>${esc(p.l)} ${p.n}</span>`).join('')}</div>`}

/* ====== shell ====== */
const MENU=[
 ['يومياً',[['home','','🏠','الرئيسية'],['students','','👩‍🎓','الطالبات'],['att','','✅','تسجيل الحضور'],['exams','','📝','الامتحانات'],['fees','','💰','المصاريف']]],
 ['متابعة',[['analytics','','📊','التحليلات'],['more','carry','📚','المواد المتراكمة'],['more','report','🧾','التقارير'],['more','excuses','📨','الاعتذارات'],['more','skills','🌟','المهارات']]],
 ['إدارة',[['more','regform','📋','التسجيل العام'],['more','year','🎓','إنهاء السنة'],['more','settings','⚙️','الإعدادات'],['more','backup','🛟','النسخ الاحتياطي والتصدير'],['more','trash','🗑️','المحذوفات']]]];
const isOn=(m)=>S.ui.tab===m[0]&&(S.ui.sub||'')===m[1];
const ALERT_T={over:'وصلوا لحد الغياب',unpaid:'لسه مادفعوش'};
const pageName=()=>{if(S.ui.tab==='alert')return ALERT_T[S.ui.sub]||'';for(const[,L]of MENU)for(const m of L)if(isOn(m))return m[3];return S.ui.tab==='more'&&!S.ui.sub?'المزيد':''};
A.menu=()=>{S.ui.menu=!S.ui.menu;render()};
A.go=el=>{S.ui.ss=null;S.ui.tab=el.dataset.t;S.ui.sub=el.dataset.s||null;S.ui.menu=false;render();window.scrollTo(0,0)};
function drawerHtml(){
 if(!S.ui.menu)return'';
 return`<div class="bd" data-a="menu" style="position:absolute;inset:0"></div><div class="pn"><div class="dh"><div><b>القايمة</b><div class="xs mute">ترم ${cfgS().term} • <bdi dir="ltr">${esc(cfgS().year)}</bdi></div></div><button class="x" data-a="menu">✕</button></div>`+MENU.map(([g,L])=>[g,isMgmt()?L:L.filter(m=>!(m[0]==='more'&&ADMIN_SUBS.includes(m[1])))]).filter(([g,L])=>L.length).map(([g,L])=>`<div class="gt">${g}</div>`+L.map(m=>`<button class="mi ${isOn(m)?'on':''}" data-a="go" data-t="${m[0]}" data-s="${m[1]}"><span class="ic">${m[2]}</span><span class="tx">${m[3]}</span></button>`).join('')).join('')+`<div class="xs mute" style="margin:16px 4px 0;direction:ltr;text-align:center">v ${BUILD} • ${S.db?'server':'local'}${S.ro?' • read-only':''}</div></div>`;
}
function render(){
 if(!S.cfg){$('#app').innerHTML='<div class="empty">جارٍ التحميل…</div>';return}
 const y=window.scrollY;
 if(!isMgmt()&&S.ui.tab==='more'&&ADMIN_SUBS.includes(S.ui.sub))S.ui.sub=null;
 renderBrBar();$('#drawer').innerHTML=drawerHtml();$('#pgname').textContent=pageName();
 $('#termpill').innerHTML='ترم '+cfgS().term+' • <bdi dir="ltr">'+esc(cfgS().year)+'</bdi>';
 let h='';
 if(!S.ready.cfg||!S.ready.students)h='<div class="empty">جارٍ تحميل الداتا…</div>';
 else{
  const t=S.ui.tab;
  h=t==='home'?vHome():t==='analytics'?vAnalytics():t==='alert'?vAlert():t==='students'?vStudents():t==='att'?vAtt():t==='exams'?vExams():t==='fees'?vFees():vMore();
 }
 $('#app').innerHTML=h;
 const f=$('#fabslot');if(f)f.remove();
 if(S.ui.tab==='students'&&!S.ro){const b=document.createElement('button');b.id='fabslot';b.className='fab';b.dataset.a='newst';b.textContent='＋ طالبة';document.body.appendChild(b)}
 window.scrollTo(0,y);
}
A.tab=el=>{S.ui.ss=null;S.ui.tab=el.dataset.t;S.ui.sub=null;render();window.scrollTo(0,0)};
A.gocarry=()=>{S.ui.tab='more';S.ui.sub='carry';render();window.scrollTo(0,0)};
A.sub=el=>{S.ui.ss=null;S.ui.sub=el.dataset.s;render();window.scrollTo(0,0)};
A.back=()=>{S.ui.ss=null;S.ui.tab='home';S.ui.sub=null;render();window.scrollTo(0,0)};
const back=t=>`<div class="row" style="margin-bottom:6px"><button class="btn sm" data-a="back">→ رجوع</button><h2 style="margin:0">${t}</h2></div>`;
const roNote=()=>S.ro?'<div class="card sm mute">عرض للقراءة فقط.</div>':'';

/* ====== home / analytics ====== */
function vAlert(){
 const k=S.ui.sub,act=live(S.students).filter(s=>s.status==='active').sort(byName);
 let h=back(ALERT_T[k]||'');
 const row=(st,det,badge,c)=>`<div class="card tap" data-a="prof" data-id="${st.id}"><div class="row sp"><div class="grow"><div class="b">${esc(st.name)}</div><div class="xs mute">${esc((cohortOf(st.cohortId)||{}).name||'')} • ${det}</div></div><span class="badge ${c}">${badge}</span></div></div>`;
 let n=0;
 if(k==='over'){
  act.forEach(st=>mySubjects(st).forEach(sb=>{const a=att(st.id,sb.id);if(a.over){n++;h+=row(st,esc(sb.name),'غياب '+a.pen+'/'+a.lim,'bad')}}));
  h=h.replace(back(ALERT_T[k]),back(ALERT_T[k])+'<div class="sm mute" style="margin:0 2px 8px">الطالبات اللي غيابهم وصل للحد في مادة. اضغطي على الاسم تفتحي ملفها.</div>');
 }
 if(k==='unpaid'){
  const key=termKey();
  act.forEach(st=>{if(feeState(st,key)==='unpaid'){n++;h+=row(st,'مستحق '+money(feeDue(st,key))+' جنيه','لم تدفع','bad')}});
 }
 if(!n)h+='<div class="empty">مفيش حد 👌</div>';
 return h;
}

A.gosettings=()=>{S.ui.ss=null;S.ui.tab=='more';S.ui.sub='settings';render()};

/* ====== students list ====== */
const cdb=s=>s&&s.code?`<span class="cd">${esc(s.code)}</span>`:'';
function stBadges(st){
 let b='';
 const co=cohortOf(st.cohortId);
 b+=`<span class="badge pri">${esc(co?co.name:'—')}</span> `;
 b+=st.shift==='split'?'<span class="badge">🔀 مقسمة</span> ':st.shift==='pm'?'<span class="badge pri">🌙 مسائي</span> ':'<span class="badge warn">☀️ صباحي</span> ';
 b+=st.track==='half'?'<span class="badge warn">نص سنة</span> ':'<span class="badge ok">سنة كاملة</span> ';
 if(st.status==='dropped')b+='<span class="badge bad">منسحبة</span> ';
 if(st.status==='graduated')b+='<span class="badge ok">متخرجة</span> ';
 return b;
}
function vStudents(){
 const U=S.ui,cos=S.cfg.cohorts.slice().sort((a,b)=>a.order-b.order);
 let L=live(S.students);
 if(U.fs!=='all')L=L.filter(s=>s.status===U.fs);
 if(U.fc!=='all')L=L.filter(s=>s.cohortId===U.fc);
 if(U.fsh!=='all')L=L.filter(s=>shMatch(s,U.fsh));
 const q=U.q.trim();
 if(q)L=L.filter(s=>(s.name||'').includes(q)||(s.phone||'').includes(q)||(s.code||'').includes(q));
 L.sort(byName);
 let h=roNote();
 h+=`<input class="search" placeholder="🔍 ابحثي بالاسم أو الموبايل أو الكود" value="${esc(U.q)}" data-in="stq">`;
 h+=`<div class="grid2" style="margin-bottom:6px">${cohSel(U.fc,'fc',true)}<select data-c="fsel">${[['active','نشطة'],['dropped','منسحبة'],['graduated','متخرجة'],['all','كل الحالات']].map(([k,l])=>`<option value="${k}" ${U.fs===k?'selected':''}>${l}</option>`).join('')}</select></div>`;
 h+=`<div class="chips">${[['all','أي شعبة'],['am','☀️ صباحي'],['pm','🌙 مسائي']].map(([k,l])=>`<button class="chip ${U.fsh===k?'on':''}" data-a="fsh" data-v="${k}">${l}</button>`).join('')}</div>`;
 h+=`<div class="sm mute" style="margin:0 2px 6px">${L.length} طالبة</div><div id="stlist">${stList(L)}</div>`;
 if(!S.ro)h+='<div class="row" style="margin-top:10px"><button class="btn grow" data-a="quickadd">إضافة سريعة (لصق قايمة)</button><button class="btn grow" data-a="saopen">🌟 إضافة مهارة لطالبات</button></div>';
 return h;
}
function stList(L){
 if(!L.length)return'<div class="empty">مفيش طالبات بالفلتر ده.</div>';
 const key=termKey();
 return L.slice(0,300).map(s=>{
  const r=stAttRate(s),a=ageOf(s.dob);
  let w='';
  if(s.status==='active'){
   const risk=mySubjects(s).some(sb=>att(s.id,sb.id).over);
   if(risk)w+='<span class="badge bad">غياب زايد</span> ';
   const fs=feeState(s,key);if(fs==='unpaid'||fs==='part')w+=`<span class="badge ${FS[fs][1]}">${FS[fs][0]}</span> `;
   if(!s.intakeDone&&intakePct(s)<.6)w+='<span class="badge">بيانات ناقصة</span> ';
  }
  return`<div class="card tap" data-a="prof" data-id="${s.id}"><div class="row sp"><div class="grow"><div class="b nmr">${cdb(s)}${esc(s.name)}</div><div style="margin-top:3px">${stBadges(s)}${w}</div></div><div class="sm mute" style="text-align:end">${a!=null?a+' سنة<br>':''}${r!=null?'حضور '+pct(r):''}</div></div></div>`;
 }).join('')+(L.length>300?'<div class="empty">اتعرض أول 300 — استخدمي البحث.</div>':'');
}
C.fsel=el=>{S.ui.fs=el.value;render()};
A.fc=el=>{S.ui.fc=el.dataset.v;render()};
A.fs=el=>{S.ui.fs=el.dataset.v;render()};
A.fsh=el=>{S.ui.fsh=el.dataset.v;render()};
IN.stq=el=>{
 S.ui.q=el.value;
 let L=live(S.students);const U=S.ui;
 if(U.fs!=='all')L=L.filter(s=>s.status===U.fs);
 if(U.fc!=='all')L=L.filter(s=>s.cohortId===U.fc);
 if(U.fsh!=='all')L=L.filter(s=>shMatch(s,U.fsh));
 const q=el.value.trim();if(q)L=L.filter(s=>(s.name||'').includes(q)||(s.phone||'').includes(q)||(s.code||'').includes(q));
 L.sort(byName);$('#stlist').innerHTML=stList(L);
};
A.prof=el=>openProfile(el.dataset.id);

/* ====== student form ====== */
const FIELDS=[['name','الاسم بالكامل *','text'],['phone','رقم الموبايل','tel'],['whatsapp','واتساب (لو مختلف)','tel'],['dob','تاريخ الميلاد','date'],['gov','المحافظة','gov'],['area','المنطقة','text'],['job','الشغل','text'],['qual','المؤهل الدراسي','text'],['grad','اسم الجامعة','text'],['fJob','وظيفة الوالد','text'],['mJob','وظيفة الوالدة','text'],['sib','الإخوة ووظائفهم','area'],['interests','اهتمامات ومهارات','area'],['nid','الرقم القومي','text'],['tg','يوزر تليجرام','text'],['spouse','وظيفة الزوج ومحل العمل','text'],['emer','رقم الطوارئ ودرجة القرابة','text'],['illness','أمراض (لو فيه)','text'],['meds','أدوية (لو فيه)','text'],['prevStudy','سبق لها علم شرعي؟','text'],['notes','ملاحظات','area']];
function fieldHtml([k,l,t],v){
 v=v||'';
 if(t==='area')return`<label class="f">${l}</label><textarea name="${k}">${esc(v)}</textarea>`;
 if(t==='gov')return`<label class="f">${l}</label><input name="${k}" list="govs" value="${esc(v)}"><datalist id="govs">${GOVS.map(g=>`<option value="${g}">`).join('')}</datalist>`;
 return`<label class="f">${l}</label><input name="${k}" type="${t}" value="${esc(v)}" ${t==='tel'?'inputmode="tel"':''}>`;
}
function openStudentForm(id){
 const st=id?S.students[id]:{cohortId:S.ui.fc!=='all'?S.ui.fc:(S.cfg.cohorts[0]||{}).id,shift:'am',track:'full',status:'active'};
 let h=`<label class="f">الدفعة</label><select name="cohortId">${cohortOpts(st.cohortId)}</select>
 <div class="grid2"><div><label class="f">الشعبة</label><select name="shift">${opts(['am','pm','split'],st.shift||'am',x=>[x,x==='am'?'صباحي':x==='pm'?'مسائي':'مقسمة'])}</select></div>
 <div><label class="f">نظام الدراسة</label><select name="track">${opts(['full','half'],st.track||'full',x=>[x,x==='full'?'السنة كاملة':'نص المواد (بتقسّم السنة)'])}</select></div></div>`;
 if(!id&&myBrs().length>1)h+=`<label class="f">الفرع</label><select name="branchId">${myBrs().map(i=>`<option value="${i}" ${(curBr()||myBrs()[0])===i?'selected':''}>${esc(brOf(i).name)}</option>`).join('')}</select>`;
 h+=`<div class="grid2 keep"><div><label class="f">سنة الالتحاق</label><select name="startYear">${yearOpts(st.startYear||cfgS().year)}</select></div><div><label class="f">كود الطالبة</label><input name="code" dir="ltr" value="${esc(st.code||'')}" placeholder="تلقائي"></div></div>`;
 FIELDS.forEach(f=>h+=fieldHtml(f,st[f[0]]));
 h+=`<label class="f row" style="margin-top:10px"><input type="checkbox" name="intakeDone" ${st.intakeDone?'checked':''}> <span>فورم التعارف اتملى بالكامل</span></label>`;
 h+=`<div class="row" style="margin-top:14px"><button class="btn pri grow" data-a="savest" data-id="${id||''}">حفظ</button><button class="btn" data-a="close">إلغاء</button></div>`;
 openModal(id?'تعديل بيانات الطالبة':'طالبة جديدة',h);
}
A.newst=()=>openStudentForm();
A.editst=el=>openStudentForm(el.dataset.id);
A.savest=el=>{
 const f=readForm(),id=el.dataset.id;
 if(!f.name){toast('اكتبي الاسم الأول');return}
 if(!f.dob&&f.nid)f.dob=dobFromNid(f.nid)||f.dob;
 if(id){Object.assign(S.students[id],f);const s0=S.students[id];s0.code=(f.code||'').trim()||s0.code||nextCode(s0.startYear||cfgS().year);mark('students/'+id);bump();toast('اتحفظ ✓');openProfile(id);render()}
 else{
  const nid='s'+uid();
  S.students[nid]={id:nid,status:'active',picked:[],extra:[],results:{},fees:{},skills:[],createdAt:Date.now(),...f};
  S.students[nid].startYear=f.startYear||cfgS().year;S.students[nid].branchId=f.branchId||curBr()||myBrs()[0];S.students[nid].code=(f.code||'').trim()||nextCode(S.students[nid].startYear,S.students[nid].branchId);
  mark('students/'+nid);bump();closeModal();toast('اتضافت ✓');render();
 }
};
A.quickadd=()=>{
 openModal('إضافة سريعة',`<div class="sm mute">كل سطر طالبة: الاسم ثم الموبايل (اختياري) بينهم فاصلة أو شرطة. تقدري تلصقي من أي شيت.</div>
 ${myBrs().length>1?`<label class="f">الفرع</label><select name="branchId">${myBrs().map(i=>`<option value="${i}" ${(curBr()||myBrs()[0])===i?'selected':''}>${esc(brOf(i).name)}</option>`).join('')}</select>`:''}<label class="f">الدفعة</label><select name="cohortId">${cohortOpts(S.ui.fc!=='all'?S.ui.fc:'')}</select>
 <div class="grid2"><div><label class="f">الشعبة</label><select name="shift"><option value="am">صباحي</option><option value="pm">مسائي</option><option value="split">مقسمة</option></select></div><div><label class="f">النظام</label><select name="track"><option value="full">السنة كاملة</option><option value="half">نص المواد</option></select></div></div>
 <label class="f">سنة الالتحاق</label><select name="startYear">${yearOpts(cfgS().year)}</select>
 <label class="f">القايمة</label><textarea name="list" style="min-height:160px" placeholder="سارة أحمد، 01012345678&#10;مريم محمود - 01123456789"></textarea>
 <div class="row" style="margin-top:12px"><button class="btn pri grow" data-a="doquick">إضافة</button><button class="btn" data-a="close">إلغاء</button></div>`);
};
A.doquick=()=>{
 const f=readForm();let n=0;
 f.list.split('\n').forEach(line=>{
  line=line.trim();if(!line)return;
  const p=line.split(/\s*[،,;\t]\s*|\s+-\s+/);
  const name=p[0].trim(),phone=(p[1]||'').replace(/[^\d+]/g,'');
  if(!name)return;
  const nid='s'+uid();
  S.students[nid]={id:nid,name,phone,cohortId:f.cohortId,shift:f.shift,track:f.track,status:'active',picked:[],extra:[],results:{},fees:{},skills:[],startYear:f.startYear||cfgS().year,createdAt:Date.now(),branchId:f.branchId||curBr()||myBrs()[0]};
  S.students[nid].code=nextCode(S.students[nid].startYear,S.students[nid].branchId);
  mark('students/'+nid);n++;
 });
 bump();closeModal();toast(n+' طالبة اتضافوا ✓');render();
};
