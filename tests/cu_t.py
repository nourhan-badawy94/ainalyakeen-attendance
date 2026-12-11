import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':900})).new_page()
        pg.on('pageerror',lambda e:print('E',e)); pg.on('console',lambda m:print('C',m.text) if m.type=='error' else None)
        await pg.add_init_script("window.__fs={};window.claude={use:async n=>n==='downloads'?{save:async x=>{window.__fs[x.filename]=x.data.size;return{status:'saved'}}}:null};")
        await pg.goto('file:///home/claude/ay/index.html');await pg.wait_for_timeout(800)
        await pg.evaluate("""()=>{if(!S.cfg.cohorts.length)S.cfg.cohorts.push({id:'c1',name:'سنة أولى',order:1});for(let i=0;i<8;i++){const id='t'+i;S.students[id]={id,name:'طالبة '+i+' أحمد',code:'26-00'+i,cohortId:S.cfg.cohorts[0].id,status:'active',phone:'0100000000'+i,gov:i%2?'القاهرة':'الجيزة',results:{},skills:[]}};S.ui.tab='more';S.ui.sub='report';render()}""")
        await pg.screenshot(path='/tmp/rn1.png')
        await pg.click('[data-a=rptype][data-v=custom]');await pg.wait_for_timeout(200)
        await pg.select_option('[data-k=sh]','all')
        await pg.fill('[data-in=cfq]','القاهرة');await pg.wait_for_timeout(700)
        await pg.click('[data-a=cfcol][data-v=gov]')
        await pg.screenshot(path='/tmp/rn2.png',full_page=True)
        print(await pg.evaluate("repData().rows.map(r=>r.map(c=>c.t).join('|'))"))
        await pg.click('[data-a=rpxlsx]');await pg.click('[data-a=rppdf]');await pg.wait_for_timeout(800)
        print(await pg.evaluate("window.__fs"))
        await b.close()
asyncio.run(main())
