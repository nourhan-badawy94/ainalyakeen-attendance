
/* ====== more menu ====== */
function vMore(){
 const sub=S.ui.sub;
 if(sub==='skills')return vSkills();
 if(sub==='settings')return vSettings();
 if(sub==='excuses')return vExcuses();
 if(sub==='backup')return vBackup();
 if(sub==='trash')return vTrash();
 if(sub==='year')return vYear();
 if(sub==='carry')return vCarry();
 if(sub==='report')return vReport();
 if(sub==='regform')return vRegForm();
 if(sub==='regprint')return vRegPrint();
 if(sub==='formdesign')return vFormDesign();
 if(sub==='requests')return vRequests();
 const pend=live(S.excuses).filter(e=>e.status==='pending').length;
 const item=(s,i,t,d,b)=>`<div class="card tap" data-a="sub" data-s="${s}"><div class="row"><span style="font-size:24px">${i}</span><div class="grow"><div class="b">${t}</div><div class="xs mute">${d}</div></div>${b||''}</div></div>`;
 return item('excuses','📨','الاعتذارات','تسجيل اعتذارات الغياب (بتتحسب على طول)')
  +item('carry','📚','المواد المتراكمة','مواد الرسوب والغياب وعدم حضور الامتحان',carryCount()?`<span class="badge bad">${carryCount()}</span>`:'')
  +item('report','🧾','التقارير','نتايج، حضور، مصاريف، متراكم، بيانات — Excel و PDF')
  +item('skills','🌟','المهارات','دور على مهارة أو بوتنشال في الطالبات')
  +item('settings','⚙️','الإعدادات','الدفعات والمواد والقواعد والرسايل')
  +item('year','🎓','إنهاء السنة الدراسية','ترقية الطالبات وبداية سنة جديدة')
  +item('backup','🛟','النسخ الاحتياطي والتصدير','نسخة احتياطية، تصدير، استرجاع')
  +item('trash','🗑️','المحذوفات','استرجاع اللي اتمسح بالغلط');
}

/* ====== excuses ====== */
A.newexany=()=>{
 const L=live(S.students).filter(s=>s.status==='active').sort(byName);
 openModal('اعتذار جديد',`<label class="f">الطالبة</label><select id="nx_s">${L.map(s=>`<option value="${s.id}">${esc(s.name)} — ${esc((cohortOf(s.cohortId)||{}).name||'')}</option>`).join('')}</select><button class="btn pri blk" style="margin-top:10px" data-a="newexgo">التالي</button>`);
};
A.newexgo=()=>{const id=($('#nx_s')||{}).value;if(id)A.newex({dataset:{id}})};
function vExcuses(){
 const L=live(S.excuses).filter(e=>e.status!=='rejected').sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
 let h=back('الاعتذارات')+roNote();
 if(!S.ro)h+=`<button class="btn pri blk" data-a="newexany">＋ تسجيل اعتذار جديد</button><div class="xs mute" style="margin:6px 2px 10px">الاعتذار بيتحسب على طول أول ما يتسجل: الغياب في الأيام دي بيظهر «معتذرة» ومش بيتحسب غياب. تقدري تحذفيه لو اتسجل بالغلط.</div>`;
 if(!L.length)return h+'<div class="empty">مفيش اعتذارات.</div>';
 L.forEach(e=>{
  const st=S.students[e.studentId];if(!st||st.deleted)return;
  h+=`<div class="card"><div class="row sp"><div class="b sm tap grow nmr" data-a="prof" data-id="${st.id}" style="cursor:pointer">${cdb(st)}${esc(st.name)}</div><span class="xs mute">${fmtD(e.from)}${e.to&&e.to!==e.from?' → '+fmtD(e.to):''}</span></div><div class="sm">${esc(e.reason||'—')}</div>
  ${S.ro?'':`<div class="row wrap" style="margin-top:6px"><button class="btn sm danger" data-a="exdel" data-id="${e.id}">حذف</button></div>`}</div>`;
 });
 return h;
}

/* ====== settings ====== */
const SSB=(t,to)=>`<div class="row" style="margin-bottom:8px"><button class="btn sm" data-a="ssgo" data-v="${to||''}">→ رجوع</button><h2 style="margin:0">${t}</h2></div>`;
A.ssgo=el=>{S.ui.ss=el.dataset.v||null;render();window.scrollTo(0,0)};
const ssItem=(v,i,t,d)=>`<div class="card tap" data-a="ssgo" data-v="${v}"><div class="row"><span style="font-size:24px">${i}</span><div class="grow"><div class="b">${t}</div><div class="xs mute">${d}</div></div><span class="mute">‹</span></div></div>`;
function vSettings(){
 const c=cfgS(),cos=S.cfg.cohorts.slice().sort((a,b)=>a.order-b.order),ss=S.ui.ss||'';
 const nf=(l,p,v,step,hint)=>`<div><label class="f">${l}</label><input type="number" inputmode="decimal" step="${step||1}" value="${v??''}" data-c="bind" data-p="${p}" data-t="n">${hint?`<div class="xs mute" style="margin-top:2px">${hint}</div>`:''}</div>`;
 const nSub=co=>S.cfg.subjects.filter(s=>!s.deleted&&s.cohortId===co.id).length;
 if(!ss){
  const nS=S.cfg.subjects.filter(s=>!s.deleted).length;
  return back('الإعدادات')+roNote()
   +ssItem('year','📅','السنة والترم',`${esc(c.year)} • الترم ${c.term==2?'التاني':'الأول'}`)
   +ssItem('catx','📚','مواد الدار',`${catalog().length} مادة • ${catalog().filter(k=>k.core).length} أساسية`)
   +ssItem('rules','📏','القواعد',`النجاح ${c.passMark} • الغياب ${c.absLimit1??c.absLimit}/${c.absLimit2??c.absLimit} • إعادة السنة ${c.repeatN??3} مواد • المصاريف ${money(c.fee)} جنيه`)
   +ssItem('br','🏢','الفروع',S.cfg.branches.map(b=>esc(b.name)).join(' • '))
   +ssItem('usr','🔐','المستخدمين والدخول',(S.cfg.users||[]).length?(S.cfg.users.length+' مستخدم'):'مش مفعّل')
   +ssItem('cohorts','🏫','الدفعات والمواد',`${cos.length} دفعة • ${nS} مادة`)
   +ssItem('skills','🌟','كتالوج المهارات',`${S.cfg.skills.length} مهارة`)
   +ssItem('tpl','💬','رسايل واتساب الجاهزة',`${Object.keys(S.cfg.tpl).length} رسالة`);
 }
 if(ss==='year'){
  const by=parseInt(String(c.year).slice(0,4),10)||new Date().getFullYear();
  let mn=by-2;Object.values(S.students).forEach(s=>{const y=parseInt(String(s.startYear||'').slice(0,4),10);if(y&&y<mn)mn=y});
  const ys=[];for(let y=mn;y<=by+3;y++)ys.push(y+'-'+(y+1));if(!ys.includes(c.year))ys.push(c.year);
  return SSB('السنة والترم')+roNote()+`<div class="card"><label class="f" style="margin-top:0">السنة الدراسية</label><select data-c="bind" data-p="settings.year" data-r="1">${ys.map(y=>`<option value="${y}" ${y===c.year?'selected':''}>${y}</option>`).join('')}</select><label class="f">الترم الحالي</label><select data-c="bind" data-p="settings.term" data-t="n" data-r="1"><option value="1" ${c.term==1?'selected':''}>الترم الأول</option><option value="2" ${c.term==2?'selected':''}>الترم التاني</option></select><div class="xs mute" style="margin-top:8px">القايمة بتزيد لوحدها مع كل سنة جديدة. وكل بيانات السنين اللي فاتت (الحضور والنتايج والمصاريف) محفوظة ومبتتمسحش. السنة بتتغير لوحدها لما تقفلي السنة من «إنهاء السنة».</div></div>`;
 }
 if(ss==='br')return vBranches();
 if(ss==='usr')return vUsers();
 if(ss==='catx'){
  const K=catalog();
  return SSB('مواد الدار')+roNote()+`<div class="card sm">دي كل مواد الدار. لما بتضيفي مواد لأي دفعة بتختاريها من القايمة دي. علّمي ⭐ على المادة الأساسية (زي القرآن): الرسوب فيها = إعادة السنة كلها.</div><div class="card">${K.length?K.map((k,i)=>`<div class="subr"><input value="${esc(k.name)}" data-c="catname" data-i="${i}" ${S.ro?'disabled':''}><label class="chip dchip ${k.core?'on':''}"><input type="checkbox" data-c="catcore" data-i="${i}" ${k.core?'checked':''} ${S.ro?'disabled':''}>⭐ أساسية</label>${S.ro?'':`<button class="btn sm danger" data-a="delcat" data-i="${i}" aria-label="حذف">🗑</button>`}</div>`).join(''):'<div class="sm mute">لسه مفيش مواد.</div>'}</div>`+(S.ro?'':`<form data-sub="addcat" class="addsub"><div class="b sm">＋ مادة جديدة للدار</div><div class="row" style="margin-top:6px"><input id="nc_n" placeholder="اسم المادة" class="grow"></div><button class="btn pri blk" type="submit" style="margin-top:6px">إضافة</button></form>`);
 }
 if(ss==='rules')return SSB('القواعد')+roNote()
  +`<h3>النجاح والغياب</h3><div class="card"><div class="grid2">${nf('درجة النجاح','settings.passMark',c.passMark,1,'في الامتحان النهائي')}${nf('حد الغياب — ترم 1','settings.absLimit1',c.absLimit1??c.absLimit,.5,'لما توصل له تسقط المادة')}${nf('حد الغياب — ترم 2','settings.absLimit2',c.absLimit2??c.absLimit,.5,'ممكن يختلف عن الترم الأول')}</div><div class="xs mute" style="margin-top:6px">لكل دفعة تقدري تحطي حد مختلف من «الدفعات والمواد». ولطالبة معيّنة من بروفايلها: «استثناء غياب».</div></div>`
  +`<h3>إعادة السنة</h3><div class="card"><div class="sm">الطالبة بتعيد السنة كلها لو:</div><div class="sm" style="margin:4px 0">• رسبت في أي مادة متعلّمة <b>⭐ أساسية</b> (زي القرآن) — بتعلّميها من «مواد الدار» أو من مواد الدفعة.</div><div class="grid2">${nf('أو شايلة / راسبة في عدد مواد','settings.repeatN',c.repeatN??3,1,'0 = من غير الشرط ده')}</div><div class="xs mute" style="margin-top:6px">وقت إنهاء السنة تقدري تعملي <b>استثناء</b> لأي طالبة وتكتبي السبب.</div></div>`
  +`<h3>التأخير عن المحاضرة</h3><div class="card"><div class="b sm">لو اتأخرت</div><div class="grid2">${nf('أكتر من (دقيقة)','settings.late1',c.late1)}${nf('يتحسب غياب','settings.pen1',c.pen1,.25)}</div><div class="b sm" style="margin-top:10px">ولو اتأخرت</div><div class="grid2">${nf('أكتر من (دقيقة)','settings.late2',c.late2)}${nf('يتحسب غياب','settings.pen2',c.pen2,.25)}</div></div>`
  +`<h3>المصاريف</h3><div class="card"><div class="grid2">${nf('مصاريف الترم (جنيه)','settings.fee',c.fee,1,'الأساس لكل الدفعات')}${nf('نسبة نظام النص','settings.halfRatio',c.halfRatio,.05,'0.5 = نص المصاريف')}</div></div>`;
 if(ss==='cohorts')return SSB('الدفعات والمواد')+roNote()
  +cos.map(co=>ssItem('co:'+co.id,'🏫',esc(co.name),`${(co.days||[]).map(d=>DAYS[d]).join(' • ')||'مفيش أيام متحددة'}${co.daysBy&&Object.keys(co.daysBy).length?' • أيام خاصة بفروع':''} • ${nSub(co)} مادة`)).join('')
  +(S.ro?'':`<div class="card"><div class="row"><input id="newco" placeholder="اسم دفعة جديدة" class="grow"><button class="btn pri" data-a="addco">＋ دفعة</button></div></div>`);
 if(ss.startsWith('co:')){
  const co=cohortOf(ss.slice(3));if(!co){S.ui.ss='cohorts';return vSettings()}
  const i=S.cfg.cohorts.indexOf(co);
  let h=SSB(esc(co.name),'cohorts')+roNote();
  h+=`<h3>بيانات الدفعة</h3><div class="card"><label class="f" style="margin-top:0">اسم الدفعة</label><input value="${esc(co.name)}" data-c="bind" data-p="cohorts.${i}.name">
  <label class="f">بعد ما تخلص بتترقى لـ</label><select data-c="bind" data-p="cohorts.${i}.next"><option value="">— تتخرج —</option>${cos.filter(x=>x.id!==co.id).map(x=>`<option value="${x.id}" ${co.next===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select>
  <div class="grid2"><div><label class="f">مصاريف الترم (جنيه)</label><input type="number" inputmode="decimal" value="${co.fee??''}" placeholder="${c.fee} (العام)" data-c="bind" data-p="cohorts.${i}.fee" data-t="n"></div><div></div><div><label class="f">حد الغياب — ترم 1</label><input type="number" inputmode="decimal" step=".5" value="${co.absLimit1??''}" placeholder="${c.absLimit1??c.absLimit} (العام)" data-c="bind" data-p="cohorts.${i}.absLimit1" data-t="n"></div><div><label class="f">حد الغياب — ترم 2</label><input type="number" inputmode="decimal" step=".5" value="${co.absLimit2??''}" placeholder="${c.absLimit2??c.absLimit} (العام)" data-c="bind" data-p="cohorts.${i}.absLimit2" data-t="n"></div></div><div class="xs mute" style="margin-top:4px">سيبي المصاريف والغياب فاضيين لو عايزة القيم العامة.</div></div>`;
  h+=`<h3>المحاضرات</h3><div class="card"><label class="f" style="margin-top:0">أيام المحاضرات</label><div class="chips wr" style="padding-bottom:2px">${[6,0,1,2,3,4,5].map(d=>`<label class="chip dchip ${(co.days||[]).includes(d)?'on':''}"><input type="checkbox" data-c="day" data-co="${co.id}" data-d="${d}" ${(co.days||[]).includes(d)?'checked':''}>${DAYS[d]}</label>`).join('')}</div>
  <label class="f">أسماء المحاضرات في اليوم (مفصولة بفاصلة)</label><input value="${esc((co.slots||[]).join('، '))}" data-c="slots" data-i="${i}"></div>`;
  h+=branchDaysCard(co);
  h+='<div class="card sm" style="margin-top:8px">المحاضرة هي ترتيب المادة في يوم الدرس (الأولى أو التانية…)، وبتظهر في تسجيل الحضور. أسماء المحاضرات بتتحدد من «المحاضرات» فوق.</div>';
  [1,2].forEach(t=>{
   const sb=S.cfg.subjects.filter(s=>!s.deleted&&s.cohortId===co.id&&s.term===t).sort((a,b)=>(a.slot||0)-(b.slot||0));
   h+=`<h3>مواد الترم ${t==1?'الأول':'التاني'} (${sb.length})</h3><div class="card">`;
   if(!sb.length)h+='<div class="sm mute">لسه مفيش مواد في الترم ده.</div>';
   sb.forEach(s=>{const i2=S.cfg.subjects.indexOf(s);h+=`<div class="subr"><div class="b sm grow" style="padding:6px 2px">${esc(s.name)}</div><select data-c="bind" data-p="subjects.${i2}.slot" data-t="n" ${S.ro?'disabled':''}>${(co.slots||[]).map((x,k)=>`<option value="${k}" ${(s.slot||0)===k?'selected':''}>${esc(x)}</option>`).join('')}</select>${S.ro?'':`<button class="btn sm danger" data-a="delsubj" data-id="${s.id}" aria-label="حذف">🗑</button>`}</div><div style="margin:-2px 0 8px"><label class="chip dchip ${s.core?'on':''}"><input type="checkbox" data-c="corek" data-id="${s.id}" ${s.core?'checked':''} ${S.ro?'disabled':''}>⭐ مادة أساسية (الرسوب فيها = إعادة السنة)</label></div>`});
   if(!S.ro)h+=`<form data-sub="addsubj" data-c2="${co.id}" data-t="${t}" class="addsub"><div class="b sm">＋ إضافة مادة للترم ${t==1?'الأول':'التاني'}</div><select id="nsc_${co.id}_${t}" data-c="catsel" style="width:100%;margin-top:6px"><option value="">— اختاري من مواد الدار —</option>${catalog().map(k=>{const has=S.cfg.subjects.some(s=>!s.deleted&&s.cohortId===co.id&&s.name===k.name);return`<option value="${esc(k.name)}" ${has?'disabled':''}>${has?'✓ ':''}${k.core?'⭐ ':''}${esc(k.name)}${has?' (موجودة)':''}</option>`}).join('')}</select>${catalog().length?'':'<div class="xs mute" style="margin-top:4px">مفيش مواد في «مواد الدار» لسه. ضيفيها الأول من الإعدادات ← مواد الدار.</div>'}<div class="row" style="margin-top:6px"><select id="nsl_${co.id}_${t}">${(co.slots||[]).map((x,k)=>`<option value="${k}">${esc(x)}</option>`).join('')}</select></div><button class="btn pri blk" type="submit" style="margin-top:6px">إضافة</button></form>`;
   h+='</div>';
  });
  return h;
 }
 if(ss==='skills'){
  const cats=[...new Set(S.cfg.skills.map(k=>k.cat))];
  let h=SSB('كتالوج المهارات')+roNote();
  cats.forEach(cat=>{h+=`<h3>${esc(cat)}</h3><div class="card"><div class="row wrap">${S.cfg.skills.filter(k=>k.cat===cat).map(k=>`<span class="badge pri">${esc(k.name)}${S.ro?'':` <a href="#" data-a="delskill" data-id="${k.id}" style="color:inherit">✕</a>`}</span>`).join('')}</div></div>`});
  if(!S.ro)h+=`<h3>إضافة مهارة</h3><div class="card"><div class="grid2"><input id="nk_c" list="cats" placeholder="التصنيف"><input id="nk_n" placeholder="اسم المهارة"></div><datalist id="cats">${cats.map(x=>`<option value="${esc(x)}">`).join('')}</datalist><button class="btn pri blk" style="margin-top:8px" data-a="addskillcat">＋ إضافة</button></div>`;
  return h;
 }
 if(ss==='tpl'){
  const tn={miss:'افتقدناكِ (غياب)',fee:'تذكير بالمصاريف',pass:'مبروك النجاح',result:'رسالة النتيجة',welcome:'ترحيب',form:'رابط فورم التعارف'};
  let h=SSB('رسايل واتساب الجاهزة')+roNote()+'<div class="card sm">اكتبي {name} للاسم الأول، {subject} للمادة، {remaining} للمتبقي، {link} للينك الفورم. وفي رسالة النتيجة: {term} {passed} {failed}.</div>';
  Object.keys(S.cfg.tpl).forEach(k=>{h+=`<div class="card"><label class="f" style="margin-top:0">${tn[k]||k}</label><textarea data-c="bind" data-p="tpl.${k}">${esc(S.cfg.tpl[k])}</textarea></div>`});
  return h;
 }
 S.ui.ss=null;return vSettings();
}
C.slots=el=>{const co=S.cfg.cohorts[+el.dataset.i];co.slots=el.value.split(/[،,]/).map(x=>x.trim()).filter(Boolean);mark('cfg/main');bump();render()};
C.day=el=>{const co=cohortOf(el.dataset.co),d=+el.dataset.d;co.days=(co.days||[]).filter(x=>x!==d);if(el.checked)co.days.push(d);mark('cfg/main');bump();render()};
A.togday=el=>{const co=cohortOf(el.dataset.c2),d=+el.dataset.d;co.days=co.days||[];co.days=co.days.includes(d)?co.days.filter(x=>x!==d):[...co.days,d];mark('cfg/main');bump();render()};
 C.catname=el=>{const k=catalog()[+el.dataset.i],old=k.name;k.name=el.value.trim()||old;S.cfg.subjects.forEach(s=>{if(s.name===old)s.name=k.name});mark('cfg/main');bump()};
C.catcore=el=>{const k=catalog()[+el.dataset.i];k.core=el.checked;S.cfg.subjects.forEach(s=>{if(s.name===k.name)s.core=k.core});mark('cfg/main');bump();render()};
A.delcat=async el=>{const k=catalog()[+el.dataset.i];if(!await ask('هتتشال «'+k.name+'» من مواد الدار؟ (مواد الدفعات الموجودة مش هتتأثر)','حذف',true))return;catalog().splice(+el.dataset.i,1);mark('cfg/main');bump();render()};
A.addcat=()=>{const n=($('#nc_n').value||'').trim();if(!n){toast('اكتبي اسم المادة');return}if(catalog().some(k=>k.name===n)){toast('المادة موجودة');return}catalog().push({id:'k'+uid(),name:n,core:false});mark('cfg/main');bump();render();toast('اتضافت: '+n)};
C.corek=el=>{const s=subj(el.dataset.id);if(!s)return;s.core=el.checked;const k=catalog().find(x=>x.name===s.name);if(k)k.core=s.core;mark('cfg/main');bump();render()};
C.catsel=el=>{const i=el.parentNode.querySelector('.newn');if(i){i.hidden=el.value!=='__new';if(!i.hidden)i.focus()}};
A.addsubj=el=>{
 const cid=el.dataset.c2,t=+el.dataset.t,sel=$(`#nsc_${cid}_${t}`).value,n=sel;
 if(!n){toast('اختاري المادة من القايمة');return}
 const k=catalog().find(x=>x.name===n);if(!k){toast('المادة مش في مواد الدار');return}
 S.cfg.subjects.push({id:'m'+uid(),cohortId:cid,term:t,name:n,slot:+($(`#nsl_${cid}_${t}`).value||0),core:!!k.core});
 mark('cfg/main');bump();render();toast('اتضافت: '+n);
};
A.delsubj=async el=>{
 if(!await ask('المادة هتتنقل للمحذوفات (وتقدري ترجعيها). الحضور والنتايج بتاعتها هتتخبّى.','حذف',true))return;
 subj(el.dataset.id).deleted=true;mark('cfg/main');bump();render();
};
A.addco=()=>{
 const n=$('#newco').value.trim();if(!n)return;
 const o=Math.max(0,...S.cfg.cohorts.map(c=>c.order))+1;
 S.cfg.cohorts.push({id:'c'+uid(),name:n,order:o,days:[],slots:['المحاضرة الأولى','المحاضرة الثانية','المحاضرة الثالثة'],next:''});
 mark('cfg/main');bump();render();
};
A.addskillcat=()=>{
 const c=$('#nk_c').value.trim()||'عام',n=$('#nk_n').value.trim();if(!n)return;
 S.cfg.skills.push({id:'k'+uid(),cat:c,name:n});mark('cfg/main');bump();render();
};
A.delskill=async el=>{
 if(!await ask('تشيلي المهارة من الكتالوج؟ هتختفي من الطالبات كمان.','شيل',true))return;
 S.cfg.skills=S.cfg.skills.filter(k=>k.id!==el.dataset.id);mark('cfg/main');bump();render();
};

/* ====== backup / export ====== */

/* ====== demo data ====== */
const demoCount=()=>Object.values(S.students).filter(s=>s.demo).length;
function loadDemo(){
 let seed=7;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
 const C=S.cfg,cos=C.cohorts.slice().sort((a,b)=>a.order-b.order);
 const SUBS=[['فقه العبادات','العقيدة الإسلامية','علوم القرآن'],['السيرة النبوية','أصول الفقه']];
 cos.forEach((co,ci)=>{
  if(!(co.days||[]).length)co.days=[[6,2],[1,3],[2,4]][ci%3];
  if(!C.subjects.some(s=>!s.deleted&&s.cohortId===co.id)&&ci<4){
   SUBS.forEach((L,ti)=>L.forEach((n,k)=>C.subjects.push({id:'dm'+uid(),demo:true,cohortId:co.id,term:ti+1,name:n+' ('+co.name+')',slot:k})));
  }
 });
 const F=['سارة','مريم','هدى','نور','آية','فاطمة','رحاب','ياسمين','دعاء','أسماء','إيمان','منى','ريم','شيماء','بسمة','ندى','هالة','سلمى','أميرة','جميلة','خديجة','عائشة','زينب','رقية','حبيبة','لبنى','وفاء','سمر','علا','نجلاء','هبة','مروة','إسراء','أروى','تسنيم','رنا','سلوى','عفاف','غادة','كريمة'];
 const M=['أحمد محمود','علي حسن','إبراهيم السيد','محمد عبد الله','سعيد خالد','مصطفى عادل','حسين طارق','كمال رضا','ياسر وليد','عبد الرحمن فؤاد'];
 const govs=['القاهرة','الجيزة','القليوبية','الإسكندرية','الشرقية','الغربية'];
 const baseY=parseInt(String(cfgS().year).slice(0,4),10)||2026,ids=[];
 const act=cos.slice(0,4);
 F.forEach((f,i)=>{
  const co=act[i%act.length],id='dm'+uid()+i,sy=(baseY-(i%act.length))+'-'+(baseY-(i%act.length)+1);
  const st={id,demo:true,branchId:BR()[i%BR().length].id,name:f+' '+M[i%M.length],cohortId:co.id,shift:i%3===0?'pm':'am',track:i%9===4?'half':'full',status:i===38?'dropped':'active',phone:'0101234'+String(5000+i),gov:govs[i%6],area:'منطقة '+(i%5+1),dob:(1980+i%25)+'-0'+(1+i%9)+'-1'+(i%9),job:['مُدرّسة','ربة منزل','محاسبة','طالبة جامعية'][i%4],qual:['بكالوريوس تجارة','دبلوم','ليسانس آداب'][i%3],picked:[],extra:[],results:{},fees:{},skills:[],intakeDone:i%4!==0,startYear:sy,createdAt:Date.now()+i};
  S.students[id]=st;st.code=nextCode(sy,st.branchId);ids.push(id);
 });
 /* half-track picks 3 */
 Object.values(S.students).filter(s=>s.demo&&s.track==='half').forEach(s=>{s.picked=C.subjects.filter(x=>!x.deleted&&x.cohortId===s.cohortId&&x.term===cfgS().term).slice(0,3).map(x=>x.id)});
 /* sessions + marks */
 const dates=[];for(let i=0;i<6;i++){const d=new Date();d.setDate(d.getDate()-7*(5-i));dates.push(d.toISOString().slice(0,10))}
 act.forEach(co=>{
  const subs=C.subjects.filter(x=>!x.deleted&&x.cohortId===co.id&&x.term===cfgS().term).slice(0,2);
  subs.forEach((sb,si)=>{
   BR().forEach(br=>['am','pm'].forEach(sh=>{
    dates.forEach((d,di)=>{
     const m={};Object.values(S.students).filter(s=>s.demo&&s.branchId===br.id&&s.cohortId===co.id&&(s.shift||'am')===sh&&eligible(s,sb)).forEach(s=>{const r=rnd();m[s.id]=r<.72?'p':r<.82?'l1':r<.86?'l2':r<.95?'a':'x'});
     if(!Object.keys(m).length)return;
     const id='dm'+uid()+si+sh+di+br.id;S.sessions[id]={id,demo:true,branchId:br.id,cohortId:co.id,subjectId:sb.id,date:d,shift:sh,year:cfgS().year,marks:m,extraIds:[]};mark('sessions/'+id);
    });
   }));
   /* results */
   Object.values(S.students).filter(s=>s.demo&&s.cohortId===co.id&&eligible(s,sb)).forEach(s=>{
    const r=rnd();s.results[sb.id]=r<.12?{noShow:true}:r<.3?{q1:6,q2:5,final:Math.round(30+rnd()*18)}:r<.4?{q1:6,final:42,resit:Math.round(50+rnd()*30)}:r<.8?{q1:Math.round(6+rnd()*4),q2:Math.round(6+rnd()*4),final:Math.round(55+rnd()*40)}:{};
   });
  });
 });
 /* excuses */
 const some=Object.values(S.students).filter(s=>s.demo);
 [['approved','سفر'],['pending','ظرف عائلي'],['pending','مرض']].forEach(([stt,why],i)=>{const id='dm'+uid()+'e'+i,d=dates[4];S.excuses[id]={id,demo:true,studentId:some[i*3].id,from:d,to:d,reason:why,status:stt,createdAt:Date.now()};mark('excuses/'+id)});
 /* fees */
 const k=termKey();
 some.forEach((s,i)=>{const r=rnd();if(r<.5)s.fees[k]={payments:[{id:'p'+s.id,amount:feeDue(s,k),method:i%2?'instapay':'cash',date:dates[3]}]};else if(r<.7)s.fees[k]={payments:[{id:'p'+s.id,amount:Math.round(feeDue(s,k)/2),method:'instapay',date:dates[3]}]}});
 /* skills */
 some.slice(0,8).forEach((s,i)=>{if(C.skills.length)s.skills.push({skillId:C.skills[(i*3)%C.skills.length].id,level:i%2?'potential':'have',note:'',src:'me'})});
 some.forEach(s=>mark('students/'+s.id));mark('cfg/main');
}

/* ---- عينة من كشف حضور حقيقي (سنة أولى) ---- */
const SHEET=[
['مريم خالد نصر','السبت (ص) الثلاثاء (م)','ppppppa'],
['منة هيمن ابراهيم','مستمعة','ppppppp'],
['نجلاء احمد','سبت فقط','ppppppp'],
['ندى عادل محمد','السبت (م) الثلاثاء (ص)','ppppppp'],
['لينا حازم','','ppppppp'],
['نهى عمرو عبد المنعم','السبت (ص) الثلاثاء (م)','ppppppp'],
['نور رمضان','','ppppapp'],
['نور محمد عبد الشافي','','ppppppp'],
['هبة سيد','','ppppppa'],
['مريم خالد عبد المؤمن','','ppppppp'],
['إيمان محمد محمود','السبت (م) الثلاثاء (ص)','ppppppp'],
['ولاء عبد الودود','السبت (م) الثلاثاء (م)','ppppapp'],
['منى عبد العظيم','السبت (ص) الثلاثاء (م)','ppppppp'],
['حلا يونس','السبت (ص) الثلاثاء (م)','ppppppp']];
const sheetCount=()=>Object.values(S.students).filter(s=>s.sample).length;
A.sheetload=async()=>{
 if(sheetCount()){toast('العينة موجودة بالفعل');return}
 if(!await ask('هتتضاف 14 طالبة من الكشف (سنة أولى) مع حضور 7 محاضرات، عشان تشوفي شكل البيانات الحقيقية. تقدري تمسحيها بزرار واحد.','إضافة'))return;
 try{if(S.db)await backupNow(true)}catch(e){console.error(e)}
 const C=S.cfg,co=C.cohorts.find(c=>c.order===1)||C.cohorts[0];
 if(!(co.days||[]).length)co.days=[6,2];
 const sb={id:'sh'+uid(),sample:true,cohortId:co.id,term:cfgS().term,name:'مادة الكشف (الاسم غير مكتوب)',slot:0};
 C.subjects.push(sb);
 const baseY=parseInt(String(cfgS().year).slice(0,4),10)||2026,sy=baseY+'-'+(baseY+1),ids=[];
 SHEET.forEach(([name,note,m],i)=>{
  const id='sh'+uid()+i,sh=/^السبت \(م\)/.test(note)?'pm':'am';
  const st={id,sample:true,name,cohortId:co.id,shift:sh,track:'full',status:'active',phone:'',gov:'',area:'',notes:note,picked:[],extra:[],results:{},fees:{},skills:[],intakeDone:false,startYear:sy,createdAt:Date.now()+i};
  S.students[id]=st;st.code=nextCode(sy);ids.push(id);mark('students/'+id);
 });
 const dates=['2026-11-03','2026-11-07','2026-11-10','2026-11-14','2026-11-17','2026-11-21','2026-11-24'];
 dates.forEach((d,di)=>{
  const marks={};SHEET.forEach((r,i)=>{marks[ids[i]]=r[2][di]==='a'?'a':'p'});
  const id='sh'+uid()+'s'+di;S.sessions[id]={id,sample:true,cohortId:co.id,subjectId:sb.id,date:d,shift:'am',year:cfgS().year,marks,extraIds:[]};mark('sessions/'+id);
 });
 mark('cfg/main');bump();render();toast('اتضافت ✓');
};
A.sheetclear=async()=>{
 if(!await ask('هتتمسح طالبات الكشف والحضور بتاعهم فقط.','مسح العينة',true))return;
 Object.keys(S.students).forEach(id=>{if(S.students[id].sample){delete S.students[id];mark('students/'+id)}});
 Object.keys(S.sessions).forEach(id=>{if(S.sessions[id].sample){delete S.sessions[id];mark('sessions/'+id)}});
 S.cfg.subjects=S.cfg.subjects.filter(x=>!x.sample);mark('cfg/main');
 bump();render();toast('اتمسحت');
};

/* ---- فورم التعارف المطبوع ---- */
const RF_LOGO='data:image/png;base64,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';
function regFormHtml(){
 const c=cfgS(),L=FIELDS.filter(f=>!['notes','illness','meds','tg','whatsapp','interests'].includes(f[0]));
 const line=(l,tall)=>`<div class="rf-r"><span class="rf-l">${l}</span><span class="rf-v${tall?' tall':''}"></span></div>`;
 const box=a=>a.map(x=>'<span class="rf-b">☐ '+esc(x)+'</span>').join('');
 const co=S.cfg.cohorts.slice().sort((a,b)=>a.order-b.order).map(x=>x.name);
 const yn=['نعم','لا'];
 return `<div id="pform" dir="rtl"><div class="rf-h"><img src="${RF_LOGO}" alt="الفريدة"><div class="rf-tt"><div class="rf-t">استمارة تسجيل طالبة جديدة</div><div class="rf-s">أكاديمية الفريدة للقرآن وعلومه • العام الدراسي ${esc(c.year||'')}</div></div><img class="rf-ay" src="${AY_LOGO}" alt="عين اليقين"></div>
 <div class="rf-sec">البيانات الشخصية</div>
 ${line('الاسم رباعي (بالعربي)')}${line('الرقم القومي')}${line('رقم التليفون (تليجرام)')}${line('يوزر تليجرام')}${line('واتساب (لو مختلف)')}${line('المحافظة')}${line('المنطقة')}
 <div class="rf-sec">الدراسة والأسرة</div>
 <div class="rf-r"><span class="rf-l">المؤهل الدراسي</span><span class="rf-c">${box(['إعدادية','ثانوية عامة','ثانوية أزهرية','دبلوم','بدرس في الجامعة','متخرجة','دراسات عليا','غير ذلك'])}</span></div>
 ${line('اسم الجامعة')}${line('الوظيفة (إن وجدت)')}${line('لو متزوجة: وظيفة الزوج ومحل العمل')}${line('وظيفة الوالد')}${line('وظيفة الوالدة')}${line('الإخوة ووظائفهم')}
 <div class="rf-r"><span class="rf-l">سبق لكِ تلقي العلم الشرعي؟</span><span class="rf-c">${box(yn)}</span></div>
 <div class="rf-sec">الصحة والطوارئ</div>
 <div class="rf-r"><span class="rf-l">أمراض؟</span><span class="rf-c">${box(yn)}</span><span class="rf-l" style="width:auto">لو نعم، اذكري:</span><span class="rf-v"></span></div>
 <div class="rf-r"><span class="rf-l">أدوية؟</span><span class="rf-c">${box(yn)}</span><span class="rf-l" style="width:auto">لو نعم، اذكري:</span><span class="rf-v"></span></div>
 ${line('رقم الطوارئ ودرجة القرابة')}
 <div class="rf-sec">بيانات الالتحاق</div>
 <div class="rf-r"><span class="rf-l">الدفعة</span><span class="rf-c">${box(co)}</span></div>
 <div class="rf-r"><span class="rf-l">الفترة</span><span class="rf-c">${box(['صباحية','مسائية'])}</span></div>
 <div class="rf-r"><span class="rf-l">نظام الدراسة</span><span class="rf-c">${box(['سنة كاملة','نص سنة'])}</span></div>
 <div class="rf-r"><span class="rf-l">المبلغ المدفوع</span><span class="rf-v"></span><span class="rf-l" style="width:auto">طريقة الدفع</span><span class="rf-c">${box(['انستاباي','محفظة','كاش'])}</span></div>
 <div class="rf-f"><div>توقيع الطالبة: ......................</div><div>التاريخ: ....../....../..........</div><div>اعتماد الإدارة: ......................</div></div></div>`;
}
const RF_CSS='#pform{font-family:Tahoma,Arial,sans-serif}.rf-h{display:flex;align-items:center;gap:14px;border-bottom:3px solid #1b9727;padding-bottom:10px;margin-bottom:6px}.rf-h img{height:84px;width:auto}.rf-tt{flex:1;text-align:center}.rf-t{font-size:22px;font-weight:800;color:#00305d}.rf-s{font-size:13px;color:#555;margin-top:4px}.rf-sec{font-weight:700;margin:12px 0 4px;background:#00305d;color:#fff;padding:4px 10px;border-radius:6px;-webkit-print-color-adjust:exact;print-color-adjust:exact}.rf-r{display:flex;gap:8px;align-items:flex-end;margin:7px 0;font-size:14px}.rf-l{flex:none;width:150px;font-weight:600;color:#00305d}.rf-v{flex:1;border-bottom:1px dotted #777;height:22px}.rf-v.tall{height:46px}.rf-c{flex:1;display:flex;flex-wrap:wrap;gap:4px 14px}.rf-b{white-space:nowrap}.rf-f{display:flex;justify-content:space-between;gap:10px;margin-top:26px;font-size:13px;flex-wrap:wrap;border-top:1px solid #ccc;padding-top:10px}';
A.rfprint=()=>{try{window.print()}catch(e){toast('الطباعة مش متاحة هنا، استخدمي «تنزيل ملف»')}};
A.rfsave=()=>saveFile('فورم-التعارف.html','<!doctype html><html dir="rtl" lang="ar"><meta charset="utf-8"><title>استمارة تسجيل</title><style>body{font-family:Tahoma,Arial,sans-serif;max-width:720px;margin:20px auto;padding:0 16px}'+RF_CSS+'</style><body>'+regFormHtml()+'</body></html>');
A.demoload=async()=>{
 if(demoCount()){toast('البيانات التجريبية موجودة بالفعل');return}
 if(!await ask('هتتضاف 40 طالبة تجريبية (مع حضور ونتايج ومصاريف) عشان تجربي بيهم. بيانات الحقيقية مش هتتأثر، وتقدري تمسحي التجريبي بزرار واحد.','إضافة'))return;
 try{if(S.db)await backupNow(true)}catch(e){console.error(e)}
 loadDemo();bump();render();toast('اتضافت ✓');
};
A.democlear=async()=>{
 if(!await ask('هتتمسح كل الطالبات والحضور والنتايج التجريبية فقط. الحقيقي مش هيتأثر.','مسح التجريبي',true))return;
 Object.keys(S.students).forEach(id=>{if(S.students[id].demo){delete S.students[id];mark('students/'+id)}});
 Object.keys(S.sessions).forEach(id=>{if(S.sessions[id].demo){delete S.sessions[id];mark('sessions/'+id)}});
 Object.keys(S.excuses).forEach(id=>{if(S.excuses[id].demo){delete S.excuses[id];mark('excuses/'+id)}});
 S.cfg.subjects=S.cfg.subjects.filter(s=>!s.demo);mark('cfg/main');
 bump();render();toast('اتمسحت ✓');
};

function vBackup(){
 const lb=cfgS().lastBackup;
 let h=back('النسخ الاحتياطي والتصدير')+roNote();
 h+=`<div class="card"><div class="b">نسخة احتياطية على السيرفر</div><div class="sm mute" style="margin:4px 0 8px">بتتعمل تلقائيًا مرة كل يوم لما حد يفتح السيستم (بنحتفظ بآخر 10 نسخ). آخر نسخة: ${lb?new Date(lb).toLocaleString('ar-EG'):'لسه'}.</div>${S.ro||!S.db?'':'<button class="btn pri" data-a="bknow">عمل نسخة دلوقتي</button>'}</div>`;
 if(!S.ro)h+=`<div class="card"><div class="b">📋 عينة من كشف حقيقي</div><div class="sm mute" style="margin:4px 0 8px">${sheetCount()?'فيه '+sheetCount()+' طالبة من الكشف دلوقتي.':'تضيف 14 طالبة سنة أولى من الكشف المصوّر مع حضور 7 محاضرات.'}</div><div class="row wrap"><button class="btn pri" data-a="sheetload">تحميل العينة</button>${sheetCount()?'<button class="btn danger" data-a="sheetclear">مسح العينة</button>':''}</div></div>`;
 if(!S.ro)h+=`<div class="card"><div class="b">🧪 بيانات تجريبية</div><div class="sm mute" style="margin:4px 0 8px">${demoCount()?'فيه '+demoCount()+' طالبة تجريبية دلوقتي.':'تضيف 40 طالبة بحضور ونتايج ومصاريف عشان تجربي السيستم.'} التجريبي ليه علامة وبيتمسح لوحده من غير ما يلمس بياناتك الحقيقية.</div><div class="row wrap"><button class="btn pri" data-a="demoload">إضافة بيانات تجريبية</button>${demoCount()?'<button class="btn danger" data-a="democlear">مسح التجريبي</button>':''}</div></div>`;
 h+='<h3>النسخ المحفوظة</h3>';
 if(S.ui.bks===undefined){S.ui.bks='loading';listBackups().then(l=>{S.ui.bks=l;render()}).catch(()=>{S.ui.bks=[];render()})}
 if(S.ui.bks==='loading')h+='<div class="empty">بحمّل…</div>';
 else if(!S.ui.bks.length)h+='<div class="card sm mute">مفيش نسخ على السيرفر لسه.</div>';
 else S.ui.bks.forEach(b=>{h+=`<div class="card"><div class="row sp"><div><div class="b sm">${new Date(b.at).toLocaleString('ar-EG')}</div><div class="xs mute">${b.students} طالبة ${b.auto?'• تلقائية':'• يدوية'}</div></div>${S.ro?'':`<button class="btn sm" data-a="restorebk" data-b="${b.b}">استرجاع</button>`}</div></div>`});
 h+=`<h2>تصدير بياناتك</h2><div class="card"><div class="sm mute" style="margin-bottom:8px">ملفات تتفتح في إكسل — البيانات بتاعتك وتقدري تاخديها في أي وقت.</div><div class="grid2"><button class="btn" data-a="exp" data-k="students">الطالبات</button><button class="btn" data-a="exp" data-k="att">الحضور</button><button class="btn" data-a="exp" data-k="res">النتايج</button><button class="btn" data-a="exp" data-k="pay">الدفعات</button></div><button class="btn blk" style="margin-top:8px" data-a="exp" data-k="json">نسخة كاملة (ملف JSON)</button></div>`;
 if(!S.ro)h+=`<h2>استرجاع من ملف</h2><div class="card"><div class="sm mute" style="margin-bottom:8px">اختاري ملف نسخة كاملة (JSON). الاسترجاع بيستبدل كل الداتا الحالية (وبنعمل نسخة احتياطية قبلها).</div><input type="file" accept=".json,application/json" data-c="impfile"></div>`;
 return h;
}
A.bknow=async el=>{try{toast('بعمل النسخة…');await backupNow(false);S.ui.bks=undefined;render();toast('النسخة اتعملت ✓')}catch(e){console.error(e);toast('النسخة ما نفعتش')}};
A.restorebk=async el=>{
 if(!await ask('هتستبدلي كل الداتا الحالية بالنسخة دي (وهنعمل نسخة من الحالي الأول). متأكدة؟','استرجاع',true))return;
 try{const b=S.ui.bks.find(x=>x.b===el.dataset.b);toast('بسترجع…');await restoreFrom(await fetchBackup(b));S.ui.bks=undefined;render();toast('اتسترجعت ✓')}catch(e){console.error(e);toast('الاسترجاع ما نفعش: '+(e.message||''))}
};
C.impfile=async el=>{
 const f=el.files&&el.files[0];if(!f)return;
 try{
  const o=JSON.parse(await f.text());
  if(!await ask('هتستبدلي كل الداتا الحالية بمحتوى الملف ده. متأكدة؟','استرجاع',true)){el.value='';return}
  await restoreFrom(o);S.ui.bks=undefined;render();toast('اتسترجعت ✓');
 }catch(e){console.error(e);toast('الملف ده مش صالح: '+(e.message||''));}
};
A.exp=el=>{
 const k=el.dataset.k,d=today();
 if(k==='json'){saveFile(`ain-alyaqeen-backup-${d}.json`,JSON.stringify(snapAll()));return}
 let rows=[];
 if(k==='students'){
  rows.push(['الكود','سنة الالتحاق','الاسم','الدفعة','الشعبة','النظام','الحالة','الموبايل','واتساب','تاريخ الميلاد','السن','المحافظة','المنطقة','الشغل','المؤهل','متخرجة من','شغل الوالد','شغل الوالدة','الإخوة','اهتمامات','ملاحظات','المهارات']);
  live(S.students).sort(byName).forEach(s=>rows.push([s.code,s.startYear,s.name,(cohortOf(s.cohortId)||{}).name,s.shift==='split'?'مقسمة':s.shift==='pm'?'مسائي':'صباحي',s.track==='half'?'نص المواد':'كامل',{active:'نشطة',dropped:'منسحبة',graduated:'متخرجة'}[s.status]||s.status,s.phone,s.whatsapp,s.dob,ageOf(s.dob),s.gov,s.area,s.job,s.qual,s.grad,s.fJob,s.mJob,s.sib,s.interests,s.notes,(s.skills||[]).map(x=>{const q=S.cfg.skills.find(z=>z.id===x.skillId);return q?q.name+(x.level==='potential'?' (بوتنشال)':''):''}).filter(Boolean).join(' | ')]));
 }
 if(k==='att'){
  rows.push(['التاريخ','الدفعة','المادة','الشعبة','الطالبة','الحالة']);
  const nm={p:'حاضرة',l1:'متأخرة',l2:'متأخرة كتير',a:'غايبة',x:'معتذرة'};
  live(S.sessions).sort((a,b)=>a.date.localeCompare(b.date)).forEach(s=>Object.entries(s.marks||{}).forEach(([sid,m])=>{const st=S.students[sid];rows.push([s.date,(cohortOf(s.cohortId)||{}).name,(subj(s.subjectId)||{}).name,s.shift==='pm'?'مسائي':'صباحي',st?st.name:sid,nm[m]])}));
 }
 if(k==='res'){
  rows.push(['الطالبة','الدفعة','المادة','ترم','تقييم 1','تقييم 2','النهائي','الإعادة','النتيجة']);
  live(S.students).sort(byName).forEach(st=>S.cfg.subjects.filter(s=>!s.deleted&&eligible(st,s)).forEach(sb=>{const r=resOf(st,sb.id);rows.push([st.name,(cohortOf(st.cohortId)||{}).name,sb.name,sb.term,r.q1,r.q2,r.final,r.resit,SS[subStatus(st,sb)][0]])}));
 }
 if(k==='pay'){
  rows.push(['الطالبة','الدفعة','الترم','المبلغ','الطريقة','التاريخ','رقم العملية']);
  live(S.students).sort(byName).forEach(st=>Object.entries(st.fees||{}).forEach(([key,f])=>{(f.payments||[]).forEach(p=>rows.push([st.name,(cohortOf(st.cohortId)||{}).name,key,p.amount,METH[p.method]||p.method||'',p.date,p.ref]));if(f.exempt)rows.push([st.name,(cohortOf(st.cohortId)||{}).name,key,0,'معفية','',''])}));
 }
 saveFile(`ain-alyaqeen-${k}-${d}.csv`,toCSV(rows));
};

/* ====== trash ====== */
function vTrash(){
 const T=[];
 Object.values(S.students).filter(x=>x.deleted).forEach(x=>T.push({k:'students',id:x.id,t:'طالبة: '+x.name}));
 Object.values(S.sessions).filter(x=>x.deleted).forEach(x=>T.push({k:'sessions',id:x.id,t:'جلسة حضور: '+((subj(x.subjectId)||{}).name||'')+' '+fmtD(x.date)}));
 Object.values(S.excuses).filter(x=>x.deleted).forEach(x=>T.push({k:'excuses',id:x.id,t:'اعتذار: '+((S.students[x.studentId]||{}).name||'')}));
 S.cfg.subjects.filter(x=>x.deleted).forEach(x=>T.push({k:'subjects',id:x.id,t:'مادة: '+x.name+' ('+((cohortOf(x.cohortId)||{}).name||'')+')'}));
 let h=back('المحذوفات')+roNote();
 if(!T.length)return h+'<div class="empty">السلة فاضية.</div>';
 T.forEach(x=>{h+=`<div class="card"><div class="row sp"><div class="sm grow">${esc(x.t)}</div>${S.ro?'':`<button class="btn sm" data-a="untrash" data-k="${x.k}" data-id="${x.id}">استرجاع</button><button class="btn sm danger" data-a="purge" data-k="${x.k}" data-id="${x.id}">مسح نهائي</button>`}</div></div>`});
 return h;
}
A.untrash=el=>{
 const k=el.dataset.k,id=el.dataset.id;
 if(k==='subjects'){subj(id).deleted=false;mark('cfg/main')}else{S[k][id].deleted=false;mark(k+'/'+id)}
 bump();render();toast('اترجعت ✓');
};
A.purge=async el=>{
 if(!await ask('مسح نهائي — مش هتقدري ترجعيها.','مسح نهائي',true))return;
 const k=el.dataset.k,id=el.dataset.id;
 if(k==='subjects'){S.cfg.subjects=S.cfg.subjects.filter(x=>x.id!==id);mark('cfg/main')}else{delete S[k][id];mark(k+'/'+id)}
 bump();render();
};


/* ====== carried subjects ====== */
const CARRY_ST=['absfail','fail','resit','noshow'];
const CARRY_L={absfail:'سقطت بالغياب',fail:'راسبة',resit:'محتاجة إعادة',noshow:'غابت عن الامتحان',old:'متراكمة من سنة سابقة'};
function carryRows(){
 const rows=[];
 live(S.students).filter(s=>s.status==='active').sort(byName).forEach(st=>{
  mySubjects(st).forEach(sb=>{
   const c=subStatus(st,sb),old=(st.extra||[]).includes(sb.id)&&sb.cohortId!==st.cohortId;
   if(CARRY_ST.includes(c))rows.push({st,sb,c,k:c,old});
   else if(old&&c!=='pass')rows.push({st,sb,c,k:'old',old});
  });
 });
 return rows;
}
const carryCount=()=>{try{return carryRows().length}catch(e){return 0}};
function vCarry(){
 const R=carryRows(),f=S.ui.cf||'all';
 let h=back('المواد المتراكمة');
 h+=`<div class="card sm">المواد اللي الطالبة لسه مخلصتهاش: رسوب، سقوط بالغياب، غياب عن الامتحان، أو متراكمة من سنة قبل. المادة بتتشال من القايمة أول ما تنجح فيها.</div>`;
 const cnt=k=>R.filter(r=>k==='all'||r.k===k).length;
 h+=`<div class="chips">${['all',...Object.keys(CARRY_L)].map(k=>`<button class="chip ${f===k?'on':''}" data-a="cf" data-v="${k}">${k==='all'?'الكل':CARRY_L[k]} ${cnt(k)}</button>`).join('')}</div>`;
 const L=R.filter(r=>f==='all'||r.k===f);
 if(!L.length)return h+'<div class="empty">مفيش مواد متراكمة 🎉</div>';
 const by={};L.forEach(r=>(by[r.st.id]=by[r.st.id]||{st:r.st,items:[]}).items.push(r));
 Object.values(by).forEach(({st,items})=>{
  h+=`<div class="card tap" data-a="prof" data-id="${st.id}"><div class="row sp"><div class="b sm">${esc(st.name)}</div><span class="xs mute">${esc((cohortOf(st.cohortId)||{}).name||'')}</span></div>${items.map(r=>`<div class="srow"><div class="grow sm">${esc(r.sb.name)} <span class="xs mute">${esc((cohortOf(r.sb.cohortId)||{}).name||'')} • ترم ${r.sb.term}</span></div><span class="badge ${r.k==='old'?'warn':'bad'}">${CARRY_L[r.k]}</span></div>`).join('')}</div>`;
 });
 h+=`<button class="btn blk" data-a="expcarry">تصدير CSV</button>`;
 return h;
}
A.cf=el=>{S.ui.cf=el.dataset.v;render()};
A.expcarry=()=>{
 const rows=[['الطالبة','الدفعة','المادة','دفعة المادة','ترم','الحالة']];
 carryRows().forEach(r=>rows.push([r.st.name,(cohortOf(r.st.cohortId)||{}).name,r.sb.name,(cohortOf(r.sb.cohortId)||{}).name,r.sb.term,CARRY_L[r.k]]));
 saveFile(`ain-alyaqeen-carried-${today()}.csv`,toCSV(rows));
};

/* ====== move a student (shared with year-close) ====== */
function freezeFees(st){Object.keys(st.fees||{}).forEach(k=>{const f=st.fees[k];if(f&&!f.exempt&&!hasV(f.due))f.due=feeDue(st,k)})}
function moveStudent(st,o){
 const year=cfgS().year,failed=yearPlan(st).failed;
 freezeFees(st);
 (st.history=st.history||[]).push(histSnap(st,o.graduate?'graduate':(o.cohortId===st.cohortId?'repeat':'promote'),{manual:!!o.manual,...(o.extra||{})}));
 st.results=st.results||{};
 if(o.track&&!o.graduate)st.track=o.track;
 if(o.graduate){st.status='graduated';st.gradYear=year;st.extra=[];st.picked=[]}
 else{
  failed.forEach(id=>delete st.results[id]);
  if(o.repeat)S.cfg.subjects.filter(s=>s.cohortId===st.cohortId).forEach(s=>{delete st.results[s.id]});
  st.cohortId=o.cohortId;st.extra=o.carry?failed.filter(id=>(subj(id)||{}).cohortId!==o.cohortId):[];st.picked=[];
 }
 mark('students/'+st.id);
}
A.movest=el=>{
 const st=S.students[el.dataset.id],co=cohortOf(st.cohortId),p=yearPlan(st);
 const stats=S.cfg.subjects.filter(s=>!s.deleted&&eligible(st,s)).map(s=>({s,c:subStatus(st,s)}));
 let h=`<div class="sm mute">${esc(st.name)} — الدفعة الحالية: <b>${esc((co||{}).name||'')}</b></div>`;
 h+='<div class="card">'+(stats.length?stats.map(x=>`<div class="srow"><div class="grow sm">${esc(x.s.name)}</div><span class="badge ${SS[x.c][1]}">${SS[x.c][0]}</span></div>`).join(''):'<div class="sm mute">مفيش مواد.</div>')+'</div>';
 h+=`<label class="f">تتنقل لـ</label><select id="mv_c">${cohortOpts((co&&co.next)||st.cohortId)}<option value="__grad">تخرج</option></select>`;
 h+=`<label class="f">النظام في السنة الجديدة</label><select id="mv_t"><option value="full" ${st.track!=='half'?'selected':''}>سنة كاملة</option><option value="half" ${st.track==='half'?'selected':''}>نص سنة</option></select>`;
 h+=`<label class="row sm" style="margin-top:10px"><input type="checkbox" id="mv_k" ${p.failed.length&&cfgS().carry?'checked':''}> ترحّل المواد الراسبة (${p.failed.length}) كمواد متراكمة</label>`;
 h+=`<div class="xs mute" style="margin-top:6px">نتايج المواد الراسبة بتتصفّر وتتحفظ في سجل الطالبة. هنعمل نسخة احتياطية قبلها.</div>`;
 h+=`<button class="btn pri blk" style="margin-top:10px" data-a="movego" data-id="${st.id}">نقل</button>`;
 openModal('نقل الطالبة لدفعة',h);
};
A.movego=async el=>{
 const st=S.students[el.dataset.id],v=$('#mv_c').value,k=$('#mv_k').checked;
 if(!await ask('هتتنقل الطالبة '+st.name+'. متأكدة؟','نقل'))return;
 try{if(S.db)await backupNow(true)}catch(e){console.error(e)}
 moveStudent(st,v==='__grad'?{graduate:true,manual:true}:{cohortId:v,carry:k,manual:true,track:$('#mv_t').value});
 bump();closeModal();render();toast('اتنقلت ✓');
};

/* ====== التقارير: Excel + PDF ====== */
const RP=()=>S.ui.rp||(S.ui.rp={type:'results',cohort:null,term:'1',shift:'all'});
const REPS=[['results','📝','نتايج الامتحانات','coh term sy'],['att','✅','الحضور والغياب (ملخص)','coh term sy'],['cmpb','🏢','مقارنة الفروع','cmp'],['near','🔔','قربوا من حد الغياب','coh term all'],['month','📆','التقرير الشهري للإدارة','month'],['attd','🗓','كشف الحضور بالتواريخ','coh term subj sy'],['exd','🧾','كشف الدرجات بالمواد','coh term subj sy'],['fees','💰','المصاريف','coh term all'],['carry','📚','المواد المتراكمة','coh all'],['studs','👩‍🎓','بيانات الطالبات','coh all'],['exc','🎓','كشف النتيجة','coh term shift'],['hist','🕘','سجل السنين','coh all hy'],['custom','🧩','تقرير مخصص','custom']];
const CF=()=>{const U=RP();return U.cf||(U.cf={c:'all',sh:'all',tr:'all',st:'active',fee:'all',carry:'all',over:'all',skill:'',q:''})};
const CCOLS=[['code','الكود',1],['name','الاسم',3],['coh','الدفعة',1.6],['shift','الشعبة',1],['track','النظام',1],['status','الحالة',1],['phone','الموبايل',1.7],['wa','واتساب',1.7],['age','السن',.7],['gov','المحافظة',1.4],['area','المنطقة',1.4],['job','الشغل',1.8],['qual','المؤهل',1.8],['att','متوسط الحضور',1.2],['avg','متوسط الدرجات',1.2],['carry','عدد المتراكم',1],['fee','المتبقي من المصاريف',1.4],['skills','المهارات',3]];
function reportData(){
 const U=RP(),cos=S.cfg.cohorts.slice().sort((a,b)=>a.order-b.order);
 if(!U.cohort||!cohortOf(U.cohort))U.cohort=(cos[0]||{}).id;
 const subs=S.cfg.subjects.filter(s=>!s.deleted&&s.cohortId===U.cohort&&(U.term==='all'||String(s.term)===String(U.term))).sort((a,b)=>a.term-b.term);
 const L=live(S.students).filter(st=>st.status==='active'&&subs.some(sb=>eligible(st,sb))).sort(byName);
 const rows=L.map(st=>{
  let pass=0,bad=0,miss=0,n=0;const PL=[],FL=[],ML=[];
  const cells=subs.map(sb=>{
   if(!eligible(st,sb))return{t:'—',k:'na'};
   n++;const c=subStatus(st,sb),r=resOf(st,sb.id);
   if(c==='pass'){pass++;PL.push(sb.name);return{t:hasV(r.resit)&&!(+r.final>=cfgS().passMark)?String(r.resit)+' (إ)':String(hasV(r.final)?r.final:'ناجحة'),k:'pass'}}
   if(c==='fail'){bad++;FL.push(sb.name);return{t:hasV(r.resit)?String(r.resit)+' (إ)':String(r.final),k:'fail'}}
   if(c==='absfail'){bad++;FL.push(sb.name+' (غياب)');return{t:'غياب',k:'fail'}}
   if(c==='noshow'){bad++;FL.push(sb.name+' (غابت عن الامتحان)');return{t:'غابت',k:'fail'}}
   if(c==='resit'){miss++;FL.push(sb.name+' (إعادة)');return{t:String(r.final)+' → إعادة',k:'resit'}}
   miss++;return{t:'—',k:'pend'}
  });
  const res=!n?'':miss?'ناقصة':bad?'متراكم '+bad:'ناجحة';
  return{st,cells,PL,FL,res,rk:!n?'na':miss?'pend':bad?'fail':'pass'};
 });
 return{U,cos,subs,rows};
}

const rc=(t,k)=>({t:String(t==null?'':t),k:k||''});
function repData(){
 const U=RP(),type=U.type,def=REPS.find(x=>x[0]===type),opt=def[3];
 const cos=S.cfg.cohorts.slice().sort((a,b)=>a.order-b.order);
 const allowAll=opt.includes('all');
 if(U.cohort==='all'&&!allowAll)U.cohort=null;
 if(U.cohort!=='all'&&(!U.cohort||!cohortOf(U.cohort)))U.cohort=(cos[0]||{}).id;
 const co=U.cohort==='all'?{name:'كل الدفعات'}:(cohortOf(U.cohort)||{});
 const termL=U.term==='all'?'الترمين':'ترم '+U.term;
 const stIn=st=>U.cohort==='all'||st.cohortId===U.cohort;
 const R={type,cos,opt,U,co,termL,head:[],rows:[],w:[],al:[],name:def[2],sub:'',sum:''};
 {const ys=[cfgS().year];Object.values(S.students).forEach(s=>(s.history||[]).forEach(x=>{if(x.year&&!ys.includes(x.year))ys.push(x.year)}));R.years=ys.sort().reverse()}
 const num=(i)=>rc(i+1,'');
 const H=(t,s)=>({t,s:s||''});
 if((type==='results'||type==='att')&&U.ry&&U.ry!==cfgS().year){
  const yr=U.ry,ent=[];
  live(S.students).sort(byName).forEach(st=>{const h=(st.history||[]).find(x=>x.year===yr&&x.cohortId===U.cohort);if(h)ent.push({st,h})});
  const sm=new Map();ent.forEach(({h})=>(h.subs||[]).forEach(z=>{if(U.term==='all'||String(z.term)===String(U.term))sm.set(z.id,z)}));
  const subs=[...sm.values()].sort((a,b)=>a.term-b.term);
  const kc={pass:'pass',fail:'fail',absfail:'fail',noshow:'fail',resit:'resit',pending:'pend'};
  R.head=[H('م'),H('الكود'),H('الاسم'),...subs.map(s=>H(s.name,type==='att'?'حضور • غياب':U.term==='all'?'ترم '+s.term:'')),H(type==='att'?'متوسط الحضور':'النتيجة')];
  R.w=[.5,1,3,...subs.map(()=>type==='att'?1.5:1.3),1.2];R.al=['c','c','r',...subs.map(()=>'c'),'c'];
  let bad=0,ok=0;
  R.rows=ent.map(({st,h},i)=>{let b=0,n=0;const cells=subs.map(sb=>{const z=(h.subs||[]).find(q=>q.id===sb.id);if(!z)return rc('—','na');n++;
    if(type==='att')return rc(pct(z.rate)+' • '+z.pen,z.st==='absfail'?'fail':'pass');
    const s=z.st;if(s==='pass')return rc(String(z.final!=null?z.final:'ناجحة'),'pass');if(s==='absfail'){b++;return rc('غياب','fail')}if(s==='noshow'){b++;return rc('غابت','fail')}if(s==='fail'){b++;return rc(String(z.resit!=null?z.resit+' (إ)':z.final),'fail')}return rc('—','pend')});
   if(b)bad++;else ok++;
   return[num(i),rc(st.code),rc(st.name),...cells,type==='att'?rc(pct(h.rate),''):rc(b?'متراكم '+b:'ناجحة',b?'fail':'pass')]});
  R.sub=co.name+' — '+termL+' — سنة '+yr+' (من السجل)';R.foot=type==='att'?'الخانة: نسبة الحضور • عدد الغياب (من لقطة آخر السنة)':'الحد الأدنى للنجاح '+cfgS().passMark+' • (إ) درجة الإعادة';
  R.sum=type==='att'?'':`<span class="badge ok">ناجحة ${ok}</span><span class="badge bad">متراكم ${bad}</span>`;R.n=ent.length;R.items=subs.map(s=>s.name);R.ry=yr;
  if(!ent.length)R.sub+=' — مفيش بيانات محفوظة للسنة دي';
 }else if(type==='results'){
  const D=reportData();R.D=D;
  R.head=[H('م'),H('الكود'),H('الاسم'),...D.subs.map(s=>H(s.name,D.U.term==='all'?'ترم '+s.term:'')),H('النتيجة')];
  R.w=[.5,1,3,...D.subs.map(()=>1.3),1.2];R.al=['c','c','r',...D.subs.map(()=>'c'),'c'];
  R.rows=D.rows.map((r,i)=>[num(i),rc(r.st.code),rc(r.st.name),...r.cells.map(c=>rc(c.t,c.k)),rc(r.res,r.rk)]);
  R.sub=co.name+' — '+termL+' — سنة '+cfgS().year;
  R.foot='الحد الأدنى للنجاح '+cfgS().passMark+'  •  (إ) درجة الإعادة';
  const sm={pass:0,fail:0,pend:0};D.rows.forEach(r=>{if(sm[r.rk]!==undefined)sm[r.rk]++});
  R.sum=`<span class="badge ok">ناجحة ${sm.pass}</span><span class="badge bad">متراكم ${sm.fail}</span><span class="badge warn">ناقصة ${sm.pend}</span>`;
  R.n=D.rows.length;R.items=D.subs.map(s=>s.name);
 }else if(type==='att'){
  const subs=S.cfg.subjects.filter(s=>!s.deleted&&s.cohortId===U.cohort&&(U.term==='all'||String(s.term)===String(U.term))).sort((a,b)=>a.term-b.term);
  const L=live(S.students).filter(st=>st.status==='active'&&subs.some(sb=>eligible(st,sb))).sort(byName);
  R.head=[H('م'),H('الكود'),H('الاسم'),...subs.map(s=>H(s.name,'حضور • غياب')),H('متوسط الحضور')];
  R.w=[.5,1,3,...subs.map(()=>1.5),1.2];R.al=['c','c','r',...subs.map(()=>'c'),'c'];
  let over=0;
  R.rows=L.map((st,i)=>{let anyOver=false;const cells=subs.map(sb=>{if(!eligible(st,sb))return rc('—','na');const a=att(st.id,sb.id);if(a.over)anyOver=true;return rc(pct(a.rate)+' • '+a.pen,a.over?'fail':a.warn?'resit':'pass')});if(anyOver)over++;const r=stAttRate(st);return[num(i),rc(st.code),rc(st.name),...cells,rc(pct(r),anyOver?'fail':'pass')]});
  R.sub=co.name+' — '+termL+' — سنة '+cfgS().year;R.foot='الخانة: نسبة الحضور • عدد الغياب (بعد حساب التأخير والأعذار)';
  R.sum=`<span class="badge bad">وصلوا لحد الغياب ${over}</span>`;R.n=L.length;R.items=subs.map(s=>s.name);
 }else if(type==='attd'||type==='exd'){
  const yr=U.ry||cfgS().year,cur=yr===cfgS().year;
  const subsAll=S.cfg.subjects.filter(s=>!s.deleted&&s.cohortId===U.cohort&&(U.term==='all'||String(s.term)===String(U.term))).sort((a,b)=>a.term-b.term||(a.slot||0)-(b.slot||0));
  R.subsAll=subsAll;
  if(U.sj&&U.sj!=='all'&&!subsAll.some(s=>s.id===U.sj))U.sj='all';
  const subs=U.sj&&U.sj!=='all'?subsAll.filter(s=>s.id===U.sj):subsAll;
  const years=[cfgS().year];Object.values(S.students).forEach(s=>(s.history||[]).forEach(x=>{if(!years.includes(x.year))years.push(x.year)}));R.years=years.sort().reverse();
  const used=new Set(),sname=n=>{let b=String(n).replace(/[\\\/\?\*\[\]:]/g,'').slice(0,26)||'مادة',k=b,i=2;while(used.has(k))k=b.slice(0,24)+' '+(i++);used.add(k);return k};
  const sheets=[],shL={am:'ص',pm:'م',split:'ص/م'};
  const base={name:R.name,sub:'',foot:'',al:[],w:[]};
  subs.forEach(sb=>{
   const sh={...base,name:sname(sb.name+(U.term==='all'?' ت'+sb.term:'')),head:[],rows:[],al:[],w:[],sub:co.name+' — '+sb.name+' — ترم '+sb.term+' — سنة '+yr};
   if(type==='attd'){
    const ses=live(S.sessions).filter(x=>x.subjectId===sb.id&&(x.year||cfgS().year)===yr&&Object.keys(x.marks||{}).length).sort((a,b)=>(a.date+(a.shift||'')).localeCompare(b.date+(b.shift||'')));
    const ids=new Set();ses.forEach(x=>Object.keys(x.marks).forEach(i=>ids.add(i)));
    let L=live(S.students).filter(st=>(ids.has(st.id)||(cur&&st.status==='active'&&eligible(st,sb)))).sort(byName);
    const c=cfgS();
    sh.head=[H('م'),H('الكود'),H('الاسم'),...ses.map(x=>H(fmtD(x.date).slice(0,5),shL[x.shift]||'')),H('حاضرة'),H('غايبة'),H('تأخير'),H('عذر'),H('نسبة الحضور')];
    sh.w=[.5,1,3,...ses.map(()=>.7),.8,.8,.8,.8,1];sh.al=['c','c','r',...ses.map(()=>'c'),'c','c','c','c','c'];
    sh.rows=L.map((st,i)=>{let P=0,A=0,T=0,X=0,pen=0;
     const cells=ses.map(x=>{let m=x.marks[st.id];if(isExcused(st.id,x.date)&&(m||eligible(st,sb)))m='x';else if(m==='x')m='a';if(!m)return rc('','');
      if(m==='p'){P++;return rc('✓','pass')}if(m==='a'){A++;pen+=1;return rc('✗','fail')}if(m==='l1'){T++;pen+=c.pen1;return rc('تأخير','resit')}if(m==='l2'){T++;pen+=c.pen2;return rc('تأخير+','resit')}X++;return rc('عذر','pend')});
     const valid=P+A+T;return[num(i),rc(st.code),rc(st.name),...cells,rc(P,'pass'),rc(A,A?'fail':''),rc(T,T?'resit':''),rc(X,''),rc(valid?pct(Math.max(0,1-pen/valid)):'—','')]});
    sh.foot='✓ حاضرة  ✗ غايبة  تأخير  عذر • الحروف تحت التاريخ: ص صباحي، م مسائي';
    sh.n=L.length;sh.cols=ses.length;
   }else{
    let rows=[];
    if(cur){live(S.students).filter(st=>st.status==='active'&&eligible(st,sb)).sort(byName).forEach(st=>{const r=resOf(st,sb.id),a=att(st.id,sb.id),k=subStatus(st,sb);rows.push({st,r,stt:k,abs:a.pen+' / '+a.lim})})}
    else{live(S.students).sort(byName).forEach(st=>{const h=(st.history||[]).find(x=>x.year===yr&&((x.results||{})[sb.id]||(x.subs||[]).some(z=>z.id===sb.id)));if(!h)return;const z=(h.subs||[]).find(q=>q.id===sb.id)||{};rows.push({st,r:(h.results||{})[sb.id]||{},stt:z.st||'pending',abs:z.pen!=null?String(z.pen):''})})}
    sh.head=[H('م'),H('الكود'),H('الاسم'),H('تقييم 1'),H('تقييم 2'),H('نهائي'),H('إعادة'),H('الحالة'),H('الغياب'),H('استثناء')];
    sh.w=[.5,1,3,1,1,1,1,1.4,1,2.4];sh.al=['c','c','r','c','c','c','c','c','c','r'];
    const kc={pass:'pass',fail:'fail',absfail:'fail',noshow:'fail',resit:'resit',pending:'pend'};
    sh.rows=rows.map(({st,r,stt,abs},i)=>[num(i),rc(st.code),rc(st.name),rc(hasV(r.q1)?r.q1:''),rc(hasV(r.q2)?r.q2:''),rc(hasV(r.final)?r.final:''),rc(hasV(r.resit)?r.resit:''),rc((SS[stt]||['—'])[0],kc[stt]||''),rc(abs),rc([r.exc==='pass'?'اعتُبرت ناجحة':'',r.absOk?'سماح بالغياب':'',r.excWhy||''].filter(Boolean).join(' • '))]);
    const c={pass:0,bad:0};rows.forEach(x=>{if(x.stt==='pass')c.pass++;else if(['fail','absfail','noshow'].includes(x.stt))c.bad++});
    sh.foot='حد النجاح '+cfgS().passMark+' • ناجحة '+c.pass+' • راسبة '+c.bad;sh.n=rows.length;
   }
   sheets.push(sh);
  });
  R.sheets=sheets;
  const pv=Math.min(U.pv||0,Math.max(0,sheets.length-1));U.pv=pv;const cs=sheets[pv]||{head:[],rows:[],w:[],al:[]};
  R.head=cs.head;R.rows=cs.rows;R.w=cs.w;R.al=cs.al;R.sub=cs.sub||co.name+' — سنة '+yr;R.foot=cs.foot||'';
  R.n=cs.n||0;R.items=sheets.map(s=>s.name);R.sum='';R.pvOn=true;R.ry=yr;
  if(!sheets.length)R.sub=co.name+' — مفيش مواد في الاختيار ده';
 }else if(type==='cmpb'){
  const key=termKey();
  R.head=[H('الفرع'),H('طالبات نشطة'),H('منسحبات'),H('حضور السنة'),H('وصلوا للحد'),H('قربوا'),H('مصاريف محصّلة')];
  R.w=[2,1,1,1.1,1,1,1.3];R.al=['r','c','c','c','c','c','c'];
  const T={n:0,d:0,p:0,v:0,o:0,nr:0,due:0,paid:0};
  const rows=myBrs().map(bid=>{
   const all=rawLive(S.students).filter(s=>s.branchId===bid),act=all.filter(s=>s.status==='active'),dr=all.filter(s=>s.status==='dropped').length;
   let p=0,v=0;rawLive(S.sessions).filter(x=>x.branchId===bid&&(x.year||cfgS().year)===cfgS().year).forEach(x=>Object.values(x.marks||{}).forEach(m=>{if(m==='x')return;v++;if(m==='p')p++;else if(m==='l1'||m==='l2')p+=.5}));
   let o=0,nr=0;act.forEach(st=>mySubjects(st).forEach(sb=>{const a=att(st.id,sb.id);if(a.over)o++;else if(a.warn)nr++}));
   let due=0,paid=0;act.forEach(st=>{if(feeState(st,key)==='exempt')return;due+=feeDue(st,key);paid+=feePaid(st,key)});
   T.n+=act.length;T.d+=dr;T.p+=p;T.v+=v;T.o+=o;T.nr+=nr;T.due+=due;T.paid+=paid;
   return[rc(brOf(bid).name),rc(act.length),rc(dr),rc(v?Math.round(p/v*100)+'%':'—',v&&p/v<.8?'fail':'pass'),rc(o,o?'fail':''),rc(nr,nr?'resit':''),rc(due?Math.round(paid/due*100)+'%':'—')]});
  R.rows=[...rows,[rc('الإجمالي'),rc(T.n),rc(T.d),rc(T.v?Math.round(T.p/T.v*100)+'%':'—'),rc(T.o),rc(T.nr),rc(T.due?Math.round(T.paid/T.due*100)+'%':'—')]];
  R.sub='مقارنة الفروع — ترم '+cfgS().term+' — سنة '+cfgS().year;R.foot='«وصلوا للحد» و«قربوا» = عدد المواد مش عدد الطالبات • الحضور: حاضرة + نص التأخير ÷ الإجمالي (من غير العذر)';
  R.sum='';R.n=rows.length;R.items=[];
 }else if(type==='near'){
  const A0=[];
  live(S.students).filter(st=>st.status==='active'&&stIn(st)).forEach(st=>mySubjects(st).forEach(sb=>{if(U.term!=='all'&&String(sb.term)!==String(U.term))return;const a=att(st.id,sb.id),rem=a.lim-a.pen;if(a.pen>0&&(a.over||rem<=2))A0.push({st,sb,a,rem})}));
  A0.sort((x,y)=>x.rem-y.rem||byName(x.st,y.st));
  R.head=[H('م'),H('الكود'),H('الاسم'),H('الموبايل'),H('الدفعة'),H('المادة'),H('الغياب'),H('المتبقي'),H('الحالة')];
  R.w=[.5,1,2.6,1.6,1.4,2,.9,.9,1.3];R.al=['c','c','r','c','c','r','c','c','c'];
  R.rows=A0.map((x,i)=>{const k=x.a.over?'fail':'resit';return[num(i),rc(x.st.code),rc(x.st.name),rc(x.st.phone||''),rc((cohortOf(x.st.cohortId)||{}).name||''),rc(x.sb.name),rc(x.a.pen+' / '+x.a.lim,k),rc(x.a.over?'0':String(x.rem),k),rc(x.a.over?'وصلت للحد':'قربت',k)]});
  const ov=A0.filter(x=>x.a.over).length;
  R.sub=co.name+' — '+termL+' — سنة '+cfgS().year;R.foot='الغياب = الغياب + التأخير المحسوب • المتبقي = كام غياب كمان قبل ما توصل للحد';
  R.sum=`<span class="badge bad">وصلوا للحد ${ov}</span><span class="badge warn">قربوا ${A0.length-ov}</span>`;R.n=A0.length;R.items=[];
 }else if(type==='month'){
  const cur=today().slice(0,7),mo=U.mo||cur,pm=ms=>{const d=new Date(ms);return d.getFullYear()+'-'+pad(d.getMonth()+1)};
  const ms=new Set([cur]);Object.values(S.sessions).forEach(x=>{if(x.date)ms.add(x.date.slice(0,7))});Object.values(S.students).forEach(s=>{if(s.createdAt)ms.add(pm(s.createdAt))});
  R.months=[...ms].sort().reverse();
  const mlab=new Date(mo+'-01T12:00:00').toLocaleDateString('ar-EG',{month:'long',year:'numeric'});
  R.head=[H('الدفعة'),H('طالبات نشطة'),H('حصص'),H('نسبة الحضور'),H('تأخير'),H('غياب'),H('عذر'),H('وصلوا للحد'),H('تسجيلات جديدة'),H('مصاريف اتحصّلت')];
  R.w=[2,1,.8,1.1,.8,.8,.8,1,1,1.3];R.al=['r','c','c','c','c','c','c','c','c','c'];
  const T={n:0,s:0,p:0,l:0,a:0,x:0,o:0,r:0,m:0};
  const mk=(name,stu,ses)=>{let p=0,l=0,a=0,x=0;ses.forEach(s=>Object.values(s.marks||{}).forEach(m=>{if(m==='p')p++;else if(m==='l1'||m==='l2')l++;else if(m==='a')a++;else if(m==='x')x++}));
   let o=0;stu.forEach(st=>{if(mySubjects(st).some(sb=>att(st.id,sb.id).over))o++});
   const nr=stu.filter(s=>s.createdAt&&pm(s.createdAt)===mo).length;let pay=0;stu.forEach(s=>Object.values(s.fees||{}).forEach(f=>(f.payments||[]).forEach(q=>{if(String(q.date||'').startsWith(mo))pay+=+q.amount||0})));
   const v=p+l+a,rt=v?Math.round((p+l*.5)/v*100)+'%':'—';
   T.n+=stu.length;T.s+=ses.length;T.p+=p;T.l+=l;T.a+=a;T.x+=x;T.o+=o;T.r+=nr;T.m+=pay;
   return[rc(name),rc(stu.length),rc(ses.length),rc(rt,v&&(p+l*.5)/v<.8?'fail':'pass'),rc(l),rc(a,a?'fail':''),rc(x),rc(o,o?'fail':''),rc(nr),rc(money(pay))]};
  const allS=live(S.students);
  R.rows=S.cfg.cohorts.slice().sort((a,b)=>a.order-b.order).map(c=>mk(c.name,allS.filter(s=>s.status==='active'&&s.cohortId===c.id),live(S.sessions).filter(x=>x.cohortId===c.id&&String(x.date||'').startsWith(mo)&&Object.keys(x.marks||{}).length)));
  const v=T.p+T.l+T.a;R.rows.push([rc('الإجمالي'),rc(T.n),rc(T.s),rc(v?Math.round((T.p+T.l*.5)/v*100)+'%':'—'),rc(T.l),rc(T.a),rc(T.x),rc(T.o),rc(T.r),rc(money(T.m))]);
  R.sub=mlab;R.foot='نسبة الحضور = (حاضرة + نص التأخير) ÷ (حاضرة + تأخير + غياب) • العذر مش محسوب • «وصلوا للحد» حالتهم دلوقتي مش في الشهر';
  R.sum='';R.n=R.rows.length-1;R.items=[];R.ry=mo;
 }else if(type==='fees'){
  const L=live(S.students).filter(st=>st.status==='active'&&stIn(st)).sort(byName);
  const ts=U.term==='all'?[1,2]:[+U.term];
  R.head=[H('م'),H('الكود'),H('الاسم'),H('الدفعة'),...ts.flatMap(t=>[H('مستحق','ترم '+t),H('مدفوع','ترم '+t),H('متبقي','ترم '+t)])];
  R.w=[.5,1,3,1.6,...ts.flatMap(()=>[1,1,1])];R.al=['c','c','r','c',...ts.flatMap(()=>['c','c','c'])];
  let tot=0;
  R.rows=L.map((st,i)=>[num(i),rc(st.code),rc(st.name),rc((cohortOf(st.cohortId)||{}).name),...ts.flatMap(t=>{const k=termKey(t),f=(st.fees||{})[k]||{};const d=feeDue(st,k),p=feePaid(st,k),rem=Math.max(0,d-p);if(f.exempt)return[rc('معفية','pend'),rc('—','na'),rc('—','na')];tot+=rem;return[rc(d),rc(p),rc(rem,rem>0?'fail':'pass')]})]);
  R.sub=co.name+' — '+termL+' — سنة '+cfgS().year;R.foot='المبالغ بالجنيه';
  R.sum=`<span class="badge bad">إجمالي المتبقي ${money(tot)} جنيه</span>`;R.n=L.length;R.items=[];
 }else if(type==='carry'){
  const rows=carryRows().filter(r=>stIn(r.st));
  R.head=[H('م'),H('الكود'),H('الاسم'),H('دفعتها الحالية'),H('المادة'),H('دفعة المادة'),H('الحالة')];
  R.w=[.5,1,3,1.6,2.4,1.6,1.8];R.al=['c','c','r','c','r','c','c'];
  R.rows=rows.map((r,i)=>[num(i),rc(r.st.code),rc(r.st.name),rc((cohortOf(r.st.cohortId)||{}).name),rc(r.sb.name),rc((cohortOf(r.sb.cohortId)||{}).name),rc(CARRY_L[r.k],r.k==='resit'?'resit':'fail')]);
  R.sub=co.name+' — سنة '+cfgS().year;R.foot='';R.n=rows.length;R.items=[];
  R.sum=`<span class="badge bad">${new Set(rows.map(r=>r.st.id)).size} طالبة عليها متراكم</span>`;
 }else if(type==='exc'){
  const T=U.term==='all'?9:+U.term,sf=U.shift||'all';
  const L=live(S.students).filter(st=>st.status==='active'&&st.cohortId===U.cohort&&shMatch(st,sf)).sort(byName);
  let ok=0,no=0,pendN=0;const rows=[];
  L.forEach(st=>{
   const A=new Map(),B=new Map();
   const put=(M,sb)=>{const g=((cohortOf(sb.cohortId)||{}).name||'')+' '+(+sb.term===1?'ترم أول':'ترم ثاني');if(!M.has(g))M.set(g,[]);M.get(g).push(sb.name)};
   let pend=false;
   mySubjects(st).sort((a,b)=>(a.cohortId===b.cohortId?0:a.cohortId===st.cohortId?1:-1)||a.term-b.term).forEach(sb=>{
    if(sb.cohortId===st.cohortId&&+sb.term>T)return;
    const c=subStatus(st,sb);
    if(c==='fail'||c==='resit')put(A,sb);else if(c==='absfail'||c==='noshow')put(B,sb);else if(c==='pending')pend=true;
   });
   if(pend)pendN++;
   if(!A.size&&!B.size)return;
   const fmt=M=>[...M].map(([g,s])=>g+':\n'+s.join(' - ')).join('\n\n');
   if(A.size)ok++;if(B.size)no++;
   rows.push([rc(st.name),rc(fmt(A)),rc(fmt(B))]);
  });
  rows.forEach((r,i)=>r.unshift(num(i)));
  R.head=[H('م'),H('الاسم'),H('مسموح بدخول أصحاب الأعذار'),H('غير مسموح بدخول أصحاب الأعذار')];
  R.hfill=['#eef2f7','#eef2f7','#f3dede','#dfe6f0'];R.cfill=[null,null,'#f8ecec','#e9eef6'];
  R.w=[.5,3,4,4];R.al=['c','r','c','c'];R.portrait=true;R.rows=rows;
  const br=(cfgS().branch||'').trim(),shL=sf==='am'?'فترة صباحية':sf==='pm'?'فترة مسائية':'';
  R.titleLines=['نتيجة '+(co.name||''),U.term==='all'?'الفصلين الدراسيين':'الفصل الدراسي '+(U.term==='1'?'الأول':'الثاني'),br?'فرع '+br:'',shL,cfgS().year].filter(Boolean);
  R.sub=co.name+' — '+termL+(shL?' — '+shL:'');R.foot='اللي اسمها مش مكتوب هنا يعني ناجحة';
  R.n=rows.length;R.items=[];R.sum=`<span class="badge ok">مسموح ${ok}</span><span class="badge bad">غير مسموح ${no}</span>${pendN?`<span class="badge warn">ناقصها نتيجة ${pendN}</span>`:''}`;
 }else if(type==='hist'){
  const hy=U.hy||'all',rows=[];
  live(S.students).filter(stIn).sort(byName).forEach(st=>(st.history||[]).forEach(x=>{if(hy!=='all'&&x.year!==hy)return;rows.push([st,x])}));
  rows.sort((a,b)=>String(b[1].year).localeCompare(String(a[1].year)));
  R.head=[H('م'),H('الكود'),H('الاسم'),H('السنة'),H('الدفعة'),H('القرار'),H('الحضور'),H('ناجحة'),H('متراكم'),H('مصاريف (مدفوع / مستحق)')];
  R.w=[.5,1,3,1.2,1.6,1.1,.9,1,.9,1.8];R.al=['c','c','r','c','c','c','c','c','c','c'];
  R.rows=rows.map(([st,x],i)=>{const L=x.subs||[],ok=L.filter(y=>y.st==='pass').length,fe=Object.values(x.fees||{}),due=fe.reduce((a,f)=>a+f.due,0),paid=fe.reduce((a,f)=>a+Math.min(f.paid,f.due),0);
   return[num(i),rc(st.code),rc(st.name),rc(x.year),rc((cohortOf(x.cohortId)||{}).name),rc({promote:'اترقّت',graduate:'اتخرجت',repeat:'أعادت',stay:'كملت'}[x.act]||x.act),rc(pct(x.rate)==='—'?'':pct(x.rate)),rc(L.length?ok+' / '+L.length:''),rc((x.carried||[]).length||0,(x.carried||[]).length?'fail':''),rc(fe.length?money(paid)+' / '+money(due):'')]});
  R.sub=co.name+' — '+(hy==='all'?'كل السنين':hy);R.foot='سجل السنين اللي اتقفلت';R.n=rows.length;R.items=[];R.sum='';R.years=[...new Set(live(S.students).flatMap(s=>(s.history||[]).map(x=>x.year)))].sort().reverse();
 }else if(type==='custom'){
  const F=CF(),cols=(U.cols&&U.cols.length?U.cols:['code','name','coh','phone']);
  const cmap={};carryRows().forEach(r=>{cmap[r.st.id]=(cmap[r.st.id]||0)+1});
  const key=termKey();
  let L=live(S.students);
  if(F.st!=='all')L=L.filter(s=>s.status===F.st);
  if(F.c!=='all')L=L.filter(s=>s.cohortId===F.c);
  if(F.sh!=='all')L=L.filter(s=>shMatch(s,F.sh));
  if(F.tr!=='all')L=L.filter(s=>(s.track||'full')===F.tr);
  if(F.fee!=='all')L=L.filter(s=>feeState(s,key)===F.fee);
  if(F.carry==='yes')L=L.filter(s=>cmap[s.id]);else if(F.carry==='no')L=L.filter(s=>!cmap[s.id]);
  if(F.over!=='all'){const ov=s=>mySubjects(s).some(sb=>att(s.id,sb.id).over);L=L.filter(s=>F.over==='yes'?ov(s):!ov(s))}
  if(F.skill)L=L.filter(s=>(s.skills||[]).some(x=>x.skillId===F.skill));
  const q=(F.q||'').trim();if(q)L=L.filter(s=>[s.name,s.code,s.phone,s.gov,s.area,s.job,s.interests].some(v=>(v||'').includes(q)));
  L.sort(byName);
  const avgOf=s=>{const f=[];Object.values(s.results||{}).forEach(x=>{if(hasV(x.final))f.push(+x.final)});return f.length?Math.round(f.reduce((a,b)=>a+b,0)/f.length):''};
  const val={code:s=>s.code,name:s=>s.name,coh:s=>(cohortOf(s.cohortId)||{}).name,shift:s=>s.shift==='split'?'مقسمة':s.shift==='pm'?'مسائي':'صباحي',track:s=>s.track==='half'?'نص سنة':'كامل',status:s=>({active:'نشطة',dropped:'منسحبة',graduated:'متخرجة'}[s.status]||s.status),phone:s=>s.phone,wa:s=>s.whatsapp,age:s=>ageOf(s.dob)==null?'':ageOf(s.dob),gov:s=>s.gov,area:s=>s.area,job:s=>s.job,qual:s=>s.qual,att:s=>pct(stAttRate(s))==='—'?'':pct(stAttRate(s)),avg:avgOf,carry:s=>cmap[s.id]||0,fee:s=>feeState(s,key)==='exempt'?'معفية':Math.max(0,feeDue(s,key)-feePaid(s,key)),skills:s=>(s.skills||[]).map(x=>{const k=S.cfg.skills.find(z=>z.id===x.skillId);return k?k.name+(x.level==='potential'?' (بوتنشال)':''):''}).filter(Boolean).join('، ')};
  const CC=CCOLS.filter(c=>cols.includes(c[0]));
  R.head=[H('م'),...CC.map(c=>H(c[1]))];R.w=[.5,...CC.map(c=>c[2])];R.al=['c',...CC.map(c=>c[0]==='name'||c[0]==='skills'||c[0]==='job'?'r':'c')];
  R.rows=L.map((s,i)=>[num(i),...CC.map(c=>rc(val[c[0]](s)))]);
  R.name='تقرير مخصص';R.co={name:'مخصص'};R.sub=L.length+' طالبة';R.foot='';R.n=L.length;R.items=[];R.sum='';
 }else{
  const L=live(S.students).filter(st=>st.status==='active'&&stIn(st)).sort(byName);
  R.head=[H('م'),H('الكود'),H('الاسم'),H('الدفعة'),H('الشعبة'),H('النظام'),H('الموبايل'),H('السن'),H('المحافظة')];
  R.w=[.5,1,3,1.6,1,1,1.7,.7,1.4];R.al=['c','c','r','c','c','c','c','c','c'];
  R.rows=L.map((s,i)=>[num(i),rc(s.code),rc(s.name),rc((cohortOf(s.cohortId)||{}).name),rc(s.shift==='split'?'مقسمة':s.shift==='pm'?'مسائي':'صباحي'),rc(s.track==='half'?'نص سنة':'كامل'),rc(s.phone),rc(ageOf(s.dob)==null?'':ageOf(s.dob)),rc(s.gov)]);
  R.sub=co.name+' — الطالبات النشطات';R.foot='';R.n=L.length;R.items=[];R.sum='';
 }
 return R;
}
function vReport(){
 const D=repData(),U=D.U;let tbl='';
 let h='';
 const nav=`<div class="rpn">${REPS.map(r=>`<button class="chip ${U.type===r[0]?'on':''}" data-a="rptype" data-v="${r[0]}">${r[1]} ${r[2]}</button>`).join('')}</div>`;
 h=`<div class="card"><label class="f" style="margin-top:0">📑 نوع التقرير</label><select data-c="rpf" data-k="type">${REPS.filter(r=>r[0]!=='cmpb'||myBrs().length>1).map(r=>`<option value="${r[0]}" ${U.type===r[0]?'selected':''}>${r[1]} ${r[2]}</option>`).join('')}</select></div>`;
 if(D.type==='custom'){
  const F=CF(),cs=D.cos,sel=(k,opts)=>`<select data-c="cfsel" data-k="${k}">${opts.map(([v,l])=>`<option value="${v}" ${String(F[k])===String(v)?'selected':''}>${l}</option>`).join('')}</select>`;
  h+=`<div class="card"><div class="b">فلاتر</div>
  <label class="f">الدفعة</label>${sel('c',[['all','كل الدفعات'],...cs.map(c=>[c.id,c.name])])}
  <div class="grid2"><div><label class="f">الشعبة</label>${sel('sh',[['all','الكل'],['am','صباحي'],['pm','مسائي']])}</div><div><label class="f">النظام</label>${sel('tr',[['all','الكل'],['full','كامل'],['half','نص سنة']])}</div></div>
  <div class="grid2"><div><label class="f">الحالة</label>${sel('st',[['active','نشطة'],['dropped','منسحبة'],['graduated','متخرجة'],['all','الكل']])}</div><div><label class="f">مصاريف الترم</label>${sel('fee',[['all','الكل'],['paid','مدفوعة'],['part','جزئي'],['unpaid','لم تدفع'],['exempt','معفية']])}</div></div>
  <div class="grid2"><div><label class="f">مواد متراكمة</label>${sel('carry',[['all','الكل'],['yes','عليها'],['no','مفيش']])}</div><div><label class="f">وصلت لحد الغياب</label>${sel('over',[['all','الكل'],['yes','أيوه'],['no','لا']])}</div></div>
  <label class="f">مهارة</label>${sel('skill',[['','أي مهارة'],...S.cfg.skills.map(k=>[k.id,k.cat+' — '+k.name])])}
  <label class="f">بحث (اسم / موبايل / محافظة / شغل)</label><input value="${esc(F.q||'')}" data-in="cfq"></div>
  <div class="card"><div class="b">الأعمدة اللي تظهر</div><div class="chips wr" style="margin-top:6px">${CCOLS.map(c=>`<button class="chip ${(U.cols&&U.cols.length?U.cols:['code','name','coh','phone']).includes(c[0])?'on':''}" data-a="cfcol" data-v="${c[0]}">${c[1]}</button>`).join('')}</div></div>`;
 }
 {const sel=(lab,k,opts,val)=>`<div><label class="f">${lab}</label><select data-c="rpf" data-k="${k}">${opts.map(([v,l])=>`<option value="${esc(String(v))}" ${String(val)===String(v)?'selected':''}>${esc(l)}</option>`).join('')}</select></div>`;
  const fs=[];
  if(D.opt.includes('coh'))fs.push(sel('الدفعة','cohort',[...(D.opt.includes('all')?[['all','كل الدفعات']]:[]),...D.cos.map(c=>[c.id,c.name])],U.cohort));
  if(D.opt.includes('term'))fs.push(sel('الترم','term',[['1','ترم 1'],['2','ترم 2'],['all','الترمين']],U.term));
  if(D.opt.includes('month'))fs.push(sel('الشهر','mo',(D.months||[]).map(m=>[m,new Date(m+'-01T12:00:00').toLocaleDateString('ar-EG',{month:'long',year:'numeric'})]),U.mo||today().slice(0,7)));
  if(D.opt.includes('sy'))fs.push(sel('السنة الدراسية','ry',(D.years||[cfgS().year]).map(y=>[y,y+(y===cfgS().year?' ✓':'')]),U.ry||cfgS().year));
  if(D.opt.includes('hy'))fs.push(sel('السنة','hy',[['all','كل السنين'],...(D.years||[]).map(y=>[y,y])],U.hy||'all'));
  if(D.opt.includes('shift'))fs.push(sel('الفترة','shift',[['all','كل الفترات'],['am','☀️ صباحي'],['pm','🌙 مسائي']],U.shift||'all'));
  if(D.opt.includes('subj'))fs.push(sel('المادة','sj',[['all','كل المواد'],...(D.subsAll||[]).map(s=>[s.id,s.name])],U.sj||'all'));
  if(fs.length)h+=`<div class="card"><div class="b" style="margin-bottom:2px">🎯 اختاري التقرير</div><div class="xs mute">كل خانة قايمة، دوسي عليها واختاري.</div><div class="grid2" style="margin-top:6px">${fs.join('')}</div>${D.opt.includes('subj')&&D.sheets&&D.sheets.length>1?`<div style="margin-top:4px">${sel('معاينة مادة (الـ Excel والـ PDF فيهم كل المواد)','pv',D.sheets.map((s,i)=>[i,s.name]),U.pv||0)}</div>`:''}</div>`}
 if(D.type==='exc')h+=`<label class="f">اسم الفرع (بيظهر في العنوان)</label><input value="${esc(cfgS().branch||'')}" placeholder="مثلًا: م. نصر" data-c="bind" data-p="settings.branch">`;
 h+=`<div class="card"><div class="b">${esc(D.name)}</div><div class="xs mute">${esc(D.sub)}</div><div class="b" style="margin-top:6px">${D.n} ${D.type==='carry'?'سطر':'طالبة'}${D.type==='exc'?' ظاهرة في الكشف':''}${D.items.length?' • '+D.items.length+' مادة':''}</div>${D.items.length?`<div class="xs mute" style="margin-top:4px">${D.items.map(esc).join(' • ')}</div>`:''}${D.sum?`<div class="row wrap" style="margin-top:8px">${D.sum}</div>`:''}</div>`;
 h+=D.rows.length?`<div class="rpb"><button class="btn blk ${U.view?'pri':''}" data-a="rpview">👁 ${U.view?'إخفاء':'عرض'}</button><button class="btn pri blk" data-a="rpxlsx">📊 Excel</button><button class="btn pri blk" data-a="rppdf">📄 PDF</button></div>`:'<div class="empty">مفيش بيانات للاختيار ده.</div>';
 if(U.view&&D.rows.length){
  const MAXR=300,cls={pass:'pass',fail:'fail',resit:'resit',pend:'pend',na:'pend'};
  tbl=`<div class="rtw"><table class="rt"><thead><tr>${D.head.map(x=>`<th>${esc(x.t)}${x.s?`<div class="xs">${esc(x.s)}</div>`:''}</th>`).join('')}</tr></thead><tbody>${D.rows.slice(0,MAXR).map(r=>`<tr>${r.map((c,i)=>`<td class="${cls[c.k]||''} ${D.al[i]==='r'?'rr':''}">${esc(c.t)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${D.rows.length>MAXR?`<div class="xs mute" style="margin-top:4px">معروض أول ${MAXR} سطر — التنزيل فيه الكل.</div>`:''}`;
 }
 if(D.type==='results'&&D.D&&D.rows.length){
  tbl+=`<h3>📲 رسالة النتيجة لكل طالبة (واتساب)</h3><div class="xs mute" style="margin-bottom:6px">كل رسالة فيها المواد اللي نجحت فيها واللي لسه محتاجاها. صيغتها تتعدّل من الإعدادات.</div><div class="card" style="padding:4px 12px">${D.D.rows.map(r=>{const u=waLink(r.st,resultMsg(r,D.D));return`<div class="srow"><div class="grow sm"><div class="nmr">${cdb(r.st)}${esc(r.st.name)}</div><div class="xs mute">${r.PL.length?'نجحت '+r.PL.length:''}${r.PL.length&&r.FL.length?' • ':''}${r.FL.length?'محتاجة '+r.FL.length:''}</div></div>${u?`<a class="btn sm wa" href="${u}" target="_blank" rel="noopener">واتساب</a>`:'<span class="xs mute">مفيش رقم</span>'}</div>`}).join('')}</div>`;
 }
 return back('التقارير')+roNote()+h+tbl;
}
const resultMsg=(r,D)=>fillTpl('result',r.st,{term:D.U.term==='all'?'الترمين':'ترم '+D.U.term,passed:r.PL.join('، ')||'—',failed:r.FL.join('، ')||'مفيش، مبروك 🎉'});
C.cfsel=el=>{CF()[el.dataset.k]=el.value;render()};
IN.cfq=el=>{CF().q=el.value;clearTimeout(S._cq);S._cq=setTimeout(()=>{const f=document.activeElement;render();const n=document.querySelector('[data-in=cfq]');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},350)};
A.cfcol=el=>{const U=RP(),c=U.cols&&U.cols.length?U.cols.slice():['code','name','coh','phone'],i=c.indexOf(el.dataset.v);if(i>=0)c.splice(i,1);else c.push(el.dataset.v);U.cols=c.length?c:['name'];render()};
C.rpf=el=>{const U=RP(),k=el.dataset.k,v=el.value;S.ui.nvo=false;U[k]=k==='pv'?+v:v;if(k==='cohort'||k==='type'||k==='term'||k==='ry'){U.sj='all';U.pv=0}if(k==='sj')U.pv=0;render()};
A.rptype=el=>{S.ui.nvo=false;RP().type=el.dataset.v;render()};
A.rpview=()=>{const U=RP();U.view=!U.view;render()};
A.rpco=el=>{RP().cohort=el.dataset.v;render()};
A.rphy=el=>{RP().hy=el.dataset.v;render()};
A.rpsh=el=>{RP().shift=el.dataset.v;render()};
A.rpry=el=>{const U=RP();U.ry=el.dataset.v;U.pv=0;render()};
A.rpsj=el=>{const U=RP();U.sj=el.dataset.v;U.pv=0;render()};
A.rppv=el=>{RP().pv=+el.dataset.v;render()};
A.rpterm=el=>{RP().term=el.dataset.v;render()};
/* xlsx بسيط (zip بدون ضغط) */
const CRCT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=b=>{let c=~0;for(let i=0;i<b.length;i++)c=CRCT[(c^b[i])&255]^(c>>>8);return~c>>>0};
function zipStore(files){
 const enc=new TextEncoder(),parts=[],cen=[];let off=0;
 const u16=v=>[v&255,v>>8&255],u32=v=>[v&255,v>>8&255,v>>16&255,v>>24&255];
 files.forEach(([name,txt])=>{
  const nb=enc.encode(name),d=enc.encode(txt),c=crc32(d);
  const lh=new Uint8Array([0x50,0x4b,3,4,...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(c),...u32(d.length),...u32(d.length),...u16(nb.length),...u16(0)]);
  parts.push(lh,nb,d);
  cen.push(new Uint8Array([0x50,0x4b,1,2,...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(c),...u32(d.length),...u32(d.length),...u16(nb.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]),nb);
  off+=lh.length+nb.length+d.length;
 });
 let cl=0;cen.forEach(x=>cl+=x.length);
 const end=new Uint8Array([0x50,0x4b,5,6,0,0,0,0,...u16(files.length),...u16(files.length),...u32(cl),...u32(off),0,0]);
 return new Blob([...parts,...cen,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
function xlsxBlob(D){
 const xe=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'');
 const col=i=>{let s='';i++;while(i>0){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s};
 const ST={pass:2,fail:3,resit:4,pend:5,na:5,'':6};
 const mkSheet=(D)=>{
 const heads=D.head.map(x=>x.t+(x.s?' ('+x.s+')':''));
 const wd=heads.map((t,i)=>Math.min(40,Math.max(8,t.length+2,...D.rows.map(r=>String(r[i].t).length+2))));
 const isN=t=>/^-?(0|[1-9]\d*)(\.\d+)?$/.test(t)&&t.length<10;
 let rows='<row r="1" ht="34" customHeight="1">'+heads.map((t,i)=>`<c r="${col(i)}1" s="1" t="inlineStr"><is><t>${xe(t)}</t></is></c>`).join('')+'</row>';
 D.rows.forEach((r,ri)=>{const ln=Math.max(1,...r.map(c=>String(c.t).split('\n').length));rows+=`<row r="${ri+2}"${ln>1?` ht="${ln*16}" customHeight="1"`:''}>`+r.map((c,i)=>{const ref=col(i)+(ri+2),s=D.al[i]==='r'&&!c.k?7:(ST[c.k]??6);return isN(c.t)?`<c r="${ref}" s="${s}"><v>${c.t}</v></c>`:`<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${xe(c.t)}</t></is></c>`}).join('')+'</row>'});
 const sheet=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView rightToLeft="1" workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${wd.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows}</sheetData></worksheet>`;
 return sheet};
 const list=D.sheets&&D.sheets.length?D.sheets:[D],nm=i=>String((list[i].name||'Sheet'+(i+1))).replace(/[\\\/\?\*\[\]:]/g,'').slice(0,31)||'Sheet'+(i+1);
 const bd='<border><left style="thin"><color rgb="FFCFD6DE"/></left><right style="thin"><color rgb="FFCFD6DE"/></right><top style="thin"><color rgb="FFCFD6DE"/></top><bottom style="thin"><color rgb="FFCFD6DE"/></bottom><diagonal/></border>';
 const fnt=(c,b)=>`<font>${b?'<b/>':''}<sz val="11"/><color rgb="${c}"/><name val="Arial"/></font>`;
 const xf=(f,fi,al)=>`<xf numFmtId="0" fontId="${f}" fillId="${fi}" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="${al}" vertical="center" wrapText="1"/></xf>`;
 const styles=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="6">${fnt('FF111111')}${fnt('FFFFFFFF',1)}${fnt('FF157347',1)}${fnt('FFB42318',1)}${fnt('FFB54708',1)}${fnt('FF888888')}</fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF14365A"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>${bd}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="8">${xf(0,0,'center')}${xf(1,2,'center')}${xf(2,0,'center')}${xf(3,0,'center')}${xf(4,0,'center')}${xf(5,0,'center')}${xf(0,0,'center')}${xf(0,0,'right')}</cellXfs></styleSheet>`;
 const files=[
  ['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+list.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
  ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
  ['xl/workbook.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${list.map((_,i)=>`<sheet name="${xe(nm(i))}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`],
  ['xl/_rels/workbook.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+list.map((_,i)=>'<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'<Relationship Id="rId'+(list.length+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
  ['xl/styles.xml',styles],...list.map((s,i)=>['xl/worksheets/sheet'+(i+1)+'.xml',mkSheet(s)])];
 return zipStore(files);
}
const repFile=(D,ext)=>D.name+'-'+D.co.name+(D.opt.includes('term')?'-'+D.termL:'')+(D.opt.includes('subj')?'-'+(D.sheets&&D.sheets.length===1?D.sheets[0].name:'كل المواد'):'')+'-'+(D.ry||cfgS().year)+'.'+ext;
A.rpxlsx=async()=>{
 try{const D=repData(),d=await claude.use('downloads');if(!d){toast('التحميل مش متاح هنا');return}
  await d.save({filename:repFile(D,'xlsx'),data:xlsxBlob(D)});toast('تمام ✓')}
 catch(e){if(!e||e.code!=='declined'){console.error(e);toast('الملف ما نفعش ('+((e&&e.code)||(e&&e.message)||'')+')')}}
};
async function canvasPdf(pages,wpx,hpx,wpt,hpt){
 const enc=new TextEncoder(),parts=[],offs=[];let len=0;
 const push=b=>{if(typeof b==='string')b=enc.encode(b);parts.push(b);len+=b.length};
 const obj=(n,body)=>{offs[n]=len;push(n+' 0 obj\n');push(body);push('\nendobj\n')};
 const N=pages.length;
 push('%PDF-1.4\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
 obj(2,'<< /Type /Pages /Count '+N+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
 for(let i=0;i<N;i++){
  const pg=3+i*3,ct=pg+1,im=pg+2,jb=pages[i];
  obj(pg,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+wpt+' '+hpt+'] /Contents '+ct+' 0 R /Resources << /XObject << /Im0 '+im+' 0 R >> >> >>');
  const cs='q '+wpt+' 0 0 '+hpt+' 0 0 cm /Im0 Do Q';
  obj(ct,'<< /Length '+cs.length+' >>\nstream\n'+cs+'\nendstream');
  offs[im]=len;push(im+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+wpx+' /Height '+hpx+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jb.length+' >>\nstream\n');push(jb);push('\nendstream\nendobj\n');
 }
 const xr=len,tot=3+N*3;
 let x='xref\n0 '+tot+'\n0000000000 65535 f \n';
 for(let i=1;i<tot;i++)x+=String(offs[i]).padStart(10,'0')+' 00000 n \n';
 push(x+'trailer\n<< /Size '+tot+' /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF');
 return new Blob(parts,{type:'application/pdf'});
}

A.rppdf=async()=>{
 try{
  const D0=repData(),por=!!D0.portrait,W=por?1240:1754,H=por?1754:1240,F='Tahoma, Arial, "Segoe UI", sans-serif',mx=W-80;
  const list=D0.sheets&&D0.sheets.length?D0.sheets:[D0],pages=[];
  if(!list.length){toast('مفيش بيانات تتطبع');return}
  for(const sh of list){
  const D=sh===D0?D0:Object.assign({},D0,sh);
  const sw=D.w.reduce((a,b)=>a+b,0),px=D.w.map(w=>Math.floor(w/sw*mx));
  const TL=D.titleLines,topH=TL?40+TL.length*44+30:120,top=topH+50,headH=84,LH=27,PAD=14,minH=40,bottom=70;
  const COL={pass:'#157347',fail:'#b42318',resit:'#b54708',pend:'#888',na:'#bbb','':'#111'};
  const mc=document.createElement('canvas').getContext('2d');
  const wrap=(t,w,font)=>{mc.font=font;const out=[];String(t).split('\n').forEach(par=>{if(!par){out.push('');return}let cur='';par.split(' ').forEach(wd=>{const x=cur?cur+' '+wd:wd;if(mc.measureText(x).width>w&&cur){out.push(cur);cur=wd}else cur=x});out.push(cur)});return out};
  const fnt=(c)=>(c.k==='pass'||c.k==='fail'?'bold ':'')+'20px '+F;
  const lay=D.rows.map(r=>{let mxl=1;const cl=r.map((c,k)=>{const ls=wrap(c.t,px[k]-(D.al[k]==='r'?20:16),fnt(c));mxl=Math.max(mxl,ls.length);return ls});return{cl,h:Math.max(minH,mxl*LH+PAD)}});
  const pgs=[];let cur=[],used=0;const avail=H-top-headH-bottom;
  lay.forEach((l,i)=>{if(used+l.h>avail&&cur.length){pgs.push(cur);cur=[];used=0}cur.push(i);used+=l.h});
  pgs.push(cur);
  for(let pi=0;pi<pgs.length;pi++){
   const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
   g.fillStyle='#fff';g.fillRect(0,0,W,H);g.direction='rtl';g.textBaseline='middle';
   const txt=(t,x,y,font,color,al)=>{g.font=font;g.fillStyle=color||'#111';g.textAlign=al||'center';g.fillText(String(t),x,y)};
   if(TL){TL.forEach((t,i)=>txt(t,W/2,60+i*44,(i===0?'bold 34px ':'bold 28px ')+F,'#111'))}
   else{g.fillStyle='#14365a';g.fillRect(0,0,W,120);
    txt('أكاديمية الفريدة للقرآن وعلومه',W-40,44,'bold 38px '+F,'#fff','right');
    txt('تقرير '+D.name+' — '+D.sub,W-40,92,'26px '+F,'#e6d9a8','right');
    txt('صفحة '+(pi+1)+' / '+pgs.length,40,60,'22px '+F,'#fff','left')}
   let x=W-40,y=top-6;
   const box=(w,h,bg)=>{if(bg){g.fillStyle=bg;g.fillRect(x-w,y,w,h)}g.strokeStyle=TL?'#222':'#cfd6de';g.lineWidth=TL?1.5:1;g.strokeRect(x-w,y,w,h)};
   D.head.forEach((hd,i)=>{
    const w=px[i];box(w,headH,(D.hfill&&D.hfill[i])||'#eef2f7');
    const ls=wrap(hd.t,w-16,'bold 20px '+F).slice(0,3),off=hd.s?-8:0;
    ls.forEach((l,k)=>txt(l,x-w/2,y+headH/2+(k-(ls.length-1)/2)*26+off,'bold 20px '+F,TL?'#111':'#14365a'));
    if(hd.s)txt(hd.s,x-w/2,y+headH-12,'15px '+F,'#667');
    x-=w});
   y=top-6+headH;
   pgs[pi].forEach((ri,i)=>{
    const L=lay[ri];x=W-40;const bg=i%2&&!D.cfill?'#f8fafc':'#fff';
    D.rows[ri].forEach((c,k)=>{const w=px[k];box(w,L.h,(D.cfill&&D.cfill[k])||bg);
     const f=fnt(c),n=L.cl[k].length,y0=y+L.h/2-(n-1)*LH/2;
     L.cl[k].forEach((l,m)=>{const hdr=D.cfill&&k>=2&&l.endsWith(':');txt(l,D.al[k]==='r'?x-10:x-w/2,y0+m*LH,hdr?'bold 20px '+F:f,hdr?'#1d4e89':(COL[c.k]||'#111'),D.al[k]==='r'?'right':'center')});
     x-=w});
    y+=L.h;
   });
   txt((D.foot?D.foot+'  •  ':'')+'صفحة '+(pi+1)+' / '+pgs.length+'  •  اتطبع '+new Date().toLocaleDateString('ar-EG'),W/2,H-30,'18px '+F,'#667');
   const blob=await new Promise(res=>cv.toBlob(res,'image/jpeg',0.92));
   pages.push(new Uint8Array(await blob.arrayBuffer()));
  }
  }
  const pdf=await canvasPdf(pages,W,H,por?595:842,por?842:595);
  const d=await claude.use('downloads');if(!d){toast('التحميل مش متاح هنا');return}
  await d.save({filename:repFile(D0,'pdf'),data:pdf});toast('تمام ✓');
 }catch(e){if(!e||e.code!=='declined'){console.error(e);toast('التقرير ما نفعش ('+((e&&e.code)||(e&&e.message)||'')+')')}}
};

/* ====== year close ====== */
const PLAN_L={promote:'تنتقل للدفعة اللي بعدها',graduate:'تتخرج',repeat:'تعيد نفس السنة',stay:'تكمل في نفس الدفعة',review:'محتاجة نتيجة قبل القفل'};
function vYear(){
 const act=live(S.students).filter(s=>s.status==='active').sort(byName);
 let h=back('إنهاء السنة الدراسية')+roNote();
 h+=`<div class="card sm">السنة الحالية <bdi dir="ltr"><b>${esc(cfgS().year)}</b></bdi>. السيستم بيقرر لوحده:<br>• نجحت في كل موادها ← بتنتقل للدفعة اللي بعدها أو بتتخرج.<br>• رسبت في مادة بعد الإعادة ← بتنتقل والمادة بتفضل <b>متراكمة</b>.<br>• رسبت في مادة <b>⭐ أساسية</b> أو في ${cfgS().repeatN??3} مواد أو أكتر ← <b>بتعيد السنة</b> (وتقدري تعملي استثناء).<br>• طالبة «نص سنة» ← بتكمل باقي مواد السنة في نفس الدفعة.<br>كل البيانات (الحضور والنتايج والمصاريف) بتتحفظ في سجل الطالبة ومبتتمسحش.</div>`;
 if(!act.length)return h+'<div class="empty">مفيش طالبات نشطات.</div>';
 const cnt={},rows=act.map(st=>{const p=yearPlan(st),a=S.ui.plan[st.id]||p.act;cnt[a]=(cnt[a]||0)+1;return{st,p,a}});
 const inc=rows.filter(r=>r.p.inc||r.a==='review');
 const rvm=S.ui.rv||'carry';
 if(inc.length)h+=`<div class="card"><div class="b">⚠️ ${inc.length} طالبة ناقصها نتيجة مادة أو إعادة</div><div class="xs mute" style="margin:4px 0 6px">اختاري السيستم يتعامل معاهم إزاي وقت القفل:</div><select data-c="rvsel" style="width:100%"><option value="carry" ${rvm==='carry'?'selected':''}>تنتقل والمادة الناقصة تتحسب متراكمة (الأضمن)</option><option value="pass" ${rvm==='pass'?'selected':''}>تنتقل والمادة الناقصة تتحسب ناجحة</option><option value="hold" ${rvm==='hold'?'selected':''}>ما تتنقلش لحد ما أسجّل النتيجة</option></select><div style="margin-top:6px">${inc.slice(0,12).map(r=>`<div class="srow"><div class="grow sm nmr">${cdb(r.st)}${esc(r.st.name)}</div><span class="xs mute">${r.p.why||''}</span></div>`).join('')}${inc.length>12?'<div class="xs mute">… و'+(inc.length-12)+' كمان</div>':''}</div></div>`;
 S.ui.pwhy??={};S.ui.exAdd??=[];
 const hasCore=S.cfg.subjects.some(s=>!s.deleted&&s.core);
 const rl=rows.filter(r=>(r.p.rule||S.ui.exAdd.includes(r.st.id))&&r.a!=='review');
 h+=`<h3>🔁 إعادة السنة والاستثناءات</h3><div class="card sm">القواعد الحالية: تعيد السنة لو رسبت في <b>مادة ⭐ أساسية</b>${hasCore?'':'<div class="xs warn-t" style="margin:4px 0">⚠ لسه مفيش مادة متعلّمة أساسية — علّميها ⭐ من الإعدادات ← مواد الدار.</div>'} أو شايلة <b>${cfgS().repeatN??3}</b> مواد أو أكتر. ${rl.filter(r=>r.p.rule).length?'الطالبات اللي ينطبق عليهم الشرط تحت:':'<b>مفيش طالبة ينطبق عليها الشرط دلوقتي.</b>'}</div>`;
 const rlc=({st,p,a})=>{const exc=a!==p.act;return `<div class="card"><div class="b nmr">${cdb(st)}${esc(st.name)}</div><div class="xs mute">${esc((cohortOf(st.cohortId)||{}).name||'')} • المقترح: ${PLAN_L[p.act]}</div>${p.rule?`<div class="sm" style="margin:6px 0">${esc(p.why)}</div>`:''}<select data-c="plansel" data-id="${st.id}" style="width:100%;margin-top:6px">${['repeat','promote','stay'].map(k=>`<option value="${k}" ${a===k?'selected':''}>${{repeat:'تعيد السنة كلها',promote:'تنتقل للدفعة اللي بعدها',stay:'تفضل في نفس الدفعة (تعيد الراسب بس)'}[k]}${k===p.act?' (المقترح)':' — استثناء'}</option>`).join('')}</select><div class="xs mute" style="margin-top:4px">${{repeat:'بتبدأ السنة من الأول: نتايجها بتتصفّر وبتذاكر كل المواد تاني.',promote:'بتنتقل للسنة اللي بعدها والمواد الراسبة بتفضل متراكمة عليها.',stay:'بتفضل في نفس الدفعة، بس بتعيد المواد الراسبة، والمواد الناجحة نتيجتها بتتحفظ.'}[a]}</div>${exc?`<textarea data-in="pwhy" data-id="${st.id}" rows="3" placeholder="تعليق / تفاصيل الاستثناء (بيتسجل في سجلها)" style="margin-top:6px;width:100%">${esc(S.ui.pwhy[st.id]||'')}</textarea>`:''}</div>`};
 rl.forEach(r=>{h+=rlc(r)});
 if(!S.ro){const rest=rows.filter(r=>!rl.some(x=>x.st.id===r.st.id)&&r.a!=='review');h+=`<div class="card"><div class="b sm">⚖️ استثناء لطالبة تانية</div><div class="xs mute" style="margin:2px 0 6px">اختاري أي طالبة وغيّري قرارها عن المقترح.</div><select id="exadd" style="width:100%"><option value="">— اختاري الطالبة —</option>${rest.map(r=>`<option value="${r.st.id}">${esc(r.st.code?r.st.code+' • ':'')}${esc(r.st.name)}</option>`).join('')}</select><button class="btn blk" style="margin-top:6px" data-a="exaddgo">＋ إضافة للاستثناءات</button></div>`}
 const mu=rows.filter(r=>r.p.multi&&!r.p.rule&&r.a!=='review');
 if(mu.length){
  h+=`<h3>⚠️ مواد متراكمة من أكتر من سنة (${mu.length})</h3><div class="xs mute" style="margin-bottom:6px">دول بس محتاجين قرارك. الباقي بيتنقل أوتوماتيك.</div>`;
  mu.forEach(({st,p,a})=>{
   const by={};p.failed.forEach(id=>{const sb=subj(id);if(!sb)return;const g=((cohortOf(sb.cohortId)||{}).name||'')+' ترم '+sb.term;(by[g]=by[g]||[]).push(sb.name)});
   h+=`<div class="card"><div class="b nmr">${cdb(st)}${esc(st.name)}</div><div class="xs mute">${esc((cohortOf(st.cohortId)||{}).name||'')}</div><div class="sm" style="margin:6px 0">${Object.entries(by).map(([g,s])=>`<div><b>${esc(g)}:</b> ${s.map(esc).join(' - ')}</div>`).join('')}</div><select data-c="plansel" data-id="${st.id}" style="width:100%">${['promote','repeat','stay'].map(k=>`<option value="${k}" ${a===k?'selected':''}>${{promote:'تنتقل وتفضل المواد متراكمة عليها',repeat:'تعيد نفس السنة',stay:'تفضل في نفس الدفعة'}[k]}</option>`).join('')}</select></div>`;
  });
 }
 h+=`<div class="card sm"><div class="b" style="margin-bottom:4px">ملخص القفل</div>${Object.entries(cnt).map(([k,n])=>PLAN_L[k]+': '+n).join(' • ')}</div>`;
 if(!S.ro)h+='<button class="btn pri blk" data-a="applyyear">تطبيق وبدء سنة جديدة</button>';
 return h;
}
C.rvsel=el=>{S.ui.rv=el.value;render()};
C.trksel=el=>{S.ui.trk[el.dataset.id]=el.value};
IN.pwhy=el=>{(S.ui.pwhy??={})[el.dataset.id]=el.value};
A.exaddgo=()=>{const id=$('#exadd').value;if(!id){toast('اختاري الطالبة');return}(S.ui.exAdd??=[]).push(id);render()};
C.plansel=el=>{S.ui.plan[el.dataset.id]=el.value;render()};
A.applyyear=async()=>{
 const next=nextYearLabel(cfgS().year);
 if(!await ask(`هتتنقل الطالبات وتبدأ سنة ${next} ترم 1. هنعمل نسخة احتياطية قبلها. متأكدة؟`,'تطبيق'))return;
 try{if(S.db){toast('بعمل نسخة احتياطية…');await backupNow(true)}}catch(e){console.error(e);if(!await ask('النسخة الاحتياطية فشلت. تكملي برضو؟','كملي',true))return}
 const year=cfgS().year;
 live(S.students).filter(s=>s.status==='active').forEach(st=>{
  const p=yearPlan(st),act=S.ui.plan[st.id]||p.act;
  if(act==='review')return;
  const co=cohortOf(st.cohortId);
  const tk=S.ui.trk[st.id]||st.track;
  const ex=(p.rule||act!==p.act)?{rule:p.why||'',exc:act!==p.act,why:(S.ui.pwhy||{})[st.id]||''}:undefined;
  if(act==='promote')moveStudent(st,{cohortId:co&&co.next?co.next:st.cohortId,carry:true,track:tk,extra:ex});
  else if(act==='graduate')moveStudent(st,{graduate:true});
  else if(act==='repeat')moveStudent(st,{cohortId:st.cohortId,carry:false,track:tk,repeat:true,extra:ex});
  else if(act==='stay'){(st.history=st.history||[]).push(histSnap(st,act,ex));p.failed.forEach(id=>delete st.results[id]);st.picked=[];st.extra=p.failed;mark('students/'+st.id)}
 });
 S.cfg.settings.year=next;S.cfg.settings.term=1;mark('cfg/main');S.ui.plan={};S.ui.trk={};S.ui.exAdd=[];S.ui.pwhy={};bump();S.ui.sub=null;render();toast('بدأت سنة '+next+' ✓');
};

/* ---- تسجيل عام: لينك + QR + طلبات ---- */
function qrSvg(text){
 try{const q=qrcode(0,'M');q.addData(text);q.make();const n=q.getModuleCount(),c=6;let d='';
  for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))d+=`M${(k+2)*c} ${(r+2)*c}h${c}v${c}h-${c}z`;
  const w=(n+4)*c;return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${w}" width="220" height="220"><rect width="${w}" height="${w}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`}catch(e){return''}
}
A.copylink=async()=>{const l=formLink();if(!l){toast('اكتبي اللينك الأول');return}try{await navigator.clipboard.writeText(l);toast('اتنسخ ✓')}catch(e){toast('انسخيه يدوي من الخانة')}};
A.saveqr=()=>{const l=formLink();if(!l)return;saveFile('qr-التسجيل.svg',qrSvg(l))};
const sbOn=()=>{const c=cfgS();return !!(c.sbUrl&&c.sbKey&&c.sbPass)};
async function sbCall(fn,body){
 const c=cfgS(),r=await fetch(c.sbUrl.replace(/\/$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',headers:{'Content-Type':'application/json',apikey:c.sbKey,Authorization:'Bearer '+c.sbKey},body:JSON.stringify(body)});
 if(!r.ok)throw new Error('HTTP '+r.status);return r.json();
}
const RQ=()=>S.ui.rq||(S.ui.rq={list:[],busy:false,at:0});
A.rqload=async()=>{
 if(!sbOn()){toast('كمّلي إعدادات التسجيل العام الأول');return}
 const q=RQ();q.busy=true;render();
 try{q.list=await sbCall('admin_list',{p:cfgS().sbPass});q.at=Date.now()}catch(e){toast('⚠ مقدرتش أجيب الطلبات: '+e.message)}
 q.busy=false;render();
};
const rqPending=()=>RQ().list.filter(x=>x.status==='pending');
function vRegForm(){
 const c=cfgS(),l=formLink();
 let h=back('التسجيل العام')+roNote();
 h+=`<div class="card"><div class="b">🔗 لينك التسجيل</div><div class="sm mute" style="margin:4px 0 8px">اللينك بيتولّد تلقائي من السيستم، وبيتحط لوحده في رسالة واتساب الترحيب.</div><input dir="ltr" readonly value="${esc(l)}" onclick="this.select()">
 <div style="text-align:center;margin:12px 0">${qrSvg(l)}</div><div class="row wrap"><button class="btn pri" data-a="copylink">📋 نسخ اللينك</button><button class="btn" data-a="saveqr">⬇️ تنزيل الـQR</button></div>
 <details style="margin-top:10px"><summary class="xs mute">تغيير اللينك (لو نقلتي الصفحة لدومين تاني)</summary><input dir="ltr" value="${esc(c.intakeLink||'')}" data-c="bind" data-p="settings.intakeLink" placeholder="سيبيه فاضي لاستخدام اللينك التلقائي"></details></div>`;
 h+=`<div class="card"><div class="b">🔌 ربط الصفحة بالسيستم</div><div class="sm mute" style="margin:4px 0 8px">بيانات مشروع Supabase اللي بيستقبل الطلبات. بيتحطوا مرة واحدة بس.</div>
 <label class="f">Project URL</label><input dir="ltr" value="${esc(c.sbUrl||'')}" data-c="bind" data-p="settings.sbUrl" placeholder="https://xxxx.supabase.co">
 <label class="f">anon key</label><input dir="ltr" value="${esc(c.sbKey||'')}" data-c="bind" data-p="settings.sbKey">
 <label class="f">كلمة سر الإدارة (نفس اللي في الـSQL)</label><input dir="ltr" value="${esc(c.sbPass||'')}" data-c="bind" data-p="settings.sbPass"></div>`;
 h+=`<div class="card tap" data-a="sub" data-s="formdesign"><div class="row"><span style="font-size:24px">🛠️</span><div class="grow"><div class="b">تصميم الفورم والمواعيد</div><div class="xs mute">إضافة وحذف أسئلة، ومواعيد الفتح والقفل</div></div><span class="badge ${formState()[0]}">${formState()[1]}</span></div></div>`;
 h+=`<div class="card tap" data-a="sub" data-s="requests"><div class="row"><span style="font-size:24px">📥</span><div class="grow"><div class="b">طلبات التسجيل</div><div class="xs mute">الطلبات الجديدة قيد المراجعة</div></div>${rqPending().length?`<span class="badge warn">${rqPending().length}</span>`:''}</div></div>`;
 h+=`<div class="card tap" data-a="sub" data-s="regprint"><div class="row"><span style="font-size:24px">🖨️</span><div class="grow"><div class="b">فورم مطبوع</div><div class="xs mute">نسخة ورق لو الطالبة مش هتسجل أونلاين</div></div></div></div>`;
 return h;
}
function vRegPrint(){
 return back('فورم التعارف المطبوع')+`<div class="card"><div class="sm mute" style="margin-bottom:8px">فورم فاضي بنفس حقول الطالبة. اطبعيه أو نزّليه.</div><div class="row wrap"><button class="btn pri" data-a="rfprint">🖨️ طباعة</button><button class="btn" data-a="rfsave">⬇️ تنزيل ملف</button></div></div><style>${RF_CSS}#pform{background:#fff;color:#222;border:1px solid var(--line,#ddd);border-radius:12px;padding:16px;margin-top:8px}@media print{body *{visibility:hidden!important}#pform,#pform *{visibility:visible!important}#pform{position:absolute;inset:0;border:0;padding:24px}}</style>${regFormHtml()}`;
}
const fileThumb=f=>{if(!f||typeof f.url!=='string'||!/^data:(image\/|application\/pdf)/.test(f.url))return'';const k=(window._fv=window._fv||[]).push(f)-1;return /^data:image/.test(f.url)?`<img src="${f.url}" alt="" data-a="fview" data-i="${k}" style="max-height:90px;max-width:100%;border-radius:8px;border:1px solid var(--line);margin:2px 0;cursor:pointer">`:`<button class="btn sm" data-a="fview" data-i="${k}">📄 ${esc(f.name||'ملف')}</button>`};
A.fview=el=>{const f=(window._fv||[])[+el.dataset.i];if(!f)return;openModal(esc(f.name||'مرفق'),/^data:image/.test(f.url)?`<img src="${f.url}" alt="" style="width:100%;border-radius:10px">`:`<div class="sm">ملف PDF: ${esc(f.name||'')}</div><a class="btn pri" download="${esc(f.name||'file.pdf')}" href="${f.url}">⬇️ تنزيل</a>`)};
function vRequests(){
 const q=RQ(),L=rqPending().filter(r=>{const n=(r.data||{}).branchName;if(!n)return true;const b=BR().find(x=>x.name===n);return !b||myBrs().includes(b.id)});
 let h=back('طلبات التسجيل')+`<div class="row wrap" style="margin-bottom:8px"><button class="btn pri" data-a="rqload" ${q.busy?'disabled':''}>${q.busy?'جارٍ التحميل…':'🔄 تحديث الطلبات'}</button><span class="xs mute">${q.at?'آخر تحديث '+new Date(q.at).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'}):''}</span></div>`;
 if(!sbOn())return h+'<div class="empty">كمّلي بيانات الربط في «التسجيل العام» الأول.</div>';
 if(!L.length)return h+'<div class="empty">'+(q.at?'مفيش طلبات جديدة 👌':'اضغطي «تحديث الطلبات».')+'</div>';
 const co=S.cfg.cohorts.slice().sort((a,b)=>a.order-b.order);
 L.forEach(r=>{
  const d=r.data||{},guess=(co.find(x=>x.name===d.cohortName)||co[0]).id,bg=(BR().find(x=>x.name===d.branchName)||{}).id||curBr()||myBrs()[0];
  h+=`<div class="card"><div class="b">${esc(d.name||'—')}</div><div class="xs mute">${esc(d.phone||'')} • ${esc(d.gov||'')} • ${new Date(r.created_at).toLocaleDateString('ar-EG')}</div>
  <div class="xs" style="margin:4px 0">${d.branchName?'📍 '+esc(d.branchName)+' • ':''}${d.cohortName?'طالبة '+esc(d.cohortName)+' • ':''}${d.shift==='split'?'مقسمة':d.shift==='pm'?'مسائي':'صباحي'} • ${d.track==='half'?'نص سنة':'سنة كاملة'}</div>${d.paidAmt?`<div class="sm" style="margin:4px 0">💰 قالت إنها دفعت <b>${esc(d.paidAmt)}</b> جنيه ${esc(METH[d.payMethod]||'')}</div><label class="row xs"><input type="checkbox" id="rq_p_${r.id}" checked> سجّلي المبلغ ده كدفعة (بعد ما تتأكدي منه)</label>`:''}${[['nid','الرقم القومي'],['tg','تليجرام'],['emer','الطوارئ']].filter(([k])=>d[k]).map(([k,l])=>`<div class="xs mute">${l}: ${esc(d[k])}</div>`).join('')}${(d.ill==='نعم'||d.meds==='نعم')?`<div class="xs" style="color:var(--warn)">⚕️ ${d.ill==='نعم'?'أمراض: '+esc(d.illWhich||'نعم')+' ':''}${d.meds==='نعم'?'• أدوية: '+esc(d.medsWhich||'نعم'):''}</div>`:''}
  ${[['job','الشغل'],['qual','المؤهل'],['dob','الميلاد']].filter(([k])=>d[k]).map(([k,l])=>`<div class="xs mute">${l}: ${esc(d[k])}</div>`).join('')}${formCfg().fields.filter(x=>x.type==='file'&&d[x.k]&&d[x.k].url).map(x=>`<div class="xs mute">${esc(x.label)}:</div>${fileThumb(d[x.k])}`).join('')}${formCfg().fields.filter(x=>x.custom&&x.type!=='file'&&d[x.k]).map(x=>`<div class="xs mute">${esc(x.label)}: ${esc(d[x.k])}</div>`).join('')}
  ${myBrs().length>1?`<label class="f">الفرع</label><select id="rq_b_${r.id}">${myBrs().map(i=>`<option value="${i}" ${i===bg?'selected':''}>${esc(brOf(i).name)}</option>`).join('')}</select>`:''}<label class="f">الدفعة</label><select id="rq_c_${r.id}">${co.map(x=>`<option value="${x.id}" ${x.id===guess?'selected':''}>${esc(x.name)}</option>`).join('')}</select>
  <div class="row" style="margin-top:8px"><button class="btn pri grow" data-a="rqok" data-id="${r.id}">✓ قبول وتسجيل</button><button class="btn danger" data-a="rqno" data-id="${r.id}">رفض</button></div></div>`;
 });
 return h;
}
A.stfiles=async el=>{
 const st=S.students[el.dataset.id];if(!st||!st.reqId)return;
 const q=RQ();
 if(!q.list.find(x=>x.id===st.reqId)){try{q.list=await sbCall('admin_list',{p:cfgS().sbPass});q.at=Date.now()}catch(e){toast('⚠ '+e.message);return}}
 const r=q.list.find(x=>x.id===st.reqId),d=(r&&r.data)||{};
 const fs=formCfg().fields.filter(x=>x.type==='file'&&d[x.k]&&d[x.k].url);
 openModal('مرفقات '+esc(st.name),fs.length?fs.map(x=>`<div class="xs mute">${esc(x.label)}</div>${fileThumb(d[x.k])}`).join(''):'<div class="empty">مفيش مرفقات.</div>');
};
A.rqok=async el=>{
 const q=RQ(),r=q.list.find(x=>x.id===el.dataset.id);if(!r)return;
 const d=r.data||{},sel=document.getElementById('rq_c_'+r.id),bsel=document.getElementById('rq_b_'+r.id),bId=bsel?bsel.value:((BR().find(x=>x.name===d.branchName)||{}).id||curBr()||myBrs()[0]);
 const dup=Object.values(S.students).find(s=>!s.deleted&&s.phone&&d.phone&&s.phone===d.phone);
 if(dup&&!await ask('فيه طالبة بنفس الموبايل: '+dup.name+'. تسجلي دي كطالبة جديدة برضه؟','تسجيل'))return;
 try{await sbCall('admin_set',{p:cfgS().sbPass,rid:r.id,s:'approved'})}catch(e){toast('⚠ '+e.message);return}
 const nid='s'+uid(),sy=cfgS().year,F={};
 ['name','phone','whatsapp','dob','gov','area','job','qual','grad','fJob','mJob','sib','interests','nid','tg','spouse','emer','prevStudy'].forEach(k=>{if(d[k])F[k]=String(d[k]).slice(0,300)});
 const extra=formCfg().fields.filter(x=>x.custom&&d[x.k]).map(x=>x.label+': '+String(d[x.k]).slice(0,300)).join('\n');
 S.students[nid]={id:nid,status:'active',picked:[],extra:[],results:{},fees:{},skills:[],createdAt:Date.now(),intakeDone:true,notes:extra,reqId:r.id,...F,cohortId:sel?sel.value:S.cfg.cohorts[0].id,shift:d.shift==='pm'?'pm':d.shift==='split'?'split':'am',track:d.track==='half'?'half':'full',startYear:sy,branchId:bId};
 S.students[nid].code=nextCode(sy,bId);
 if(!S.students[nid].dob&&S.students[nid].nid)S.students[nid].dob=dobFromNid(S.students[nid].nid);
 if(d.ill==='نعم')S.students[nid].illness=d.illWhich||'نعم';if(d.meds==='نعم')S.students[nid].meds=d.medsWhich||'نعم';
 const pc=document.getElementById('rq_p_'+r.id);
 if(d.paidAmt&&+d.paidAmt>0&&pc&&pc.checked){const k=termKey();S.students[nid].fees[k]={payments:[{id:uid(),amount:+d.paidAmt,method:METH[d.payMethod]?d.payMethod:'cash',date:today(),ref:'من فورم التسجيل'}]}}
 mark('students/'+nid);
 r.status='approved';bump();render();toast('اتسجلت بكود '+S.students[nid].code+' ✓');
};
A.rqno=async el=>{
 const q=RQ(),r=q.list.find(x=>x.id===el.dataset.id);if(!r)return;
 if(!await ask('ترفضي طلب '+((r.data||{}).name||'')+'؟','رفض',true))return;
 try{await sbCall('admin_set',{p:cfgS().sbPass,rid:r.id,s:'rejected'})}catch(e){toast('⚠ '+e.message);return}
 r.status='rejected';render();
};

/* ---- تصميم الفورم العام + مواعيد الفتح والقفل ---- */
const FORM_DEF=()=>{const T=(k,label,type,x)=>({k,label,type,on:1,...x});const YN={showIf:null};return{enabled:true,openAt:'',closeAt:'',closedMsg:'التسجيل مقفول حاليًا. هنعلن عن موعد التسجيل الجاي إن شاء الله.',fields:[
 T('name','الاسم رباعي (بالعربي)','text',{req:1,core:1}),T('nid','الرقم القومي','text',{req:1}),T('phone','رقم التليفون (المسجل على تليجرام)','tel',{req:1,core:1}),T('tg','يوزر تليجرام','text',{req:1}),T('whatsapp','واتساب (لو مختلف)','tel',{on:0}),
 T('dob','تاريخ الميلاد','date',{on:0}),T('gov','المحافظة','gov',{req:1}),T('area','المنطقة','area2'),
 T('job','الوظيفة (إن وجدت)','text'),T('qual','المؤهل الدراسي','select',{req:1,opts:['إعدادية','ثانوية عامة','ثانوية أزهرية','دبلوم','بدرس في الجامعة لسه','متخرجة من الجامعة','دراسات عليا (ماجستير / دكتوراه)','غير ذلك']}),T('grad','اسم الجامعة','text',{showIf:{k:'qual',v:'بدرس في الجامعة لسه|متخرجة من الجامعة|دراسات عليا (ماجستير / دكتوراه)'}}),T('spouse','لو متزوجة: وظيفة الزوج ومحل العمل','text'),T('fJob','وظيفة الوالد','text'),T('mJob','وظيفة الوالدة','text'),T('sib','الإخوة ووظائفهم','area'),T('interests','اهتمامات ومهارات','area'),
 T('ill','هل تعاني من أي أمراض؟','yesno',{req:1}),T('illWhich','اذكري المرض','text',{showIf:{k:'ill',v:'نعم'}}),T('meds','هل تتناولين أي أدوية؟','yesno',{req:1}),T('medsWhich','اذكري الأدوية','text',{showIf:{k:'meds',v:'نعم'}}),
 T('emer','رقم للتواصل عند الطوارئ ودرجة القرابة','text',{req:1}),T('prevStudy','هل سبق لكِ تلقي العلم الشرعي أو الالتحاق بأحد المعاهد الشرعية؟','yesno',{req:1}),
 T('cohortName','الدفعة','cohort',{req:1}),T('shift','الفترة','shift',{req:1}),T('track','نظام الدراسة','track'),
 T('paidAmt','المبلغ المدفوع','number',{req:1}),T('payMethod','طريقة الدفع','pay',{req:1}),T('payProof','صورة إيصال الدفع / التحويل','file',{on:0})]}};
const formCfg=()=>{const s=S.cfg.settings;if(!s.form||!s.form.fields)s.form=FORM_DEF();else{if(s.form.v!==2){s.form.v=2;const D=Object.fromEntries(FORM_DEF().fields.map(x=>[x.k,x]));s.form.fields.forEach(x=>{if(['gov','area','qual','grad','fJob','mJob','sib'].includes(x.k)&&D[x.k]){const on=x.on;Object.assign(x,D[x.k]);x.on=on}})}const have=new Set(s.form.fields.map(x=>x.k));FORM_DEF().fields.forEach(x=>{if(!have.has(x.k))s.form.fields.push({...x,on:0})})}return s.form};
const FTYPES={file:'مرفق (صورة)',yesno:'نعم / لا',number:'رقم',pay:'طريقة الدفع',text:'نص قصير',area:'نص طويل',tel:'رقم تليفون',date:'تاريخ',select:'اختيار من قائمة',gov:'محافظة',area2:'منطقة (قائمة للقاهرة والجيزة)',cohort:'الدفعة',shift:'الفترة',track:'نظام الدراسة'};
const fIso=v=>v?new Date(v).toISOString():'';
const fLocal=v=>{if(!v)return'';const d=new Date(v);if(isNaN(d))return'';const p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes())}
const formSnap=()=>JSON.stringify(formCfg());
function formState(){
 const f=formCfg(),n=Date.now();
 if(!f.enabled)return['bad','مقفول يدوي'];
 if(f.openAt&&n<new Date(f.openAt))return['warn','لسه ما فتحش'];
 if(f.closeAt&&n>new Date(f.closeAt))return['bad','اتقفل'];
 return['ok','مفتوح'];
}
function vFormDesign(){
 const f=formCfg(),st=formState(),pub=S.ui.fpub===formSnap();
 let h=back('تصميم الفورم')+roNote();
 h+=`<div class="card"><div class="row"><div class="grow"><div class="b">حالة الفورم</div><div class="xs mute">${pub?'التعديلات منشورة':'فيه تعديلات لسه ما اتنشرتش'}</div></div><span class="badge ${st[0]}">${st[1]}</span></div>
 <label class="row sm" style="margin-top:8px"><input type="checkbox" data-c="bind" data-p="settings.form.enabled" data-r="1" ${f.enabled?'checked':''}> الفورم شغال (شيليها للقفل الفوري)</label>
 <div class="grid2"><div><label class="f">يفتح في</label><input type="datetime-local" dir="ltr" value="${fLocal(f.openAt)}" data-c="fdt" data-k="openAt"></div><div><label class="f">يقفل في</label><input type="datetime-local" dir="ltr" value="${fLocal(f.closeAt)}" data-c="fdt" data-k="closeAt"></div></div>
 <div class="xs mute">سيبي التاريخ فاضي لو مفيش موعد. القفل بيتطبق في السيرفر نفسه.</div>
 <label class="f">الرسالة وقت القفل</label><textarea data-c="bind" data-p="settings.form.closedMsg">${esc(f.closedMsg||'')}</textarea></div>`;
 h+='<h2>الحقول</h2><div class="card" style="padding:6px 12px">';
 f.fields.forEach((x,i)=>{
  h+=`<div class="srow" style="align-items:flex-start;flex-wrap:wrap;gap:6px"><input type="checkbox" ${x.on?'checked':''} ${x.core?'disabled':''} data-c="bind" data-p="settings.form.fields.${i}.on" data-r="1" aria-label="ظاهر">
  <div class="grow" style="min-width:150px"><input value="${esc(x.label)}" data-c="bind" data-p="settings.form.fields.${i}.label"><div class="xs mute">${FTYPES[x.type]||x.type}${x.core?' • أساسي':''}</div>
  ${x.type==='select'?`<input dir="rtl" placeholder="الاختيارات بينهم فاصلة" value="${esc((x.opts||[]).join('، '))}" data-c="fopts" data-i="${i}">`:''}</div>
  <label class="xs row" style="gap:4px"><input type="checkbox" ${x.req?'checked':''} ${x.core?'disabled':''} data-c="bind" data-p="settings.form.fields.${i}.req"> إجباري</label>
  <div class="row" style="gap:4px"><button class="btn sm" data-a="fmv" data-i="${i}" data-d="-1" ${i===0?'disabled':''}>↑</button><button class="btn sm" data-a="fmv" data-i="${i}" data-d="1" ${i===f.fields.length-1?'disabled':''}>↓</button>${x.custom?`<button class="btn sm danger" data-a="fdel" data-i="${i}">🗑</button>`:''}</div></div>`;
 });
 h+='</div>';
 h+=`<div class="card"><div class="b">＋ سؤال جديد</div><label class="f">نص السؤال</label><input id="nf_l"><div class="grid2"><div><label class="f">النوع</label><select id="nf_t">${['text','area','tel','date','select','file'].map(k=>`<option value="${k}">${FTYPES[k]}</option>`).join('')}</select></div><div><label class="f">الاختيارات (للقائمة)</label><input id="nf_o" placeholder="أ، ب، ج"></div></div><button class="btn pri" style="margin-top:8px" data-a="fadd">إضافة السؤال</button></div>`;
 h+=`<div class="card"><button class="btn pri" style="width:100%" data-a="fpub" ${sbOn()?'':'disabled'}>🚀 نشر التعديلات على الفورم</button><div class="xs mute" style="margin-top:6px">${sbOn()?'الفورم بيقرا الحقول والمواعيد من هنا، فأي تعديل بيظهر بعد النشر من غير ما نحدّث الصفحة.':'محتاج بيانات الربط الأول (التسجيل العام).'}</div></div>`;
 return h;
}
C.fdt=el=>{formCfg()[el.dataset.k]=fIso(el.value);mark('cfg/main');bump();render()};
C.fopts=el=>{formCfg().fields[+el.dataset.i].opts=el.value.split(/[،,]/).map(s=>s.trim()).filter(Boolean);mark('cfg/main');bump()};
A.fmv=el=>{const L=formCfg().fields,i=+el.dataset.i,j=i+ +el.dataset.d;if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];mark('cfg/main');bump();render()};
A.fdel=async el=>{if(!await ask('تمسحي السؤال ده من الفورم؟','مسح',true))return;formCfg().fields.splice(+el.dataset.i,1);mark('cfg/main');bump();render()};
A.fadd=()=>{
 const l=(document.getElementById('nf_l').value||'').trim(),t=document.getElementById('nf_t').value,o=(document.getElementById('nf_o').value||'').split(/[،,]/).map(s=>s.trim()).filter(Boolean);
 if(!l){toast('اكتبي نص السؤال');return}
 if(t==='select'&&o.length<2){toast('اكتبي اختيارين على الأقل');return}
 formCfg().fields.push({k:'f_'+uid(),label:l,type:t,on:1,custom:1,...(t==='select'?{opts:o}:{})});
 mark('cfg/main');bump();render();toast('اتضاف ✓');
};
A.fpub=async()=>{
 if(!sbOn()){toast('كمّلي بيانات الربط الأول');return}
 const f=JSON.parse(formSnap());f.cohorts=S.cfg.cohorts.slice().sort((a,b)=>a.order-b.order).map(c=>c.name);f.branches=S.cfg.branches.map(b=>b.name);
 f.fields=f.fields.filter(x=>x.on&&String(x.label||'').trim());
 try{await sbCall('admin_set_config',{p:cfgS().sbPass,c:f});S.ui.fpub=formSnap();render();toast('اتنشر ✓')}catch(e){toast('⚠ '+e.message)}
};

boot();
</script>
</body>
</html>
