import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':780})).new_page()
        pg.set_default_timeout(8000)
        await pg.add_init_script("window.claude={use:async n=>null};")
        await pg.goto('file:///home/claude/ay/index.html');await pg.wait_for_timeout(800)
        await pg.evaluate("setTimeout(()=>A.demoload(),0)");await pg.wait_for_timeout(500);await pg.click("#modal .btn.pri, .modal .btn.pri, .sheet .btn.pri");await pg.wait_for_timeout(1000)
        print(await pg.evaluate("""()=>{S.ui.tab='exams';S.ui.ex.cohort=S.cfg.cohorts[0].id;S.ui.ex.subject=S.cfg.subjects.find(s=>!s.deleted&&s.cohortId===S.cfg.cohorts[0].id).id;render();
          const el=document.querySelector('[data-a=exexc]');try{A.exexc({dataset:{id:el.dataset.id}});document.getElementById('xe_p').checked=true;document.getElementById('xe_w').value='عذر';A.exexcok({dataset:{id:el.dataset.id}});const st=S.students[el.dataset.id];return 'ok '+subStatus(st,subj(S.ui.ex.subject))+' '+document.body.innerText.includes('اعتُبرت ناجحة')}catch(e){return 'ERR '+e.message}}"""))
        await b.close()
asyncio.run(main())
