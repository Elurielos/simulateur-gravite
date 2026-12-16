/* ---------- réglages de la personne ----------
   cfg = ce qu'elle choisit, gardé dans ce navigateur ; qo = ce qui est appliqué, après l'ajustement automatique */
const CK='gravite-reglages',TOUCH=matchMedia('(pointer:coarse)').matches;
const PRS={eco:{gpu:0,res:1,fps:30,det:2,bg:0,glow:0,mesh:1,tr:300,dust:50,blur:0,ms:8},equ:{gpu:1,res:TOUCH?1.5:1.25,fps:60,det:4,bg:2,glow:1,mesh:1,tr:900,dust:100,blur:0,ms:11},max:{gpu:1,res:2,fps:0,det:6,bg:2,glow:1,mesh:2,tr:2400,dust:100,blur:1,ms:11}};
const MODS={gr:1,gw:1,rad:1,clk:1,vie:1,peu:1,vieil:1,pluie:1,dims:1};
const DEF={view:'3d',drag:'tour',rot:0,auto:1,...PRS.equ,mem:30,mod:{...MODS},ui:{txt:100,pw:372,op:88,acc:'#ff7657',bar:1,top:1,zoom:1,msg:1,glass:1}};
const cfg=(()=>{let s={};try{s=JSON.parse(localStorage.getItem(CK)||'{}')||{}}catch{}const c={...DEF};for(const k in DEF)if(typeof s[k]===typeof DEF[k]&&typeof DEF[k]!=='object')c[k]=s[k];const sub=(d,v)=>{const o={...d};for(const k in d)if(v&&typeof v[k]===typeof d[k])o[k]=v[k];return o};c.mod=sub(MODS,s.mod);c.ui=sub(DEF.ui,s.ui);if(!/^#[0-9a-f]{6}$/i.test(c.ui.acc))c.ui.acc=DEF.ui.acc;if(!['2d','3d','esp'].includes(c.view))c.view='3d';return c})();
const qo={dpr:1,det:4,bg:2,glow:1,mesh:1,ms:11};let aq=0;
function saveCfg(){try{localStorage.setItem(CK,JSON.stringify(cfg))}catch{}}
/* l'ajustement automatique baisse d'abord la finesse de l'image, puis les détails */
function quality(){qo.dpr=cfg.res*[1,.8,.8,.62,.5][aq];qo.det=Math.max(2,cfg.det-[0,0,1,2,3][aq]);qo.bg=Math.min(cfg.bg,aq>3?0:aq>1?1:2);qo.glow=cfg.glow;qo.mesh=aq>1?1:cfg.mesh;qo.ms=aq>2?Math.min(cfg.ms,7):cfg.ms}
/* taille de l'interface : réglage de la personne, réduit d'office sur un téléphone couché */
function uiZ(){return cfg.ui.txt/100*(SHORT.matches?.62:1)}
function insets(){const a=$('app').classList,wide=!NARROW.matches,c=a.contains('cine'),z=uiZ();$('app').style.setProperty('--z',z);ins.r=!wide||c?0:Math.round((a.contains('min')?78:cfg.ui.pw+78)*z)+12;ins.b=!wide||c||!cfg.ui.bar?0:Math.round($('bar').getBoundingClientRect().height)+16;$('app').style.setProperty('--r',ins.r+'px');$('app').style.setProperty('--b',ins.b+'px')}
function relay(){insets();rez()}
function cine(v){$('app').classList.toggle('cine',v);relay();if(v)toast('Interface masquée. Touche H, Échap ou le bouton en haut à droite pour la retrouver.')}
$('cshow').onclick=()=>cine(false);
function setView(v){cfg.view=v;saveCfg();const three=v!=='2d';nap.to=three?1:0;nap.sheet=v==='esp'?1:0;if(three){nap.on=1;nQ=nCam()}ghost=null;handle=null;if(nap.sheet){$('note').open=false;$('nmore').open=innerWidth>1100&&innerHeight>820}
 for(const[i,k]of[['v2','2d'],['v3','3d'],['bnap','esp']])$(i).setAttribute('aria-pressed',k===v);$('nap').hidden=!nap.sheet;cv.classList.toggle('nap',three);rez();if(w&&nap.sheet)napInfo()}
$('v2').onclick=()=>setView('2d');$('v3').onclick=()=>setView('3d');$('bnap').onclick=()=>setView(nap.sheet?'3d':'esp');
function applyMod(){const m=cfg.mod;MOD.vie=m.vie;MOD.peu=m.peu;MOD.clk=m.clk&&m.gr;MOD.dims=m.dims;if(mv)for(const d of mv.D){const o=d.w.opt;if(!m.gr)o.gr=false;if(!m.gw)o.gw=false;if(!m.rad){o.rad=false;d.w.Q=d.w.Q.filter(q=>!q.dust)}if(!m.vieil)o.ev.vieil=0;if(!m.pluie)o.ev.pluie=0}
 for(const[k,i]of[['vie','vie'],['peu','peu'],['dims','dim']]){$('b-'+i).hidden=!m[k];if(!m[k]&&tab===i)go('astre')}}
function applyCfg(q){saveCfg();quality();if(cfg.gpu)gpuStart();else if(GX){GK=GX;GX=null}$('gl').hidden=!cfg.gpu||!GX;
 const s=$('app').style,u=cfg.ui;s.setProperty('--pw',u.pw+'px');s.setProperty('--op',u.op+'%');s.setProperty('--tx',u.txt/100);document.documentElement.style.setProperty('--acc',u.acc);$('app').classList.toggle('blur',!!cfg.blur);$('app').classList.toggle('glass',!!u.glass);for(const k of['bar','top','zoom','msg'])$('app').classList.toggle('no-'+k,!u[k]);
 if(!cfg.mem&&mv){for(const d of mv.D){d.kf=[];d.kb=0}past=[]}size();rez();applyMod();if(!q)regl()}
/* ---------- mesures ---------- */
const pf={fps:60,iv:16.7,cal:0,des:0};let pz=0,bad1=0,t0D=0;
function meterD(k){const t=performance.now();if(k)pf.des+=(t-t0D-pf.des)*.06;else t0D=t}
function meter(t,iv,tot){if(iv<500){pf.iv+=(iv-pf.iv)*.06;pf.fps=1000/pf.iv;pf.cal+=(Math.max(0,tot-pf.des)-pf.cal)*.06}
 if(!cfg.auto||document.hidden||iv>500||!cfg.gpu){bad1=0;return}const goal=Math.max(16.7,cfg.fps?1000/cfg.fps:0);if(pf.iv>goal*1.45)bad1++;else bad1=Math.max(0,bad1-2);if(bad1>70&&aq<4){aq++;bad1=0;pf.iv=goal;quality();size();if(tab==='vue')perf()}}
function memo(){let s=0;for(const d of mv.D)s+=d.kb||0;let p=0;if(past.length)p=past.length*(past.sz||(past.sz=JSON.stringify(past[past.length-1].s).length));let h=0;if(hist.length)h=hist.length*(hist.sz||(hist.sz=JSON.stringify(hist[0]).length));return{kf:s,past:p,hist:h,all:s+p+h}}
const fO=n=>n<1e6?num(n/1e3,2)+' ko':num(n/1e6,3)+' Mo';
function perf(){if(!mv)return;const m=memo(),r=[['Images/s',Math.round(pf.fps)],['Calcul',num(pf.cal,2)+' ms'],['Dessin',num(pf.des,2)+' ms'],['Mémoire',fO(m.all)]];$('pfl').innerHTML=r.map(q=>`<div><b>${q[1]}</b><span>${q[0]}</span></div>`).join('');$('pfq').textContent=(GX?'Rendu par la carte graphique. ':cfg.gpu?'Carte graphique indisponible : rendu simple. ':'Rendu simple, sans carte graphique. ')+(aq?'Qualité réduite automatiquement pour rester fluide, niveau '+aq+' sur 4.':cfg.auto?'Qualité choisie tenue.':'')}
/* ---------- panneau ---------- */
const RG={quali:[
 ['gpu','Relief par la carte graphique','Planètes en volume, ciel et nappe. Coupé, tout est en disques plats.','sw'],
 ['res','Finesse de l’image','','rg',.5,2,.25,v=>num(v*100,3)+' %'],['fps','Images par seconde','','se',[[30,'30'],[60,'60'],[0,'Sans limite']]],
 ['det','Détail des surfaces','','rg',2,7,1,v=>v+' sur 7'],['bg','Ciel','','se',[[0,'Uni'],[1,'Étoiles'],[2,'Voie lactée']]],['glow','Halos et disques lumineux','Le disque des trous noirs est décoratif : il n’a pas de masse.','sw'],
 ['mesh','Nappe fine','','sw',2,1],['tr','Longueur des traces','','rg',0,3000,100,v=>v?num(v,4)+' points':'aucune'],['dust','Poussières et étoiles de fond','','rg',0,100,10,v=>v+' %'],['ms','Temps de calcul par image','Plus haut, le temps simulé va plus vite. Plus bas, l’image est plus fluide.','rg',3,14,1,v=>v+' ms']],
 mod:[['gr','Relativité','Gravité d’Einstein, limite de la vitesse de la lumière.'],['clk','Horloges relativistes','Retard cumulé de chaque astre.'],['gw','Ondes gravitationnelles'],['rad','Pression de la lumière','Queues de poussière des comètes.'],['vie','Vie','Coupée, les planètes habitées restent figées à leur étape.'],['peu','Peuples et diplomatie'],['vieil','Vieillissement des étoiles'],['pluie','Pluie d’astéroïdes'],['dims','Autres dimensions','Coupées, celles que vous ne regardez pas s’arrêtent.']],
 ui:[['txt','Taille de l’interface','','rg',50,130,5,v=>v+' %'],['pw','Largeur du panneau','','rg',320,520,10,v=>v+' px'],['op','Opacité des panneaux','','rg',50,100,2,v=>v+' %'],['acc','Couleur d’accent','','co'],['glass','Effet verre','','sw'],['top','Titre et scénarios','','sw'],['bar','Barre du temps','','sw'],['zoom','Boutons de zoom','','sw'],['msg','Messages et repères','','sw']]};
function rowsR(L,p,o){return L.map(([k,l,s,t='sw',a,b,c,f])=>{const id='g-'+p+k,v=o[k],h=`<span>${l}${s?`<small>${nb(s)}</small>`:''}</span>`;if(t==='sw')return`<label class="opt">${h}<input type="checkbox" class="sw" id="${id}"${(a===undefined?v:v===a)?' checked':''}></label>`;if(t==='co')return`<label class="opt">${h}<input type="color" id="${id}" value="${v}"></label>`;if(t==='se')return`<label class="opt">${h}<select id="${id}">${a.map(q=>`<option value="${q[0]}"${q[0]===v?' selected':''}>${q[1]}</option>`).join('')}</select></label>`;return`<label class="sl"><span>${l}<output id="${id}o">${f(v)}</output></span><input type="range" id="${id}" min="${a}" max="${b}" step="${c}" value="${v}">${s?`<small>${nb(s)}</small>`:''}</label>`}).join('')}
function bindR(L,p,o,after){for(const[k,,,t='sw',a,b,c,f]of L){const e=$('g-'+p+k);if(t==='rg'){e.oninput=()=>{$('g-'+p+k+'o').textContent=f(+e.value);if(p==='u'){o[k]=+e.value;applyCfg(1)}};e.onchange=()=>{o[k]=+e.value;after(k)}}else if(t==='co')e.oninput=()=>{o[k]=e.value;applyCfg(1)};else e.onchange=()=>{o[k]=t==='se'?+e.value:a===undefined?(e.checked?1:0):e.checked?a:b;after(k)}}}
function regl(){const P=Object.keys(PRS).find(k=>Object.keys(PRS[k]).every(q=>PRS[k][q]===cfg[q]));document.querySelectorAll('#qpre button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===P));document.querySelectorAll('#gdrag button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===cfg.drag));$('gauto').checked=!!cfg.auto;$('grot').checked=!!cfg.rot;
 $('gq').innerHTML=rowsR(RG.quali,'q',cfg);$('gm').innerHTML=rowsR(RG.mod,'m',cfg.mod);$('gu').innerHTML=rowsR(RG.ui,'u',cfg.ui);$('gmem').value=cfg.mem;$('gmemo').textContent=cfg.mem?cfg.mem+' Mo':'aucune';
 bindR(RG.quali,'q',cfg,()=>{aq=0;applyCfg()});bindR(RG.ui,'u',cfg.ui,()=>applyCfg());
 bindR(RG.mod,'m',cfg.mod,k=>{const on=cfg.mod[k];if(on)for(const d of mv.D){if(['gr','gw','rad'].includes(k))d.w.opt[k]=true;if(k==='vieil'||k==='pluie')d.w.opt.ev[k]=1}applyCfg(1);edited();laws();evs()});perf()}
document.querySelectorAll('#qpre button').forEach(b=>b.onclick=()=>{Object.assign(cfg,PRS[b.dataset.p]);aq=0;if(b.dataset.p==='eco')setView('2d');else if(cfg.view==='2d')setView('3d');applyCfg()});
document.querySelectorAll('#gdrag button').forEach(b=>b.onclick=()=>{cfg.drag=b.dataset.d;applyCfg()});
$('gauto').onchange=e=>{cfg.auto=e.target.checked?1:0;aq=0;applyCfg()};$('grot').onchange=e=>{cfg.rot=e.target.checked?1:0;saveCfg()};
$('gmem').oninput=e=>$('gmemo').textContent=+e.target.value?e.target.value+' Mo':'aucune';$('gmem').onchange=e=>{cfg.mem=+e.target.value;applyCfg()};
const allMod=v=>{for(const k in MODS)cfg.mod[k]=v;if(v)for(const d of mv.D){Object.assign(d.w.opt,{gr:true,gw:true,rad:true});d.w.opt.ev.vieil=1;d.w.opt.ev.pluie=1}applyCfg();edited();laws();evs()};
$('gonly').onclick=()=>{allMod(0);toast('Il ne reste que la gravité, les chocs et les marées.')};$('gall').onclick=()=>allMod(1);
$('gfree').onclick=()=>{for(const d of mv.D){d.kf=[];d.kb=0}past=[];hist=[];$('undo').disabled=true;trails.clear();perf();toast('Mémoire libérée : le passé enregistré et les annulations sont effacés.')};
$('gcine').onclick=()=>cine(true);$('gdef').onclick=()=>{const v=DEF.view;Object.assign(cfg,DEF,{mod:{...MODS},ui:{...DEF.ui}});aq=0;setView(v);allMod(1)};
regl();setView(cfg.view);
const UIS=[100,85,70,55];$('zui').onclick=()=>{const t=cfg.ui.txt,v=UIS.find(q=>q<t-1)??100;cfg.ui.txt=v;applyCfg();relay();toast('Interface à '+v+' %')};
for(const m of[SHORT,NARROW])m.addEventListener?.('change',()=>{relay();tabsMore()});
