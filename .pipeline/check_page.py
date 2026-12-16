import pathlib,sys,json
from playwright.sync_api import sync_playwright
u=(pathlib.Path(__file__).resolve().parent.parent/'dist/index.html').as_uri();errs=[]
def WF(pg,js,arg=None,t=2500):
    # attente sur condition ; si elle n'arrive pas, on continue et le contrôle suivant signalera l'écart
    try:pg.wait_for_function(js,arg=arg,timeout=t)
    except Exception:pass
SLOW='()=>{if(window.__raf)return;const r=window.__raf=window.requestAnimationFrame;window.requestAnimationFrame=f=>setTimeout(()=>r.call(window,f),200)}'
FAST='()=>{if(window.__raf){window.requestAnimationFrame=window.__raf;window.__raf=0}}'
READY='()=>window.SIM&&SIM.w&&document.getElementById("home")&&document.readyState!=="loading"'
TAB='()=>[...document.querySelectorAll("[id^=b-]")].filter(b=>b.getAttribute("aria-selected")==="true"||b.getAttribute("aria-pressed")==="true").map(b=>b.id).join()'
RAF2='()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))'
def E(m,vp):errs.append('%s [%d px]'%(m,vp['width']))
def home_tests(b,vp,pg,ev):
    W=vp['width']
    def step(nom,f):
        try:f()
        except Exception as x:E('accueil : %s : %s'%(nom,str(x).splitlines()[0][:150]),vp)
    def load(ls=None):
        pg.evaluate('localStorage.clear()')
        for k,v in(ls or{}).items():pg.evaluate('([k,v])=>localStorage.setItem(k,v)',[k,v])
        pg.reload(wait_until='domcontentloaded');WF(pg,READY);pg.evaluate(SLOW)
    def ouvert():return pg.evaluate('SIM.homeOpen')
    def t_boot():
        if ouvert()is not True:E('l’accueil n’est pas ouvert au chargement',vp)
        if pg.evaluate('document.activeElement&&document.activeElement.id')!='hcont':E('#hcont n’a pas le focus à l’ouverture',vp)
        if pg.evaluate('document.documentElement.scrollWidth')>W:E('débordement avec l’accueil ouvert',vp)
    step('ouverture',t_boot)
    def t_cards():
        n=pg.evaluate('document.querySelectorAll("#hscn .card").length');m=pg.evaluate('SIM.scn().length')
        if n!=m or n==0:E('cartes : %d pour %d scénarios'%(n,m),vp)
    step('cartes',t_cards)
    def t_mobile():
        if W>860:return
        r=pg.evaluate('''()=>{const o=[];for(const e of document.querySelectorAll('#hscn .card,#hcont')){const r=e.getBoundingClientRect();if(r.right>innerWidth+0.5||r.left<-0.5)o.push(e.id||e.dataset.id)}return o}''')
        if r:E('hors de la fenêtre : %s'%r[:5],vp)
    step('mobile',t_mobile)
    def t_close():
        pg.keyboard.press('Escape');WF(pg,'()=>!SIM.homeOpen')
        if ouvert():E('Échap ne ferme pas l’accueil au chargement',vp);pg.evaluate('SIM.home(0)')
    step('fermeture',t_close)
    def t_card():
        pg.evaluate('SIM.home(1)');WF(pg,'()=>SIM.homeOpen')
        pg.click('.card[data-id="huit"]');WF(pg,'()=>!SIM.homeOpen&&document.getElementById("scn").value==="huit"')
        if ouvert():E('clic sur une carte : l’accueil reste ouvert',vp)
        if pg.evaluate('document.getElementById("scn").value')!='huit':E('clic sur la carte huit : #scn vaut autre chose que huit',vp)
    step('carte huit',t_card)
    def t_save():
        pg.evaluate('SIM.saveU("Essai accueil")');WF(pg,'()=>!!SIM.pack().D')
        pg.click('#bhome');WF(pg,'()=>SIM.homeOpen&&!!document.querySelector("#hmine li[data-n=\\"Essai accueil\\"] button")')
        if not ouvert():E('#bhome n’ouvre pas l’accueil',vp)
        pg.click('#hmine li[data-n="Essai accueil"] button');WF(pg,'()=>SIM.curU==="Essai accueil"&&!SIM.homeOpen')
        if pg.evaluate('SIM.curU')!='Essai accueil':E('le monde enregistré ne s’ouvre pas depuis l’accueil',vp)
        if ouvert():E('monde ouvert mais accueil encore ouvert',vp)
    step('monde enregistré',t_save)
    def t_old():
        w=pg.evaluate('SIM.pack().D[0].w')
        load({'gravite-univers':json.dumps({'Ancien':{'w':w,'sc':'solaire','when':0}})})
        n0=len(errs)
        pg.click('#hmine li[data-n="Ancien"] button');WF(pg,'()=>SIM.curU==="Ancien"')
        if pg.evaluate('SIM.curU')!='Ancien':E('l’ancienne sauvegarde ne s’ouvre pas depuis l’accueil',vp)
    step('ancienne sauvegarde',t_old)
    def t_esc():
        pg.evaluate('SIM.home(1)');WF(pg,'()=>SIM.homeOpen')
        pg.keyboard.press('Escape');WF(pg,'()=>!SIM.homeOpen')
        if ouvert():E('Échap ne ferme pas l’accueil',vp)
        for nom,js in(('2D','SIM.setView("2d")'),('3D','SIM.setView("3d")'),('Espace-temps','SIM.setNap(1)')):
            pg.evaluate(js);pg.evaluate('SIM.go("vue")');pg.wait_for_timeout(60)
            a=pg.evaluate('[SIM.gpu,SIM.cfg.view,SIM.nap.sheet||0]');t0=pg.evaluate(TAB)
            pg.evaluate('SIM.home(1)');WF(pg,'()=>SIM.homeOpen')
            pg.keyboard.press('Escape');WF(pg,'()=>!SIM.homeOpen')
            b2=pg.evaluate('[SIM.gpu,SIM.cfg.view,SIM.nap.sheet||0]')
            if ouvert():E('Échap ne ferme pas l’accueil en %s'%nom,vp)
            t1=pg.evaluate(TAB)
            if t0!=t1:E('Échap en %s change l’onglet actif : %s -> %s'%(nom,t0,t1),vp)
            if a!=b2:E('Échap en %s change la vue ou le rendu : %s -> %s'%(nom,a,b2),vp)
    step('Échap',t_esc)
    def t_bhome():
        r=pg.evaluate('''()=>{const e=document.getElementById('bhome');if(!e)return null;const r=e.getBoundingClientRect(),t=document.getElementById('top').getBoundingClientRect();return{v:r.width>0&&r.height>0,in:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,top:document.getElementById('top').scrollWidth<=document.getElementById('top').clientWidth+1}}''')
        if not r:E('#bhome absent',vp)
        else:
            if not(r['v'] and r['in']):E('#bhome invisible ou hors de la fenêtre',vp)
            if not r['top']:E('#top déborde',vp)
    pg.evaluate('SIM.home(0)');WF(pg,'()=>!SIM.homeOpen')
    step('bouton Accueil',t_bhome)
    def t_direct():
        load({'gravite-accueil-direct':'1'})
        if ouvert():E('accueil ouvert au lancement malgré gravite-accueil-direct=1',vp)
    step('lancement direct',t_direct)
    def t_casse():
        pg.evaluate('SIM.open("huit")')
        u=pg.evaluate('SIM.pack()');u['v']=2;u['when']=1;u['D'][0]['w']['B']=[{'id':1,'x':'a'}]
        load({'gravite-accueil-direct':'1','gravite-dernier':json.dumps({'k':'u:Casse','t':9e12}),'gravite-univers':json.dumps({'Casse':u})})
        WF(pg,'()=>SIM.homeOpen',t=2000)
        if not ouvert():E('mode direct avec monde mémorisé illisible : l’accueil n’est pas ouvert',vp)
        if pg.evaluate('SIM.curU')=='Casse':E('monde illisible présenté comme ouvert',vp)
    step('direct, monde illisible',t_casse)
def polish_tests(b,vp,pg):
    W=vp['width']
    def step(nom,f):
        try:f()
        except Exception as x:E('peaufinage : %s : %s'%(nom,str(x).splitlines()[0][:150]),vp)
    def load(ls):
        pg.evaluate('localStorage.clear()')
        for k,v in ls.items():pg.evaluate('([k,v])=>localStorage.setItem(k,v)',[k,v])
        pg.reload(wait_until='domcontentloaded');WF(pg,READY);pg.evaluate(SLOW)
    def t_keys():
        pg.evaluate('SIM.home(0)');pg.evaluate('document.activeElement&&document.activeElement.blur()')
        pg.keyboard.press('Home');WF(pg,'()=>SIM.homeOpen&&document.activeElement&&document.activeElement.id==="hcont"')
        if not pg.evaluate('SIM.homeOpen'):E('la touche Début n’ouvre pas l’accueil',vp);return
        if pg.evaluate('document.activeElement&&document.activeElement.id')!='hcont':E('Début : #hcont n’a pas le focus',vp)
        pg.evaluate(SLOW);seen=set()
        nb=pg.evaluate('document.querySelectorAll("#home button:not([disabled]),#home input:not([disabled]),#home [tabindex=\\"0\\"]").length')
        for i in range(nb):
            pg.keyboard.press('Tab')
            r=pg.evaluate('(()=>{const a=document.activeElement,h=document.getElementById("home");return{in:!!a&&h.contains(a),id:a&&(a.id||a.dataset.id||a.dataset.n||(a.closest("li")&&a.closest("li").dataset.n)||a.tagName)}})()')
            if not r['in']:E('Tab sort de l’accueil après %d appuis (focus sur %s)'%(i+1,r['id']),vp);break
            seen.add(r['id'])
        else:
            for need in('hcont','hnew','hskip'):  # hcont : le dernier Tab doit boucler jusqu'à lui
                if need not in seen:E('Tab ne passe pas par #%s'%need,vp)
            if not any(pg.evaluate('(i)=>!!document.querySelector(\'#hscn .card[data-id="\'+i+\'"]\')',i) and i in seen for i in('solaire','huit')):E('Tab ne passe par aucune carte de scénario',vp)
        pg.evaluate(FAST);pg.keyboard.press('Escape');WF(pg,'()=>!SIM.homeOpen')
    step('touche Début et Tab',t_keys)
    def t_labels():
        if W<=860:return
        load({'gravite-accueil-direct':'1'});pg.evaluate('SIM.home(0)')
        if pg.evaluate('typeof SIM.labels')!='function':E('SIM.labels absent',vp);return
        def chk(etat):
            pg.evaluate('''()=>{const k=document.getElementById("sky").getBoundingClientRect(),t=document.getElementById("top").getBoundingClientRect(),W=k.width,H=k.height,s=SIM.cam.s,b=SIM.w.B[0],o=SIM.frameXY(),sd=(document.getElementById("note").open&&W-SIM.ins.r>800)?376:0,CX=(sd+W-SIM.ins.r)/2,CY=(H-SIM.ins.b)/2,px=(t.left+t.right)/2-k.left,py=(t.top+t.bottom)/2-k.top;if(t.right-k.left<=sd)return;SIM.cam.x=b.x-o[0]-(px-CX)/s;SIM.cam.y=b.y-o[1]+(py-CY)/s}''')
            WF(pg,'()=>SIM.labels().length>0',t=3000);pg.evaluate(FAST);pg.evaluate(RAF2);pg.evaluate(RAF2);pg.evaluate(SLOW)
            r=pg.evaluate('(()=>{const t=document.getElementById("top").getBoundingClientRect();return{n:SIM.labels().length,bad:SIM.labels().filter(l=>l.x<t.right&&l.x+l.w>t.left&&l.y<t.bottom&&l.y+l.h>t.top).map(l=>l.n),k:SIM.labels().filter(l=>/\\(K /.test(l.n)).map(l=>l.n)}})()')
            if r['n']==0:E('SIM.labels() vide (%s)'%etat,vp)
            if r['bad']:E('étiquettes sur #top (%s) : %s'%(etat,r['bad'][:4]),vp)
            if r['k']:E('étiquette contenant « (K » : %s'%r['k'][:3],vp)
        chk('#note fermé');pg.evaluate('document.getElementById("note").open=true');chk('#note ouvert');pg.evaluate('document.getElementById("note").open=false');chk('#note refermé')
    step('étiquettes',t_labels)
    def t_alpha():
        for o in(True,False):
            pg.evaluate('o=>document.getElementById("note").open=o',o);pg.wait_for_timeout(40)
            c=pg.evaluate('getComputedStyle(document.getElementById("note")).backgroundColor')
            import re
            nums=[float(x) for x in re.findall(r'-?\d*\.?\d+(?:e-?\d+)?',c.split('/')[-1] if '/' in c else c)]
            if '/' in c:a=nums[-1]/(100 if '%' in c.split('/')[-1] else 1)
            elif c.startswith('rgba'):a=nums[3] if len(nums)>3 else 1
            elif c.startswith('rgb') or c.startswith('color('):a=1
            else:a=0
            if a<0.92:E('fond de #note trop transparent : %s (alpha %.2f, ouvert=%s)'%(c,a,o),vp)
    step('fond de #note',t_alpha)
    def t_tabs():
        if W>860:return
        load({'gravite-accueil-direct':'1'});pg.evaluate('SIM.home(0)');WF(pg,'()=>document.getElementById("tabs").classList.contains("more-r")||document.getElementById("tabs").scrollWidth<=document.getElementById("tabs").clientWidth+2',t=1500)
        r=pg.evaluate('(()=>{const t=document.getElementById("tabs");return{o:t.scrollWidth>t.clientWidth+2,m:t.classList.contains("more-r")}})()')
        if not r['o']:return
        if not r['m']:E('#tabs déborde mais n’a pas la classe more-r au chargement',vp)
        pg.evaluate('(()=>{const t=document.getElementById("tabs");t.scrollLeft=t.scrollWidth})()');WF(pg,'()=>!document.getElementById("tabs").classList.contains("more-r")',t=1500)
        r=pg.evaluate('(()=>{const t=document.getElementById("tabs");return{m:t.classList.contains("more-r"),l:t.classList.contains("more-l")}})()')
        if r['m']:E('#tabs au bout du défilement a encore more-r',vp)
        if not r['l']:E('#tabs au bout du défilement n’a pas more-l',vp)
        if pg.evaluate('document.documentElement.scrollWidth')>W:E('débordement de page avec les onglets',vp)
    step('onglets',t_tabs)
    def t_hot():
        if W<=860:return
        pg.evaluate('SIM.home(0)')
        d=pg.evaluate('JSON.stringify(SIM.pack())');n=pg.evaluate('SIM.pack().D.length')
        c2=b.new_context(viewport=vp);c2.add_init_script('window.claude={hot:{data:%s}};'%d);p2=c2.new_page();e2=[];p2.on('pageerror',lambda e:e2.append(str(e)))
        p2.goto(u,wait_until='domcontentloaded');WF(p2,READY);p2.evaluate(SLOW);p2.wait_for_timeout(150)
        try:
            if p2.evaluate('SIM.homeOpen'):E('l’accueil s’ouvre au lancement malgré un état à chaud',vp)
            if p2.evaluate('SIM.pack().D.length')!=n:E('état à chaud non repris (%d univers au lieu de %d)'%(p2.evaluate('SIM.pack().D.length'),n),vp)
            if e2:E('pageerror avec état à chaud : %s'%e2[0][:100],vp)
        finally:c2.close()
    step('état à chaud',t_hot)
    def t_hot_direct():
        if W<=860:return
        pg.evaluate('SIM.open("huit")');d=pg.evaluate('JSON.stringify(SIM.pack())')
        ls=json.dumps({'gravite-accueil-direct':'1','gravite-dernier':json.dumps({'k':'solaire','t':9e12})})
        c2=b.new_context(viewport=vp);c2.add_init_script('(()=>{const l=%s;try{for(const k in l)localStorage.setItem(k,l[k])}catch{}})();window.claude={hot:{data:%s}};'%(ls,d));p2=c2.new_page();e2=[];p2.on('pageerror',lambda e:e2.append(str(e)))
        try:
            p2.goto(u,wait_until='domcontentloaded');WF(p2,READY);p2.evaluate(SLOW);WF(p2,'()=>SIM.w.B.length===3&&!SIM.homeOpen',t=1500);p2.wait_for_timeout(250)
            n=p2.evaluate('SIM.w.B.length')
            if n!=3:E('mode direct avec état à chaud : %d astres au lieu de 3 (état à chaud non repris)'%n,vp)
            if p2.evaluate('SIM.homeOpen'):E('mode direct avec état à chaud : l’accueil est ouvert',vp)
            if e2:E('pageerror (direct + état à chaud) : %s'%e2[0][:100],vp)
        finally:c2.close()
    step('direct + état à chaud',t_hot_direct)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'])
    for vp in({'width':1280,'height':800},{'width':390,'height':844}):
        ctx=b.new_context(viewport=vp);pg=ctx.new_page();pg.on('pageerror',lambda e:errs.append('pageerror : '+str(e)));pg.goto(u,wait_until='domcontentloaded');WF(pg,READY)
        has=pg.evaluate('typeof SIM!=="undefined"&&"homeOpen" in SIM&&!!document.getElementById("home")')
        if not has:E('accueil absent (SIM.homeOpen ou #home manquant)',vp)
        else:
            pg.evaluate(SLOW);home_tests(b,vp,pg,None);polish_tests(b,vp,pg)
        try:
            pg.evaluate(FAST);t=pg.evaluate('SIM.w.t')
            for k in('ajout','dieu','vie','peu','dim','mes','lois','vue','astre'):pg.evaluate('k=>SIM.go(k)',k)
            pg.evaluate('SIM.home&&SIM.home(0)');pg.click('#bnap',timeout=5000);WF(pg,'t=>SIM.w.t>t',t,t=3000)
            if not pg.evaluate('SIM.w.t')>t:errs.append('le temps n’avance pas')
            errs+=pg.evaluate('SIM.bad')
            if pg.evaluate('document.documentElement.scrollWidth')>vp['width']:errs.append('débordement à %d px'%vp['width'])
        except Exception as x:E('page : '+str(x).splitlines()[0][:150],vp)
        ctx.close()
    b.close()
print('\n'.join(errs) or 'ok');sys.exit(bool(errs))
