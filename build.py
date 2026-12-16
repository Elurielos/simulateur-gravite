import os,re,glob,base64
s=open('shell.html').read();A=open('app.js').read()
for k,f in(('/*GPU*/','gpu.js'),('/*REGLAGES*/','reglages.js'),('/*NAPPE*/','nappe.js'),('/*UNIVERS*/','univers.js')):
    assert A.count(k)==1;A=A.replace(k,open(f).read())
os.makedirs('dist',exist_ok=True)
open('dist/app.js','w').write(A)
for k,f in(('/*PHYSICS*/','physics.js'),('/*LIFE*/','life.js'),('/*MULTI*/','multi.js'),('/*APP*/','dist/app.js')):s=s.replace(k,open(f).read().replace('</script','<\\/script'))
# polices integrees (GRAVITE_FONTS, defaut fonts/)
nf=0;fd=os.environ.get('GRAVITE_FONTS','fonts')
files=sorted(glob.glob(os.path.join(fd,'*.woff2'))) if os.path.isdir(fd) else []
if files:
    css=''
    for p in files:
        b=os.path.basename(p)[:-6];m=re.match(r'^(.+)-(\d{3})$',b)
        fam,w=(m.group(1),m.group(2)) if m else (b,'100 900')
        d=base64.b64encode(open(p,'rb').read()).decode()
        css+='@font-face{font-family:"%s";font-style:normal;font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format("woff2")}\n'%(fam,w,d);nf+=1
    s=re.sub(r'<link[^>]*fonts\.googleapis\.com[^>]*>',lambda _:'<style>\n'+css+'</style>',s)
open('dist/index.html','w').write(s)
print(len(s),'octets,',nf,'police(s) integree(s)')
# images du site (aperçu WhatsApp, icône d'écran d'accueil)
import shutil
for f in glob.glob('web/*'):shutil.copy(f,'dist/')
