from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':800,'height':1000})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    html=open('/home/claude/ay/index.html').read()
    pg.goto('file:///home/claude/ay/index.html');pg.wait_for_timeout(500)
    pg.evaluate("document.body.insertAdjacentHTML('beforeend','<div id=tt style=\"background:#fff;padding:20px\"></div>')")
    pg.evaluate("document.getElementById('tt').innerHTML='<style>'+RF_CSS+'</style>'+regFormHtml()")
    pg.locator('#tt').screenshot(path='pf.png');print(errs)
