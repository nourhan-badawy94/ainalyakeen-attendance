import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':780})).new_page()
        pg.set_default_timeout(8000);pg.on('pageerror',lambda e:print('E',e));pg.on('console',lambda m:print('C',m.text))
        await pg.add_init_script("window.claude={use:async n=>null};")
        await pg.goto('file:///home/claude/ay/index.html');await pg.wait_for_timeout(800)
        await pg.evaluate("setTimeout(()=>A.demoload(),0)");await pg.wait_for_timeout(500);await pg.click("#modal .btn.pri, .modal .btn.pri, .sheet .btn.pri");await pg.wait_for_timeout(1000)
        # year close w/o rule hit
        await pg.evaluate("S.cfg.settings.repeatN=0;S.ui.tab='more';S.ui.sub='year';render()")
        print('yr',await pg.evaluate("document.body.innerText.includes('مفيش طالبة ينطبق')"), await pg.evaluate("!!document.getElementById('exadd')"))
        await pg.evaluate("const s=document.getElementById('exadd');s.value=s.options[1].value;A['exaddgo']()");
        await pg.screenshot(path='/tmp/y2.png',full_page=True)
        # attendance card
        await pg.evaluate("S.ui.sub=null;S.ui.tab='att';render()")
        await pg.click('[data-a=absexpick]');await pg.wait_for_timeout(200)
        await pg.evaluate("const s=document.getElementById('axp');s.value=s.options[1].value");await pg.click('[data-a=absexgo]');await pg.wait_for_timeout(200)
        await pg.screenshot(path='/tmp/ax.png')
        await pg.click('[data-a=absexadd]');await pg.wait_for_timeout(200)
        print('absEx',await pg.evaluate("live(S.students).filter(s=>s.absEx).length"))
        # exams
        await pg.evaluate("document.getElementById('modal').innerHTML='';S.ui.tab='exams';S.ui.ex.cohort=S.cfg.cohorts[0].id;S.ui.ex.subject=S.cfg.subjects.find(s=>!s.deleted&&s.cohortId===S.cfg.cohorts[0].id).id;render()")
        await pg.wait_for_timeout(200)
        n=await pg.evaluate("document.querySelectorAll('[data-a=exexc]').length");print('exc btns',n)
        await pg.evaluate("document.querySelector('[data-a=exexc]').click()");await pg.wait_for_timeout(500);print('modal',await pg.evaluate('document.getElementById(\"modal\").innerHTML.length'))
        await pg.screenshot(path='/tmp/exm.png')
        await pg.evaluate("document.getElementById('xe_p').checked=true;document.querySelector('[data-a=exexcok]').click()");await pg.wait_for_timeout(300)
        print('pass badge',await pg.evaluate("document.body.innerText.includes('اعتُبرت ناجحة')"))
        await b.close()
asyncio.run(main())
