import asyncio,base64
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page()
        pg.on('pageerror',lambda e:print('E',e)); pg.on('console',lambda m:print('C',m.text) if m.type=='error' else None)
        await pg.add_init_script("window.__fs={};window.claude={use:async n=>n==='downloads'?{save:async x=>{const ab=await new Response(x.data).arrayBuffer();let bin='';const u=new Uint8Array(ab);for(let i=0;i<u.length;i+=8192)bin+=String.fromCharCode.apply(null,u.subarray(i,i+8192));window.__fs[x.filename]=btoa(bin);return{status:'saved'}}}:null};")
        await pg.goto('file:///home/claude/ay/index.html');await pg.wait_for_timeout(800)
        names=await pg.evaluate("""async()=>{
          S.cfg.cohorts.length||S.cfg.cohorts.push({id:'c1',name:'سنة أولى',order:1,next:null});
          if(!S.cfg.subjects.filter(x=>!x.deleted).length){['عقيدة','فقه','تفسير','حديث'].forEach((n,i)=>S.cfg.subjects.push({id:'s'+i,name:n,cohortId:S.cfg.cohorts[0].id,term:1+(i%2)}))}
          const co=S.cfg.cohorts[0],subs=S.cfg.subjects.filter(s=>!s.deleted&&s.cohortId===co.id);
          for(let i=0;i<30;i++){const id='tt'+i;S.students[id]={id,name:'طالبة '+i+' محمد',code:'26-'+String(i+1).padStart(3,'0'),cohortId:co.id,status:'active',startYear:2026,track:'full',shift:'am',phone:'0101234567'+(i%10),results:{}};subs.forEach((s,k)=>{S.students[id].results[s.id]={final:(i+k)%7==0?30:80,resit:(i+k)%14==0?70:null,absOk:true}})}
          S.ui.tab='more';S.ui.sub='report';
          for(const t of ['results','att','fees','carry','studs']){RP().type=t;RP().cohort=(t=='fees'||t=='carry'||t=='studs')?'all':co.id;RP().term='all';render();
            const h=document.querySelector('#app').textContent.length;await A.rpxlsx();await A.rppdf();}
          return Object.keys(window.__fs)}""")
        print(names)
        fs=await pg.evaluate("window.__fs")
        for i,(n,v) in enumerate(fs.items()):
            ext=n.rsplit('.',1)[1]; open(f'/tmp/rt{i}.{ext}','wb').write(base64.b64decode(v))
        await b.close()
asyncio.run(main())
