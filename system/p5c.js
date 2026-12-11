/* ====== undo ====== */
function undoable(label,fn){
 const t=$('#toast');t.innerHTML='<span>'+esc(label)+'</span><button class="ubtn" id="undob">↩ تراجع</button>';t.style.display='flex';clearTimeout(toastT);
 t.querySelector('#undob').onclick=()=>{try{fn()}catch(e){console.error(e)}t.style.display='none';render();toast('اتراجع ✓')};
 toastT=setTimeout(()=>{t.style.display='none'},6500);
}
(()=>{
 const mk0=A.mk;A.mk=function(el){const s=S.sessions[S.ui.att.session];if(!s||S.ro)return;const sid=el.dataset.s,prev=(s.marks||{})[sid],sess=s.id;mk0(el);
  undoable('اتسجّلت العلامة',()=>{const x=S.sessions[sess];x.marks=x.marks||{};if(prev===undefined)delete x.marks[sid];else x.marks[sid]=prev;mark('sessions/'+sess);bump()})};
 const ap0=A.allp;A.allp=function(){const s=S.sessions[S.ui.att.session];if(!s||S.ro)return;const sess=s.id,before=clone(s.marks||{});ap0();
  undoable('الكل حاضرة',()=>{S.sessions[sess].marks=before;mark('sessions/'+sess);bump()})};
 const cl0=A.clrsess;A.clrsess=async function(){const s=S.sessions[S.ui.att.session];if(!s)return;const sess=s.id,before=clone(s.marks||{});await cl0();
  if(Object.keys(before).length&&!Object.keys(S.sessions[sess].marks||{}).length)undoable('اتمسحت العلامات',()=>{S.sessions[sess].marks=before;mark('sessions/'+sess);bump()})};
 const wrapRes=(name,idf)=>{const f0=C[name]||A[name];if(!f0)return;const nf=function(el){const st=S.students[el.dataset.id],sbId=S.ui.ex.subject;if(!st||S.ro)return f0.apply(this,arguments);
   const had=(st.results||{})[sbId]!==undefined,prev=had?clone(st.results[sbId]):undefined,sid=st.id;const r=f0.apply(this,arguments);
   undoable('اتحفظت الدرجة',()=>{const x=S.students[sid];x.results=x.results||{};if(prev===undefined)delete x.results[sbId];else x.results[sbId]=prev;mark('students/'+sid);bump()});return r};
  if(C[name])C[name]=nf;else A[name]=nf};
 ['res','noshow','absok'].forEach(n=>wrapRes(n));
 const eo=A.exexcok;if(eo){A.exexcok=function(el){const st=S.students[el.dataset.id],sbId=S.ui.ex.subject;if(!st||S.ro)return eo.apply(this,arguments);
  const had=(st.results||{})[sbId]!==undefined,prev=had?clone(st.results[sbId]):undefined,sid=st.id;const r=eo.apply(this,arguments);
  undoable('اتحفظ الاستثناء',()=>{const x=S.students[sid];x.results=x.results||{};if(prev===undefined)delete x.results[sbId];else x.results[sbId]=prev;mark('students/'+sid);bump()});return r}}
 /* confirms for small deletes */
 const askWrap=(name,msg,ok)=>{const f0=A[name];if(!f0)return;A[name]=async function(el){if(!await ask(msg,ok||'حذف',true))return;return f0.apply(this,arguments)}};
 askWrap('rmskill','تشيلي المهارة دي من الطالبة؟','شيل');
 askWrap('absexdel','تمسحي استثناء الغياب ده؟','مسح');
 askWrap('rmextra','تشيلي المادة دي من الطالبة؟','شيل');
})();

/* ====== global search ====== */
A.gsearch=()=>{
 openModal('🔍 بحث عن طالبة',`<input class="search" id="gsq" placeholder="اسم أو كود أو موبايل" data-in="gsq" autocomplete="off" inputmode="search"><div id="gsr" class="xs mute" style="margin-top:8px">اكتبي حرفين على الأقل…</div>`);
 setTimeout(()=>{const i=$('#gsq');if(i)i.focus()},60);
};
const normAr=s=>String(s||'').replace(/[ً-ٟـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase();
const normDig=s=>String(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
function gsList(q){
 q=q.trim();if(q.length<2)return'<div class="xs mute">اكتبي حرفين على الأقل…</div>';
 const nq=normAr(normDig(q)),L=live(S.students).filter(s=>normAr(s.name).includes(nq)||normDig(s.phone||'').includes(normDig(q))||String(s.code||'').toLowerCase().includes(nq)).sort((a,b)=>(a.status==='active'?0:1)-(b.status==='active'?0:1)||byName(a,b));
 if(!L.length)return'<div class="empty">مفيش نتيجة.</div>';
 return L.slice(0,30).map(s=>`<div class="srow tap" data-a="gsopen" data-id="${s.id}" style="cursor:pointer"><div class="grow"><div class="b sm">${cdb(s)}${esc(s.name)}</div><div class="xs mute">${esc((cohortOf(s.cohortId)||{}).name||'')}${s.phone?' • <bdi dir="ltr">'+esc(s.phone)+'</bdi>':''}</div></div>${s.status!=='active'?`<span class="badge ${s.status==='dropped'?'bad':'ok'}">${s.status==='dropped'?'منسحبة':'متخرجة'}</span>`:''}</div>`).join('')+(L.length>30?`<div class="xs mute">وفيه ${L.length-30} كمان — زودي حروف.</div>`:'');
}
IN.gsq=el=>{$('#gsr').innerHTML=gsList(el.value)};
A.gsopen=el=>{closeModal();openProfile(el.dataset.id)};

/* ====== home ====== */
const arDate=()=>new Date().toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'});
function homeToday(){
 const d=today(),w=dow(d),term=cfgS().term,brs=curBr()?[curBr()]:myBrs(),multi=brs.length>1;let h='',n=0;
 brs.forEach(bid=>S.cfg.cohorts.slice().sort((a,b)=>a.order-b.order).forEach(co=>{
  if(!daysOf(co,bid).includes(w))return;
  const subs=S.cfg.subjects.filter(s=>!s.deleted&&s.cohortId===co.id&&s.term===term).sort((a,b)=>(a.slot||0)-(b.slot||0));
  if(!subs.length)return;n++;
  h+=`<div class="card hc"><div class="b">${esc(co.name)}${multi?' — <span class="mute">'+esc(brOf(bid).name)+'</span>':''}</div>`;
  subs.forEach(sb=>{
   const done=sh=>live(S.sessions).some(x=>x.cohortId===co.id&&x.date===d&&x.subjectId===sb.id&&x.shift===sh&&(x.branchId||bid)===bid&&Object.keys(x.marks||{}).length);
   const slot=(co.slots||[])[sb.slot||0];
   h+=`<div class="hsub"><div class="grow"><div class="sm b">${esc(sb.name)}</div>${slot?`<div class="xs mute">${esc(slot)}</div>`:''}</div>${['am','pm'].map(sh=>done(sh)?`<button class="btn sm ok-b" data-a="hopen" data-c="${co.id}" data-s="${sb.id}" data-sh="${sh}" data-b="${bid}">${sh==='am'?'☀️':'🌙'} ✓</button>`:`<button class="btn sm pri" data-a="hopen" data-c="${co.id}" data-s="${sb.id}" data-sh="${sh}" data-b="${bid}">${sh==='am'?'☀️ صباحي':'🌙 مسائي'}</button>`).join('')}</div>`});
  h+='</div>'}));
 return`<h2>🗓 النهارده</h2>`+(h||`<div class="card sm mute">مفيش محاضرات النهارده${multi?' في أي فرع':''}. <button class="btn sm" data-a="go" data-t="att" style="margin-inline-start:6px">سجّلي حضور يوم تاني</button></div>`);
}
A.hopen=el=>{const U=S.ui.att;U.branch=el.dataset.b;U.cohort=el.dataset.c;U.date=today();U.shift=el.dataset.sh;S.ui.tab='att';S.ui.sub=null;openSession(el.dataset.s,el.dataset.c)};
function homeNums(act){
 const key=termKey();let due=0,paid=0;act.forEach(s=>{if(feeState(s,key)==='exempt')return;due+=feeDue(s,key);paid+=feePaid(s,key)});
 const from=new Date(Date.now()-6*864e5).toISOString().slice(0,10);let p=0,v=0;
 live(S.sessions).filter(x=>x.date>=from&&x.date<=today()).forEach(x=>Object.values(x.marks||{}).forEach(m=>{if(m==='x')return;v++;if(m==='p')p++;else if(m==='l1'||m==='l2')p+=.5}));
 return[act.length,v?Math.round(p/v*100)+'%':'—',due?Math.round(paid/due*100)+'%':'—'];
}
function vHome(){
 const act=live(S.students).filter(s=>s.status==='active'),ro=S.ro;
 let h='<div class="hm">';
 h+=`<div class="hbn"><div class="hs">السلام عليكم 🤍</div><div class="hd2">${arDate()}</div></div>`;
 if(!live(S.students).length&&!ro)h+=`<div class="card"><div class="b">أهلًا بيكِ 🤍</div><div class="mute" style="margin-top:4px">ابدئي بـ: ١) ☰ ← الإعدادات: حددي أيام كل دفعة وضيفي المواد. ٢) ضيفي الطالبات. ٣) سجّلي الحضور.</div></div>`;
 h+='<div class="grid2 keep">'+(ro?'':'<button class="tile" data-a="newst"><span class="ic">＋</span>تسجيل طالبة</button>')+'<button class="tile pri" data-a="go" data-t="att"><span class="ic">✅</span>تسجيل حضور</button><button class="tile" data-a="go" data-t="exams"><span class="ic">📝</span>إدخال درجات</button><button class="tile" data-a="go" data-t="more" data-s="report"><span class="ic">🧾</span>تقرير</button></div>';
 h+=homeToday();
 const items=[];let over=0,near=0;
 act.forEach(s=>mySubjects(s).forEach(sb=>{const a=att(s.id,sb.id);if(a.over)over++;else if(a.warn)near++}));
 try{const r=rqPending().length;if(r)items.push(['📥','طلبات تسجيل جديدة',r,'warn','more','requests'])}catch(e){}
 if(over)items.push(['⚠️','وصلوا لحد الغياب',over,'bad','alert','over']);
 if(near)items.push(['🔔','قربوا من حد الغياب',near,'warn','more','report','near']);
 const key=termKey(),un=act.filter(s=>feeState(s,key)==='unpaid').length;
 if(un)items.push(['💰','مصاريف متأخرة',un,'warn','alert','unpaid']);
 let miss=0;const msub=[];S.cfg.subjects.filter(x=>!x.deleted&&x.term===cfgS().term).forEach(sb=>{
  const L=act.filter(st=>eligible(st,sb)),rs=st=>resOf(st,sb.id);
  if(!L.some(st=>hasV(rs(st).final)||hasV(rs(st).resit)||rs(st).noShow))return; /* لسه ما بدأتيش تسجلي درجات المادة دي */
  const m=L.filter(st=>!hasV(rs(st).final)&&!rs(st).noShow&&subStatus(st,sb)!=='absfail');if(m.length){miss+=m.length;msub.push(sb)}});
 S._missSub=msub;
 if(miss)items.push(['📝','درجات ناقصة ('+msub.length+' '+(msub.length>2?'مواد':msub.length===2?'مادتين':'مادة')+')',miss,'warn','exams','','miss']);
 const cc=carryCount();if(cc)items.push(['📚','مواد متراكمة',cc,'bad','more','carry']);
 h+='<h2>👀 محتاج انتباه</h2>';
 if(items.length)items.forEach(([i,t,n,c,tb,sb,rt])=>{h+=`<button class="mi" data-a="${rt==='miss'?'gomiss':rt?'gonear':'go'}" data-t="${tb}" data-s="${sb}"><span class="ic">${i}</span><span class="tx">${t}</span><span class="badge ${c}">${n}</span></button>`});
 else h+='<div class="card sm">كله تمام النهارده 👌</div>';
 const [n1,n2,n3]=homeNums(act);
 h+=`<h2>📊 أرقام سريعة</h2><div class="hnum"><div><b>${n1}</b><span>طالبة نشطة</span></div><div><b>${n2}</b><span>حضور آخر 7 أيام</span></div><div><b>${n3}</b><span>مصاريف محصّلة</span></div></div>`;
 h+=`<button class="btn blk" style="margin-top:10px" data-a="go" data-t="analytics">📊 شوفي التحليلات</button></div>`;
 return h;
}
A.gomiss=()=>{const sb=(S._missSub||[])[0];if(sb){S.ui.ex.cohort=sb.cohortId;S.ui.ex.subject=sb.id;S.ui.ex.f='all'}S.ui.tab='exams';S.ui.sub=null;S.ui.menu=false;render();window.scrollTo(0,0)};
A.gonear=()=>{S.ui.rp={type:'near',cohort:'all',term:'all',shift:'all'};S.ui.tab='more';S.ui.sub='report';S.ui.ss=null;S.ui.menu=false;render();window.scrollTo(0,0)};
