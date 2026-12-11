
/* ====== student profile ====== */
function refreshProf(){if(S.ui.prof)openProfile(S.ui.prof)}
function openProfile(id){
 const st=S.students[id];if(!st||st.deleted)return;
 const prevScroll=($('#modal .sheet')||{}).scrollTop||0;
 S.ui.prof=id;
 const co=cohortOf(st.cohortId),a=ageOf(st.dob),key=termKey(),ro=S.ro;
 let h=`<div class="card"><div class="b nmr" style="font-size:17px">${cdb(st)}${esc(st.name)}</div><div style="margin:4px 0 8px">${stBadges(st)}</div>
 <div class="row wrap">
 ${st.phone?`<a class="btn sm" href="tel:${esc(st.phone)}">📞 ${esc(st.phone)}</a>`:''}
 ${waLink(st,'')?`<button class="btn sm wa" data-a="msg" data-id="${id}">واتساب</button>`:''}
 <button class="btn sm wa" data-a="shprof" data-id="${id}">📤 مشاركة البروفايل</button>
 ${ro?'':`<button class="btn sm" data-a="editst" data-id="${id}">✏️ تعديل</button>`}
 </div></div>`;
 /* skills */
 h+=`<h3>المهارات</h3><div class="card"><div class="row wrap">`;
 (st.skills||[]).forEach(x=>{const k=S.cfg.skills.find(z=>z.id===x.skillId);if(!k)return;h+=`<span class="badge ${x.level==='potential'?'warn':'ok'}" title="${esc(x.note||'')}">${esc(k.name)} • ${x.level==='potential'?'بوتنشال':'موجودة'}${ro?'':` <a href="#" data-a="rmskill" data-id="${id}" data-k="${x.skillId}" style="color:inherit">✕</a>`}</span>`});
 if(!(st.skills||[]).length)h+='<span class="sm mute">لسه مفيش مهارات متسجلة.</span>';
 h+='</div>';
 if(!ro)h+=`<div style="margin-top:8px"><div class="grid2"><select id="sk_k">${S.cfg.skills.map(k=>`<option value="${k.id}">${esc(k.name)}</option>`).join('')}</select><select id="sk_l"><option value="have">موجودة</option><option value="potential">بوتنشال</option></select></div><input id="sk_n" placeholder="ملاحظة (اختياري) — إيه اللي لاحظتيه؟" style="margin-top:6px"><button class="btn sm pri" style="margin-top:6px" data-a="addskill" data-id="${id}">＋ إضافة مهارة</button></div>`;
 h+='</div>';
 /* data */
 if(st.reqId&&sbOn())h+=`<div class="card tap" data-a="stfiles" data-id="${id}"><div class="row"><span style="font-size:22px">📎</span><div class="grow"><div class="b sm">مرفقات طلب التسجيل</div><div class="xs mute">الصور اللي رفعتها وقت التسجيل</div></div></div></div>`;
 const kv=[['السن',a!=null?a+' سنة':'—'],['تاريخ الميلاد',fmtD(st.dob)||'—'],['المحافظة / المنطقة',[st.gov,st.area].filter(Boolean).join(' - ')||'—'],['الشغل',st.job||'—'],['المؤهل',[st.qual,st.grad].filter(Boolean).join(' - ')||'—'],['الرقم القومي',st.nid||'—'],['يوزر تليجرام',st.tg||'—'],['وظيفة الزوج',st.spouse||'—'],['رقم الطوارئ',st.emer||'—'],['أمراض',st.illness||'—'],['أدوية',st.meds||'—'],['علم شرعي سابق',st.prevStudy||'—'],['شغل الوالد',st.fJob||'—'],['شغل الوالدة',st.mJob||'—'],['الإخوة',st.sib||'—'],['اهتمامات',st.interests||'—'],['ملاحظات',st.notes||'—'],['بداية الدراسة',st.startYear||'—']];
 if(st.status==='dropped')kv.push(['انسحاب',(fmtD(st.dropDate)||'')+(st.dropReason?' — '+st.dropReason:'')]);
 h+=`<h3>البيانات</h3><div class="card"><div class="kv">${kv.map(([k,v])=>`<div>${k}</div><div>${esc(v)}</div>`).join('')}</div><div class="xs mute" style="margin-top:6px">اكتمال بيانات التعارف: ${Math.round(intakePct(st)*100)}%${st.intakeDone?' ✓':''}</div></div>`;
 /* study */
 const subs=mySubjects(st);
 h+=`<h3>الدراسة</h3><div class="card">`;
 if(!subs.length)h+='<div class="sm mute">مفيش مواد متسجلة لها'+(st.track==='half'?' — اختاري المواد اللي هتاخدها.':'.')+'</div>';
 subs.sort((x,y)=>x.term-y.term).forEach(sb=>{
  const at=att(id,sb.id),stc=subStatus(st,sb),r=resOf(st,sb.id),lim=at.lim;
  h+=`<div class="srow"><div class="grow"><div class="b sm">${esc(sb.name)} <span class="xs mute">ترم ${sb.term}</span></div><div class="xs mute">حضر ${at.p+at.l1+at.l2} • غياب ${at.a} • تأخير ${at.l1+at.l2} • معتذرة ${at.x} • حضور ${pct(at.rate)}${hasV(r.final)?' • النهائي '+r.final:''}${hasV(r.resit)?' • إعادة '+r.resit:''}</div></div><span class="badge ${at.over?'bad':at.warn?'warn':''}">${at.pen}/${lim}</span><span class="badge ${SS[stc][1]}">${SS[stc][0]}</span></div>`;
 });
 if(!ro)h+=`<div class="row" style="margin-top:8px"><button class="btn sm" data-a="picksub" data-id="${id}">اختيار / تعديل المواد</button></div>`;
 h+='</div>';
 /* fees */
 const f=(st.fees||{})[key]||{},due=feeDue(st,key),paid=feePaid(st,key);
 h+=`<h3>المصاريف — ترم ${cfgS().term}</h3><div class="card"><div class="row sp"><span>المستحق <b>${money(due)}</b> • المدفوع <b>${money(paid)}</b></span><span class="badge ${FS[feeState(st,key)][1]}">${FS[feeState(st,key)][0]}</span></div>`;
 (f.payments||[]).forEach(p=>{h+=`<div class="srow"><div class="grow sm">${money(p.amount)} جنيه — ${METH[p.method]||p.method||''} <span class="mute xs">${fmtD(p.date)}${p.ref?' • '+esc(p.ref):''}</span></div>${ro?'':`<button class="btn sm danger" data-a="delpay" data-id="${id}" data-p="${p.id}">حذف</button>`}</div>`});
 if(!ro)h+=`<div class="row wrap" style="margin-top:8px"><button class="btn sm pri" data-a="addpay" data-id="${id}">＋ دفعة</button><label class="row sm"><input type="checkbox" data-c="exempt" data-id="${id}" ${f.exempt?'checked':''}> معفية من المصاريف</label></div>`;
 h+='</div>';
 /* excuses */
 const ex=live(S.excuses).filter(e=>e.studentId===id).sort((x,y)=>(y.from||'').localeCompare(x.from||''));
 h+=`<h3>الاعتذارات</h3><div class="card">`;
 ex.forEach(e=>{h+=`<div class="srow"><div class="grow sm">${fmtD(e.from)}${e.to&&e.to!==e.from?' → '+fmtD(e.to):''} — ${esc(e.reason||'')}</div><span class="badge ok">معتذرة</span></div>`});
 if(!ex.length)h+='<div class="sm mute">مفيش اعتذارات.</div>';
 if(!ro)h+=`<button class="btn sm" style="margin-top:8px" data-a="newex" data-id="${id}">＋ اعتذار جديد</button>`;
 h+='</div>';
 if((st.history||[]).length){
  h+='<h3>سجل السنين</h3>'+st.history.slice().reverse().map(x=>{
   const L=x.subs||Object.keys(x.results||{}).map(id=>{const sb=subj(id)||{name:'—',term:''},r=x.results[id]||{};return{name:sb.name,term:sb.term,rate:null,final:hasV(r.final)?+r.final:null,resit:hasV(r.resit)?+r.resit:null,st:''}});
   const ok=L.filter(y=>y.st==='pass'||(!y.st&&((y.resit!=null?y.resit:y.final)>=cfgS().passMark))).length;
   const fe=Object.values(x.fees||{}),due=fe.reduce((a,f)=>a+f.due,0),paid=fe.reduce((a,f)=>a+Math.min(f.paid,f.due),0);
   return`<div class="card"><div class="row sp"><div class="b sm"><bdi dir="ltr">${esc(x.year)}</bdi> — ${esc((cohortOf(x.cohortId)||{}).name||'')}</div><span class="badge ${x.act==='graduate'?'ok':'pri'}">${{promote:'اترقّت',graduate:'اتخرجت',repeat:'أعادت',stay:'كملت'}[x.act]||x.act}</span></div><div class="xs mute" style="margin-top:4px">${x.track==='half'?'نص سنة':'سنة كاملة'} • حضور ${pct(x.rate)}${L.length?' • نجحت '+ok+' من '+L.length:''}${(x.carried||[]).length?' • متراكم '+x.carried.length:''}${fe.length?' • مصاريف '+money(paid)+' من '+money(due):''}</div>${x.exc?`<div class="xs" style="margin-top:4px"><span class="badge warn">استثناء</span> ${esc(x.why||'')}</div>`:''}${L.length?`<details style="margin-top:6px"><summary class="xs" style="cursor:pointer;color:var(--pri)">تفاصيل المواد</summary>${L.map(y=>`<div class="srow"><div class="grow sm">${esc(y.name)} <span class="xs mute">ترم ${y.term}</span></div><span class="xs">${y.rate!=null?pct(y.rate)+' • ':''}${y.final!=null?y.final:'—'}${y.resit!=null?' (إ '+y.resit+')':''}</span></div>`).join('')}</details>`:''}</div>`}).join('');
 }
 /* actions */
 if(!ro){
  h+='<div class="row wrap" style="margin-top:6px">';
  if(st.status==='active'&&myBrs().length>1&&!S.ro)h+=`<button class="btn" data-a="xfer" data-id="${id}">🔁 نقل لفرع تاني</button>`;
  if(st.status==='active')h+=`<button class="btn" data-a="absex" data-id="${id}">⚖️ استثناء غياب${Object.keys(st.absEx||{}).length?' ('+Object.keys(st.absEx).length+')':''}</button>`;
  if(st.status==='active')h+=`<button class="btn" data-a="movest" data-id="${id}">نقل لدفعة تانية</button>`;
  if(st.status==='active')h+=`<button class="btn danger" data-a="dropst" data-id="${id}">تسجيل انسحاب</button>`;
  else h+=`<button class="btn" data-a="restst" data-id="${id}">رجوع للدراسة</button>`;
  h+=`<button class="btn danger" data-a="delst" data-id="${id}">حذف</button></div>`;
 }
 openModal('ملف الطالبة',h);
 const sh=$('#modal .sheet');if(sh)sh.scrollTop=prevScroll;
}
A.dropst=el=>{
 openModal('تسجيل انسحاب',`<label class="f">السبب (اختياري)</label><input name="reason"><label class="f">تاريخ الانسحاب</label><input type="date" name="date" value="${today()}"><div class="row" style="margin-top:12px"><button class="btn danger grow" data-a="dodrop" data-id="${el.dataset.id}">تأكيد الانسحاب</button><button class="btn" data-a="close">إلغاء</button></div>`);
};
A.dodrop=el=>{const f=readForm(),st=S.students[el.dataset.id];st.status='dropped';st.dropDate=f.date;st.dropReason=f.reason;mark('students/'+st.id);bump();openProfile(st.id);render()};
A.restst=el=>{const st=S.students[el.dataset.id];st.status='active';delete st.dropDate;delete st.dropReason;mark('students/'+st.id);bump();openProfile(st.id);render()};
A.delst=async el=>{
 if(await ask('هتتنقل لسلة المحذوفات وتقدري ترجعيها من «المزيد ← المحذوفات». متأكدة؟','حذف',true)){
  const st=S.students[el.dataset.id];st.deleted=true;st.deletedAt=Date.now();mark('students/'+st.id);bump();closeModal();render();toast('اتنقلت للمحذوفات');
 }
};
/* skills */
A.addskill=el=>{
 const st=S.students[el.dataset.id],k=$('#sk_k').value,l=$('#sk_l').value,n=$('#sk_n').value.trim();
 st.skills=(st.skills||[]).filter(x=>x.skillId!==k);st.skills.push({skillId:k,level:l,note:n,src:'me',date:today()});
 mark('students/'+st.id);bump();refreshProf();render();
};
A.rmskill=el=>{const st=S.students[el.dataset.id];st.skills=(st.skills||[]).filter(x=>x.skillId!==el.dataset.k);mark('students/'+st.id);bump();refreshProf();render()};
/* fees */
C.exempt=el=>{const st=S.students[el.dataset.id],k=termKey();(st.fees??={});(st.fees[k]??={payments:[]}).exempt=el.checked;mark('students/'+st.id);bump();refreshProf();render()};
A.addpay=el=>{
 const st=S.students[el.dataset.id],k=termKey(),rem=Math.max(0,feeDue(st,k)-feePaid(st,k));
 openModal('تسجيل دفعة',`<label class="f">المبلغ</label><input name="amount" type="number" inputmode="decimal" value="${rem}"><label class="f">الطريقة</label><select name="method"><option value="instapay">انستاباي</option><option value="wallet">محفظة إلكترونية</option><option value="cash">كاش</option></select><label class="f">التاريخ</label><input name="date" type="date" value="${today()}"><label class="f">رقم العملية / ملاحظة (اختياري)</label><input name="ref"><div class="row" style="margin-top:12px"><button class="btn pri grow" data-a="dopay" data-id="${st.id}">تسجيل</button><button class="btn" data-a="back2" data-id="${st.id}">إلغاء</button></div>`);
};
A.back2=el=>openProfile(el.dataset.id);
A.dopay=el=>{
 const f=readForm(),st=S.students[el.dataset.id],k=termKey();
 if(!(+f.amount>0)){toast('اكتبي مبلغ صح');return}
 (st.fees??={});(st.fees[k]??={payments:[]}).payments.push({id:uid(),amount:+f.amount,method:f.method,date:f.date,ref:f.ref});
 mark('students/'+st.id);bump();openProfile(st.id);render();toast('اتسجلت ✓');
};
A.delpay=async el=>{
 if(!await ask('تحذفي الدفعة دي؟','حذف',true))return;
 const st=S.students[el.dataset.id],k=termKey(),f=st.fees[k];f.payments=f.payments.filter(p=>p.id!==el.dataset.p);
 mark('students/'+st.id);bump();refreshProf();render();
};
/* excuses */
A.newex=el=>{
 openModal('اعتذار جديد',`<label class="f">من تاريخ</label><input name="from" type="date" value="${today()}"><label class="f">لحد تاريخ (اتركيه فاضي لو يوم واحد)</label><input name="to" type="date"><label class="f">السبب</label><input name="reason" placeholder="مثلًا: سفر عمرة"><div class="row" style="margin-top:12px"><button class="btn pri grow" data-a="doex" data-id="${el.dataset.id}">حفظ (منتظر الموافقة)</button><button class="btn" data-a="back2" data-id="${el.dataset.id}">إلغاء</button></div>`);
};
A.doex=el=>{
 const f=readForm();if(!f.from){toast('اختاري التاريخ');return}
 const id='e'+uid();S.excuses[id]={id,studentId:el.dataset.id,from:f.from,to:f.to||f.from,reason:f.reason,status:'approved',createdAt:Date.now()};
 mark('excuses/'+id);bump();if(S.ui.tab==='more'&&S.ui.sub==='excuses'){closeModal()}else openProfile(el.dataset.id);render();toast('اتسجل — الغياب في الأيام دي بقى «معتذرة» ✓');
};
A.exstat=el=>{const e=S.excuses[el.dataset.id];e.status=el.dataset.v;if(el.dataset.v==='approved')e.approvedAt=Date.now();mark('excuses/'+e.id);bump();render()};
A.exdel=async el=>{if(await ask('تحذفي الاعتذار؟','حذف',true)){S.excuses[el.dataset.id].deleted=true;mark('excuses/'+el.dataset.id);bump();render()}};
/* subjects pick */
A.picksub=el=>{
 const st=S.students[el.dataset.id],all=S.cfg.subjects.filter(s=>!s.deleted&&s.cohortId===st.cohortId);
 let h='';
 if(st.track==='half'){
  h+='<div class="sm mute">الطالبة بتقسّم السنة — علّمي المواد اللي هتاخدها دلوقتي:</div><div class="card">';
  all.sort((x,y)=>x.term-y.term).forEach(s=>{h+=`<label class="srow"><input type="checkbox" data-c="pick" data-id="${st.id}" data-s="${s.id}" ${(st.picked||[]).includes(s.id)?'checked':''}> <span class="grow">${esc(s.name)} <span class="xs mute">ترم ${s.term}</span></span><span class="badge ${SS[subStatus(st,s)][1]}">${SS[subStatus(st,s)][0]}</span></label>`});
  if(!all.length)h+='<div class="sm mute">مفيش مواد للدفعة دي لسه.</div>';
  h+='</div>';
 }else h+='<div class="sm mute">الطالبة بتاخد كل مواد دفعتها تلقائيًا.</div>';
 h+='<h3>مواد إضافية / متراكمة من دفعة تانية</h3><div class="card">';
 (st.extra||[]).forEach(id=>{const s=subj(id);if(!s)return;h+=`<div class="srow"><div class="grow sm">${esc(s.name)} <span class="xs mute">${esc((cohortOf(s.cohortId)||{}).name||'')}</span></div><button class="btn sm danger" data-a="rmextra" data-id="${st.id}" data-s="${id}">إزالة</button></div>`});
 const cand=S.cfg.subjects.filter(s=>!s.deleted&&!(st.extra||[]).includes(s.id)&&!(st.track!=='half'&&s.cohortId===st.cohortId));
 h+=`<div class="row" style="margin-top:6px"><select id="ex_s" class="grow">${cand.map(s=>`<option value="${s.id}">${esc((cohortOf(s.cohortId)||{}).name||'')} — ${esc(s.name)}</option>`).join('')}</select><button class="btn sm pri" data-a="addextra" data-id="${st.id}">إضافة</button></div></div>`;
 h+=`<button class="btn blk" data-a="back2" data-id="${st.id}" style="margin-top:10px">تمام ← رجوع للملف</button>`;
 openModal('مواد الطالبة',h);
};
C.pick=el=>{const st=S.students[el.dataset.id];st.picked=st.picked||[];const s=el.dataset.s;if(el.checked){if(!st.picked.includes(s))st.picked.push(s)}else st.picked=st.picked.filter(x=>x!==s);mark('students/'+st.id);bump();render()};
A.addextra=el=>{const st=S.students[el.dataset.id],v=($('#ex_s')||{}).value;if(!v)return;st.extra=st.extra||[];if(!st.extra.includes(v))st.extra.push(v);mark('students/'+st.id);bump();A.picksub(el);render()};
A.rmextra=el=>{const st=S.students[el.dataset.id];st.extra=(st.extra||[]).filter(x=>x!==el.dataset.s);mark('students/'+st.id);bump();A.picksub(el);render()};
/* messages */
A.msg=el=>{
 const st=S.students[el.dataset.id],key=termKey(),rem=Math.max(0,feeDue(st,key)-feePaid(st,key));
 const sb=mySubjects(st);
 openModal('رسالة واتساب',`<label class="f">نوع الرسالة</label><select id="m_t" data-c="mtpl" data-id="${st.id}">${opts(Object.keys(S.cfg.tpl),'miss',k=>[k,{miss:'افتقدناكِ (غياب)',fee:'تذكير بالمصاريف',pass:'مبروك النجاح',welcome:'ترحيب',form:'رابط فورم التعارف'}[k]||k])}</select>
 <label class="f">المادة (للرسالة اللي فيها مادة)</label><select id="m_s" data-c="mtpl" data-id="${st.id}"><option value="">—</option>${sb.map(s=>`<option value="${esc(s.name)}">${esc(s.name)}</option>`).join('')}</select>
 <label class="f">النص (تقدري تعدّلي)</label><textarea id="m_x" data-in="mtxt" data-id="${st.id}" style="min-height:110px"></textarea>
 <div class="row" style="margin-top:10px"><a class="btn wa grow" id="m_a" target="_blank" rel="noopener" href="#">فتح واتساب</a><button class="btn" data-a="back2" data-id="${st.id}">رجوع</button></div>`);
 C.mtpl();
};
C.mtpl=()=>{
 const el=$('#m_t');if(!el)return;const st=S.students[el.dataset.id],key=termKey(),rem=Math.max(0,feeDue(st,key)-feePaid(st,key));
 $('#m_x').value=fillTpl(el.value,st,{subject:$('#m_s').value,remaining:money(rem)});IN.mtxt($('#m_x'));
};
IN.mtxt=el=>{const st=S.students[el.dataset.id];$('#m_a').href=waLink(st,el.value)||'#'};

/* مشاركة بروفايل الطالبة على واتساب (من غير رقم قومي أو بيانات صحية) */
function profText(st){
 const co=cohortOf(st.cohortId)||{},key=termKey(),L=[];
 L.push('*'+st.name+'*'+(st.code?' ('+st.code+')':''));
 L.push((co.name||'')+' • '+({pm:'مسائي',split:'مقسمة'}[st.shift]||'صباحي')+' • '+(st.track==='half'?'نص سنة':'سنة كاملة')+' • '+cfgS().year);
 const r=stAttRate(st);if(r!=null)L.push('الحضور: '+pct(r));
 const subs=mySubjects(st);
 if(subs.length){L.push('','*المواد:*');subs.forEach(sb=>{const a=att(st.id,sb.id),s=subStatus(st,sb),rs=resOf(st,sb.id);L.push('• '+sb.name+' — '+SS[s][0]+(hasV(rs.final)?' ('+rs.final+(hasV(rs.resit)?' / إعادة '+rs.resit:'')+')':'')+' • غياب '+a.pen+'/'+a.lim)})}
 const due=feeDue(st,key),paid=feePaid(st,key);
 if(due)L.push('','المصاريف (ترم '+cfgS().term+'): '+money(Math.min(paid,due))+' من '+money(due)+(paid>=due?' ✓':' • متبقي '+money(due-paid)));
 const sk=(st.skills||[]).map(x=>{const k=S.cfg.skills.find(z=>z.id===x.skillId);return k?k.name+(x.level==='potential'?' (بوتنشال)':''):null}).filter(Boolean);
 if(sk.length)L.push('','المهارات: '+sk.join('، '));
 const h=(st.history||[]).map(x=>x.year+': '+({promote:'اترقّت',graduate:'اتخرجت',repeat:'أعادت',stay:'كملت'}[x.act]||x.act));
 if(h.length)L.push('','السنين السابقة: '+h.join(' • '));
 return L.join('\n');
}
A.shprof=el=>{
 const st=S.students[el.dataset.id];if(!st)return;
 openModal('مشاركة بروفايل '+esc(st.name.split(' ')[0]),`<div class="sm mute" style="margin-bottom:6px">الملخص ده من غير الرقم القومي أو بيانات الصحة. عدّلي النص لو حابة، وبعدين اختاري جهة الاتصال في واتساب.</div><textarea id="sp_x" data-in="sptxt" style="min-height:240px">${esc(profText(st))}</textarea><div class="row" style="margin-top:10px"><a class="btn wa grow" id="sp_a" target="_blank" rel="noopener" href="#">فتح واتساب</a><button class="btn" data-a="back2" data-id="${st.id}">رجوع</button></div>`);
 IN.sptxt();
};
IN.sptxt=()=>{const t=document.getElementById('sp_x'),a=document.getElementById('sp_a');if(t&&a)a.href='https://wa.me/?text='+encodeURIComponent(t.value)};

/* استثناء الغياب لطالبة (زيادة الحد أو إعفاء) */
function absExModal(id){
 const st=S.students[id],ex=st.absEx||{};
 const nm=k=>k==='all'?'كل المواد':(subj(k)||{name:'—'}).name;
 const list=Object.entries(ex).map(([k,e])=>`<div class="srow"><div class="grow"><div class="b sm">${esc(nm(k))}</div><div class="xs mute">${+e.add>=99?'إعفاء من الغياب':'+'+e.add+' زيادة في الحد'}${e.why?' • '+esc(e.why):''}</div></div><button class="btn sm danger" data-a="absexdel" data-id="${id}" data-k="${k}">✕</button></div>`).join('');
 openModal('استثناء غياب — '+esc(st.name.split(' ').slice(0,2).join(' ')),`<div class="card sm" style="margin-bottom:8px"><b>إزاي بيشتغل؟</b><br>كل مادة ليها حد غياب (مثلًا 3). لما غياب الطالبة يوصل للحد المادة بتسقط بالغياب. الاستثناء بيزوّد الحد <b>للطالبة دي بس</b> (أو بيعفيها) عشان ما تسقطش، من غير ما يتغير الحد للباقي.<br>اختاري المادة، وبعدين قدّ إيه تزوّدي الحد.</div>${list?`<div class="card">${list}</div>`:''}<label class="f">المادة</label><select id="ax_s"><option value="all">كل المواد</option>${mySubjects(st).map(s=>{const a=att(st.id,s.id);return`<option value="${s.id}">${esc(s.name)} — غياب ${a.pen} من ${a.lim}</option>`}).join('')}</select><label class="f">الاستثناء</label><select id="ax_a"><option value="1">زيادة الحد بغياب واحد</option><option value="2">زيادة الحد بغيابين</option><option value="3">زيادة الحد بـ 3 غيابات</option><option value="99">إعفاء كامل من الغياب</option></select><label class="f">تعليق / تفاصيل الاستثناء</label><textarea id="ax_w" rows="3" placeholder="مثلًا: عذر مرضي بتقرير طبي بتاريخ…"></textarea><div class="row" style="margin-top:10px"><button class="btn pri grow" data-a="absexadd" data-id="${id}">حفظ الاستثناء</button><button class="btn" data-a="back2" data-id="${id}">رجوع</button></div>`);
}
A.absex=el=>absExModal(el.dataset.id);
A.absexadd=el=>{const st=S.students[el.dataset.id];(st.absEx=st.absEx||{})[$('#ax_s').value]={add:+$('#ax_a').value,why:$('#ax_w').value.trim()};mark('students/'+st.id);bump();toast('اتسجل الاستثناء ✓');absExModal(st.id)};
A.absexdel=el=>{const st=S.students[el.dataset.id];delete st.absEx[el.dataset.k];mark('students/'+st.id);bump();absExModal(st.id)};

A.absexpick=()=>{
 const L=live(S.students).filter(s=>s.status==='active').sort(byName),ex=L.filter(s=>Object.keys(s.absEx||{}).length);
 openModal('استثناءات الغياب',`${ex.length?`<div class="card">${ex.map(s=>`<div class="srow tap" data-a="absex" data-id="${s.id}" style="cursor:pointer"><div class="grow sm nmr">${cdb(s)}${esc(s.name)}</div><span class="badge pri">${Object.keys(s.absEx).length} استثناء</span></div>`).join('')}</div>`:'<div class="sm mute">مفيش استثناءات لسه.</div>'}<label class="f">إضافة لطالبة</label><select id="axp"><option value="">— اختاري الطالبة —</option>${L.map(s=>`<option value="${s.id}">${esc(s.code?s.code+' • ':'')}${esc(s.name)}</option>`).join('')}</select><button class="btn pri blk" style="margin-top:8px" data-a="absexgo">التالي</button>`);
};
A.absexgo=()=>{const id=$('#axp').value;if(!id){toast('اختاري الطالبة');return}absExModal(id)};
