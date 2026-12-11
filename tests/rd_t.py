import asyncio,zipfile,io,base64
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':780})).new_page()
        pg.set_default_timeout(8000);pg.on('pageerror',lambda e:print('E',e))
        await pg.add_init_script("window.claude={use:async n=>null};")
        await pg.goto('file:///home/claude/ay/index.html');await pg.wait_for_timeout(800)
        await pg.evaluate("setTimeout(()=>A.demoload(),0)");await pg.wait_for_timeout(500);await pg.click("#modal .btn.pri, .modal .btn.pri, .sheet .btn.pri");await pg.wait_for_timeout(1000)
        for t in ['attd','exd']:
            r=await pg.evaluate("""async(t)=>{S.ui.tab='more';S.ui.sub='report';S.ui.rp={type:t,cohort:S.cfg.cohorts[0].id,term:'all',shift:'all'};render();
              const D=repData();const x=xlsxBlob(D);const u=new Uint8Array(await x.arrayBuffer?await x.arrayBuffer():x);
              return {sheets:(D.sheets||[]).map(s=>[s.name,s.head.length,s.rows.length]),n:D.n,b64:btoa(String.fromCharCode(...u)),r0:D.rows[0]&&D.rows[0].map(c=>c.t).slice(0,12)}}""",t)
            print(t,r['sheets'],r['r0'])
            z=zipfile.ZipFile(io.BytesIO(base64.b64decode(r['b64'])));print([n for n in z.namelist()]);print(z.read('xl/workbook.xml').decode()[-300:])
            await pg.screenshot(path=f'/tmp/rd_{t}.png',full_page=True)
            if t=='attd':
                await pg.select_option('[data-k=sj]',index=2);await pg.wait_for_timeout(200);await pg.screenshot(path='/tmp/rd_sel.png',full_page=True)
        await b.close()
asyncio.run(main())
