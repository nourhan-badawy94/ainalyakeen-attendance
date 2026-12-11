import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':800})).new_page()
        pg.on('pageerror',lambda e:print('E',e)); pg.on('console',lambda m:print('C',m.text) if m.type=='error' else None)
        await pg.add_init_script("window.claude={use:async n=>null};")
        await pg.goto('file:///home/claude/ay/index.html');await pg.wait_for_timeout(800)
        await pg.evaluate("S.ui.tab='more';S.ui.sub='settings';render()")
        await pg.screenshot(path='/tmp/s1.png')
        await pg.click('[data-a=ssgo][data-v=rules]');await pg.screenshot(path='/tmp/s2.png',full_page=True)
        await pg.click('[data-a=ssgo][data-v=""]');await pg.click('[data-a=ssgo][data-v=cohorts]');await pg.wait_for_timeout(100)
        await pg.click('[data-a=ssgo][data-v^="co:"]');await pg.wait_for_timeout(100);await pg.screenshot(path='/tmp/s3.png',full_page=True)
        for v in ['cohorts','']:
            await pg.click('[data-a=ssgo]')
        for v in ['skills','tpl','year']:
            await pg.evaluate(f"S.ui.ss='{v}';render()")
        print('ok',await pg.evaluate("document.querySelector('#app').textContent.length"))
        await b.close()
asyncio.run(main())
