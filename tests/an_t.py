import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':800})).new_page()
        pg.on('pageerror',lambda e:print('E',e)); pg.on('console',lambda m:print('C',m.text) if m.type=='error' else None)
        await pg.add_init_script("window.claude={use:async n=>null};")
        await pg.goto('file:///home/claude/ay/index.html');await pg.wait_for_timeout(800)
        await pg.evaluate("window.ask=async()=>true")
        try: await pg.evaluate("A.demoload()");await pg.wait_for_timeout(800)
        except Exception as e: print('demo',e)
        await pg.evaluate("S.ui.tab='analytics';render()")
        for s in ['ov','demo','enr','sk','att','sub','rel','ret','risk','fee','hist']:
            await pg.evaluate(f"S.ui.an={{sec:'{s}',co:'all',dim:'att'}};render()")
            n=await pg.evaluate("document.querySelector('.rpc').innerText.length")
            print(s,n)
            await pg.screenshot(path=f'/tmp/an_{s}.png',full_page=True)
        await pg.evaluate("S.ui.an={sec:'rel',co:'all',dim:'qual'};render()")
        await b.close()
asyncio.run(main())
