const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'../form/index.html'),'utf8').replace('__SB_URL__','https://x.supabase.co').replace('__SB_KEY__','k');
(async()=>{
 let posted=null;
 const d=new JSDOM(html,{runScripts:'dangerously',url:'https://x.com/',beforeParse(w){w.fetch=async(u,o)=>{if(/get_form_config/.test(u))return{ok:true,json:async()=>({open:true,cfg:null})};posted=JSON.parse(o.body);return{ok:true}}}});
 await new Promise(r=>setTimeout(r,200));
 const doc=d.window.document,f=doc.getElementById('f');
 console.log('fields',doc.querySelectorAll('.fld').length,'hidden',doc.querySelectorAll('.fld[hidden]').length);
 const set=(n,v)=>{const el=f.querySelector('[name="'+n+'"]');if(el.type==='radio'){f.querySelector('[name="'+n+'"][value="'+v+'"]').checked=true;f.dispatchEvent(new d.window.Event('change'))}else el.value=v};
 set('name','سارة أحمد محمد علي');set('nid','30001011234567');set('phone','01012345678');set('tg','sara');set('qual','بكالوريوس');set('emer','0100000000 أخت');
 set('ill','نعم');console.log('illWhich visible after yes:',!doc.querySelector('[data-k=illWhich]').hidden);
 set('illWhich','سكر');set('meds','لا');set('prevStudy','لا');set('shift','split');set('paidAmt','1500');set('payMethod','wallet');
 f.dispatchEvent(new d.window.Event('submit',{cancelable:true}));
 await new Promise(r=>setTimeout(r,200));
 console.log('posted',posted&&JSON.stringify(posted.data).slice(0,260));
})();
