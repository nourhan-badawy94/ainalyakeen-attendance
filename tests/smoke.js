const {JSDOM}=require('jsdom');
const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'../system/index.html'),'utf8').replace(/<link[^>]*fonts[^>]*>/,'');
const store=new Map(),dl=[];
const docListeners=new Map(),colListeners=[];
function snapDoc(path){const has=store.has(path);return{id:path.split('/').pop(),exists:has,data:()=>has?JSON.parse(JSON.stringify(store.get(path))):undefined,metadata:{fromCache:false}}}
function colDocs(c){return[...store.keys()].filter(k=>k.startsWith(c+'/')&&k.split('/').length===2)}
function notify(path){
 (docListeners.get(path)||[]).forEach(f=>f(snapDoc(path)));
 const c=path.split('/')[0];
 colListeners.filter(l=>l.c===c).forEach(l=>l.fire(path));
}
const db={
 doc:p=>({get:async()=>snapDoc(p),set:async d=>{store.set(p,JSON.parse(JSON.stringify(d)));notify(p)},delete:async()=>{const had=store.has(p);store.delete(p);if(had){(docListeners.get(p)||[]).forEach(f=>f(snapDoc(p)));colListeners.filter(l=>l.c===p.split('/')[0]).forEach(l=>l.fire(p,true))}},
  onSnapshot:(n)=>{(docListeners.get(p)||docListeners.set(p,[]).get(p)).push(n);setTimeout(()=>n(snapDoc(p)),0);return()=>{}}}),
 collection:c=>({
  onSnapshot:(n)=>{
   const seen=new Set();
   const mk=(changes)=>({docs:[],size:0,empty:false,metadata:{fromCache:false},docChanges:()=>changes});
   const l={c,fire:(path,removed)=>{const id=path.split('/')[1];const ch=removed?{type:'removed',doc:{id,data:()=>({})}}:{type:seen.has(id)?'modified':'added',doc:{id,data:()=>JSON.parse(JSON.stringify(store.get(path)))}};if(!removed)seen.add(id);n(mk([ch]))}};
   colListeners.push(l);
   setTimeout(()=>{const ch=colDocs(c).map(k=>{const id=k.split('/')[1];seen.add(id);return{type:'added',doc:{id,data:()=>JSON.parse(JSON.stringify(store.get(k)))}}});n(mk(ch))},0);
   return()=>{};
  },
  where:(f,o,v)=>({get:async()=>({docs:colDocs(c).map(k=>({data:()=>JSON.parse(JSON.stringify(store.get(k)))})).filter(d=>d.data()[f]===v)})})
 })
};
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/',beforeParse(w){
 w.claude={use:async n=>n==='db'?db:n==='user'?{can:async()=>true,id:async()=>'u1'}:n==='downloads'?{save:async x=>{dl.push(x);return{status:'saved'}}}:null};
 w.scrollTo=()=>{};
 w.addEventListener('error',e=>{console.log('PAGE ERROR',e.message);process.exitCode=1});
}});
const w=dom.window,d=w.document;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const click=sel=>{const el=typeof sel==='string'?d.querySelector(sel):sel;if(!el)throw new Error('missing '+sel);el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}))};
const ev=code=>w.eval(code);
(async()=>{
 await sleep(300);
 console.log('cfg seeded:',store.has('cfg/main'),'cohorts',ev('S.cfg.cohorts.length'));
 console.log('home has welcome:',d.querySelector('#app').textContent.includes('أهلًا'));
 // settings: add subject to cohort c1 term 1
 ev("S.ui.tab='more';S.ui.sub='settings';render()");
 d.querySelector('#ns_c1_1').value='الفقه';d.querySelector('form[data-sub=addsubj][data-c2=c1][data-t="1"]').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
 d.querySelector('#ns_c1_1').value='العقيدة';d.querySelector('form[data-sub=addsubj][data-c2=c1][data-t="1"]').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
 ev("S.cfg.cohorts[0].days=[6,2];bump()");
 console.log('subjects',ev('S.cfg.subjects.length'));
 // quick add students
 ev("S.ui.tab='students';S.ui.sub=null;render()");
 click('[data-a=quickadd]');
 d.querySelector('#modal [name=list]').value='سارة أحمد، 01012345678\nمريم محمود - 01123456789\nهدى علي';
 click('[data-a=doquick]');
 await sleep(700);
 console.log('students',Object.keys(JSON.parse(JSON.stringify(ev('S.students')))).length,'persisted',[...store.keys()].filter(k=>k.startsWith('students/')).length);
 // attendance
 ev("S.ui.tab='att';render()");
 const date=ev('S.ui.att.date');
 click('[data-a=opensess]');
 console.log('session list rows',d.querySelectorAll('.srow').length);
 click('[data-a=allp]');
 const first=d.querySelector('[data-a=mk][data-k=a]');click(first);
 await sleep(700);
 const sess=[...store.keys()].filter(k=>k.startsWith('sessions/'));
 console.log('session persisted',sess.length,JSON.stringify(store.get(sess[0]).marks));
 // absences accumulate -> over limit
 const sid=Object.keys(store.get(sess[0]).marks)[0];
 const st=ev(`Object.values(S.students).find(s=>s.name==='سارة أحمد').id`);
 const sb=ev('S.cfg.subjects[0].id');
 console.log('att pen for سارة',JSON.stringify(ev(`att('${st}','${sb}')`)));
 // exams
 ev("S.ui.tab='exams';render()");
 const inp=d.querySelector('[data-c=res][data-f=final]');inp.value='40';inp.dispatchEvent(new w.Event('change',{bubbles:true}));
 console.log('exam badge:',d.querySelector('[id^=est_]').textContent);
 // fees
 ev("S.ui.tab='fees';render()");
 click('[data-a=addpay]');d.querySelector('#modal [name=amount]').value='750';click('[data-a=dopay]');
 console.log('fees view shows part:',d.querySelector('#app').textContent.includes('جزئي'));
 // home
 ev("S.ui.tab='home';render()");
 console.log('home ok len',d.querySelector('#app').textContent.length);
 // profile
 ev("openProfile('"+st+"')");
 console.log('profile modal len',d.querySelector('#modal').textContent.length);
 // backup
 await ev('backupNow(false)');
 console.log('backup docs',[...store.keys()].filter(k=>k.startsWith('backups/')).length);
 // export
 ev("S.ui.tab='more';S.ui.sub='backup';render()");
 await sleep(100);
 click('[data-a=exp][data-k=students]');await sleep(100);
 console.log('download',dl.map(x=>x.filename));
 // year close
 ev("S.ui.sub='year';render()");
 console.log('year view rows',d.querySelectorAll('[data-c=plansel]').length);
 // restore roundtrip
 const snap=JSON.parse(JSON.stringify(ev('snapAll()')));
 await ev(`restoreFrom(${JSON.stringify(snap)})`);
 console.log('restore ok students',Object.keys(ev('S.students')).length);
 // trash
 ev(`S.students['${st}'].deleted=true;mark('students/${st}');bump();S.ui.sub='trash';render()`);
 console.log('trash rows',d.querySelectorAll('[data-a=untrash]').length);
 ev("S.ui.sub='skills';render();S.ui.sub='settings';render();S.ui.sub='excuses';render()");
ev("S.ui.sub='regform';render()");console.log('regform len',w.document.querySelectorAll('#pform .rf-r').length);ev("S.ui.sub='backup';render();A.sheetload&&1");
 console.log('DONE');process.exit(process.exitCode||0);
})().catch(e=>{console.log('TEST FAIL',e);process.exit(1)});
