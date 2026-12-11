from playwright.sync_api import sync_playwright
from PIL import Image
import io
SETUP="""()=>{
 const C=S.cfg; C.cohorts[0].days=[6,2];C.cohorts[1].days=[6,2];C.cohorts[2].days=[1,3];C.cohorts[3].days=[1,3];C.cohorts[4].days=[2,4];C.cohorts[5].days=[2,4];
 const subj=[['c1',1,'فقه العبادات',0],['c1',1,'العقيدة الإسلامية',1],['c1',1,'علوم القرآن',2],['c1',2,'السيرة النبوية',0],['c1',2,'أصول الفقه',1],
  ['c2',1,'التفسير',0],['c2',1,'الحديث',1],['c2',2,'الفقه المقارن',0],['c3',1,'التفسير التحليلي',0],['c3',1,'مصطلح الحديث',1],['c5',1,'مهارات الدعوة',0]];
 subj.forEach((s,i)=>C.subjects.push({id:'m'+i,cohortId:s[0],term:s[1],name:s[2],slot:s[3]}));
 const names=['سارة أحمد محمود','مريم علي حسن','هدى إبراهيم','نور الدين محمد','آية محمود سعيد','فاطمة السيد','رحاب خالد','ياسمين عادل','دعاء مصطفى','أسماء حسين','إيمان طارق','منى عبد الله','ريم كمال','شيماء رضا','بسمة ياسر','ندى وليد'];
 const govs=['القاهرة','الجيزة','القليوبية','الإسكندرية','الشرقية'];
 const co=['c1','c1','c1','c1','c1','c1','c1','c1','c2','c2','c2','c2','c3','c3','c5','c5'];
 const sk=C.skills;
 names.forEach((n,i)=>{const id='s'+i;
  S.students[id]={id,name:n,cohortId:co[i],shift:i%3==0?'pm':'am',track:i==4?'half':'full',status:i==7?'dropped':(i==15?'dropped':'active'),phone:'01012345'+String(600+i),gov:govs[i%5],area:['مصر الجديدة','فيصل','شبرا الخيمة','سموحة','الزقازيق'][i%5],dob:(1985+i)+'-0'+(1+i%9)+'-1'+(i%9),job:['مُدرّسة','ربة منزل','محاسبة','طالبة جامعية'][i%4],qual:['بكالوريوس تجارة','دبلوم','ليسانس آداب'][i%3],fJob:'موظف',mJob:'ربة منزل',picked:i==4?['m0','m1']:[],extra:[],results:{},fees:{},skills:[],intakeDone:i%3!=0,dropDate:'2026-10-20',dropReason:'ظروف السفر',startYear:'2026-2027'};
  if(i<4)S.students[id].skills.push({skillId:sk[(i*2)%sk.length].id,level:i%2?'potential':'have',note:'',src:'me'});
 });
 const mk=(id,date,subjectId,marks)=>{S.sessions[id]={id,cohortId:'c1',subjectId,date,shift:'am',year:cfgS().year,marks,extraIds:[]}};
 const dates=['2026-10-24','2026-10-27','2026-10-31','2026-11-03','2026-11-07','2026-11-10'];
 const pat=[['p','p','a','p','p','l1'],['p','a','p','p','p','p'],['a','a','p','l2','p','p'],['p','p','p','p','a','p'],['p','l1','p','p','p','p'],['a','p','p','a','p','a'],['p','p','p','p','p','p'],['p','p','x','p','p','p']];
 dates.forEach((d,di)=>{const m={};for(let i=0;i<8;i++){m['s'+i]=pat[i][di]};mk('a'+di,d,'m0',m)});
 mk('b1','2026-11-03','m1',{s0:'p',s1:'p',s2:'a',s3:'p',s5:'p',s6:'p'});
 S.excuses.e1={id:'e1',studentId:'s2',from:'2026-11-01',to:'2026-11-05',reason:'سفر عمرة',status:'approved',createdAt:1};
 S.excuses.e2={id:'e2',studentId:'s5',from:'2026-11-15',to:'2026-11-15',reason:'ظرف عائلي',status:'pending',createdAt:2};
 const R=(id,sub,o)=>{S.students[id].results[sub]=o};
 R('s0','m0',{q1:8,q2:9,final:88});R('s1','m0',{q1:7,final:46,resit:62});R('s3','m0',{final:71});R('s6','m0',{q1:9,q2:8,final:93});R('s5','m0',{final:42});
 const k=termKey();
 const pay=(id,a)=>{S.students[id].fees[k]={payments:[{id:'p'+id,amount:a,method:'instapay',date:'2026-10-25'}]}};
 pay('s0',1500);pay('s1',750);pay('s3',1500);pay('s6',750);pay('s8',1500);pay('s10',1500);S.students.s9.fees[k]={exempt:true,payments:[]};
 bump();render();setBanner('');
}"""
def grab(pg,path,full,maxh):
    vs=pg.viewport_size;w,h=vs['width'],vs['height']
    if full:
        sh=pg.evaluate("document.documentElement.scrollHeight")
        pg.set_viewport_size({'width':w,'height':min(max(h,sh),maxh)});pg.wait_for_timeout(250)
    png=pg.screenshot()
    Image.open(io.BytesIO(png)).convert('RGB').save(path,'WEBP',quality=82)
    pg.set_viewport_size({'width':w,'height':h});pg.wait_for_timeout(120)
def tab(pg,t,sub=None):
    pg.evaluate(f"S.ui.tab='{t}';S.ui.sub={repr(sub) if sub else 'null'};render();window.scrollTo(0,0)")
    pg.wait_for_timeout(250)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for dev,(w,h) in {'mobile':(390,844),'desktop':(1280,820)}.items():
        pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=2 if dev=='mobile' else 1)
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.add_init_script("window.claude={use:async n=>null}")
        pg.goto('file:///home/claude/ay/index.html');pg.wait_for_timeout(500)
        pg.evaluate(SETUP);pg.wait_for_timeout(300)
        maxh=3600 if dev=='mobile' else 1700
        out='/home/claude/prev/img/'+dev+'_'
        tab(pg,'home');grab(pg,out+'home.webp',True,maxh)
        tab(pg,'students');grab(pg,out+'students.webp',True,maxh)
        pg.evaluate("openProfile('s0')");pg.wait_for_timeout(300);grab(pg,out+'profile.webp',False,maxh);pg.evaluate("closeModal()")
        pg.evaluate("S.ui.att.cohort='c1';S.ui.att.date='2026-11-10';S.ui.att.session=null");tab(pg,'att');grab(pg,out+'att.webp',True,maxh)
        pg.evaluate("S.ui.att.session=null;openSession('m0','c1')");pg.wait_for_timeout(300);grab(pg,out+'session.webp',True,maxh)
        pg.evaluate("S.ui.att.session=null");tab(pg,'exams');pg.evaluate("S.ui.ex.cohort='c1';S.ui.ex.subject='m0';render()");grab(pg,out+'exams.webp',True,maxh)
        tab(pg,'fees');grab(pg,out+'fees.webp',True,maxh)
        tab(pg,'more');grab(pg,out+'more.webp',True,maxh)
        tab(pg,'more','skills');grab(pg,out+'skills.webp',True,maxh)
        tab(pg,'more','settings');grab(pg,out+'settings.webp',True,maxh)
        print(dev,errs)
        pg.close()
    b.close()
