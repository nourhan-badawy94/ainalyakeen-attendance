import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':800})).new_page()
        pg.on('pageerror',lambda e:print('E',e))
        await pg.add_init_script("window.claude={use:async n=>null};")
        await pg.goto('file:///home/claude/ay/index.html');await pg.wait_for_timeout(800)
        await pg.evaluate("""()=>{if(!S.cfg.cohorts.length)S.cfg.cohorts.push({id:'c1',name:'سنة أولى',order:1});for(let i=0;i<6;i++){const id='t'+i;S.students[id]={id,name:'طالبة '+i,code:'26-00'+i,cohortId:S.cfg.cohorts[0].id,status:'active',results:{},skills:[]}};S.ui.tab='students';render()}""")
        await pg.click('[data-a=saopen]');await pg.wait_for_timeout(200)
        await pg.click('[data-c=sach][data-id=t1]',force=True);await pg.click('[data-c=sach][data-id=t3]',force=True)
        await pg.screenshot(path='/tmp/sa.png')
        await pg.click('#sa_ok');await pg.wait_for_timeout(200)
        print(await pg.evaluate("Object.values(S.students).filter(s=>(s.skills||[]).length).map(s=>s.id+':'+s.skills[0].level)"))
        await b.close()
asyncio.run(main())
