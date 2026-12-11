'use strict';
/* ====== helpers ====== */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4);
const FORM_URL='https://claude.ai/artifact/KLdZexfbQqxk24MaaisqTp';
const formLink=()=>(cfgS().intakeLink||'').trim()||FORM_URL;
const shMatch=(st,f)=>f==='all'||((st.shift||'am')==='split'?(f==='am'||f==='pm'||f==='split'):(st.shift||'am')===f);
const METH={instapay:'انستاباي',wallet:'محفظة إلكترونية',cash:'كاش'};
const clone=o=>JSON.parse(JSON.stringify(o));
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const dow=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).getDay()};
const DAYS=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const fmtD=s=>{if(!s)return'';const[y,m,d]=s.split('-');return d+'/'+m+'/'+y};
const money=n=>(Math.round(n*100)/100).toLocaleString('en-US');
const pct=n=>n==null?'—':Math.round(n*100)+'%';
const GOVS=['القاهرة','الجيزة','القليوبية','الإسكندرية','الشرقية','الدقهلية','الغربية','المنوفية','البحيرة','كفر الشيخ','دمياط','بورسعيد','الإسماعيلية','السويس','الفيوم','بني سويف','المنيا','أسيوط','سوهاج','قنا','الأقصر','أسوان','البحر الأحمر','الوادي الجديد','مطروح','شمال سيناء','جنوب سيناء'];

/* ====== state ====== */
const S={cfg:null,students:{},sessions:{},excuses:{},db:null,ro:false,fallback:false,loadErr:false,
 ready:{cfg:false,students:false,sessions:false,excuses:false},dirty:new Set(),ver:0,_idx:null,
 ui:{tab:'home',sub:null,q:'',fc:'all',fs:'active',fsh:'all',att:{cohort:null,date:today(),shift:'am',session:null,only:false},
     ex:{cohort:null,subject:null,f:'all',q:''},fee:{term:null,f:'all',c:'all'},sk:{skill:'',level:'all',c:'all',q:''},plan:{},trk:{},busy:false}};
const bump=()=>{S.ver++;S._idx=null};

function yearLabel(){const d=new Date(),y=d.getFullYear();return d.getMonth()>=7?y+'-'+(y+1):(y-1)+'-'+y}
function nextYearLabel(l){const[a,b]=l.split('-').map(Number);return(a+1)+'-'+(b+1)}
const DEF_SKILLS=[['التدريس والتعليم','تدريس الأطفال'],['التدريس والتعليم','تحفيظ'],['التدريس والتعليم','شرح علمي'],['الإلقاء والتقديم','إلقاء وخطابة'],['الإلقاء والتقديم','تقديم وإدارة حوار'],['الكتابة والتحرير','كتابة وتحرير'],['الكتابة والتحرير','بحث شرعي'],['المحتوى والتصميم','تصميم'],['المحتوى والتصميم','صناعة محتوى'],['التنظيم والقيادة','تنظيم فعاليات'],['التنظيم والقيادة','قيادة فريق'],['التنظيم والقيادة','متابعة وتنسيق'],['التقنية','تقنية وكمبيوتر'],['العمل الخيري','عمل اجتماعي وتطوعي'],['اللغات','لغة إنجليزية']];
function defCfg(){
 const mk=(n,o,nx)=>({id:'c'+o,name:n,order:o,days:[],slots:['المحاضرة الأولى','المحاضرة الثانية','المحاضرة الثالثة'],next:nx,fee:'',absLimit:''});
 return{v:1,
  settings:{year:yearLabel(),term:1,fee:1500,passMark:50,absLimit:3,late1:15,late2:30,pen1:.5,pen2:1,branch:'',carry:true,halfRatio:.5,intakeLink:'',sbUrl:'',sbKey:'',sbPass:'',lastBackup:0},
  cohorts:[mk('سنة أولى',1,'c2'),mk('سنة تانية',2,'c3'),mk('سنة تالتة',3,'c4'),mk('سنة رابعة',4,''),mk('إعداد 1',5,''),mk('إعداد 2',6,'')],
  branches:[{id:'b1',name:'مدينة نصر',short:'NS'},{id:'b2',name:'التجمع',short:'TG'},{id:'b3',name:'الدقي',short:'DK'},{id:'b4',name:'الهرم',short:'HR'}],users:[],
  subjects:[],
  skills:DEF_SKILLS.map(([cat,name])=>({id:'k'+uid(),cat,name})),
  tpl:{
   miss:'السلام عليكم يا {name} 🌸 افتقدناكِ في محاضرة {subject}، ربنا يسهّل عليكِ ونشوفك قريب.',
   fee:'السلام عليكم يا {name}، تذكير لطيف بمصاريف الترم، المتبقي {remaining} جنيه. جزاكِ الله خيرًا.',
   pass:'مبروك يا {name} 🎉 ربنا يبارك فيكِ على نجاحك، وفي انتظارك في السنة الجاية بإذن الله.',
   result:'السلام عليكم يا {name} 🌸 نتيجة {term} في أكاديمية الفريدة:\n✅ نجحتي في: {passed}\n❗ لسه محتاجة: {failed}\nربنا يوفقك ويسهّل عليكِ 🤍',
   welcome:'أهلًا بيكِ يا {name} في أكاديمية الفريدة 🤍 نورتينا.',
   form:'السلام عليكم يا {name}، محتاجين نتعرف عليكِ أكتر. من فضلك املئي فورم التعارف: {link}'}};
}
function migrate(d){d=clone(d||{});const D=defCfg();return{...D,...d,settings:{...D.settings,...(d.settings||{})},tpl:{...D.tpl,...(d.tpl||{})},cohorts:d.cohorts||D.cohorts,branches:(d.branches&&d.branches.length)?d.branches:D.branches,users:d.users||[],subjects:d.subjects||[],skills:d.skills||D.skills}}

/* ====== persistence ====== */
function setSave(st,msg){const e=$('#sv');if(!e)return;e.textContent=st==='saving'?'⏳ بيحفظ…':st==='saved'?'✓ اتحفظ':st==='err'?'⚠ مشكلة في الحفظ':'';e.title=msg||''}
function mark(path){if(S.ro)return;{const[c0,i0]=path.split('/');const o=c0==='cfg'?S.cfg:(S[c0]||{})[i0];if(o){o._rev=Date.now();if(c0!=='cfg'&&c0!=='backups'&&o.branchId===undefined&&BR().length)o.branchId=defBr(c0,o)}}S.dirty.add(path);clearTimeout(S._t);S._t=setTimeout(flush,450);setSave('saving')}
async function flush(){
 if(S.flushing){S._t=setTimeout(flush,300);return}
 S.flushing=true;
 try{
  for(const path of [...S.dirty]){
   S.dirty.delete(path);
   const[c,id]=path.split('/');
   const obj=c==='cfg'?S.cfg:S[c][id];
   try{
    if(S.db){ if(c!=='cfg'&&!obj) await S.db.doc(path).delete(); else await S.db.doc(path).set(clone(obj)); }
   }catch(e){S.dirty.add(path);throw e}
  }
  if(!S.db) lsSave();
  setSave(S.dirty.size?'saving':'saved');
 }catch(e){console.error(e);setSave('err',e&&e.message);setTimeout(()=>{if(S.dirty.size)flush()},4000)}
 S.flushing=false;
 if(S.dirty.size&&!S._t2){S._t2=setTimeout(()=>{S._t2=null;flush()},900)}
}
function lsSave(){try{localStorage.setItem('ay_state',JSON.stringify({cfg:S.cfg,students:S.students,sessions:S.sessions,excuses:S.excuses}))}catch(e){}}
function lsLoad(){try{const d=JSON.parse(localStorage.getItem('ay_state')||'null');if(d){S.cfg=migrate(clone(d.cfg||{}));S.students=d.students||{};S.sessions=d.sessions||{};S.excuses=d.excuses||{}}}catch(e){}}

let renderPending=false;
function afterData(){
 bump();
 if(S.ready.cfg){authInit();syncMe();stampBranches()}
 if(S.ready.cfg&&S.ready.students)ensureCodes();
 if(S.ready.cfg&&S.ready.students&&S.ready.sessions&&S.ready.excuses&&!S._autoBk){S._autoBk=true;setTimeout(autoBackup,4000)}
 softRender();
}
function softRender(){
 const a=document.activeElement;
 if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&$('#app').contains(a)){renderPending=true;return}
 render();
}
document.addEventListener('focusout',()=>{setTimeout(()=>{if(renderPending){const a=document.activeElement;if(!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))){renderPending=false;render()}}},60)});

async function boot(){
 render();
 let db=null,user=null;
 try{db=await claude.use('db')}catch(e){}
 try{user=await claude.use('user')}catch(e){}
 if(user){try{const c=await user.can('data.write');if(c===false)S.ro=true}catch(e){}}
 if(!db){
  S.fallback=true;S.ready={cfg:true,students:true,sessions:true,excuses:true};lsLoad();if(!S.cfg)S.cfg=defCfg();
  setBanner('⚠ الحفظ على السيرفر مش متاح في العرض ده — البيانات بتتحفظ مؤقتًا على الجهاز ده بس. افتحي الأرتيفاكت من حسابك.');
  afterData();return;
 }
 S.db=db;
 if(S.ro)setBanner('عرض للقراءة فقط — مش مسموح لك تعدّلي البيانات.');
 const to=setTimeout(()=>{if(!S.ready.cfg){S.loadErr=true;if(!S.cfg)S.cfg=defCfg();setBanner('⚠ مش قادر أوصل للداتا لحد دلوقتي، ممكن تكون النت ضعيف. مفيش حاجة هتتحفظ لحد ما الاتصال يرجع.');S.ro=true;render()}},10000);
 const err=e=>{console.error(e);setBanner('⚠ حصلت مشكلة في قراءة الداتا: '+(e&&e.code||''))};
 db.doc('cfg/main').onSnapshot(s=>{
  if(s.exists){if(!S.dirty.has('cfg/main')){const nd=s.data();if(!S.cfg||(nd._rev||0)>=(S.cfg._rev||0))S.cfg=migrate(clone(nd))}S.ready.cfg=true;clearTimeout(to)}
  else if(!s.metadata.fromCache){S.ready.cfg=true;clearTimeout(to);if(!S.cfg){S.cfg=defCfg();mark('cfg/main')}}
  afterData();
 },err);
 for(const c of['students','sessions','excuses']){
  db.collection(c).onSnapshot(q=>{
   for(const ch of q.docChanges()){
    const id=ch.doc.id,p=c+'/'+id;
    if(S.dirty.has(p))continue;
    if(ch.type==='removed')delete S[c][id];else{const nd=ch.doc.data();if(!S[c][id]||(nd._rev||0)>=(S[c][id]._rev||0))S[c][id]=clone(nd)}
   }
   if(!q.metadata.fromCache)S.ready[c]=true;
   afterData();
  },err);
 }
}
function setBanner(t){$('#banner').innerHTML=t?`<div class="bn">${esc(t)}</div>`:''}

/* ====== backup ====== */
const snapAll=()=>({app:'ain-alyaqeen',v:1,at:Date.now(),cfg:S.cfg,students:S.students,sessions:S.sessions,excuses:S.excuses});
async function backupNow(auto){
 if(!S.db)return false;
 const snap=JSON.stringify(snapAll()),id='b'+Date.now(),N=60000,parts=[];
 for(let i=0;i<snap.length;i+=N)parts.push(snap.slice(i,i+N));
 for(let i=0;i<parts.length;i++)await S.db.doc(`backups/${id}-${String(i).padStart(3,'0')}`).set({b:id,i,s:parts[i]});
 await S.db.doc(`backups/${id}-m`).set({b:id,m:1,n:parts.length,at:Date.now(),auto:!!auto,students:Object.keys(S.students).length,size:snap.length});
 S.cfg.settings.lastBackup=Date.now();mark('cfg/main');
 await pruneBackups();
 return true;
}
async function listBackups(){
 if(!S.db)return[];
 const q=await S.db.collection('backups').where('m','==',1).get();
 return q.docs.map(d=>d.data()).sort((a,b)=>b.at-a.at);
}
async function pruneBackups(){
 const L=await listBackups();
 for(const b of L.slice(10)){
  for(let i=0;i<b.n;i++)await S.db.doc(`backups/${b.b}-${String(i).padStart(3,'0')}`).delete();
  await S.db.doc(`backups/${b.b}-m`).delete();
 }
}
async function autoBackup(){
 try{
  if(S.ro||!S.db||S.loadErr)return;
  const has=Object.keys(S.students).length||Object.keys(S.sessions).length;
  if(!has)return;
  if(Date.now()-(S.cfg.settings.lastBackup||0)>20*3600*1000)await backupNow(true);
 }catch(e){console.error(e)}
}
async function fetchBackup(b){
 let s='';
 for(let i=0;i<b.n;i++){const d=await S.db.doc(`backups/${b.b}-${String(i).padStart(3,'0')}`).get();if(!d.exists)throw new Error('نسخة ناقصة');s+=d.data().s}
 return JSON.parse(s);
}
async function restoreFrom(o){
 if(!o||o.app!=='ain-alyaqeen'||!o.cfg)throw new Error('الملف ده مش نسخة من السيستم');
 if(S.db)await backupNow(true);
 for(const c of['students','sessions','excuses']){
  for(const id of Object.keys(S[c]))if(!(o[c]||{})[id]){delete S[c][id];mark(c+'/'+id)}
  for(const[id,v]of Object.entries(o[c]||{})){S[c][id]=v;mark(c+'/'+id)}
 }
 S.cfg=migrate(clone(o.cfg));mark('cfg/main');bump();render();flush();
}
async function saveFile(name,data){
 try{const d=await claude.use('downloads');if(!d){toast('التحميل مش متاح هنا');return}await d.save({filename:name,data});toast('تمام ✓')}
 catch(e){if(!e||e.code!=='declined')toast('التحميل ما نفعش ('+((e&&e.code)||'')+')')}
}
const csvCell=v=>{v=String(v??'');return/[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
const toCSV=rows=>'﻿'+rows.map(r=>r.map(csvCell).join(',')).join('\n');

/* ====== calc ====== */
const cohortOf=id=>S.cfg.cohorts.find(c=>c.id===id);
const subj=id=>S.cfg.subjects.find(s=>s.id===id);
/* ====== branches & scope ====== */
const BR=()=>(S.cfg&&S.cfg.branches)||[];
const brOf=id=>BR().find(b=>b.id===id)||{id,name:'—',short:''};
const myBrs=()=>{const m=S.me;if(!m||m.role==='mgmt')return BR().map(b=>b.id);return(m.branches||[]).filter(i=>BR().some(b=>b.id===i))};
const curBr=()=>{const a=myBrs();if(S.ui.br&&S.ui.br!=='all'&&a.includes(S.ui.br))return S.ui.br;return a.length===1?a[0]:null};
const scopeOk=(x,anyBr)=>{if(!x||x.branchId===undefined||!BR().length)return true;const a=myBrs();if(!a.includes(x.branchId))return false;if(!anyBr&&S.ui.br&&S.ui.br!=='all'&&x.branchId!==S.ui.br)return false;return true};
const live=o=>Object.values(o).filter(x=>!x.deleted&&scopeOk(x));
const rawLive=o=>Object.values(o).filter(x=>!x.deleted);
const isMgmt=()=>!S.me||S.me.role==='mgmt';
const daysOf=(co,b)=>(co.daysBy&&b&&co.daysBy[b])||co.days||[];
const attBr=()=>curBr()||(S.ui.att.branch&&myBrs().includes(S.ui.att.branch)?S.ui.att.branch:myBrs()[0]);
const defBr=(c0,o)=>{if(c0==='excuses'){const s=S.students[o.studentId];if(s&&s.branchId)return s.branchId}if(c0==='sessions')return attBr();return curBr()||myBrs()[0]||(BR()[0]||{}).id};
const cfgS=()=>S.cfg.settings;
const termKey=(t)=>cfgS().year+'-T'+(t||cfgS().term);
const byName=(a,b)=>String(a.name).localeCompare(String(b.name),'ar');
function dobFromNid(n){n=String(n||'').replace(/\D/g,'');if(n.length!==14)return'';const c=n[0],cent=c==='2'?1900:c==='3'?2000:0;if(!cent)return'';const y=cent+ +n.slice(1,3),m=+n.slice(3,5),d=+n.slice(5,7),dt=new Date(Date.UTC(y,m-1,d));if(dt.getUTCFullYear()!==y||dt.getUTCMonth()!==m-1||dt.getUTCDate()!==d||dt>new Date())return'';return y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0')}
function ageOf(dob){if(!dob)return null;const d=new Date(dob),n=new Date();if(isNaN(d))return null;let a=n.getFullYear()-d.getFullYear();const m=n.getMonth()-d.getMonth();if(m<0||(m===0&&n.getDate()<d.getDate()))a--;return a}
function eligible(st,sub){
 if(!st||st.deleted||st.status!=='active'||!sub||sub.deleted)return false;
 if((st.extra||[]).includes(sub.id))return true;
 if(st.track==='half')return(st.picked||[]).includes(sub.id);
 return sub.cohortId===st.cohortId;
}
const mySubjects=st=>S.cfg.subjects.filter(s=>!s.deleted&&eligible(st,s));
const RANK={p:5,l1:4,l2:3,x:2,a:1};
function idx(){
 if(S._idx)return S._idx;
 const I={};
 for(const s of rawLive(S.sessions)){
  if((s.year||cfgS().year)!==cfgS().year)continue;
  const d=((I[s.subjectId]??={})[s.date]??={});
  for(const[sid,m]of Object.entries(s.marks||{}))if(!d[sid]||RANK[m]>RANK[d[sid]])d[sid]=m;
 }
 S._idx=I;return I;
}
function isExcused(stid,date){
 for(const e of Object.values(S.excuses))if(!e.deleted&&e.status!=='rejected'&&e.studentId===stid&&e.from<=date&&date<=(e.to||e.from))return true;
 return false;
}
const yy=y=>String(y||cfgS().year).slice(2,4);
function nextCode(sy,br){
 const b=brOf(br||curBr()||myBrs()[0]),pre=(b.short?b.short+'-':'')+yy(sy)+'-';let mx=0;
 Object.values(S.students).forEach(s=>{if(s.code&&s.code.startsWith(pre)){const n=parseInt(s.code.slice(pre.length),10);if(n>mx)mx=n}});
 return pre+String(mx+1).padStart(3,'0');
}
function yearOpts(sel){
 const y0=parseInt(String(cfgS().year).slice(0,4),10)||new Date().getFullYear(),L=[];
 for(let y=y0+1;y>=y0-5;y--)L.push(y+'-'+(y+1));
 if(sel&&!L.includes(sel))L.push(sel);
 return L.map(x=>`<option value="${x}" ${x===sel?'selected':''}>${x}</option>`).join('');
}
function ensureCodes(){
 if(S.ro)return;
 Object.values(S.students).forEach(s=>{if(!s.deleted&&!s.dob&&s.nid){const d=dobFromNid(s.nid);if(d){s.dob=d;mark('students/'+s.id)}}});
 const L=Object.values(S.students).filter(s=>!s.deleted&&!s.code).sort((a,b)=>(a.createdAt||0)-(b.createdAt||0));
 L.forEach(s=>{s.startYear=s.startYear||cfgS().year;s.code=nextCode(s.startYear,s.branchId);mark('students/'+s.id)});
 /* ترحيل الأكواد القديمة (26-010) لكود بالفرع (NS-26-010) */
 Object.values(S.students).forEach(s=>{if(!s.deleted&&s.code&&/^\d\d-\d+$/.test(s.code)&&s.branchId){const b=brOf(s.branchId);if(b.short){s.code=b.short+'-'+s.code;mark('students/'+s.id)}}});
}
function baseLim(st,t){const co=st&&cohortOf(st.cohortId),c=cfgS();
 if(co&&t&&hasV(co['absLimit'+t]))return+co['absLimit'+t];
 if(co&&hasV(co.absLimit))return+co.absLimit;
 if(t&&hasV(c['absLimit'+t]))return+c['absLimit'+t];
 return c.absLimit}
function limOf(stid,subId){const st=S.students[stid],sb=subId&&subj(subId),ex=(st&&st.absEx)||{},e=ex[subId]||ex.all;
 return baseLim(st,sb&&sb.term)+(e?(+e.add||0):0)}
function catalog(){const s=S.cfg.settings;if(!s.catalog){const seen=new Set();s.catalog=[];S.cfg.subjects.filter(x=>!x.deleted).forEach(x=>{if(!seen.has(x.name)){seen.add(x.name);s.catalog.push({id:'k'+uid(),name:x.name,core:!!x.core})}})}return s.catalog}
function att(stid,subId){
 const R={p:0,l1:0,l2:0,a:0,x:0},dates=idx()[subId]||{},c=cfgS(),lim=limOf(stid,subId);
 const stu=S.students[stid],sbj=subj(subId);
 for(const[date,d]of Object.entries(dates)){let m=d[stid];if(isExcused(stid,date)&&(m||eligible(stu,sbj)))m='x';else if(m==='x')m='a';if(!m)continue;R[m]++}
 R.total=R.p+R.l1+R.l2+R.a+R.x;
 R.pen=R.a+R.l1*c.pen1+R.l2*c.pen2;
 R.valid=R.total-R.x;
 R.rate=R.valid?Math.max(0,1-R.pen/R.valid):null;
 R.lim=lim;R.over=R.pen>=lim;
 R.warn=!R.over&&R.pen>=lim-1&&R.pen>0;
 return R;
}
const resOf=(st,id)=>(st.results||{})[id]||{};
const hasV=v=>v!==null&&v!==undefined&&v!=='';
function subStatus(st,sub){
 const r=resOf(st,sub.id),p=cfgS().passMark,a=att(st.id,sub.id);
 if(r.exc==='pass')return'pass';
 if(a.over&&!r.absOk)return'absfail';
 if(!hasV(r.final)){if(r.noShow)return hasV(r.resit)?(+r.resit>=p?'pass':'fail'):'noshow';return'pending'}
 if(+r.final>=p)return'pass';
 if(hasV(r.resit))return+r.resit>=p?'pass':'fail';
 return'resit';
}
const SS={pending:['لسه',''],pass:['ناجحة','ok'],fail:['راسبة','bad'],resit:['إعادة','warn'],absfail:['سقطت بالغياب','bad'],noshow:['غابت عن الامتحان','bad']};
function stAttRate(st){
 let sum=0,n=0;
 for(const s of mySubjects(st)){const a=att(st.id,s.id);if(a.rate!=null){sum+=a.rate;n++}}
 return n?sum/n:null;
}
function feeDue(st,key){const f=(st.fees||{})[key]||{};if(f.exempt)return 0;if(hasV(f.due))return+f.due;const co=cohortOf(st.cohortId),b=co&&hasV(co.fee)?+co.fee:cfgS().fee;return st.track==='half'?b*(hasV(cfgS().halfRatio)?+cfgS().halfRatio:.5):b}
const feePaid=(st,key)=>(((st.fees||{})[key]||{}).payments||[]).reduce((a,p)=>a+(+p.amount||0),0);
function feeState(st,key){const f=(st.fees||{})[key]||{};if(f.exempt)return'exempt';const d=feeDue(st,key),p=feePaid(st,key);return p>=d?'paid':p>0?'part':'unpaid'}
const FS={paid:['مدفوعة','ok'],part:['جزئي','warn'],unpaid:['لم تدفع','bad'],exempt:['معفية','pri']};
function intakePct(st){const k=['dob','gov','area','job','qual','fJob','mJob'];return k.filter(x=>st[x]).length/k.length}
function phoneIntl(p){let d=String(p||'').replace(/\D/g,'');if(!d)return'';if(d.startsWith('00'))d=d.slice(2);else if(d.startsWith('0'))d='20'+d.slice(1);return d}
function waLink(st,text){const n=phoneIntl(st.whatsapp||st.phone);return n?`https://wa.me/${n}?text=${encodeURIComponent(text)}`:''}
function fillTpl(key,st,extra){
 let t=S.cfg.tpl[key]||'';
 const v={name:(st.name||'').split(' ')[0],full:st.name||'',link:formLink(),subject:'',remaining:'',term:'',passed:'',failed:'',...(extra||{})};
 return t.replace(/\{(\w+)\}/g,(m,k)=>v[k]!==undefined?v[k]:m);
}
function histSnap(st,act,extra){
 const subs=mySubjects(st).sort((a,b)=>a.term-b.term).map(sb=>{const a=att(st.id,sb.id),r=resOf(st,sb.id);return{id:sb.id,name:sb.name,term:sb.term,rate:a.rate,pen:a.pen,st:subStatus(st,sb),final:hasV(r.final)?+r.final:null,resit:hasV(r.resit)?+r.resit:null}});
 const fees={};[1,2].forEach(t=>{const k=termKey(t);if((st.fees||{})[k]||t===cfgS().term)fees[k]={due:feeDue(st,k),paid:feePaid(st,k)}});
 return{year:cfgS().year,cohortId:st.cohortId,act,track:st.track||'full',shift:st.shift||'am',rate:stAttRate(st),results:clone(st.results||{}),subs,fees,carried:(yearPlan(st).failed||[]).slice(),...(extra||{})};
}
const multiYear=(st,failed)=>new Set(failed.map(id=>(subj(id)||{}).cohortId).filter(Boolean)).size>=2;
function yearPlan(st){
 const co=cohortOf(st.cohortId);
 const all=S.cfg.subjects.filter(s=>!s.deleted&&s.cohortId===st.cohortId);
 const own=st.track==='half'?all.filter(s=>(st.picked||[]).includes(s.id)):all;
 const extras=(st.extra||[]).map(subj).filter(Boolean);
 const stats=[...own,...extras].map(s=>({s,c:subStatus(st,s)}));
 if(!stats.length)return{act:'review',why:'مفيش مواد متسجلة',failed:[]};
 const failed=stats.filter(x=>['fail','absfail','noshow'].includes(x.c)).map(x=>x.s.id);
 const miss=stats.filter(x=>x.c==='pending'||x.c==='resit');
 const mode=(S.ui&&S.ui.rv)||'carry';
 const inc=miss.length?(miss.some(x=>x.c==='pending')?'فيه مواد من غير نتيجة':'لسه امتحان الإعادة مش متسجل'):'';
 if(miss.length){
  if(mode==='hold')return{act:'review',why:inc,failed,inc:true};
  if(mode==='carry')miss.forEach(x=>failed.push(x.s.id));
 }
 const bad=stats.filter(x=>['fail','absfail','noshow'].includes(x.c)),coreF=bad.filter(x=>x.s.core).map(x=>x.s.name),N=+cfgS().repeatN||0;
 if(coreF.length||(N>0&&bad.length>=N)){const why=coreF.length?'رسبت في مادة أساسية: '+coreF.join('، '):'راسبة / شايلة '+bad.length+' مواد (الحد '+N+')';return{act:'repeat',why,failed,inc:!!inc,rule:{core:coreF,n:bad.length}}}
 const left=st.track==='half'?all.filter(s=>subStatus(st,s)!=='pass'&&!own.includes(s)):[];
 const mu=multiYear(st,failed);
 if(left.length)return{act:'stay',why:'بتكمل باقي مواد السنة',failed,inc:!!inc,multi:mu};
 if(!co||!co.next)return failed.length?{act:'stay',why:'مواد متبقية في آخر سنة',failed,inc:!!inc,multi:mu}:{act:'graduate',failed,inc:!!inc};
 return{act:'promote',why:failed.length?'بتنتقل بمواد متراكمة':'',failed,inc:!!inc,multi:mu};
}
