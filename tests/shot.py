from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':800})
    pg.add_init_script("window.claude={use:async n=>null}")
    errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/ay/index.html')
    pg.wait_for_timeout(500)
    pg.evaluate("""()=>{
      S.cfg.cohorts[0].days=[6,2];
      const sb=['الفقه','العقيدة','التفسير'].map((n,i)=>({id:'m'+i,cohortId:'c1',term:1,name:n,slot:i%2}));S.cfg.subjects.push(...sb);
      const names=['سارة أحمد محمود','مريم علي','هدى حسن','نور الدين','آية محمد','فاطمة السيد'];
      names.forEach((n,i)=>{const id='s'+i;S.students[id]={id,name:n,cohortId:'c1',shift:i%3==0?'pm':'am',track:i==4?'half':'full',status:i==5?'dropped':'active',phone:'0101234567'+i,gov:['القاهرة','الجيزة','القليوبية'][i%3],dob:'199'+i+'-05-1'+i,picked:i==4?['m0','m1']:[],extra:[],results:{},fees:{},skills:i<2?[{skillId:S.cfg.skills[0].id,level:i?'potential':'have'}]:[]}});
      S.students.s0.fees[termKey()]={payments:[{id:'p',amount:1500,method:'cash',date:'2026-11-01'}]};
      S.students.s1.fees[termKey()]={payments:[{id:'p',amount:750,method:'instapay',date:'2026-11-01'}]};
      const mk=(id,date,marks)=>{S.sessions[id]={id,cohortId:'c1',subjectId:'m0',date,shift:'am',year:cfgS().year,marks,extraIds:[]}};
      mk('a1','2026-11-01',{s0:'a',s1:'p',s2:'l1',s3:'p',s4:'p'});mk('a2','2026-11-03',{s0:'a',s1:'p',s2:'p',s3:'a',s4:'p'});mk('a3','2026-11-08',{s0:'l2',s1:'p',s2:'p',s3:'p',s4:'x'});
      S.students.s0.results.m0={final:40};S.students.s1.results.m0={q1:8,final:78};
      bump();render();
    }""")
    pg.wait_for_timeout(300)
    pg.screenshot(path='home.png')
    pg.evaluate("S.ui.tab='students';render()");pg.screenshot(path='students.png')
    pg.evaluate("S.ui.tab='att';S.ui.att.cohort='c1';render();document.querySelector('[data-a=opensess]').click()");pg.wait_for_timeout(200);pg.screenshot(path='session.png')
    pg.evaluate("openProfile('s0')");pg.wait_for_timeout(200);pg.screenshot(path='profile.png')
    pg.evaluate("closeModal();S.ui.tab='exams';S.ui.ex.cohort='c1';render()");pg.screenshot(path='exams.png')
    pg.evaluate("S.ui.tab='more';S.ui.sub='settings';render()");pg.screenshot(path='settings.png',full_page=False)
    print('errors',errs)
    b.close()
