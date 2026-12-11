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
        views=[("rep","S.ui.tab='more';S.ui.sub='report';S.ui.rp={type:'attd',cohort:S.cfg.cohorts[0].id,term:'all',shift:'all'}"),
         ("stu","S.ui.sub=null;S.ui.tab='students'"),("att","S.ui.sub=null;S.ui.tab='attendance'"),("exm","S.ui.sub=null;S.ui.tab='exams'"),
         ("set","S.ui.tab='more';S.ui.sub='settings'"),("home","S.ui.sub=null;S.ui.tab='home'")]
        for n,js in views:
            await pg.evaluate("()=>{"+js+";render();window.scrollTo(0,0)}");await pg.wait_for_timeout(250)
            await pg.screenshot(path=f'/tmp/sz_{n}.png',full_page=False)
        await b.close()
asyncio.run(main())
