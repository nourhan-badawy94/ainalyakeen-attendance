import asyncio,base64
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page()
        pg.on('pageerror',lambda e:print('E',e)); pg.on('console',lambda m:print('C',m.text) if m.type=='error' else None)
        await pg.add_init_script("window.__fs={};window.claude={use:async n=>n==='downloads'?{save:async x=>{const ab=await new Response(x.data).arrayBuffer();let bin='';const u=new Uint8Array(ab);for(let i=0;i<u.length;i+=8192)bin+=String.fromCharCode.apply(null,u.subarray(i,i+8192));window.__fs[x.filename]=btoa(bin);return{status:'saved'}}}:null};")
        await pg.goto('file:///home/claude/ay/index.html');await pg.wait_for_timeout(800)
        r=await pg.evaluate("""async()=>{
          S.cfg.cohorts.length=0;S.cfg.subjects.length=0;
          S.cfg.cohorts.push({id:'c1',name:'الفرقة الأولى',order:1,next:'c2'},{id:'c2',name:'الفرقة الثانية',order:2,next:null});
          ['عقيدة','فقه','تفسير','حديث'].forEach((n,i)=>S.cfg.subjects.push({id:'a'+i,name:n,cohortId:'c2',term:1+(i%2)}));
          ['سيرة','نحو'].forEach((n,i)=>S.cfg.subjects.push({id:'o'+i,name:n,cohortId:'c1',term:1+i}));
          const mk=(i,res,extra,shift)=>{const id='t'+i;S.students[id]={id,name:'طالبة رقم '+i+' عبد الله محمد',code:'26-0'+i,cohortId:'c2',status:'active',startYear:2026,track:'full',shift:shift||'am',results:res,extra:extra||[]}};
          const ok={final:80},bad={final:30},ns={noShow:true};
          mk(1,{a0:ok,a1:ok,a2:ok,a3:ok});
          mk(2,{a0:bad,a1:ok,a2:ok,a3:ok});
          mk(3,{a0:ns,a1:bad,a2:ok,a3:ok},['o0']);
          mk(4,{a0:ok,a1:ok,a2:bad,a3:bad,o0:bad,o1:ns},['o0','o1'],'pm');
          mk(5,{a0:ok,a1:ok,a2:ok,a3:ok,o0:ok},['o0']);
          for(let i=6;i<30;i++)mk(i,{a0:bad,a1:bad,a2:bad,a3:bad});
          S.ui.tab='more';S.ui.sub='report';RP().type='exc';RP().cohort='c2';RP().term='all';RP().shift='all';render();
          cfgS().branch='م. نصر';
          const dd=repData();
          await A.rpxlsx();await A.rppdf();
          return [dd.rows.length,dd.rows.slice(0,5).map(r=>r.map(c=>c.t).join('|')),dd.sum,Object.keys(window.__fs)]}""")
        print(r)
        fs=await pg.evaluate("window.__fs")
        for n,v in fs.items(): open('/tmp/exc.'+n.rsplit('.',1)[1],'wb').write(base64.b64decode(v))
        await pg.screenshot(path='/tmp/excv.png')
        await b.close()
asyncio.run(main())
