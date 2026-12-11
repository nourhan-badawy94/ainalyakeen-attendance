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
        r=await pg.evaluate("""()=>{const st=live(S.students)[0];st.history=st.history||[];st.history.push(histSnap(st,'promote'));st.history[st.history.length-1].year='2025-2026';
         const o={};for(const t of ['results','att','fees','hist']){S.ui.tab='more';S.ui.sub='report';S.ui.rp={type:t,cohort:st.cohortId,term:'all',shift:'all',ry:t==='fees'||t==='hist'?undefined:'2025-2026'};render();const D=repData();o[t]=[D.years,D.n,D.sub,D.rows[0]&&D.rows[0].map(c=>c.t).slice(0,6)]}return o}""")
        for k,v in r.items():print(k,v)
        await b.close()
asyncio.run(main())
