import sys,random,time
from playwright.sync_api import sync_playwright
url,seed,dur=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]);random.seed(seed)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--js-flags=--expose-gc']);pg=b.new_page(viewport={'width':1280,'height':800});errs=[]
    pg.on('pageerror',lambda e:errs.append(e.stack[:900]));pg.on('crash',lambda:errs.append('PAGE CRASH'))
    E=pg.evaluate;hist=[]
    def load():
        pg.goto(url,timeout=30000);pg.wait_for_timeout(500)
        E("()=>{if(typeof SIM!=='undefined'&&SIM.home)SIM.home(0)}")
    load();pg.set_default_timeout(1500);t0=time.time()
    sc=E("[...document.querySelectorAll('#scn option')].map(o=>o.value)")
    alive="()=>new Promise(r=>{const a=performance.now();let n=0;const t0=SIM.w.t;const f=()=>{n++;n>4?r([n,performance.now()-a]):requestAnimationFrame(f)};f()})"
    def act():
        k=random.choice(['scn','click','click','click','dbl','tab','pow','pow','pow','add','add','speed','speed','launch','next','follow','undo','rst','dim','go','rel','del','nat','play','wheel','reft','num','num','toggle','nap','nap','nmode','proto','proto','proto','orb','save','openu','light','size','size','vue3','vue3','mode','mode','pre','cine']+(['home','home'] if E("!!document.getElementById('bhome')") else [])+(['rev','rev','rev'] if E("!!SIM.setRev") else []))
        x,y=random.randint(390,820),random.randint(60,640)
        if k=='scn':v=random.choice(sc);pg.select_option('#scn',v);return k+' '+v
        if k=='click':pg.mouse.click(x,y);return k
        if k=='dbl':pg.mouse.dblclick(x,y);return k
        if k=='tab':v=random.choice(['astre','ajout','dieu','vie','peu','dim','mes','lois','vue']);E("t=>SIM.go(t)",v);return k+' '+v
        if k=='pow':
            E("SIM.go('dieu')");v=E("(()=>{const L=[...document.querySelectorAll('#pows button')],b=L[Math.floor(Math.random()*L.length)];b.click();return b.dataset.p})()")
            q=E("(()=>{const L=SIM.w.B;if(!L.length)return null;const b=L[Math.floor(Math.random()*L.length)],c=SIM.cam,r=document.getElementById('cv').getBoundingClientRect(),f=SIM.frameXY(),op=document.getElementById('note').open;return [((op?376:0)+r.width)/2+(b.x-f[0]-c.x)*c.s,r.height/2-(b.y-f[1]-c.y)*c.s]})()")
            if q and 5<q[0]<800 and 5<q[1]<700:x,y=q
            pg.mouse.move(x,y);pg.mouse.down();pg.mouse.move(x+random.randint(-60,60),y+random.randint(-60,60),steps=3);pg.mouse.up();return k+' '+v
        if k=='add':
            E("SIM.go('ajout')");v=E("(()=>{const L=[...document.querySelectorAll('#pal button,#pat button')],b=L[Math.floor(Math.random()*L.length)];if(!b)return'';b.click();return b.textContent})()");pg.mouse.move(x,y);pg.mouse.down();pg.mouse.move(x+random.randint(-90,90),y+random.randint(-90,90),steps=3);pg.mouse.up();return k+' '+v
        if k=='speed':v=random.random();E("v=>{const s=document.getElementById('sp');s.value=+s.min+(s.max-s.min)*v;s.dispatchEvent(new Event('input'));SIM.play(true)}",v);return k+' %.2f'%v
        if k=='vue3':E("SIM.setView(['2d','3d','esp'][Math.floor(Math.random()*3)])");return k
        if k=='pre':E("()=>{const b=document.querySelectorAll('#qpre button');b[Math.floor(Math.random()*3)].click()}");return k
        if k=='cine':E("()=>document.getElementById(Math.random()<.5?'cshow':'gcine').click()");return k
        if k=='mode':E("()=>{const b=[...document.querySelectorAll('#t-vue input[type=checkbox],#t-vue input[type=range]')],q=b[Math.floor(Math.random()*b.length)];if(q.type==='range')q.value=+q.min+Math.random()*(q.max-q.min);else q.checked=!q.checked;q.dispatchEvent(new Event('input'));q.dispatchEvent(new Event('change'))}");return k
        if k=='size':
            z=random.choice([(1280,800),(900,420),(390,844),(700,300),(1600,900),(861,600)]);h=random.random()<.5
            if h:E("document.body.style.display='none'");pg.wait_for_timeout(120);E("document.body.style.display=''")
            pg.set_viewport_size({'width':z[0],'height':z[1]});return k+' %dx%d'%z
        if k=='nap':E("()=>SIM.setNap(Math.random()<.65)");return k
        if k=='nmode':E("()=>{const K=document.querySelectorAll('#nmode button');K[Math.floor(Math.random()*2)].click()}");return k
        if k=='proto':E("()=>{SIM.go('ajout');const P=document.querySelectorAll('#pal button,#pat button');P[Math.floor(Math.random()*P.length)].click();const n=document.getElementById('qnat');if(!n.disabled&&Math.random()<.4){n.selectedIndex=Math.floor(Math.random()*n.options.length);n.dispatchEvent(new Event('change'))}const I=[...document.querySelectorAll('#pfm input[type=text],#pfm input[type=range]')],q=I[Math.floor(Math.random()*I.length)];q.value=q.type==='range'?(+q.min+Math.random()*(q.max-q.min)):['0','-5','1e9','3,2','abc','1e-9','12'][Math.floor(Math.random()*7)];q.dispatchEvent(new Event('input'));q.dispatchEvent(new Event('change'));const s=document.getElementById('qst');if(s){s.selectedIndex=Math.floor(Math.random()*5);s.dispatchEvent(new Event('change'))}document.getElementById('aput').click()}");return k
        if k=='orb':E("()=>{SIM.go('ajout');document.querySelector('#cmode button[data-m=orb]').click();for(const i of['oa','oe','ow','on']){const q=document.getElementById(i);q.value=['0','-2','0,5','1e5','90','1e-3'][Math.floor(Math.random()*6)];q.dispatchEvent(new Event('input'))}document.getElementById('aput').click();document.querySelector('#cmode button[data-m=xy]').click()}");return k
        if k=='save':E("()=>SIM.saveU('F'+Math.floor(Math.random()*3))");return k
        if k=='openu':E("()=>SIM.openU('F'+Math.floor(Math.random()*3))");return k
        if k=='light':E("()=>{SIM.go('mes');document.getElementById('rbig').click()}");return k
        if k=='launch':E("()=>{SIM.go('vie');const K=document.querySelectorAll('#akind button');K[Math.floor(Math.random()*3)].click();const n=document.getElementById('aN');n.value=1+Math.floor(Math.random()*5);n.dispatchEvent(new Event('change'));document.getElementById('vgo').click()}");return k
        if k=='next':E("()=>{SIM.go('vie');document.getElementById('vnext').click()}");return k
        if k=='follow':return k+' '+str(E("(()=>{const s=document.getElementById('fr'),o=s.options[Math.floor(Math.random()*s.options.length)];s.value=o.value;s.dispatchEvent(new Event('change'));if(Math.random()<.4)document.getElementById('near').click();return o.textContent})()"))
        if k=='undo':E("document.getElementById('undo').click()");return k
        if k=='rst':E("document.getElementById('rst').click();SIM.play(true)");return k
        if k=='dim':v=random.choice(['dport','dport','dnew','dlaw']);E("v=>{SIM.go('dim');const s=document.getElementById('dpre');s.value=Math.floor(Math.random()*5);s.dispatchEvent(new Event('change'));const w=document.getElementById('dwhat');if(Math.random()<.4)w.value=w.options[Math.floor(Math.random()*w.options.length)].value;document.getElementById(v).click();SIM.play(true)}",v);return k+' '+v
        if k=='go':return k+' '+str(E("(()=>{SIM.go('dim');const L=document.querySelectorAll('#dl button');if(!L.length)return'';const b=L[Math.floor(Math.random()*L.length)];b.click();return b.textContent})()"))
        if k=='rel':E("()=>{SIM.go('peu');const s=document.querySelector('#prel select');if(s){s.value=['guerre','paix','alliance','commerce','treve'][Math.floor(Math.random()*5)];s.dispatchEvent(new Event('change',{bubbles:true}))}['psav','pfle','pdis','ppax','pgo'].forEach(i=>Math.random()<.2&&document.getElementById(i).click())}");return k
        if k=='del':E("document.getElementById('del').click()");return k
        if k=='nat':return k+' '+str(E("(()=>{SIM.go('astre');const s=document.getElementById('nat');if(!s)return'';const o=s.options[Math.floor(Math.random()*s.options.length)];s.value=o.value;s.dispatchEvent(new Event('change'));return o.value})()"))
        if k=='play':E("SIM.play(Math.random()<.8)");return k
        if k=='wheel':pg.mouse.move(x,y);pg.mouse.wheel(0,random.choice([-900,-300,300,900]));return k
        if k=='reft':E("document.getElementById('reft')?.click()");return k
        if k=='num':return k+' '+str(E("(()=>{SIM.go('astre');const L=[...document.querySelectorAll('#form .row input[type=text]')];if(!L.length)return'';const q=L[Math.floor(Math.random()*L.length)],v=['0','1','1000','-5','1e9','0,001','1e-9','50'][Math.floor(Math.random()*8)];q.value=v;q.dispatchEvent(new Event('change'));return q.id+'='+v})()"))
        if k=='toggle':E("()=>{SIM.go('vue');const L=document.querySelectorAll('#shows input');L[Math.floor(Math.random()*L.length)].click()}");return k
        if k=='home':
            pg.click('#bhome');c=random.choice(['esc','card','mine','cont','new']);r=''
            if c=='esc':pg.keyboard.press('Escape')
            elif c=='card':
                n=E("document.querySelectorAll('#hscn .card').length")
                if n:pg.locator('#hscn .card').nth(random.randrange(n)).click()
            elif c=='mine':
                n=E("document.querySelectorAll('#hmine button').length")
                if n:pg.locator('#hmine button').nth(random.randrange(n)).click()
            elif c=='cont':pg.click('#hcont')
            else:pg.click('#hnew')
            E("()=>{if(SIM.home)SIM.home(0)}");return k+' '+c
        if k=='rev':E("SIM.setRev(!SIM.rev)");return k
    while time.time()-t0<dur:
        try:a=act()
        except Exception as e:a='?'+str(e)[:60].replace('\n',' ')
        hist.append(a);pg.wait_for_timeout(random.choice([60,150,400]))
        if not errs:
            try:
                r=E(alive)
                if r[1]>1500:print('LENT',round(r[1]),'ms après',hist[-4:],flush=True)
                if len(hist)%25==0:
                    q=E("[SIM.w.B.length,SIM.w.Q.length,SIM.w.B.every(b=>isFinite(b.x+b.y+b.vx+b.vy+b.m+b.R)),performance.memory.usedJSHeapSize/1e6]")
                    if not q[2] or q[3]>700:print('ETAT',q,hist[-12:],flush=True)
            except Exception as e:print('BLOQUE',str(e)[:80],hist[-6:],flush=True);break
        bad=E('SIM.bad?SIM.bad.splice(0):[]')
        if bad:print('SAUVÉ après',hist[-5:],'\n   ',bad[0][:420],flush=True)
        if errs:print('ERREUR après',hist[-7:],'\n   ',errs[0],flush=True);errs.clear();load();hist=[]
    print('fin graine',seed,'actions',len(hist),'mémoire',E("performance.memory.usedJSHeapSize/1e6"));b.close()
