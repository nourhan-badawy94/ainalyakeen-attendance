import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':780})).new_page()
        pg.set_default_timeout(8000);pg.on('pageerror',lambda e:print('E',e));pg.on('console',lambda m:m.type=='error' and print('C',m.text))
        await pg.add_init_script("window.claude={use:async n=>null};")
        await pg.goto('file:///home/claude/ay/index.html');await pg.wait_for_timeout(800)
        await pg.evaluate("setTimeout(()=>A.demoload(),0)");await pg.wait_for_timeout(500);await pg.click("#modal .btn.pri, .modal .btn.pri, .sheet .btn.pri");await pg.wait_for_timeout(1200)
        r=await pg.evaluate("""()=>{const c={};live(S.students).forEach(s=>c[s.branchId]=(c[s.branchId]||0)+1);const ss={};live(S.sessions).forEach(s=>ss[s.branchId]=(ss[s.branchId]||0)+1);return [c,ss,live(S.students).slice(0,3).map(s=>s.code)]}""");print('students/sessions by branch',r)
        # enable users
        r=await pg.evaluate("""async()=>{const h1=await hashCode('1111'),h2=await hashCode('2222'),h3=await hashCode('3333');
          S.cfg.users=[{id:'u1',name:'الإدارة',role:'mgmt',branches:[],ph:h1},{id:'u2',name:'إشراف التجمع والدقي',role:'sup',branches:['b2','b3'],ph:h2},{id:'u3',name:'إشراف الهرم',role:'sup',branches:['b4'],ph:h3}];
          S._authDone=false;localStorage.removeItem('ay_auth');authInit();return !!document.querySelector('#login .lg')}""");print('login shown',r)
        await pg.screenshot(path='/tmp/b_login.png')
        await pg.fill('#lgc','9999');await pg.click('[data-a=dologin]');await pg.wait_for_timeout(300);print('wrong:',await pg.inner_text('#lge'))
        await pg.fill('#lgc','2222');await pg.click('[data-a=dologin]');await pg.wait_for_timeout(500)
        r=await pg.evaluate("""()=>({me:S.me.name,allowed:myBrs(),n:live(S.students).length,brbar:document.querySelector('#brbar').innerText,menu:(S.ui.menu=true,render(),document.querySelector('#drawer').innerText.includes('الإعدادات'))})""");print('sup2:',r)
        await pg.evaluate("S.ui.menu=false;S.ui.tab='home';render()");await pg.screenshot(path='/tmp/b_home.png',full_page=True)
        await pg.select_option('[data-c=brsel]','b2');await pg.wait_for_timeout(200)
        print('after pick b2:',await pg.evaluate("[live(S.students).length,live(S.students).every(s=>s.branchId==='b2')]"))
        # supervisor cannot access settings
        await pg.evaluate("S.ui.tab='more';S.ui.sub='settings';render()");print('sub after guard:',await pg.evaluate("S.ui.sub"))
        # logout & mgmt
        await pg.evaluate("A.logout()");await pg.fill('#lgc','1111');await pg.click('[data-a=dologin]');await pg.wait_for_timeout(400)
        r=await pg.evaluate("""()=>{S.ui.tab='more';S.ui.sub='report';S.ui.rp={type:'cmpb',cohort:'all',term:'all',shift:'all'};render();const D=repData();return D.rows.map(r=>r.map(c=>c.t).join('|'))}""");print('cmp:',r)
        await pg.screenshot(path='/tmp/b_cmp.png',full_page=True)
        # transfer
        r=await pg.evaluate("""()=>{const s=live(S.students).find(x=>x.branchId==='b1'&&x.status==='active');const code=s.code;A.xfer({dataset:{id:s.id}});return [s.id,code]}""")
        await pg.select_option('#modal select[name=to]','b2');await pg.click('[data-a=doxfer]');await pg.wait_for_timeout(200)
        print('transfer:',await pg.evaluate("(id=>[S.students[id].branchId,S.students[id].branchHistory.length])('%s')"%r[0]))
        # branch days in settings
        await pg.evaluate("S.ui.tab='more';S.ui.sub='settings';S.ui.ss='co:'+S.cfg.cohorts[0].id;S.ui.br='all';render()")
        await pg.screenshot(path='/tmp/b_days.png',full_page=True)
        await pg.evaluate("S.ui.ss='usr';render()");await pg.screenshot(path='/tmp/b_usr.png',full_page=True)
        await b.close()
asyncio.run(main())
