from playwright.sync_api import sync_playwright
SETUP="""()=>{
  S.cfg.cohorts[0].days=[6,2];
  S.cfg.subjects.push(...['الفقه','العقيدة','التفسير'].map((n,i)=>({id:'m'+i,cohortId:'c1',term:1,name:n,slot:i%2})));
  ['سارة أحمد محمود','مريم علي','هدى حسن','نور الدين','آية محمد','فاطمة السيد'].forEach((n,i)=>{const id='s'+i;S.students[id]={id,name:n,cohortId:'c1',shift:i%3==0?'pm':'am',track:'full',status:'active',phone:'0101234567'+i,gov:['القاهرة','الجيزة'][i%2],dob:'199'+i+'-05-1'+i,picked:[],extra:[],results:{},fees:{},skills:[]}});
  bump();render();}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for name,w,h in(('m',390,800),('d',1280,800)):
        pg=b.new_page(viewport={'width':w,'height':h})
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.add_init_script("window.claude={use:async n=>null}")
        pg.goto('file:///home/claude/ay/index.html');pg.wait_for_timeout(500)
        pg.evaluate(SETUP)
        pg.screenshot(path=f'bar_{name}_home.png')
        pg.evaluate("document.querySelector('[data-a=dev][data-v=pc]').click()");pg.wait_for_timeout(200)
        pg.evaluate("document.querySelector('[data-a=tab][data-t=students]').click()");pg.wait_for_timeout(200)
        pg.screenshot(path=f'bar_{name}_pc_students.png')
        pg.evaluate("document.querySelector('[data-a=dev][data-v=mobile]').click()");pg.wait_for_timeout(200)
        pg.screenshot(path=f'bar_{name}_mob_students.png')
        print(name,errs)
    b.close()
