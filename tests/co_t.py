import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':780})).new_page()
        pg.set_default_timeout(8000);pg.on('pageerror',lambda e:print('E',e))
        await pg.add_init_script("window.claude={use:async n=>null};")
        await pg.goto('file:///home/claude/ay/index.html');await pg.wait_for_timeout(800)
        await pg.evaluate("setTimeout(()=>A.demoload(),0)");await pg.wait_for_timeout(500);await pg.click("#modal .btn.pri, .modal .btn.pri, .sheet .btn.pri");await pg.wait_for_timeout(1000)
        await pg.evaluate("catalog().push({id:'kx',name:'التجويد',core:true});S.ui.tab='more';S.ui.sub='settings';S.ui.ss='co:'+S.cfg.cohorts[0].id;render()")
        print(await pg.evaluate("[...document.querySelectorAll('select[data-c=catsel]')].map(s=>[...s.options].map(o=>o.textContent).join('|')).join('\\n')"))
        await pg.evaluate("document.querySelector('select[data-c=catsel]').scrollIntoView()");await pg.screenshot(path='/tmp/co.png')
        await b.close()
asyncio.run(main())
