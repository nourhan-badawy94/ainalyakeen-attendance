document.getElementById('ayl').src=AY_LOGO;
/* ====== الفروع + المستخدمين + الدخول بكود ====== */
async function hashCode(c){c=String(c||'').trim();try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('ay|'+c));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){let h=5381;for(const ch of 'ay|'+c)h=((h<<5)+h+ch.charCodeAt(0))>>>0;return'f'+h}}
const ADMIN_SUBS=['regform','year','settings','backup','trash'];
const ROLE_L={mgmt:'إدارة (كل الفروع)',sup:'إشراف'};
function authInit(){
 if(S._authDone||!S.cfg)return;S._authDone=true;
 const U=S.cfg.users||[];if(!U.length){S.me=null;return}
 let sv=null;try{sv=JSON.parse(localStorage.getItem('ay_auth')||'null')}catch(e){}
 const u=sv&&U.find(x=>x.id===sv.id&&x.ph===sv.ph);
 if(u)enter(u);else showLogin();
}
function enter(u){S.me=u;const a=myBrs();S.ui.br=a.length===1?a[0]:'all';const l=$('#login');if(l){l.style.display='none';l.innerHTML=''}render()}
function showLogin(){
 const l=$('#login');if(!l)return;
 l.innerHTML=`<div class="lg"><div class="lgl"><img src="${RF_LOGO}" alt="الفريدة"><span class="vr"></span><img src="${AY_LOGO}" alt="عين اليقين"></div><h2>أكاديمية الفريدة للقرآن وعلومه</h2><div class="sm mute" style="margin-bottom:12px">ادخلي الكود الخاص بكِ</div><input id="lgc" type="password" inputmode="numeric" autocomplete="off" placeholder="الكود" style="text-align:center;font-size:20px;letter-spacing:4px"><button class="btn pri blk" data-a="dologin" style="margin-top:10px">دخول</button><div id="lge" class="sm" style="color:#b3261e;min-height:22px;margin-top:8px"></div></div>`;
 l.style.display='flex';setTimeout(()=>{const i=$('#lgc');if(i)i.focus()},80);
}
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='lgc')A.dologin()});
A.dologin=async()=>{
 const v=($('#lgc')||{}).value||'';if(!v.trim())return;
 if(S._lgFail>=5&&Date.now()<S._lgWait){$('#lge').textContent='محاولات كتير — استني شوية وجرّبي تاني.';return}
 const h=await hashCode(v),u=(S.cfg.users||[]).find(x=>x.ph===h);
 if(!u){S._lgFail=(S._lgFail||0)+1;if(S._lgFail>=5)S._lgWait=Date.now()+30000;$('#lge').textContent='الكود غلط، جرّبي تاني.';$('#lgc').value='';return}
 S._lgFail=0;try{localStorage.setItem('ay_auth',JSON.stringify({id:u.id,ph:u.ph}))}catch(e){}enter(u);
};
A.logout=()=>{try{localStorage.removeItem('ay_auth')}catch(e){}S.me=null;S.ui.menu=false;if((S.cfg.users||[]).length)showLogin();render()};
function syncMe(){ /* لو المستخدم اتعدّل أو اتحذف من جهاز تاني */
 if(!S.me||!S.cfg)return;const u=(S.cfg.users||[]).find(x=>x.id===S.me.id);
 if(!u||u.ph!==S.me.ph){A.logout();return}S.me=u;
}
/* ترحيل: الداتا القديمة تتحط على أول فرع */
function stampBranches(){
 if(S.ro||!S.cfg||!BR().length)return;const b0=BR()[0].id;
 ['students','sessions','excuses'].forEach(c=>{if(!S.ready[c])return;Object.values(S[c]).forEach(o=>{if(o.branchId===undefined){o.branchId=c==='excuses'&&S.students[o.studentId]&&S.students[o.studentId].branchId||b0;mark(c+'/'+o.id)}})});
}
/* شريط الفرع */
function renderBrBar(){
 const e=$('#brbar');if(!e)return;const a=myBrs();
 if(!S.cfg||!BR().length||(a.length<=1&&!S.me)){e.innerHTML='';return}
 let h='';
 if(a.length>1)h=`<span class="bl">📍 الفرع</span><select data-c="brsel">${`<option value="all" ${(S.ui.br||'all')==='all'?'selected':''}>${isMgmt()?'كل الفروع':'كل فروعي'}</option>`}${a.map(i=>`<option value="${i}" ${S.ui.br===i?'selected':''}>${esc(brOf(i).name)}</option>`).join('')}</select>`;
 else if(a.length===1)h=`<span class="bl">📍 فرع ${esc(brOf(a[0]).name)}</span>`;
 if(S.me)h+=`<span class="grow"></span><span class="bl">👤 ${esc(S.me.name)}</span>`;
 e.innerHTML=h;e.style.display=h?'flex':'none';
}
C.brsel=el=>{S.ui.br=el.value;S.ui.att.session=null;S.ui.att.branch=null;bump();render()};
/* اختيار الفرع في الحضور */
const brPick=()=>{const a=myBrs();if(curBr()||a.length<2)return'';const cur=attBr();return`<div class="xs mute" style="margin:0 2px 4px">الفرع</div><div style="margin-bottom:8px"><select data-c="attbr">${a.map(i=>`<option value="${i}" ${cur===i?'selected':''}>${esc(brOf(i).name)}</option>`).join('')}</select></div>`};
C.attbr=el=>{S.ui.att.branch=el.value;S.ui.att.session=null;render()};
/* الإعدادات: الفروع */
function vBranches(){
 const n=id=>Object.values(S.students).filter(s=>!s.deleted&&s.branchId===id).length;
 return SSB('الفروع','')+roNote()+`<div class="card sm">الفروع بتشارك نفس السنين والمواد والقواعد. كل طالبة وكل حصة بتتسجل على فرعها. «الاختصار» بيتحط قبل كود الطالبة (مثلاً <bdi dir="ltr">NS-26-001</bdi>)، وتغييره بيأثر على الأكواد الجديدة بس.</div>`
 +S.cfg.branches.map((b,i)=>`<div class="card"><div class="grid2"><div><label class="f" style="margin-top:0">اسم الفرع</label><input value="${esc(b.name)}" data-c="bind" data-p="branches.${i}.name"></div><div><label class="f" style="margin-top:0">الاختصار</label><input dir="ltr" maxlength="4" value="${esc(b.short||'')}" data-c="bind" data-p="branches.${i}.short"></div></div><div class="row" style="margin-top:6px"><span class="xs mute grow">${n(b.id)} طالبة</span>${S.ro||n(b.id)||S.cfg.branches.length<2?'':`<button class="btn sm" data-a="delbr" data-i="${i}">حذف</button>`}</div></div>`).join('')
 +(S.ro?'':`<div class="card"><div class="row"><input id="newbr" placeholder="اسم فرع جديد" class="grow"><input id="newbs" placeholder="اختصار" dir="ltr" maxlength="4" style="width:90px"><button class="btn pri" data-a="addbr">＋</button></div></div>`);
}
A.addbr=()=>{const n=($('#newbr').value||'').trim(),s=($('#newbs').value||'').trim().toUpperCase();if(!n||!s){toast('اكتبي الاسم والاختصار');return}
 if(S.cfg.branches.some(b=>(b.short||'').toUpperCase()===s)){toast('الاختصار ده مستخدم');return}
 S.cfg.branches.push({id:'b'+uid(),name:n,short:s});mark('cfg/main');bump();render()};
A.delbr=async el=>{const b=S.cfg.branches[+el.dataset.i];if(!await ask('تحذفي فرع «'+b.name+'»؟','حذف',true))return;S.cfg.branches.splice(+el.dataset.i,1);S.cfg.users.forEach(u=>{u.branches=(u.branches||[]).filter(x=>x!==b.id)});mark('cfg/main');bump();render()};
/* أيام الفروع داخل صفحة الدفعة */
function branchDaysCard(co){
 if(BR().length<2)return'';
 return`<h3>أيام المحاضرات حسب الفرع</h3><div class="card"><div class="xs mute" style="margin-bottom:6px">لو فرع أيامه مختلفة، علّمي له الأيام هنا. الفرع اللي ما اتغيرش بيمشي على «أيام المحاضرات» اللي فوق.</div>${BR().map(b=>{const d=daysOf(co,b.id),own=!!(co.daysBy&&co.daysBy[b.id]);return`<div style="margin-top:8px"><div class="sm b">${esc(b.name)} ${own?'<span class="badge pri">أيام خاصة</span>':'<span class="xs mute">(الافتراضي)</span>'}</div><div class="chips wr" style="padding:4px 0 0">${[6,0,1,2,3,4,5].map(x=>`<button class="chip ${d.includes(x)?'on':''}" data-a="togdayb" data-co="${co.id}" data-b="${b.id}" data-d="${x}">${DAYS[x]}</button>`).join('')}${own?`<button class="chip" data-a="resdayb" data-co="${co.id}" data-b="${b.id}">↩ الافتراضي</button>`:''}</div></div>`}).join('')}</div>`;
}
A.togdayb=el=>{if(S.ro)return;const co=cohortOf(el.dataset.co),b=el.dataset.b,d=+el.dataset.d;co.daysBy=co.daysBy||{};const cur=[...daysOf(co,b)];co.daysBy[b]=cur.includes(d)?cur.filter(x=>x!==d):[...cur,d];mark('cfg/main');bump();render()};
A.resdayb=el=>{const co=cohortOf(el.dataset.co);if(co.daysBy)delete co.daysBy[el.dataset.b];mark('cfg/main');bump();render()};
/* الإعدادات: المستخدمين */
function vUsers(){
 const U=S.cfg.users||[];
 let h=SSB('المستخدمين والدخول','')+roNote();
 h+=`<div class="card sm">${U.length?'كل فريق بيدخل بكود خاص بيه. <b>الإدارة</b> بتشوف كل الفروع وكل الإعدادات. <b>الإشراف</b> بتشوف فرعها (أو فروعها) بس، ومن غير الإعدادات وإنهاء السنة والنسخ الاحتياطي.':'الدخول بكود لسه مش مفعّل — أي حد بيفتح السيستم بيشوف كل حاجة. فعّليه بإنك تعملي أول كود للإدارة.'}</div>`;
 h+=`<div class="card sm" style="background:#fff8e6">⚠ الكود بيتشفّر، والفصل بين الفروع بيتم على مستوى الشاشة. ده كفاية للاستخدام اليومي، لكن الحماية الكاملة على السيرفر محتاجة ربط قاعدة بيانات بصلاحيات (Supabase).</div>`;
 U.forEach(u=>{h+=`<div class="card tap" data-a="usredit" data-id="${u.id}"><div class="row"><span style="font-size:22px">${u.role==='mgmt'?'🏛':'👩‍🏫'}</span><div class="grow"><div class="b">${esc(u.name)}</div><div class="xs mute">${ROLE_L[u.role]}${u.role==='sup'?' — '+((u.branches||[]).map(i=>brOf(i).name).join('، ')||'مفيش فروع'):''}</div></div><span class="mute">‹</span></div></div>`});
 if(!S.ro)h+=`<button class="btn pri blk" data-a="usredit" data-id="">${U.length?'＋ مستخدم جديد':'🔐 فعّلي الدخول بكود'}</button>`;
 if(S.me)h+=`<button class="btn blk" style="margin-top:8px" data-a="logout">↩ تسجيل خروج (${esc(S.me.name)})</button>`;
 return h;
}
A.usredit=el=>{
 const id=el.dataset.id,u=id?S.cfg.users.find(x=>x.id===id):null,first=!S.cfg.users.length;
 openModal(u?'تعديل مستخدم':first?'أول كود للإدارة':'مستخدم جديد',`<label class="f">الاسم</label><input name="name" value="${esc(u?u.name:'')}" placeholder="مثلاً: إشراف التجمع">
 <label class="f">الكود (4 أرقام أو أكتر)</label><input name="code" inputmode="numeric" dir="ltr" placeholder="${u?'سيبيه فاضي لو مش هتغيريه':'مثلاً 4821'}" autocomplete="off">
 <label class="f">الصلاحية</label><select name="role" data-c="usrrole" ${first?'disabled':''}><option value="mgmt" ${!u||u.role==='mgmt'?'selected':''}>إدارة — كل الفروع وكل الإعدادات</option><option value="sup" ${u&&u.role==='sup'?'selected':''}>إشراف — فرع أو أكتر</option></select>
 <div id="usrbr" style="${!u||u.role==='mgmt'?'display:none':''}"><label class="f">الفروع</label>${BR().map(b=>`<label class="row" style="margin:6px 0"><input type="checkbox" name="br_${b.id}" ${u&&(u.branches||[]).includes(b.id)?'checked':''}> <span>${esc(b.name)}</span></label>`).join('')}</div>
 <div class="row" style="margin-top:14px"><button class="btn pri grow" data-a="usrsave" data-id="${id}">حفظ</button>${u?`<button class="btn" data-a="usrdel" data-id="${id}">حذف</button>`:''}<button class="btn" data-a="close">إلغاء</button></div>`);
};
C.usrrole=el=>{$('#usrbr').style.display=el.value==='sup'?'':'none'};
A.usrsave=async el=>{
 const f=readForm(),id=el.dataset.id,first=!S.cfg.users.length;let u=id?S.cfg.users.find(x=>x.id===id):null;
 if(!f.name){toast('اكتبي الاسم');return}
 const role=first?'mgmt':(f.role||'mgmt'),brs=BR().filter(b=>f['br_'+b.id]).map(b=>b.id);
 if(role==='sup'&&!brs.length){toast('اختاري فرع واحد على الأقل');return}
 let ph=u&&u.ph;
 if(f.code||!u){
  if(String(f.code).trim().length<4){toast('الكود 4 خانات على الأقل');return}
  ph=await hashCode(f.code);if(S.cfg.users.some(x=>x.ph===ph&&x.id!==id)){toast('الكود ده مستخدم عند حد تاني');return}
 }
 if(u&&u.role==='mgmt'&&role!=='mgmt'&&S.cfg.users.filter(x=>x.role==='mgmt').length<2){toast('لازم يفضل مستخدم إدارة واحد على الأقل');return}
 if(!u){u={id:'u'+uid()};S.cfg.users.push(u)}
 Object.assign(u,{name:f.name,role,branches:role==='sup'?brs:[],ph});
 mark('cfg/main');bump();closeModal();
 if(first||(S.me&&S.me.id===u.id)){S._authDone=true;try{localStorage.setItem('ay_auth',JSON.stringify({id:u.id,ph:u.ph}))}catch(e){}enter(u)}
 toast(first?'اتفعّل الدخول بكود ✓ — احفظي الكود':'اتحفظ ✓');render();
};
A.usrdel=async el=>{
 const u=S.cfg.users.find(x=>x.id===el.dataset.id);if(!u)return;
 if(u.role==='mgmt'&&S.cfg.users.filter(x=>x.role==='mgmt').length<2){toast('مينفعش تحذفي آخر مستخدم إدارة');return}
 if(!await ask('تحذفي «'+u.name+'»؟','حذف',true))return;
 S.cfg.users=S.cfg.users.filter(x=>x!==u);mark('cfg/main');bump();closeModal();if(S.me&&S.me.id===u.id)A.logout();render();
};
/* نقل طالبة لفرع تاني */
A.xfer=el=>{
 const st=S.students[el.dataset.id],to=myBrs().filter(i=>i!==st.branchId);
 if(!to.length){toast('مفيش فرع تاني متاح ليكِ');return}
 openModal('🔁 نقل '+esc(st.name.split(' ').slice(0,2).join(' ')),`<div class="sm mute">من فرع <b>${esc(brOf(st.branchId).name)}</b>. كود الطالبة وسجلها وغيابها بيفضلوا زي ما هما.</div><label class="f">نقل إلى</label><select name="to">${to.map(i=>`<option value="${i}">${esc(brOf(i).name)}</option>`).join('')}</select><label class="f">التاريخ</label><input type="date" name="date" value="${today()}"><label class="f">ملاحظة (اختياري)</label><input name="note"><div class="row" style="margin-top:12px"><button class="btn pri grow" data-a="doxfer" data-id="${st.id}">نقل</button><button class="btn" data-a="close">إلغاء</button></div>`);
};
A.doxfer=el=>{const f=readForm(),st=S.students[el.dataset.id];(st.branchHistory=st.branchHistory||[]).push({from:st.branchId,to:f.to,date:f.date,note:f.note});st.branchId=f.to;mark('students/'+st.id);bump();closeModal();toast('اتنقلت ✓');if(!scopeOk(st)){S.ui.profile=null}render()};
