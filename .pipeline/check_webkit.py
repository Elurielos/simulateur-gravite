"""Exécute les scripts de dist/index.html dans JavaScriptCore, le moteur de Safari et de l'app Mac.
Chromium ne voit pas certaines erreurs propres à WebKit (par exemple la portée des fonctions dans un bloc).
Le DOM est remplacé par une imitation qui accepte tout : on teste seulement que le code se charge jusqu'au bout."""
import os,re,subprocess,sys,tempfile
JSC='/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc'
if not os.path.exists(JSC):print('NON VÉRIFIÉ : JavaScriptCore absent (hors macOS)');sys.exit(0)
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
h=open(os.path.join(R,'dist/index.html'),encoding='utf-8').read()
sc=re.findall(r'<script>(.*?)</script>',h,re.S)
STUB=r'''const P=()=>{const f=function(){};return new Proxy(f,{get:(t,k)=>k===Symbol.toPrimitive?(()=>0):k==='length'?0:k===Symbol.iterator?function*(){}:k==='then'?undefined:P(),apply:()=>P(),construct:()=>P(),set:()=>true,has:()=>true})};
var window=globalThis;var document=P(),navigator=P(),localStorage={getItem:()=>null,setItem(){},removeItem(){}},matchMedia=()=>({matches:false,addEventListener(){}}),requestAnimationFrame=()=>0,cancelAnimationFrame=()=>0,ResizeObserver=function(){return P()},addEventListener=()=>{},getComputedStyle=()=>P(),devicePixelRatio=1,innerWidth=1280,innerHeight=800,location=P(),setInterval=()=>0,setTimeout=()=>0,clearTimeout=()=>0;
var console={log:print,warn:()=>0,error:print,info:()=>0};if(typeof performance==='undefined')var performance={now:()=>Date.now()};'''
with tempfile.TemporaryDirectory() as d:
    fs=['0.js']+[f'{i+1}.js' for i in range(len(sc))]
    open(os.path.join(d,'0.js'),'w').write(STUB)
    for i,s in enumerate(sc):open(os.path.join(d,f'{i+1}.js'),'w').write(s+('\nprint("FIN-WEBKIT")' if i==len(sc)-1 else ''))
    r=subprocess.run([JSC,*fs],cwd=d,capture_output=True,text=True,timeout=60)
out=r.stdout+r.stderr
if 'FIN-WEBKIT' in out and r.returncode==0:print('ok');sys.exit(0)
print('ÉCHEC : la page ne se charge pas jusqu’au bout dans WebKit\n'+out[-1200:]);sys.exit(1)
