import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':780})).new_page()
        pg.set_default_timeout(8000)
        pg.on('pageerror',lambda e:print('E',e))
        await pg.add_init_script("window.claude={use:async n=>null};")
        await pg.goto('file:///home/claude/ay/index.html');await pg.wait_for_timeout(800);print('loaded')
        await pg.evaluate("A.demoload()");await pg.wait_for_timeout(800);print('demo')
        await pg.evaluate("S.ui.tab='home';render()");print('home')
        await pg.screenshot(path='/tmp/L0.png');print('shot')
        await b.close()
asyncio.run(main())
