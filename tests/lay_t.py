import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':780},device_scale_factor=1)).new_page()
        pg.set_default_timeout(8000)
        pg.on('pageerror',lambda e:print('E',e))
        await pg.add_init_script("window.claude={use:async n=>null};")
        await pg.goto('file:///home/claude/ay/index.html');await pg.wait_for_timeout(800)
        await pg.evaluate("setTimeout(()=>A.demoload(),0)");await pg.wait_for_timeout(500);await pg.click("#modal .btn.pri, .modal .btn.pri, .sheet .btn.pri");await pg.wait_for_timeout(1000)
        shots=[('الرئيسية',"S.ui.tab='home';S.ui.sub=null"),('الطالبات',"S.ui.tab='students';S.ui.sub=null"),('الحضور',"S.ui.tab='att';S.ui.sub=null"),('التحليلات',"S.ui.tab='analytics';S.ui.an={sec:'ov',co:'all',dim:'att'}"),('التقارير',"S.ui.tab='more';S.ui.sub='report'"),('الإعدادات',"S.ui.tab='more';S.ui.sub='settings';S.ui.ss=null")]
        for i,(n,js) in enumerate(shots):
            await pg.evaluate(js+";S.ui.nvo=false;render();window.scrollTo(0,0)");await pg.wait_for_timeout(200)
            await pg.screenshot(path=f'/tmp/L{i}.png')
        await pg.evaluate("S.ui.nvo=true;S.ui.tab='analytics';render()");await pg.screenshot(path='/tmp/L6.png')
        await pg.evaluate("S.ui.menu=true;render()");await pg.screenshot(path='/tmp/L7.png')
        await b.close()
asyncio.run(main())
