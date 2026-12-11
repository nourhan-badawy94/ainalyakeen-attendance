import asyncio,base64
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page()
        pg.on('pageerror',lambda e:print('E',e)); pg.on('console',lambda m:print('C',m.text) if m.type=='error' else None)
        await pg.add_init_script("window.claude={use:async n=>n==='downloads'?{save:async x=>{const ab=await new Response(x.data).arrayBuffer();window.__f=x.filename;let bin='';const u=new Uint8Array(ab);for(let i=0;i<u.length;i+=8192)bin+=String.fromCharCode.apply(null,u.subarray(i,i+8192));window.__b=btoa(bin);return{status:'saved'}}}:null};")
        await pg.goto('file:///home/claude/ay/index.html');await pg.wait_for_timeout(800)
        r=await pg.evaluate("""async()=>{
          if(!S.cfg.cohorts.length){S.cfg.cohorts.push({id:'c1',name:'سنة أولى',order:1,next:null})}
          if(!S.cfg.subjects.filter(x=>!x.deleted).length){['عقيدة','فقه','تفسير','حديث','سيرة','نحو'].forEach((n,i)=>S.cfg.subjects.push({id:'s'+i,name:n+(i==2?' وأصوله المفصلة جدا':''),cohortId:'c1',term:1+(i%2)}))}
          const co=S.cfg.cohorts[0];const subs=S.cfg.subjects.filter(s=>!s.deleted&&s.cohortId===co.id);
          for(let i=0;i<40;i++){const id='tt'+i;S.students[id]={id,name:'طالبة رقم '+i+' محمد أحمد',code:'26-'+String(i+1).padStart(3,'0'),cohortId:co.id,status:'active',startYear:2026,track:'full',shift:'am',results:{}};
            subs.forEach((s,k)=>{S.students[id].results[s.id]={final:(i+k)%7==0?30:(i%5==0&&k==0?null:80),resit:(i+k)%14==0?70:null,absOk:true}})}
          S.ui.tab='more';RP().term='all';S.students.tt0.phone='01012345678';S.ui.sub='report';render();
          const ok=document.querySelector('[data-a=rppdf]')!=null;
          if(ok)await A.rppdf();
          return [document.querySelectorAll('a.wa').length,decodeURIComponent((document.querySelector('a.wa')||{href:''}).href).slice(0,260),subs.length,window.__f,(window.__b||'').length]}""")
        print(r)
        await pg.screenshot(path='/tmp/rp.png')
        b64=await pg.evaluate("window.__b||''")
        if b64: open('/tmp/rep.pdf','wb').write(base64.b64decode(b64))
        await b.close()
asyncio.run(main())
