
const navWrap=(nav,body,cur)=>{const o=!!S.ui.nvo;return `<button class="chip ${o?'on':''}" data-a="nvt" style="margin-bottom:8px">${o?'✕ إخفاء القايمة':'☰ '+esc(cur||'القايمة')+' — تغيير'}</button>`+(o?`<div class="rpl">${nav}<div class="rpc">${body}</div></div>`:body)};
A.nvt=()=>{S.ui.nvo=!S.ui.nvo;render()};
/* ====== التحليلات (تصنيفات على اليمين زي التقارير) ====== */
const ANS=[
 ['نظرة عامة',[['ov','🏠','ملخص']]],
 ['الطالبات',[['demo','👥','ديموغرافيا'],['enr','🎓','الالتحاق والدفعات'],['sk','🌟','المهارات']]],
 ['الدراسة',[['att','📅','الحضور'],['sub','📚','المواد والامتحانات'],['rel','🔗','علاقات وتقاطعات']]],
 ['المتابعة',[['ret','🚪','الاستمرارية والانسحاب'],['risk','⚠','تحت الخطر'],['fee','💰','المصاريف']]],
 ['التاريخ',[['hist','🕘','مقارنة السنين']]]];
const AN=()=>S.ui.an??={sec:'ov',co:'all',dim:'att',sh:'all'};
A.ansec=el=>{S.ui.nvo=false;AN().sec=el.dataset.v;render();window.scrollTo(0,0)};
A.anco=el=>{AN().co=el.dataset.v;render()};
A.andim=el=>{AN().dim=el.dataset.v;render()};
const AGEB=[['أقل من 18',0,17],['18 – 24',18,24],['25 – 34',25,34],['35 – 44',35,44],['45 فأكتر',45,200]];
const ageBand=st=>{const a=ageOf(st.dob);if(a==null)return'غير معروف';const b=AGEB.find(x=>a>=x[1]&&a<=x[2]);return b?b[0]:'غير معروف'};
const shLbl=s=>s==='pm'?'مسائي':s==='split'?'مقسمة':'صباحي';
const SOCIAL=st=>st.spouse?'متزوجة':'غير محدد';
function anBars(entries,opt){
 opt=opt||{};const mx=opt.max||Math.max(1,...entries.map(e=>e[1]));
 if(!entries.length)return'<div class="sm mute">مفيش بيانات كفاية.</div>';
 return entries.map(([k,v,x])=>`<div class="row" style="margin-bottom:6px"><span class="sm" style="width:${opt.w||96}px;flex:none">${esc(k)}</span><div class="grow">${stack([{n:v,c:opt.c||'p'},{n:mx-v,c:'m'}])}</div><span class="sm b" style="min-width:${opt.vw||30}px;text-align:end">${opt.fmt?opt.fmt(v):v}${x==='%'?'%':x?`<span class="xs mute"> ${esc(x)}</span>`:''}</span></div>`).join('');
}
const cnt=(L,f)=>{const m={};L.forEach(s=>{const k=f(s);if(k==null||k==='')return;m[k]=(m[k]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1])};
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
function anMetrics(st){
 const subs=mySubjects(st),c={pass:0,fail:0,resit:0,absfail:0,pending:0,noshow:0};
 subs.forEach(sb=>c[subStatus(st,sb)]++);
 const dec=subs.length-c.pending,bad=c.fail+c.absfail+c.noshow;
 return{rate:stAttRate(st),c,n:subs.length,dec,pr:dec?c.pass/dec:null,bad,fin:avg(subs.map(sb=>{const r=resOf(st,sb.id);return hasV(r.final)?+r.final:null}).filter(x=>x!=null))};
}
const anCardT=(t,b)=>`<h2>${t}</h2><div class="card">${b}</div>`;
function anPeople(L,f){return L.map(s=>`<div class="srow" data-a="prof" data-id="${s.id}" style="cursor:pointer"><div class="grow"><div class="b sm">${cdb(s)}${esc(s.name)}</div><div class="xs mute">${esc((cohortOf(s.cohortId)||{}).name||'')} • ${shLbl(s.shift)}</div></div>${f?`<span class="sm">${f(s)}</span>`:''}</div>`).join('')}
function vAnalytics(){
 const U=AN(),all=live(S.students),cos=S.cfg.cohorts.slice().sort((a,b)=>a.order-b.order);
 const inCo=s=>U.co==='all'||s.cohortId===U.co;
 const pop=all.filter(inCo),act=pop.filter(s=>s.status==='active'),drop=pop.filter(s=>s.status==='dropped'),grad=pop.filter(s=>s.status==='graduated');
 const key=termKey();
 const nav=`<div class="rpn">${ANS.map(([g,L])=>`<div class="xs mute" style="margin-top:6px">${g}</div>`+L.map(r=>`<button class="chip ${U.sec===r[0]?'on':''}" data-a="ansec" data-v="${r[0]}">${r[1]} ${r[2]}</button>`).join('')).join('')}</div>`;
 let h='';
 if(!all.length){h=`<div class="card"><div class="b">أهلًا بيكِ 🤍</div><div class="sm mute" style="margin-top:4px">التحليلات هتظهر لما تضيفي طالبات وتسجلي حضور ونتايج. ابدئي من تبويب «الطالبات».</div></div>`;return h}
 const coBar=['demo','enr','att','sub','rel','ret','risk','fee','sk'].includes(U.sec)?`<div style="margin-bottom:8px">${cohSel(U.co,'anco',true)}</div>`:'';
 const M=new Map();const mt=s=>{if(!M.has(s.id))M.set(s.id,anMetrics(s));return M.get(s.id)};
 const sec=U.sec;
 if(sec==='ov'){
  const rs=act.map(s=>mt(s).rate).filter(x=>x!=null),prs=act.map(s=>mt(s).pr).filter(x=>x!=null);let due=0,paid=0;act.forEach(s=>{due+=feeDue(s,key);paid+=Math.min(feePaid(s,key),feeDue(s,key))});
  h+=`<div class="grid2"><div class="kpi"><div class="n">${act.length}</div><div class="l">نشطات</div></div><div class="kpi"><div class="n">${drop.length}</div><div class="l">منسحبات${grad.length?' • متخرجات '+grad.length:''}</div></div><div class="kpi"><div class="n">${pct(avg(rs))}</div><div class="l">متوسط الحضور</div></div><div class="kpi"><div class="n">${pct(avg(prs))}</div><div class="l">متوسط النجاح (فيما اتصحح)</div></div><div class="kpi"><div class="n">${due?pct(paid/due):'—'}</div><div class="l">تحصيل ترم ${cfgS().term}</div></div><div class="kpi"><div class="n">${carryCount()}</div><div class="l">مواد متراكمة</div></div></div>`;
  h+=anCardT('الدفعات',cos.map(c=>{const a=all.filter(s=>s.cohortId===c.id&&s.status==='active'),d=all.filter(s=>s.cohortId===c.id&&s.status==='dropped');const r=avg(a.map(s=>mt(s).rate).filter(x=>x!=null));return`<div style="margin-bottom:10px"><div class="row sp"><span class="b">${esc(c.name)}</span><span class="sm mute">${a.length} نشطة • ${d.length} منسحبة • حضور ${pct(r)}</span></div>${stack([{n:a.length,c:'p'},{n:d.length,c:'r'}])}</div>`}).join(''));
  const mo=new Date().getMonth()+1,bd=act.filter(s=>s.dob&&+s.dob.split('-')[1]===mo).sort((a,b)=>+a.dob.split('-')[2]-+b.dob.split('-')[2]);
  if(bd.length)h+='<h2>🎂 أعياد ميلاد الشهر</h2><div class="card">'+bd.map(s=>`<div class="row sp srow"><span class="sm">${esc(s.name)}</span><span class="sm mute">${+s.dob.split('-')[2]}/${mo} • هتكمل ${ageOf(s.dob)+1}</span></div>`).join('')+'</div>';
  h+=`<div class="card tap" data-a="ansec" data-v="risk"><div class="row sp"><div><div class="b">⚠ تحت الخطر</div><div class="xs mute">قربت على حد الغياب أو منقطعة</div></div><span class="sm">‹</span></div></div>`;
 }
 else if(sec==='demo'){
  h+=coBar;
  const gv=cnt(act,s=>s.gov||'غير مسجل');
  h+=anCardT('المحافظات',anBars(gv.slice(0,10)));
  const cg=cnt(act.filter(s=>s.gov==='القاهرة'||s.gov==='الجيزة'&&s.area),s=>s.area?s.gov+' – '+s.area:null).slice(0,8);
  if(cg.length)h+=anCardT('أكتر مناطق (القاهرة / الجيزة)',anBars(cg,{w:130}));
  h+=anCardT('الفئات العمرية',anBars([...AGEB.map(b=>[b[0],act.filter(s=>ageBand(s)===b[0]).length]),['غير معروف',act.filter(s=>ageBand(s)==='غير معروف').length]].filter(x=>x[1]),{c:'g'})+`<div class="xs mute">متوسط السن ${(()=>{const a=avg(act.map(s=>ageOf(s.dob)).filter(x=>x!=null));return a==null?'—':Math.round(a)+' سنة'})()}</div>`);
  h+=anCardT('المؤهل الدراسي',anBars(cnt(act,s=>s.qual||'غير مسجل'),{w:140}));
  h+=anCardT('الحالة الاجتماعية والشغل',anBars([['متزوجة',act.filter(s=>s.spouse).length],['شغالة / ليها وظيفة',act.filter(s=>s.job).length],['سبق لها علم شرعي',act.filter(s=>s.prevStudy==='نعم').length]],{w:140}));
  h+=anCardT('الفترة ونظام الدراسة',anBars([...cnt(act,s=>shLbl(s.shift)),...cnt(act,s=>s.track==='half'?'نص سنة':'سنة كاملة')],{w:110}));
  h+=`<div class="xs mute" style="margin-top:6px">اكتمال البيانات الشخصية في المتوسط: ${pct(avg(act.map(intakePct)))}</div>`;
 }
 else if(sec==='enr'){
  h+=coBar;
  h+=anCardT('سنة الالتحاق',anBars(cnt(pop,s=>s.startYear||'غير مسجل').sort((a,b)=>String(b[0]).localeCompare(String(a[0]))),{c:'g'}));
  h+=anCardT('الدفعة × الفترة',cos.filter(c=>U.co==='all'||U.co===c.id).map(c=>{const a=act.filter(s=>s.cohortId===c.id);return`<div class="row sp srow"><span class="b sm">${esc(c.name)}</span><span class="sm mute">☀️ ${a.filter(s=>s.shift==='am').length} • 🌙 ${a.filter(s=>s.shift==='pm').length}${a.some(s=>s.shift==='split')?' • 🔀 '+a.filter(s=>s.shift==='split').length:''} • نص سنة ${a.filter(s=>s.track==='half').length}</span></div>`}).join(''));
  const ys=cnt(pop,s=>s.createdAt?new Date(s.createdAt).toISOString().slice(0,7):null).sort((a,b)=>a[0].localeCompare(b[0])).slice(-8);
  if(ys.length)h+=anCardT('التسجيلات حسب الشهر',anBars(ys,{c:'g'}));
  h+=anCardT('الحالة',stack([{n:act.length,c:'g'},{n:grad.length,c:'p'},{n:drop.length,c:'r'}])+legend([{l:'نشطة',n:act.length,c:'g'},{l:'متخرجة',n:grad.length,c:'p'},{l:'منسحبة',n:drop.length,c:'r'}]));
 }
 else if(sec==='sk'){
  h+=coBar;
  const sk={};act.forEach(s=>(s.skills||[]).forEach(x=>{(sk[x.skillId]??={have:0,pot:0})[x.level==='potential'?'pot':'have']++}));
  const ske=Object.entries(sk).map(([id,v])=>({k:S.cfg.skills.find(z=>z.id===id),v})).filter(x=>x.k).sort((a,b)=>(b.v.have+b.v.pot)-(a.v.have+a.v.pot));
  h+=ske.length?anCardT('المهارات (الأكتر شيوعًا)',ske.slice(0,15).map(x=>`<div class="row sp srow"><span class="sm">${esc(x.k.cat)} — ${esc(x.k.name)}</span><span class="sm"><span class="badge ok">موجودة ${x.v.have}</span> <span class="badge warn">بوتنشال ${x.v.pot}</span></span></div>`).join('')):'<div class="empty">لسه مفيش مهارات متسجلة.</div>';
  h+=`<div class="xs mute" style="margin-top:6px">طالبات ليهم مهارة على الأقل: ${act.filter(s=>(s.skills||[]).length).length} من ${act.length}</div>`;
 }
 else if(sec==='att'){
  h+=coBar;
  const rate=s=>mt(s).rate;
  h+=anCardT('متوسط الحضور حسب الدفعة والفترة',cos.filter(c=>U.co==='all'||U.co===c.id).map(c=>['am','pm'].map(sh=>{const a=act.filter(s=>s.cohortId===c.id&&(s.shift===sh||s.shift==='split')),r=avg(a.map(rate).filter(x=>x!=null));return r==null?'':`<div class="row sp srow"><span class="sm">${esc(c.name)} — ${shLbl(sh)}</span><span class="sm b">${pct(r)} <span class="xs mute">(${a.length})</span></span></div>`}).join('')).join('')||'<div class="sm mute">مفيش حضور متسجل.</div>');
  const bands=[['90% فأكتر',.9,2],['75 – 89%',.75,.9],['60 – 74%',.6,.75],['أقل من 60%',-1,.6]].map(([l,a,b])=>[l,act.filter(s=>{const r=rate(s);return r!=null&&r>=a&&r<b}).length]);
  h+=anCardT('توزيع الطالبات حسب الحضور',anBars(bands,{c:'g'}));
  const subs=S.cfg.subjects.filter(s=>!s.deleted&&(U.co==='all'||s.cohortId===U.co)),sr=subs.map(sb=>{const el=act.filter(s=>eligible(s,sb)),r=avg(el.map(s=>att(s.id,sb.id).rate).filter(x=>x!=null));return r==null?null:[sb.name,Math.round(r*100),'%']}).filter(Boolean).sort((a,b)=>a[1]-b[1]);
  if(sr.length)h+=anCardT('الحضور حسب المادة (الأقل أولًا)',anBars(sr,{w:120,c:'y',vw:44,max:100}));
  const ses=live(S.sessions).filter(x=>(x.year||cfgS().year)===cfgS().year&&(U.co==='all'||x.cohortId===U.co)&&Object.keys(x.marks||{}).length);
  const DN=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],byD={},byM={};
  ses.forEach(x=>{const v=Object.values(x.marks),p=v.filter(m=>m==='p').length,t=v.filter(m=>m!=='x').length;if(!t)return;const d=DN[new Date(x.date+'T12:00:00').getDay()],m=x.date.slice(0,7);(byD[d]??=[0,0]);byD[d][0]+=p;byD[d][1]+=t;(byM[m]??=[0,0]);byM[m][0]+=p;byM[m][1]+=t});
  const pr=o=>Object.entries(o).map(([k,v])=>[k,Math.round(v[0]/v[1]*100),'%']);
  if(Object.keys(byD).length)h+=anCardT('الحضور حسب اليوم',anBars(pr(byD),{c:'g',vw:44,max:100}));
  if(Object.keys(byM).length)h+=anCardT('اتجاه الحضور بالشهر',anBars(pr(byM).sort((a,b)=>a[0].localeCompare(b[0])),{c:'g',vw:44,max:100}));
  h+=anCardT('أقل 8 طالبات حضورًا',anPeople(act.filter(s=>rate(s)!=null).sort((a,b)=>rate(a)-rate(b)).slice(0,8),s=>`<b>${pct(rate(s))}</b>`)||'<div class="sm mute">—</div>');
 }
 else if(sec==='sub'){
  h+=coBar;
  const subs=S.cfg.subjects.filter(s=>!s.deleted&&(U.co==='all'||s.cohortId===U.co)),rows=[];
  subs.forEach(sb=>{const el=act.filter(s=>eligible(s,sb));if(!el.length)return;const c={pass:0,fail:0,resit:0,absfail:0,pending:0,noshow:0};el.forEach(s=>c[subStatus(s,sb)]++);const dec=el.length-c.pending,fin=el.map(s=>resOf(s,sb.id).final).filter(hasV).map(Number);rows.push({sb,el,c,dec,pr:dec?c.pass/dec:null,avg:avg(fin)})});
  const hard=rows.filter(r=>r.pr!=null).sort((a,b)=>a.pr-b.pr);
  if(hard.length)h+=anCardT('نسبة النجاح (الأصعب أولًا)',anBars(hard.map(r=>[r.sb.name,Math.round(r.pr*100),'%']),{w:120,c:'g',vw:44,max:100}));
  h+='<h2>تفاصيل كل مادة</h2>'+(rows.map(r=>`<div class="card"><div class="row sp"><span class="b sm">${esc(r.sb.name)} <span class="xs mute">${esc((cohortOf(r.sb.cohortId)||{}).name||'')}</span></span><span class="xs mute">${r.el.length} طالبة${r.avg!=null?' • متوسط '+Math.round(r.avg*10)/10:''}</span></div>${stack([{n:r.c.pass,c:'g'},{n:r.c.resit,c:'y'},{n:r.c.fail+r.c.absfail+r.c.noshow,c:'r'},{n:r.c.pending,c:'m'}])}${legend([{l:'ناجحة',n:r.c.pass,c:'g'},{l:'إعادة',n:r.c.resit,c:'y'},{l:'راسبة',n:r.c.fail,c:'r'},{l:'غياب',n:r.c.absfail,c:'r'},{l:'مغبتش/غابت امتحان',n:r.c.noshow,c:'r'},{l:'لسه',n:r.c.pending,c:'m'}])}</div>`).join('')||'<div class="empty">مفيش مواد.</div>');
 }
 else if(sec==='rel'){
  h+=coBar;
  const DIMS=[['att','الحضور',s=>{const r=mt(s).rate;return r==null?null:r>=.9?'حضور 90%+':r>=.75?'حضور 75–89%':r>=.6?'حضور 60–74%':'حضور أقل من 60%'}],['sh','الفترة',s=>shLbl(s.shift)],['tr','النظام',s=>s.track==='half'?'نص سنة':'سنة كاملة'],['qual','المؤهل',s=>s.qual||'غير مسجل'],['age','السن',ageBand],['gov','المحافظة',s=>s.gov||'غير مسجل'],['job','الشغل',s=>s.job?'شغالة':'غير شغالة'],['soc','متزوجة؟',s=>s.spouse?'متزوجة':'غير محدد'],['co','الدفعة',s=>(cohortOf(s.cohortId)||{}).name||'—'],['prev','علم شرعي سابق',s=>s.prevStudy==='نعم'?'سبق':'لا']];
  const D=DIMS.find(d=>d[0]===U.dim)||DIMS[0];
  h+=`<div class="sm mute" style="margin-bottom:6px">بتقارن نسبة النجاح والحضور والمتراكم حسب:</div><div class="chips wr" style="margin-bottom:8px">${DIMS.map(d=>`<button class="chip ${D[0]===d[0]?'on':''}" data-a="andim" data-v="${d[0]}">${d[1]}</button>`).join('')}</div>`;
  const g={};act.forEach(s=>{const k=D[2](s);if(k==null)return;(g[k]??=[]).push(s)});
  const rows=Object.entries(g).map(([k,L])=>{const ms=L.map(mt),pr=avg(ms.map(m=>m.pr).filter(x=>x!=null)),ar=avg(ms.map(m=>m.rate).filter(x=>x!=null));return{k,n:L.length,pr,ar,bad:ms.filter(m=>m.bad).length,fin:avg(ms.map(m=>m.fin).filter(x=>x!=null))}}).sort((a,b)=>b.n-a.n);
  h+=rows.length?rows.map(r=>`<div class="card"><div class="row sp"><span class="b sm">${esc(r.k)}</span><span class="xs mute">${r.n} طالبة</span></div><div class="row" style="margin-top:6px"><span class="xs" style="width:60px">النجاح</span><div class="grow">${stack([{n:Math.round((r.pr||0)*100),c:'g'},{n:100-Math.round((r.pr||0)*100),c:'m'}])}</div><span class="sm b" style="width:44px;text-align:end">${pct(r.pr)}</span></div><div class="row" style="margin-top:4px"><span class="xs" style="width:60px">الحضور</span><div class="grow">${stack([{n:Math.round((r.ar||0)*100),c:'p'},{n:100-Math.round((r.ar||0)*100),c:'m'}])}</div><span class="sm b" style="width:44px;text-align:end">${pct(r.ar)}</span></div><div class="xs mute" style="margin-top:4px">عليهم مواد راسبة / متراكمة: ${r.bad}${r.fin!=null?' • متوسط الدرجات '+Math.round(r.fin*10)/10:''}</div></div>`).join(''):'<div class="empty">مفيش بيانات.</div>';
  h+='<div class="xs mute" style="margin-top:6px">لما العدد صغير (أقل من 5) خدي الأرقام بحذر.</div>';
 }
 else if(sec==='ret'){
  h+=coBar;
  const tot=pop.length;
  h+=anCardT('مسار الطالبات',stack([{n:act.length,c:'g'},{n:grad.length,c:'p'},{n:drop.length,c:'r'}])+legend([{l:'مكمّلة',n:act.length,c:'g'},{l:'متخرجة',n:grad.length,c:'p'},{l:'منسحبة',n:drop.length,c:'r'}])+`<div class="sm" style="margin-top:6px">نسبة الانسحاب: <b>${tot?pct(drop.length/tot):'—'}</b></div>`);
  const dm=drop.map(s=>({s,m:anMetrics(s),r:stAttRate(s)}));
  const part=dm.filter(x=>x.m.c.pass>0);
  h+=anCardT('نجحوا في مواد وماكمّلوش السنة ('+part.length+')',part.length?anPeople(part.map(x=>x.s),s=>{const m=M.get(s.id)||anMetrics(s);return`<span class="badge ok">نجحت ${m.c.pass} / ${m.n}</span>`}):'<div class="sm mute">مفيش.</div>');
  h+=anCardT('انسحبوا من غير ما ينجحوا في أي مادة ('+dm.filter(x=>!x.m.c.pass).length+')',dm.filter(x=>!x.m.c.pass).length?anPeople(dm.filter(x=>!x.m.c.pass).map(x=>x.s),s=>`<span class="xs mute">${fmtD(s.dropDate)||''}</span>`):'<div class="sm mute">مفيش.</div>');
  const rs=cnt(drop,s=>(s.dropReason||'').trim()||'لم يُذكر السبب');
  if(drop.length)h+=anCardT('أسباب الانسحاب',anBars(rs,{w:150,c:'r'}));
  if(drop.length){h+=anCardT('الانسحاب حسب الدفعة والفترة',anBars([...cnt(drop,s=>(cohortOf(s.cohortId)||{}).name),...cnt(drop,s=>shLbl(s.shift))],{c:'r',w:110}));
   const dr=avg(dm.map(x=>x.r).filter(x=>x!=null)),ar=avg(act.map(s=>mt(s).rate).filter(x=>x!=null));h+=`<div class="xs mute">متوسط حضور المنسحبات ${pct(dr)} مقابل ${pct(ar)} للنشطات</div>`}
  const inc=act.filter(s=>{const m=mt(s);return m.n&&m.c.pending===m.n});
  h+=anCardT('نتيجتهم لسه ما اتسجلتش ('+inc.length+')',inc.length?anPeople(inc.slice(0,10)):'<div class="sm mute">كله متصحح 👌</div>');
 }
 else if(sec==='risk'){
  h+=coBar;
  const risk=[];act.forEach(s=>{mySubjects(s).forEach(sb=>{const a=att(s.id,sb.id);if(a.over||a.warn)risk.push({s,sb,a})})});risk.sort((x,y)=>y.a.pen-x.a.pen);
  h+=anCardT('قربت على الغياب المسموح ('+risk.length+')',risk.length?risk.slice(0,20).map(r=>`<div class="srow" data-a="prof" data-id="${r.s.id}" style="cursor:pointer"><div class="grow"><div class="b sm">${cdb(r.s)}${esc(r.s.name)}</div><div class="xs mute">${esc(r.sb.name)}</div></div><span class="badge ${r.a.over?'bad':'warn'}">${r.a.pen} / ${r.a.lim}</span></div>`).join(''):'<div class="sm mute">مفيش حد قريب من الحد 👌</div>');
  const stall=act.filter(s=>{let any=false,miss=0;mySubjects(s).forEach(sb=>{const d=Object.entries(idx()[sb.id]||{}).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,3);if(d.length===3){any=true;if(d.every(([,m])=>m[s.id]==='a'))miss++}});return any&&miss>0});
  h+=anCardT('غابت آخر 3 محاضرات ورا بعض ('+stall.length+')',stall.length?anPeople(stall):'<div class="sm mute">مفيش.</div>');
  const cr=act.filter(s=>mt(s).bad);
  h+=anCardT('عليها مواد راسبة / متراكمة ('+cr.length+')',cr.length?anPeople(cr.slice(0,15),s=>`<span class="badge bad">${mt(s).bad}</span>`):'<div class="sm mute">مفيش.</div>');
  const fl=act.filter(s=>feeState(s,key)==='unpaid');
  h+=anCardT('ماسددتش مصاريف الترم ('+fl.length+')',fl.length?anPeople(fl.slice(0,15),s=>money(feeDue(s,key))):'<div class="sm mute">الكل دفع 👌</div>');
 }
 else if(sec==='fee'){
  h+=coBar;
  let due=0,paid=0;act.forEach(s=>{due+=feeDue(s,key);paid+=Math.min(feePaid(s,key),feeDue(s,key))});
  h+=`<div class="grid2"><div class="kpi"><div class="n">${money(paid)}</div><div class="l">اتحصّل</div></div><div class="kpi"><div class="n">${money(due-paid)}</div><div class="l">متبقي</div></div></div>`;
  const fc={paid:0,part:0,unpaid:0,exempt:0};act.forEach(s=>fc[feeState(s,key)]++);
  h+=anCardT('حالة الدفع — ترم '+cfgS().term,stack([{n:fc.paid,c:'g'},{n:fc.part,c:'y'},{n:fc.unpaid,c:'r'},{n:fc.exempt,c:'p'}])+legend([{l:'مدفوعة',n:fc.paid,c:'g'},{l:'جزئي',n:fc.part,c:'y'},{l:'لم تدفع',n:fc.unpaid,c:'r'},{l:'معفية',n:fc.exempt,c:'p'}]));
  h+=anCardT('التحصيل حسب الدفعة',cos.filter(c=>U.co==='all'||U.co===c.id).map(c=>{const a=act.filter(s=>s.cohortId===c.id);let d=0,p=0;a.forEach(s=>{d+=feeDue(s,key);p+=Math.min(feePaid(s,key),feeDue(s,key))});return`<div style="margin-bottom:8px"><div class="row sp"><span class="b sm">${esc(c.name)}</span><span class="sm mute">${money(p)} / ${money(d)} (${d?pct(p/d):'—'})</span></div>${stack([{n:p,c:'g'},{n:d-p,c:'m'}])}</div>`}).join(''));
  const pm={};act.forEach(s=>(((s.fees||{})[key]||{}).payments||[]).forEach(x=>{const k=(typeof METH!=='undefined'&&METH[x.method])||x.method||'—';pm[k]=(pm[k]||0)+(+x.amount||0)}));
  const pe=Object.entries(pm).sort((a,b)=>b[1]-a[1]);if(pe.length)h+=anCardT('طرق الدفع (المبلغ)',anBars(pe,{c:'g',w:110,vw:60,fmt:money}));
  const mm={};act.forEach(s=>(((s.fees||{})[key]||{}).payments||[]).forEach(x=>{const k=String(x.date||'').slice(0,7);if(k)mm[k]=(mm[k]||0)+(+x.amount||0)}));
  const me=Object.entries(mm).sort((a,b)=>a[0].localeCompare(b[0]));if(me.length)h+=anCardT('التحصيل بالشهر',anBars(me,{c:'g',vw:60,fmt:money}));
  const lt=act.map(s=>({s,r:feeDue(s,key)-feePaid(s,key)})).filter(x=>x.r>0).sort((a,b)=>b.r-a.r).slice(0,10);
  h+=anCardT('أكبر المتبقي',lt.length?anPeople(lt.map(x=>x.s),s=>`<b>${money(feeDue(s,key)-feePaid(s,key))}</b>`):'<div class="sm mute">مفيش متبقي 👌</div>');
 }
 else if(sec==='hist'){
  const Y={};all.forEach(s=>(s.history||[]).forEach(x=>{const y=(Y[x.year]??={n:0,promote:0,graduate:0,repeat:0,stay:0,rates:[],ok:0,tot:0,carried:0,paid:0,due:0});y.n++;y[x.act]=(y[x.act]||0)+1;if(x.rate!=null)y.rates.push(x.rate);(x.subs||[]).forEach(z=>{y.tot++;if(z.st==='pass')y.ok++});y.carried+=(x.carried||[]).length;Object.values(x.fees||{}).forEach(f=>{y.due+=f.due;y.paid+=Math.min(f.paid,f.due)})}));
  const ys=Object.entries(Y).sort((a,b)=>b[0].localeCompare(a[0]));
  h+=ys.length?ys.map(([y,v])=>`<div class="card"><div class="row sp"><span class="b">${esc(y)}</span><span class="sm mute">${v.n} طالبة اتقفلت</span></div>${stack([{n:v.promote,c:'g'},{n:v.graduate,c:'p'},{n:v.stay,c:'y'},{n:v.repeat,c:'r'}])}${legend([{l:'اترقّت',n:v.promote,c:'g'},{l:'اتخرجت',n:v.graduate,c:'p'},{l:'كملت',n:v.stay,c:'y'},{l:'أعادت',n:v.repeat,c:'r'}])}<div class="sm" style="margin-top:6px">متوسط الحضور <b>${pct(avg(v.rates))}</b> • نجاح <b>${v.tot?pct(v.ok/v.tot):'—'}</b> • متراكم ${v.carried}${v.due?' • تحصيل <b>'+pct(v.paid/v.due)+'</b>':''}</div></div>`).join(''):'<div class="empty">لسه مفيش سنين اتقفلت. بعد أول «إنهاء سنة» هتظهر المقارنة هنا.</div>';
  h+=`<div class="xs mute" style="margin-top:6px">السنة الحالية (${esc(cfgS().year)}) هتظهر هنا بعد ما تقفليها.</div>`;
 }
 return navWrap(nav,h,(ANS.flatMap(g=>g[1]).find(r=>r[0]===U.sec)||[])[2]);
}
