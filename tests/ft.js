const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'../form/index.html'),'utf8').replace('__SB_URL__','https://x.supabase.co').replace('__SB_KEY__','k');
const run=async(resp)=>{const d=new JSDOM(html,{runScripts:'dangerously',beforeParse(w){w.fetch=async()=>({ok:true,json:async()=>resp})}});await new Promise(r=>setTimeout(r,200));return d.window.document.getElementById('m').innerHTML};
(async()=>{
 const a=await run({open:true,cfg:{fields:[{k:'name',label:'الاسم',type:'text',req:1},{k:'f_1',label:'سؤال',type:'select',opts:['أ','ب']}],cohorts:['سنة أولى']}});
 console.log('open:',/name="f_1"/.test(a),/select/.test(a));
 const b=await run({open:false,cfg:{fields:[],closedMsg:'مقفول للصيانة'}});
 console.log('closed:',/مقفول للصيانة/.test(b));
})();
