import json
from playwright.sync_api import sync_playwright
cfg={"fields":[{"k":"name","label":"الاسم","type":"text","on":1,"req":1},{"k":"phone","label":"الموبايل","type":"tel","on":1,"req":1},{"k":"cohortName","label":"الدفعة","type":"cohort","on":1,"req":1},{"k":"shift","label":"الفترة","type":"shift","on":1,"req":1}],"cohorts":["سنة أولى"],"branches":["مدينة نصر","التجمع","الدقي","الهرم"]}
html=open('/home/claude/form/index.html').read().replace('__SB_URL__','https://x.test').replace('__SB_KEY__','k')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':800})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    def h(r):
        u=r.request.url
        if 'get_form_config' in u: r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body=json.dumps({'cfg':cfg,'open':True}))
        elif 'intake_requests' in u:
            print('POST',r.request.post_data); r.fulfill(status=201,headers={'access-control-allow-origin':'*'},body='')
        else: r.fulfill(status=200,body='')
    pg.route('**/*',lambda r:None) if False else None
    pg.route('**/*',lambda r: r.fulfill(status=200,content_type='text/html',body=html) if r.request.url.endswith('/form.html') else h(r))
    pg.goto('https://x.test/form.html',wait_until='networkidle')
    pg.wait_for_timeout(800)
    print([e.get_attribute('name') for e in pg.query_selector_all('[name]')])
    print(pg.eval_on_selector('[name=branchName]','e=>[...e.options].map(o=>o.text)'))
    pg.screenshot(path='/home/claude/t/fb.png')
    print('errs',errs)
    b.close()
