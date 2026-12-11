
/* ====== attendance ====== */
const CODES=[['p','✓','حاضرة'],['l1','⏱','متأخرة'],['l2','⏱⏱','متأخرة كتير'],['a','✗','غايبة'],['x','ع','معتذرة']];
function defaultCohort(){
 const cs=S.cfg.cohorts.slice().sort((a,b)=>a.order-b.order),d=dow(today());
 return(cs.find(c=>daysOf(c,attBr()).includes(d))||cs[0]||{}).id;
}
function vAtt(){
 const U=S.ui.att;
 if(U.session&&S.sessions[U.session]&&!S.sessions[U.session].deleted)return vSession(S.sessions[U.session]);
 U.session=null;
 if(!U.cohort||!cohortOf(U.cohort))U.cohort=defaultCohort();
 const co=cohortOf(U.cohort),cos=S.cfg.cohorts.slice().sort((a,b)=>a.order-b.order);
 const d=dow(U.date),cdays=daysOf(co,attBr()),isDay=cdays.includes(d);
 const subs=S.cfg.subjects.filter(s=>!s.deleted&&s.cohortId===U.cohort&&s.term===cfgS().term).sort((a,b)=>(a.slot||0)-(b.slot||0));
 const yest=new Date(Date.now()-864e5).toISOString().slice(0,10);
 let h=roNote();
 h+=brPick();
 h+=`<div class="xs mute" style="margin:0 2px 4px">١ — الدفعة</div>${cohSel(U.cohort,'attco')}`;
 h+=`<div class="xs mute" style="margin:6px 2px 4px">٢ — اليوم والشعبة</div><div class="card"><div class="row"><input type="date" dir="ltr" class="grow" value="${U.date}" data-c="attdate" style="text-align:center"><button class="btn sm ${U.date===today()?'pri':''}" data-a="attday" data-v="${today()}">اليوم</button><button class="btn sm ${U.date===yest?'pri':''}" data-a="attday" data-v="${yest}">أمس</button></div>
 <div class="xs ${isDay?'':'warn-t'}" style="margin:6px 2px">${DAYS[d]} ${fmtD(U.date)} — ${isDay?'✓ يوم محاضرات الدفعة':cdays.length?'⚠ مش من أيام الدفعة ('+cdays.map(x=>DAYS[x]).join('، ')+')':'أيام الدفعة مش متحددة (من الإعدادات)'}</div>
 <div class="grid2 keep" style="margin-top:6px"><button class="btn ${U.shift==='am'?'pri':''}" data-a="attsh" data-v="am">☀️ صباحي</button><button class="btn ${U.shift==='pm'?'pri':''}" data-a="attsh" data-v="pm">🌙 مسائي</button></div></div>`;
 h+='<div class="xs mute" style="margin:6px 2px 4px">٣ — المحاضرة</div>';
 if(!subs.length)h+=`<div class="card empty">مفيش مواد للدفعة دي في الترم ${cfgS().term}.<br>ضيفيها من الإعدادات ← الدفعات والمواد.</div>`;
 subs.forEach(s=>{
  const ex=live(S.sessions).find(x=>x.cohortId===U.cohort&&x.date===U.date&&x.subjectId===s.id&&x.shift===U.shift&&(x.branchId||attBr())===attBr()&&Object.keys(x.marks||{}).length);
  const slot=(co.slots||[])[s.slot||0];
  h+=`<div class="card tap" data-a="opensess" data-s="${s.id}"><div class="row sp"><div><div class="b">${esc(s.name)}</div><div class="xs mute">${esc(slot||'')}</div></div>${ex?'<span class="badge ok">متسجلة ✓</span>':'<span class="badge">فتح ←</span>'}</div></div>`;
 });
 const others=S.cfg.subjects.filter(s=>!s.deleted&&!subs.includes(s));
 if(others.length)h+=`<details class="card"><summary class="sm b" style="cursor:pointer">محاضرة من دفعة أو ترم تاني</summary><div class="row" style="margin-top:8px"><select id="oth" class="grow">${others.map(s=>`<option value="${s.id}">${esc((cohortOf(s.cohortId)||{}).name||'')} — ${esc(s.name)} (ترم ${s.term})</option>`).join('')}</select><button class="btn pri" data-a="openoth">فتح</button></div></details>`;
 {const n=live(S.students).filter(s=>s.status==='active'&&Object.keys(s.absEx||{}).length);h+=`<div class="card tap" data-a="absexpick"><div class="row sp"><div><div class="b">⚖️ استثناءات الغياب</div><div class="xs mute">${n.length?n.length+' طالبة عندها استثناء — ':''}اضغطي عشان تضيفي استثناء لطالبة (زيادة الحد أو إعفاء)</div></div><span class="sm">‹</span></div></div>`}
 const rec=live(S.sessions).filter(x=>Object.keys(x.marks||{}).length).sort((a,b)=>(b.date+b.createdAt).localeCompare(a.date+a.createdAt)).slice(0,5);
 if(rec.length){
  h+='<div class="xs mute" style="margin:10px 2px 4px">آخر الجلسات (اضغطي على جلسة لفتحها وتعديلها)</div>';
  rec.forEach(x=>{const sb=subj(x.subjectId)||{name:'—'};const c=Object.values(x.marks);h+=`<div class="card tap" data-a="resume" data-id="${x.id}"><div class="row sp"><div><div class="b sm">${esc(sb.name)}</div><div class="xs mute">${esc((cohortOf(x.cohortId)||{}).name||'')} • ${fmtD(x.date)} • ${x.shift==='pm'?'مسائي':'صباحي'}</div></div><span class="xs" style="text-align:left;line-height:1.7"><span style="color:var(--ok,#1b7a3a)">✓ ${c.filter(m=>m==='p').length} حاضرة</span><br><span style="color:var(--bad,#b3261e)">✗ ${c.filter(m=>m==='a').length} غايبة</span></span></div></div>`});
 }
 return h;
}
A.attco=el=>{S.ui.att.cohort=el.dataset.v;render()};
A.attsh=el=>{S.ui.att.shift=el.dataset.v;render()};
A.attday=el=>{S.ui.att.date=el.dataset.v;render()};
C.attdate=el=>{if(el.value){S.ui.att.date=el.value;render()}};
function openSession(subId,cohortId){S.ui.att.sf=null;
 const U=S.ui.att;
 const bid=U.branch&&!curBr()?attBr():attBr();
 let s=live(S.sessions).find(x=>x.cohortId===cohortId&&x.date===U.date&&x.subjectId===subId&&x.shift===U.shift&&(x.branchId||bid)===bid);
 if(!s){const id='t'+uid();s=S.sessions[id]={id,cohortId,subjectId:subId,branchId:bid,date:U.date,shift:U.shift,year:cfgS().year,marks:{},extraIds:[],createdAt:Date.now()}}
 U.session=s.id;U.only=false;render();window.scrollTo(0,0);
}
A.opensess=el=>openSession(el.dataset.s,S.ui.att.cohort);
A.openoth=()=>{const v=$('#oth').value;if(v)openSession(v,S.ui.att.cohort)};
A.resume=el=>{const s=S.sessions[el.dataset.id];S.ui.att.branch=s.branchId;S.ui.att.date=s.date;S.ui.att.shift=s.shift;S.ui.att.cohort=s.cohortId;S.ui.att.session=s.id;render();window.scrollTo(0,0)};
function sessionStudents(s){
 const sb=subj(s.subjectId),sf=S.ui.att.sf||s.shift;
 return live(S.students).filter(st=>(!s.branchId||st.branchId===s.branchId||(s.marks&&s.marks[st.id]))&&((s.extraIds||[]).includes(st.id)||(((s.marks&&s.marks[st.id])||eligible(st,sb))&&shMatch(st,sf)))).sort(byName);
}
const effMark=(s,st)=>isExcused(st.id,s.date)?'x':(((s.marks||{})[st.id]==='x')?undefined:(s.marks||{})[st.id]);
function vSession(s){
 const sb=subj(s.subjectId)||{name:'—'},co=cohortOf(s.cohortId)||{name:''},L=sessionStudents(s),m=s.marks||{},c=cfgS();
 const cnt={p:0,l1:0,l2:0,a:0,x:0,none:0};L.forEach(st=>{const k=effMark(s,st);if(k)cnt[k]++;else cnt.none++});
 let h=`<div class="row" style="margin-bottom:6px"><button class="btn sm" data-a="endsess">→ رجوع</button><div class="grow"><div class="b">${esc(sb.name)}</div><div class="xs mute">${esc(co.name)} • ${DAYS[dow(s.date)]} ${fmtD(s.date)} • ${s.shift==='pm'?'مسائي':'صباحي'}</div></div></div>`;
 h+=roNote();
 h+=`<div class="card"><div class="row sp wrap"><span class="badge ok">حاضرة ${cnt.p}</span><span class="badge warn">متأخرة ${cnt.l1+cnt.l2}</span><span class="badge bad">غايبة ${cnt.a}</span><span class="badge pri">معتذرة ${cnt.x}</span><span class="badge">لم تُسجل ${cnt.none}</span></div>
 ${S.ro?'':`<button class="btn pri blk" data-a="allp" style="margin-top:8px">✓ الكل حاضرة</button><details style="margin-top:8px"><summary class="sm mute" style="cursor:pointer">خيارات تانية</summary><div class="row wrap" style="margin-top:8px"><button class="btn sm" data-a="onlynone">${S.ui.att.only?'عرض الكل':'اللي لم تُسجل بس'}</button><button class="btn sm" data-a="addother">＋ طالبة أخرى</button><button class="btn sm" data-a="absmsgs">📩 رسايل الغايبات</button><button class="btn sm danger" data-a="clrsess">مسح</button></div></details>`}
 <details style="margin-top:6px"><summary class="xs mute" style="cursor:pointer">معنى العلامات</summary><div class="xs mute" style="margin-top:4px">✓ حاضرة • ⏱ تأخير أكتر من ${c.late1} دقيقة (يتحسب ${c.pen1} غياب) • ⏱⏱ أكتر من ${c.late2} دقيقة (يتحسب ${c.pen2}) • ✗ غايبة • ع معتذرة (تلقائي من صفحة الاعتذارات)</div></details></div>`;
 {const sf=S.ui.att.sf||s.shift;h+=`<div class="chips">${[['all','الكل'],['am','☀️ صباحي'],['pm','🌙 مسائي']].map(([k,l])=>`<button class="chip ${sf===k?'on':''}" data-a="sf" data-v="${k}">${l}</button>`).join('')}</div>`}
 {const hid=Object.keys(s.marks||{}).filter(id=>S.students[id]&&!S.students[id].deleted&&!L.some(x=>x.id===id)).length;if(hid)h+=`<div class="xs mute" style="margin:4px 2px">فيه ${hid} طالبة متسجلة في فترة تانية — اضغطي «الكل» عشان تشوفيهم.</div>`}
 const shown=S.ui.att.only?L.filter(st=>!effMark(s,st)):L;
 h+='<div class="card" style="padding:4px 12px">';
 if(!shown.length)h+='<div class="empty">'+(L.length?'كله اتسجل 👌':'مفيش طالبات مسجلات في المادة دي بالشعبة دي. ضيفي من «＋ طالبة أخرى» أو راجعي تسجيل المواد.')+'</div>';
 shown.forEach(st=>{
  const at=att(st.id,s.subjectId),exc=isExcused(st.id,s.date);
  h+=`<div class="srow att"><div class="grow"><div class="b sm nmr" style="line-height:1.3">${cdb(st)}${esc(st.name)}</div><div class="xs">${(st.extra||[]).includes(s.subjectId)?'<span class="badge warn">متراكمة</span> ':''}<span class="badge">${(st.shift||'am')==='split'?'مقسمة':st.shift==='pm'?'مسائي':'صباحي'}</span> ${at.pen>0?`<span class="badge ${at.over?'bad':at.warn?'warn':''}">غياب ${at.pen}/${at.lim}</span>`:''}</div></div>${exc?'<div class="circs"><span class="badge pri" style="padding:8px 12px">ع معتذرة</span></div>':`<div class="circs">${CODES.filter(c=>c[0]!=='x').map(([k,t])=>`<button class="circ c-${k} ${m[st.id]===k?'on':''}" data-a="mk" data-s="${st.id}" data-k="${k}" ${S.ro?'disabled':''}>${t}</button>`).join('')}</div>`}</div>`;
 });
 return h+'</div>';
}
A.mk=el=>{
 const s=S.sessions[S.ui.att.session];if(!s)return;
 s.marks=s.marks||{};const sid=el.dataset.s,k=el.dataset.k;
 if(s.marks[sid]===k)delete s.marks[sid];else s.marks[sid]=k;
 mark('sessions/'+s.id);bump();render();
};
A.allp=()=>{
 const s=S.sessions[S.ui.att.session];s.marks=s.marks||{};
 sessionStudents(s).forEach(st=>{if(!s.marks[st.id]&&!isExcused(st.id,s.date))s.marks[st.id]='p'});
 mark('sessions/'+s.id);bump();render();
};
A.sf=el=>{S.ui.att.sf=el.dataset.v;render()};
A.onlynone=()=>{S.ui.att.only=!S.ui.att.only;render()};
A.clrsess=async()=>{
 if(!await ask('تمسحي كل علامات الجلسة دي؟','مسح',true))return;
 const s=S.sessions[S.ui.att.session];s.marks={};mark('sessions/'+s.id);bump();render();
};
A.endsess=()=>{
 const U=S.ui.att,s=S.sessions[U.session];
 if(s&&!Object.keys(s.marks||{}).length&&!(s.extraIds||[]).length&&!S.dirty.has('sessions/'+s.id)){delete S.sessions[s.id]}
 U.session=null;bump();render();window.scrollTo(0,0);
};
A.addother=()=>{
 const s=S.sessions[S.ui.att.session],inL=new Set(sessionStudents(s).map(x=>x.id));
 const cand=live(S.students).filter(x=>x.status==='active'&&!inL.has(x.id)).sort(byName);
 openModal('إضافة طالبة للجلسة',`<input class="search" placeholder="🔍 ابحثي بالاسم" data-in="addq"><div id="addlist">${addList(cand,'')}</div>`);
 S._addCand=cand;
};
function addList(c,q){const L=q?c.filter(x=>x.name.includes(q)):c;return L.slice(0,40).map(x=>`<div class="srow tap" data-a="doadd" data-id="${x.id}" style="cursor:pointer"><div class="grow sm">${esc(x.name)}</div>${stBadges(x)}</div>`).join('')||'<div class="empty">مفيش نتايج.</div>'}
IN.addq=el=>{$('#addlist').innerHTML=addList(S._addCand||[],el.value.trim())};
A.doadd=el=>{
 const s=S.sessions[S.ui.att.session];s.extraIds=s.extraIds||[];if(!s.extraIds.includes(el.dataset.id))s.extraIds.push(el.dataset.id);
 mark('sessions/'+s.id);bump();closeModal();render();toast('اتضافت');
};
A.absmsgs=()=>{
 const s=S.sessions[S.ui.att.session],sb=subj(s.subjectId)||{name:''};
 const L=sessionStudents(s).filter(st=>s.marks[st.id]==='a');
 let h='<div class="sm mute">دوسي على كل واحدة تفتح واتساب برسالة «افتقدناكِ».</div>';
 if(!L.length)h+='<div class="empty">مفيش غايبات متسجلين.</div>';
 L.forEach(st=>{const u=waLink(st,fillTpl('miss',st,{subject:sb.name}));h+=`<div class="srow"><div class="grow sm">${esc(st.name)}</div>${u?`<a class="btn sm wa" href="${u}" target="_blank" rel="noopener">واتساب</a>`:'<span class="xs mute">مفيش رقم</span>'}</div>`});
 openModal('رسايل الغايبات',h);
};

/* ====== exams ====== */
function vExams(){
 const U=S.ui.ex,cos=S.cfg.cohorts.slice().sort((a,b)=>a.order-b.order);
 if(!U.cohort||!cohortOf(U.cohort))U.cohort=(cos[0]||{}).id;
 const subs=S.cfg.subjects.filter(s=>!s.deleted&&s.cohortId===U.cohort).sort((a,b)=>a.term-b.term);
 if(!U.subject||!subs.find(s=>s.id===U.subject))U.subject=(subs[0]||{}).id;
 let h=roNote();
 h+=`<div style="margin-bottom:6px">${cohSel(U.cohort,'exco')}</div>`;
 if(!subs.length)return h+'<div class="card empty">مفيش مواد للدفعة دي لسه — ضيفيها من الإعدادات.</div>';
 h+=`<select data-c="exsub">${subs.map(s=>`<option value="${s.id}" ${s.id===U.subject?'selected':''}>ترم ${s.term} — ${esc(s.name)}</option>`).join('')}</select>`;
 const sb=subj(U.subject),L0=live(S.students).filter(st=>eligible(st,sb)).sort(byName);
 const FL=[['all','الكل'],['pending','لسه'],['pass','ناجحة'],['fail','راسبة'],['resit','إعادة'],['noshow','غابت'],['absfail','سقطت بالغياب']];
 const cnt=k=>k==='all'?L0.length:L0.filter(st=>subStatus(st,sb)===k).length;
 h+=`<div class="chips" style="margin-top:8px">${FL.filter(([k])=>k==='all'||k===U.f||cnt(k)).map(([k,l])=>`<button class="chip ${(U.f||'all')===k?'on':''}" data-a="exf" data-v="${k}">${l} ${cnt(k)}</button>`).join('')}</div>`;
 h+=`<input class="search" placeholder="🔍 دوري بالاسم" value="${esc(U.q||'')}" data-in="exq">`;
 h+=`<div class="xs mute" style="margin:2px 2px 6px">حد النجاح ${cfgS().passMark} • التقييمات بدون نسبة نجاح</div>`;
 h+=`<div class="card" style="padding:6px 8px"><div class="xrow xh"><div class="nm"></div><span>تقييم 1</span><span>تقييم 2</span><span>نهائي</span><span>إعادة</span><span>غابت</span></div><div id="xlist">${xList()}</div></div>`;
 return h;
}
function xList(){
 const U=S.ui.ex,sb=subj(U.subject);if(!sb)return'';
 let L=live(S.students).filter(st=>eligible(st,sb)).sort(byName);
 if(U.f&&U.f!=='all')L=L.filter(st=>subStatus(st,sb)===U.f);
 const q=(U.q||'').trim();if(q)L=L.filter(st=>(st.name||'').includes(q));
 if(!L.length)return'<div class="empty">مفيش طالبات.</div>';
 let h='';
 L.forEach(st=>{
  const r=resOf(st,sb.id),at=att(st.id,sb.id),stc=subStatus(st,sb);
  const inp=(f)=>`<input class="num" type="number" inputmode="decimal" value="${hasV(r[f])?r[f]:''}" data-c="res" data-id="${st.id}" data-f="${f}" ${S.ro?'disabled':''}>`;
  h+=`<div class="xw"><div class="xrow"><div class="nm"><div class="b sm nmr" style="line-height:1.3">${cdb(st)}${esc(st.name)}${st.track==='half'?' <span class="badge warn">نص</span>':''}</div><div class="xs">${(st.extra||[]).includes(sb.id)?'<span class="badge warn">متراكمة</span> ':''}<span id="est_${st.id}">${exBadge(stc)}</span>${at.over?' <span class="xs mute">غياب '+at.pen+'/'+at.lim+'</span>':''}</div></div>${inp('q1')}${inp('q2')}${inp('final')}${inp('resit')}<input type="checkbox" data-c="noshow" data-id="${st.id}" ${r.noShow?'checked':''} ${S.ro?'disabled':''}></div>`;
  if(!S.ro||r.absOk||r.exc)h+=`<div class="row xs xex" style="flex-wrap:wrap;gap:4px">${r.exc==='pass'?'<span class="badge pri">⚖️ استثناء: اعتُبرت ناجحة</span> ':''}${r.absOk?'<span class="badge pri">⚖️ سماح بالغياب</span> ':''}${r.excWhy?'<span class="mute">'+esc(r.excWhy)+'</span> ':''}${S.ro?'':`<button class="btn sm" data-a="exexc" data-id="${st.id}">⚖️ ${(r.exc||r.absOk)?'تعديل الاستثناء':'استثناء'}</button>`}</div>`;
  h+='</div>';
 });
 return h;
}
A.exf=el=>{S.ui.ex.f=el.dataset.v;render()};
IN.exq=el=>{S.ui.ex.q=el.value;$('#xlist').innerHTML=xList()};
const exBadge=c=>`<span class="badge ${SS[c][1]}">${SS[c][0]}</span>`;
A.exco=el=>{S.ui.ex.cohort=el.dataset.v;S.ui.ex.subject=null;S.ui.ex.f='all';render()};
C.exsub=el=>{S.ui.ex.subject=el.value;S.ui.ex.f='all';render()};
C.res=el=>{
 const st=S.students[el.dataset.id],sb=subj(S.ui.ex.subject);
 st.results=st.results||{};const r=(st.results[sb.id]=st.results[sb.id]||{});
 r[el.dataset.f]=el.value===''?null:+el.value;
 mark('students/'+st.id);bump();
 const b=$('#est_'+st.id);if(b)b.innerHTML=exBadge(subStatus(st,sb));
};
C.noshow=el=>{
 const st=S.students[el.dataset.id],sb=subj(S.ui.ex.subject);
 st.results=st.results||{};const r=(st.results[sb.id]=st.results[sb.id]||{});r.noShow=el.checked;
 mark('students/'+st.id);bump();render();
};
A.exexc=el=>{
 const st=S.students[el.dataset.id],sb=subj(S.ui.ex.subject),r=resOf(st,sb.id),at=att(st.id,sb.id);
 openModal('استثناء — '+esc(st.name.split(' ').slice(0,2).join(' ')),`<div class="xs mute" style="margin-bottom:6px">${esc(sb.name)} • غياب ${at.pen} من ${at.lim}</div><label class="row" style="padding:6px 0"><input type="checkbox" id="xe_a" ${r.absOk?'checked':''}> <span class="sm">سماح بالنتيجة رغم تجاوز حد الغياب (مسقطتش بالغياب)</span></label><label class="row" style="padding:6px 0"><input type="checkbox" id="xe_p" ${r.exc==='pass'?'checked':''}> <span class="sm">اعتبار المادة <b>ناجحة</b> (استثناء إداري)</span></label><label class="f">تعليق / تفاصيل الاستثناء</label><textarea id="xe_w" rows="3" placeholder="اكتبي تفاصيل الاستثناء وسببه…">${esc(r.excWhy||'')}</textarea><div class="row" style="margin-top:10px"><button class="btn pri grow" data-a="exexcok" data-id="${st.id}">حفظ</button><button class="btn" data-a="close">إلغاء</button></div>`);
};
A.exexcok=el=>{
 const st=S.students[el.dataset.id],sb=subj(S.ui.ex.subject);st.results=st.results||{};const r=(st.results[sb.id]=st.results[sb.id]||{});
 r.absOk=$('#xe_a').checked;r.exc=$('#xe_p').checked?'pass':null;r.excWhy=$('#xe_w').value.trim();
 mark('students/'+st.id);bump();closeModal();render();toast('اتسجل الاستثناء ✓');
};
C.absok=el=>{
 const st=S.students[el.dataset.id],sb=subj(S.ui.ex.subject);
 st.results=st.results||{};const r=(st.results[sb.id]=st.results[sb.id]||{});r.absOk=el.checked;
 mark('students/'+st.id);bump();render();
};

/* ====== fees ====== */
function vFees(){
 const U=S.ui.fee,key=termKey(),cos=S.cfg.cohorts.slice().sort((a,b)=>a.order-b.order);
 let L=live(S.students).filter(s=>s.status==='active');
 if(U.c!=='all')L=L.filter(s=>s.cohortId===U.c);
 let due=0,paid=0,cnt={paid:0,part:0,unpaid:0,exempt:0};
 L.forEach(s=>{const d=feeDue(s,key);due+=d;paid+=Math.min(feePaid(s,key),d);cnt[feeState(s,key)]++});
 const F=U.f==='all'?L:L.filter(s=>feeState(s,key)===U.f);
 F.sort(byName);
 let h=roNote();
 h+=`<div class="grid2"><div class="kpi"><div class="n">${money(paid)}</div><div class="l">محصّل من ${money(due)}</div></div><div class="kpi"><div class="n">${money(due-paid)}</div><div class="l">متبقي (ترم ${cfgS().term})</div></div></div>`;
 h+=`<div class="chips" style="margin-top:10px">${[['all','الكل',L.length],['unpaid','لم تدفع',cnt.unpaid],['part','جزئي',cnt.part],['paid','مدفوعة',cnt.paid],['exempt','معفية',cnt.exempt]].map(([k,l,n])=>`<button class="chip ${U.f===k?'on':''}" data-a="ff" data-v="${k}">${l} ${n}</button>`).join('')}</div>`;
 h+=`<select data-c="fc2" style="margin-bottom:8px"><option value="all">كل الدفعات</option>${cos.map(c=>`<option value="${c.id}" ${U.c===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select>`;
 if(!F.length)h+='<div class="empty">مفيش طالبات بالفلتر ده.</div>';
 F.forEach(s=>{
  const d=feeDue(s,key),p=feePaid(s,key),stt=feeState(s,key),rem=Math.max(0,d-p);
  const u=stt==='unpaid'||stt==='part'?waLink(s,fillTpl('fee',s,{remaining:money(rem)})):'';
  h+=`<div class="card"><div class="row sp"><div class="grow tap" data-a="prof" data-id="${s.id}" style="cursor:pointer"><div class="b sm">${esc(s.name)}</div><div class="xs mute">${esc((cohortOf(s.cohortId)||{}).name||'')} ${s.track==='half'?'• نص المصاريف':''}</div></div><span class="badge ${FS[stt][1]}">${FS[stt][0]}</span></div>
  ${stt==='exempt'?'':`<div style="margin:6px 0">${stack([{n:Math.min(p,d),c:'g'},{n:rem,c:'m'}])}<div class="xs mute" style="margin-top:3px">${money(p)} من ${money(d)}${rem?' — متبقي '+money(rem):''}</div></div>`}
  <div class="row wrap">${!S.ro&&stt!=='exempt'&&stt!=='paid'?`<button class="btn sm pri" data-a="addpay" data-id="${s.id}">＋ دفعة</button>`:''}${u?`<a class="btn sm wa" href="${u}" target="_blank" rel="noopener">تذكير واتساب</a>`:''}</div></div>`;
 });
 return h;
}
A.ff=el=>{S.ui.fee.f=el.dataset.v;render()};
C.fc2=el=>{S.ui.fee.c=el.value;render()};

/* ====== skills ====== */
function vSkills(){
 const U=S.ui.sk,cos=S.cfg.cohorts.slice().sort((a,b)=>a.order-b.order);
 let L=live(S.students).filter(s=>s.status==='active');
 if(U.c!=='all')L=L.filter(s=>s.cohortId===U.c);
 if(U.q)L=L.filter(s=>s.name.includes(U.q)||(s.interests||'').includes(U.q)||(s.job||'').includes(U.q));
 if(U.skill)L=L.filter(s=>(s.skills||[]).some(x=>x.skillId===U.skill&&(U.level==='all'||x.level===U.level)));
 else if(U.level!=='all')L=L.filter(s=>(s.skills||[]).some(x=>x.level===U.level));
 L.sort(byName);
 let h=back('المهارات')+roNote();
 if(!S.ro)h+='<button class="btn pri blk" data-a="saopen" style="margin-bottom:8px">➕ إضافة مهارة لطالبات</button>';
 h+=`<div class="card"><label class="f" style="margin-top:0">مهارة</label><select data-c="skf" data-k="skill"><option value="">أي مهارة</option>${S.cfg.skills.map(k=>`<option value="${k.id}" ${U.skill===k.id?'selected':''}>${esc(k.cat)} — ${esc(k.name)}</option>`).join('')}</select>
 <div class="chips" style="margin-top:8px">${[['all','الكل'],['have','موجودة'],['potential','بوتنشال']].map(([k,l])=>`<button class="chip ${U.level===k?'on':''}" data-a="skl" data-v="${k}">${l}</button>`).join('')}</div>
 <div class="grid2"><select data-c="skf" data-k="c"><option value="all">كل الدفعات</option>${cos.map(c=>`<option value="${c.id}" ${U.c===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select><input placeholder="بحث (اسم/اهتمام/شغل)" value="${esc(U.q)}" data-c="skf" data-k="q"></div></div>`;
 h+=`<div class="sm mute" style="margin:0 2px 6px">${L.length} طالبة</div>`;
 L.slice(0,120).forEach(s=>{
  const r=stAttRate(s);let fs=[],fsn=0;Object.values(s.results||{}).forEach(x=>{if(hasV(x.final)){fs.push(+x.final)}});
  const avg=fs.length?Math.round(fs.reduce((a,b)=>a+b,0)/fs.length):null;
  h+=`<div class="card tap" data-a="prof" data-id="${s.id}"><div class="row sp"><div class="b sm">${esc(s.name)}</div><span class="xs mute">${r!=null?'حضور '+pct(r):''}${avg!=null?' • متوسط '+avg:''}</span></div><div style="margin-top:4px">${stBadges(s)}</div><div style="margin-top:4px">${(s.skills||[]).map(x=>{const k=S.cfg.skills.find(z=>z.id===x.skillId);return k?`<span class="badge ${x.level==='potential'?'warn':'ok'}">${esc(k.name)}</span> `:''}).join('')||'<span class="xs mute">لسه من غير مهارات متسجلة</span>'}</div>${s.interests?`<div class="xs mute" style="margin-top:4px">من الفورم: ${esc(s.interests)}</div>`:''}</div>`;
 });
 if(!L.length)h+='<div class="empty">مفيش نتايج.</div>';
 /* discovery */
 const cand=live(S.students).filter(s=>s.status==='active'&&!(s.skills||[]).length).map(s=>({s,r:stAttRate(s)})).filter(x=>x.r!=null&&x.r>=.9).sort((a,b)=>b.r-a.r).slice(0,8);
 if(cand.length&&!U.skill&&!U.q)h+='<h2>🔎 للاكتشاف: حضورهم عالي وملهمش مهارات متسجلة</h2><div class="card">'+cand.map(x=>`<div class="srow tap" data-a="prof" data-id="${x.s.id}" style="cursor:pointer"><div class="grow sm">${esc(x.s.name)}</div><span class="badge ok">${pct(x.r)}</span></div>`).join('')+'</div>';
 return h;
}

/* إضافة مهارة لأكتر من طالبة */
const SA=()=>S.ui.sa||(S.ui.sa={skill:'',level:'have',note:'',q:'',c:'all',sel:{}});
function saList(){
 const U=SA();let L=live(S.students).filter(s=>s.status==='active');
 if(U.c!=='all')L=L.filter(s=>s.cohortId===U.c);
 const q=(U.q||'').trim();if(q)L=L.filter(s=>(s.name||'').includes(q)||(s.code||'').includes(q));
 L.sort(byName);
 return {L,html:L.slice(0,250).map(s=>{const has=(s.skills||[]).find(x=>x.skillId===U.skill);return`<label class="srow" style="cursor:pointer"><input type="checkbox" data-c="sach" data-id="${s.id}" ${U.sel[s.id]?'checked':''}><div class="grow sm nmr" style="margin-inline-start:8px">${cdb(s)}${esc(s.name)}</div>${has?`<span class="badge ${has.level==='potential'?'warn':'ok'}">${has.level==='potential'?'بوتنشال':'عندها'}</span>`:''}</label>`}).join('')||'<div class="empty">مفيش طالبات.</div>'};
}
function saCount(){const n=Object.values(SA().sel).filter(Boolean).length;const b=$('#sa_n');if(b)b.textContent='إضافة المهارة لـ '+n+' طالبة';const x=$('#sa_ok');if(x)x.disabled=!n}
function saOpen(pre){
 const U=SA(),cos=S.cfg.cohorts.slice().sort((a,b)=>a.order-b.order);
 if(pre)U.skill=pre;if(!U.skill||!S.cfg.skills.find(k=>k.id===U.skill))U.skill=(S.cfg.skills[0]||{}).id||'';
 const sl=saList();
 openModal('إضافة مهارة لطالبات',`<label class="f" style="margin-top:0">المهارة</label><select data-c="sask">${S.cfg.skills.map(k=>`<option value="${k.id}" ${U.skill===k.id?'selected':''}>${esc(k.cat)} — ${esc(k.name)}</option>`).join('')}</select>
 <div class="grid2" style="margin-top:6px"><select data-c="sasl"><option value="have" ${U.level==='have'?'selected':''}>موجودة</option><option value="potential" ${U.level==='potential'?'selected':''}>بوتنشال</option></select><input id="sa_note" placeholder="ملاحظة (اختياري)" value="${esc(U.note||'')}" data-in="sanote"></div>
 <input class="search" style="margin-top:8px" placeholder="🔍 دوري بالاسم أو الكود" value="${esc(U.q||'')}" data-in="saq">
 <div style="margin-top:4px">${cohSel(U.c,'saco',true)}</div>
 <div class="row sp" style="margin-bottom:4px"><button class="btn sm" data-a="saall">اختاري كل المعروضة</button><button class="btn sm" data-a="saclr">إلغاء الاختيار</button></div>
 <div class="card" style="padding:4px 12px;max-height:38vh;overflow:auto" id="salist">${sl.html}</div>
 <button class="btn pri blk" id="sa_ok" data-a="saok" style="margin-top:8px"><span id="sa_n"></span></button>`);
 saCount();
}
A.saopen=el=>{if(S.ro)return;S.ui.sa=null;saOpen(S.ui.sk&&S.ui.sk.skill||'')};
C.sask=el=>{SA().skill=el.value;$('#salist').innerHTML=saList().html};
C.sasl=el=>{SA().level=el.value};
IN.sanote=el=>{SA().note=el.value};
IN.saq=el=>{SA().q=el.value;$('#salist').innerHTML=saList().html;saCount()};
A.saco=el=>{SA().c=el.dataset.v;saOpen()};
C.sach=el=>{SA().sel[el.dataset.id]=el.checked;saCount()};
A.saall=()=>{const U=SA();saList().L.slice(0,250).forEach(s=>U.sel[s.id]=true);$('#salist').innerHTML=saList().html;saCount()};
A.saclr=()=>{SA().sel={};$('#salist').innerHTML=saList().html;saCount()};
A.saok=()=>{
 const U=SA(),ids=Object.keys(U.sel).filter(i=>U.sel[i]&&S.students[i]);if(!ids.length||!U.skill)return;
 ids.forEach(i=>{const st=S.students[i];st.skills=(st.skills||[]).filter(x=>x.skillId!==U.skill);st.skills.push({skillId:U.skill,level:U.level,note:(U.note||'').trim(),src:'me',date:today()});mark('students/'+i)});
 bump();S.ui.sa=null;closeModal();render();toast('اتضافت المهارة لـ '+ids.length+' طالبة ✓');
};
C.skf=el=>{S.ui.sk[el.dataset.k]=el.value;render()};
A.skl=el=>{S.ui.sk.level=el.dataset.v;render()};
