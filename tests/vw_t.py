import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':800})).new_page()
        pg.on('pageerror',lambda e:print('E',e))
        await pg.add_init_script("window.claude={use:async n=>null};")
        await pg.goto('file:///home/claude/ay/index.html');await pg.wait_for_timeout(800)
        await pg.evaluate("""()=>{S.cfg.cohorts.length=0;S.cfg.subjects.length=0;S.cfg.cohorts.push({id:'c1',name:'الفرقة الأولى',order:1});['عقيدة','فقه','تفسير'].forEach((n,i)=>S.cfg.subjects.push({id:'a'+i,name:n,cohortId:'c1',term:1}));for(let i=0;i<6;i++){const id='t'+i;S.students[id]={id,name:'طالبة '+i+' أحمد',code:'26-00'+i,cohortId:'c1',status:'active',results:{a0:{final:i%2?30:80},a1:{final:80},a2:{final:80}}}};S.ui.tab='more';S.ui.sub='report';RP().cohort='c1';RP().term='1';render()}""")
        await pg.click('[data-a=rpview]');await pg.wait_for_timeout(200)
        await pg.screenshot(path='/tmp/vw.png',full_page=True);await b.close()
asyncio.run(main())
