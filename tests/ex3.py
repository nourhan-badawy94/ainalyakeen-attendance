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
        await pg.evaluate("""()=>{S.ui.tab='exams';S.ui.ex.cohort=S.cfg.cohorts[0].id;S.ui.ex.subject=S.cfg.subjects.find(s=>!s.deleted&&s.cohortId===S.cfg.cohorts[0].id).id;
          const L=live(S.students).filter(s=>eligible(s,subj(S.ui.ex.subject)));const r=(L[1].results=L[1].results||{});r[S.ui.ex.subject]={final:70,exc:'pass',excWhy:'عذر مرضي بتقرير'};render();window.scrollTo(0,0)}""")
        await pg.wait_for_timeout(200);await pg.screenshot(path='/tmp/e1.png')
        await pg.evaluate("S.ui.tab='more';S.ui.sub='year';S.ui.exAdd=[live(S.students)[0].id];S.ui.plan[live(S.students)[0].id]='repeat';render()")
        await pg.evaluate("document.querySelector('[data-c=plansel]').scrollIntoView()");await pg.screenshot(path='/tmp/e2.png')
        await b.close()
asyncio.run(main())
