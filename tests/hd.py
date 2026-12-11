from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':300})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("window.claude={use:async n=>null}")
    pg.goto('file:///home/claude/ay/index.html');pg.wait_for_timeout(1200)
    pg.screenshot(path='/home/claude/t/hd.png',clip={'x':0,'y':0,'width':390,'height':120})
    print(errs)
