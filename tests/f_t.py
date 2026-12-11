import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':780})).new_page()
        pg.set_default_timeout(8000);pg.on('pageerror',lambda e:print('E',e));pg.on('console',lambda m:m.type=='error' and print('C',m.text))
        await pg.add_init_script("window.claude={use:async n=>null};")
        await pg.goto('file:///home/claude/ay/index.html');await pg.wait_for_timeout(800)
        await pg.evaluate("setTimeout(()=>A.demoload(),0)");await pg.wait_for_timeout(500);await pg.click("#modal .btn.pri, .modal .btn.pri, .sheet .btn.pri");await pg.wait_for_timeout(1000)
        # make today a class day for cohort 1
        await pg.evaluate("()=>{const c=S.cfg.cohorts[0];c.days=[...new Set([...(c.days||[]),new Date().getDay()])];S.ui.tab='home';render();window.scrollTo(0,0)}")
        await pg.wait_for_timeout(600);await pg.screenshot(path='/tmp/h1.png',full_page=True)
        # search
        await pg.click('#sbtn');await pg.fill('#gsq','اي');await pg.wait_for_timeout(200);await pg.screenshot(path='/tmp/h2.png')
        n=await pg.evaluate("document.querySelectorAll('#gsr [data-a=gsopen]').length");print('search results',n)
        await pg.click('#gsr [data-a=gsopen]');await pg.wait_for_timeout(300);print('profile open',await pg.evaluate("!!document.querySelector('#modal .sheet')"))
        await pg.evaluate("closeModal()")
        # today -> open session + undo
        await pg.evaluate("S.ui.tab='home';render()")
        await pg.click('[data-a=hopen]');await pg.wait_for_timeout(300)
        print('in session',await pg.evaluate("!!S.ui.att.session"))
        r=await pg.evaluate("()=>{const s=S.sessions[S.ui.att.session];const id=Object.keys(S.students)[0];return [s.id,id]}")
        await pg.click('.srow.att [data-a=mk]');await pg.wait_for_timeout(200)
        m1=await pg.evaluate("Object.keys(S.sessions[S.ui.att.session].marks).length");print('marks after click',m1)
        await pg.screenshot(path='/tmp/h3.png')
        await pg.click('#undob');await pg.wait_for_timeout(200)
        print('marks after undo',await pg.evaluate("Object.keys(S.sessions[S.ui.att.session].marks).length"))
        # reports
        for t in ['near','month']:
            x=await pg.evaluate("""(t)=>{S.ui.tab='more';S.ui.sub='report';S.ui.rp={type:t,cohort:'all',term:'all',shift:'all'};render();const D=repData();return [D.n,D.sub,D.rows[0]&&D.rows[0].map(c=>c.t)]}""",t);print(t,x)
        await pg.screenshot(path='/tmp/h4.png',full_page=True)
        # selects
        for tab in ['students','att','exams']:
            await pg.evaluate("t=>{S.ui.sub=null;S.ui.tab=t;S.ui.att.session=null;render()}",tab);await pg.wait_for_timeout(150)
            print(tab,await pg.evaluate("!!document.querySelector('select[data-c=csel]')"))
        await pg.select_option('select[data-c=csel]',index=1);await pg.wait_for_timeout(150)
        await pg.evaluate("S.ui.tab='students';render()")
        await pg.screenshot(path='/tmp/h5.png')
        await b.close()
asyncio.run(main())
