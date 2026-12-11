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
          const co=S.cfg.cohorts[0].id,sb=S.cfg.subjects.find(x=>x.cohortId===co&&!x.deleted);
          const pm=live(S.students).find(s=>s.cohortId===co&&s.shift==='pm'&&s.status==='active');
          const id='tt1';S.sessions[id]={id,cohortId:co,subjectId:sb.id,date:'2026-11-20',shift:'am',year:cfgS().year,marks:{[pm.id]:'p'},extraIds:[]};
          S.ui.att.sf='am';const a=sessionStudents(S.sessions[id]).some(s=>s.id===pm.id);
          S.ui.att.sf='pm';const b=sessionStudents(S.sessions[id]).some(s=>s.id===pm.id);
          S.ui.att.sf='all';const c=sessionStudents(S.sessions[id]).some(s=>s.id===pm.id);
          openProfile(pm.id);return {am:a,pm:b,all:c,txt:profText(pm).slice(0,400),pid:pm.id}}""")
        print(r)
        await pg.click('[data-a=shprof]');await pg.wait_for_timeout(300)
        print(await pg.evaluate("document.getElementById('sp_a').href.slice(0,60)"))
        await pg.screenshot(path='/tmp/sp.png')
        await b.close()
asyncio.run(main())
