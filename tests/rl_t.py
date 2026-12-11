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
        r=await pg.evaluate("""()=>{
         const out={};catalog();
         const q=S.cfg.subjects.find(s=>!s.deleted);q.core=true;
         const st=live(S.students).find(s=>s.cohortId===q.cohortId&&s.status==='active');
         st.results[q.id]={final:10,resit:20};
         out.plan=yearPlan(st);
         // limits
         S.cfg.settings.absLimit1=2;S.cfg.settings.absLimit2=5;
         const t1=S.cfg.subjects.find(s=>s.cohortId===st.cohortId&&s.term===1),t2=S.cfg.subjects.find(s=>s.cohortId===st.cohortId&&s.term===2);
         out.lims=[limOf(st.id,t1&&t1.id),t2?limOf(st.id,t2.id):null];
         st.absEx={all:{add:2}};out.lims2=[limOf(st.id,t1.id)];
         q.core=false;S.cfg.settings.repeatN=2;
         [0,1].forEach(i=>{const m=S.cfg.subjects.filter(s=>s.cohortId===st.cohortId&&!s.deleted)[i+1];st.results[m.id]={final:5,resit:5}});
         out.plan2=yearPlan(st).why;
         S.ui.tab='more';S.ui.sub='year';render();return out}""")
        print(r)
        await pg.screenshot(path='/tmp/yr.png',full_page=True)
        await pg.evaluate("S.ui.tab='more';S.ui.sub='settings';S.ui.ss='catx';render()");await pg.screenshot(path='/tmp/cat.png')
        await pg.evaluate("S.ui.ss='rules';render()");await pg.screenshot(path='/tmp/rules.png',full_page=True)
        await b.close()
asyncio.run(main())
