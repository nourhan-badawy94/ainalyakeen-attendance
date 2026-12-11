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
        js="""()=>{S.ui.tab='home';render();const t=[...document.querySelectorAll('.mi')].find(x=>x.textContent.includes('درجات'));return t?t.textContent.trim():null}"""
        print('demo (grades exist):',await pg.evaluate(js))
        await pg.evaluate("()=>{live(S.students).forEach(s=>{s.results={}})}")
        print('no grades at all:',await pg.evaluate(js))
        await pg.evaluate("()=>{const sb=S.cfg.subjects.find(x=>!x.deleted&&x.term===cfgS().term);const st=live(S.students).find(s=>s.status==='active'&&eligible(s,sb));st.results={[sb.id]:{final:80}}}")
        print('one grade entered:',await pg.evaluate(js))
        await pg.evaluate("S.ui.tab='home';render();window.scrollTo(0,0)");await pg.screenshot(path='/tmp/m1.png')
        await pg.click('[data-a=gomiss]');await pg.wait_for_timeout(200);print('goes to exams:',await pg.evaluate("[S.ui.tab,S.ui.ex.subject===S._missSub[0].id]"))
        await b.close()
asyncio.run(main())
