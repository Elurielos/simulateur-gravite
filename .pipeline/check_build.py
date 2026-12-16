"""Polices intégrées : vérifie build.py avec un faux Jost-500.woff2, puis reconstruit normalement."""
import os,pathlib,subprocess,sys,tempfile,shutil
R=pathlib.Path(__file__).resolve().parent.parent;os.chdir(R);errs=[]
def build(env=None):
    e=dict(os.environ);e.pop('GRAVITE_FONTS',None);e.update(env or{})
    r=subprocess.run([sys.executable,'build.py'],capture_output=True,text=True,env=e)
    if r.returncode:errs.append('build.py échoue : '+(r.stderr.strip().splitlines() or ['?'])[-1][:200]);return None
    return (R/'dist/index.html').read_text()
try:
    vide=tempfile.mkdtemp();pol=tempfile.mkdtemp();(pathlib.Path(pol)/'Jost-500.woff2').write_bytes(b'wOF2faux')
    s=build({'GRAVITE_FONTS':vide})
    if s is not None:
        if 'fonts.googleapis.com' not in s:errs.append('sans polices : le lien Google Fonts a disparu')
        if '@font-face' in s:errs.append('sans polices : @font-face présent')
    s=build({'GRAVITE_FONTS':pol})
    if s is not None:
        for k,m in(('@font-face','@font-face absent'),('font-weight:500','font-weight:500 absent'),('data:font/woff2;base64,','data:font/woff2;base64, absent')):
            if k not in s:errs.append('avec Jost-500.woff2 : '+m)
        if 'font-family:Jost' not in s and 'font-family:"Jost"' not in s:errs.append('avec Jost-500.woff2 : font-family Jost absent')
        if 'fonts.googleapis.com' in s:errs.append('avec Jost-500.woff2 : le lien Google Fonts est resté')
finally:
    build()
print('\n'.join(errs) or 'ok');sys.exit(bool(errs))
