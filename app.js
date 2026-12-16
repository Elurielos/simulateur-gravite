/* Fonction et non simple bloc : dans un bloc, le moteur de Safari (WebKit) empêche les fonctions de voir les const voisines. */
(function(){
const $=q=>document.getElementById(q),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cv=$('cv'),G2=cv.getContext('2d'),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
let g=G2;
/* ---------- formats ---------- */
const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹',sup=n=>String(n).replace(/-/,'⁻').replace(/\d/g,d=>SUP[d]);
function num(x,p=3){if(!isFinite(x))return'–';if(x===0)return'0';const a=Math.abs(x);
 if(a>=1e6||a<1e-3){const e=Math.floor(Math.log10(a)+1e-12),m=x/10**e;return m.toFixed(p-1).replace('.',',')+' × 10'+sup(e)}
 const e=Math.floor(Math.log10(a)),d=Math.max(0,p-1-e);return x.toLocaleString('fr-FR',{minimumFractionDigits:0,maximumFractionDigits:Math.min(d,8)})}
const LY=9.4607e15;
function fD(m,p=3){const a=Math.abs(m);return a<1e4?num(m,p)+' m':a<2e9?num(m/1e3,Math.max(p,4))+' km':a<2e4*AU?num(m/AU,p)+' UA':a<3e3*LY?num(m/LY,p)+' al':num(m/KPC,p)+' kpc'}
function fT(s,p=3){const a=Math.abs(s);return!isFinite(s)?'–':a===0?'0 s':a<1e-6?num(s*1e9,p)+' ns':a<1e-3?num(s*1e6,p)+' µs':a<1?num(s*1e3,p)+' ms':a<120?num(s,p)+' s':a<7200?num(s/60,p)+' min':a<2*DAY?num(s/3600,p)+' h':a<2*YR?num(s/DAY,p)+' jours':a<1e6*YR?num(s/YR,p)+' ans':a<1e9*YR?num(s/YR/1e6,p)+' Ma':num(s/YR/1e9,p)+' Ga'}
/* près de c, les 9 s'écrivent tous : arrondir à « 1 c » serait faux */
const vc=x=>{const b=Math.abs(x),s=x<0?'-':'';if(b<.995||b>=1.0000001)return num(x,3);const d=Math.min(15,Math.ceil(-Math.log10(Math.max(1-b,1e-15)))+1);return s+(Math.floor(b*10**d)/10**d).toFixed(d).replace('.',',')};
const fV=v=>Math.abs(v)>.02*C?vc(v/C)+' c':Math.abs(v)<100?num(v,3)+' m/s':num(v/1e3,3)+' km/s';
const pl=(x,a,b)=>num(x,3)+(x<2?' masse '+a:' masses '+(b||a+'s'));
const fM=m=>m<1e20?num(m,3)+' kg':m<.05*ME?pl(m/ML,'lunaire'):m<60*ME?pl(m/ME,'terrestre'):m<.07*MS?pl(m/MJ,'de Jupiter','de Jupiter'):pl(m/MS,'solaire');
const nb=t=>String(t??'').replace(/ ([:;!?»%])/g,'\u00a0$1').replace(/« /g,'«\u00a0');
function parse(t){const v=parseFloat(String(t).replace(/[\s  ]/g,'').replace(',','.').replace(/[×x*]10\^?/,'e').replace(/[−–]/g,'-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]/g,c=>c==='⁻'?'-':SUP.indexOf(c)));return v}
/* couleur d'un corps noir */
function bb(T){T=clamp(T,1000,40000)/100;const c=x=>Math.round(clamp(x,0,255));
 return`rgb(${c(T<=66?255:329.7*(T-60)**-.1332)},${c(T<=66?99.47*Math.log(T)-161.1:288.1*(T-60)**-.0755)},${c(T>=66?255:T<=19?0:138.5*Math.log(T-10)-305)})`}
const colOf=b=>b.nat==='etoile'?bb(tEff(b)):b.nat==='blanc'?'#ffffff':b.nat==='blanche'?'#dfe9ff':b.nat==='neutron'?'#b9ccff':b.nat==='trou'?'#000':b.col;

/* ---------- état ---------- */
/* w est l'univers affiché ; mv contient toutes les dimensions et les peuples ; dim est la dimension courante */
let mv=null,dim=null,past=[],jump=null,rev=false;
let w,sc,start,playing=true,sp0=1,speed=1,sel=null,frame=null,tab='astre',tpl=null,hist=[],cam={x:0,y:0,s:1},W=900,H=600,DPR=1,ratio=1,ghost=null,view0;
const SHOW={slow:1,grid:1,pred:1,trails:1,orb:1,names:1,vel:0,acc:0,field:0,lag:0,hill:0,roche:0,hab:0,bary:0,real:0,rel:0};
let show={...SHOW};
const trails=new Map(),trk=new Map();let plot=[],prim=[];
const B=id=>w.B.find(b=>b.id===id);
const cur=()=>B(sel);
/* Deux réglages séparés :
   follow = astre suivi par la caméra ; il reste au centre de l'écran, mais positions, vitesses et grille ne changent pas.
   frame = origine du repère : null = point fixe de l'espace, 'bary' = barycentre, sinon un astre */
let follow=null,off={x:0,y:0},lc=null,asOrigin=0;try{asOrigin=+(localStorage.getItem('gravite-origine')||0)}catch{}
function track(){const b=follow&&B(follow);if(!b){lc=null;return}const o=org(),x=b.x-o.x,y=b.y-o.y;
 /* un déplacement ou un zoom fait à la main décale la vue par rapport à l'astre suivi */
 if(lc){off.x+=cam.x-lc.x;off.y+=cam.y-lc.y}
 if(drag&&((drag.k==='grab'&&drag.id===follow)||(drag.k==='move'&&sel===follow))){off.x=cam.x-x;off.y=cam.y-y}else{cam.x=x+off.x;cam.y=y+off.y}
 lc={x:cam.x,y:cam.y}}
/* changer d'origine sans que l'image saute */
function setFrame(v){const a={...org()};frame=v;const b=org();cam.x+=a.x-b.x;cam.y+=a.y-b.y;lc=null;vkS=0;pk='';clearTrails();lists();addForm();if(tab==='astre')form();hud()}
const ZERO={x:0,y:0,vx:0,vy:0};
function org(){if(!frame)return ZERO;const f=B(frame);if(f)return f;const e=w.energy();return e.M?{x:e.x,y:e.y,vx:e.vx,vy:e.vy}:ZERO}
const orgName=()=>B(frame)?leN(B(frame).name):frame==='bary'?'le barycentre':'un point fixe de l’espace';
function clearTrails(){trails.clear();trk.clear();plot=[]}
function toast(t){if(!t)return;const p=document.createElement('p');p.textContent=nb(t);$('toasts').append(p);while($('toasts').children.length>3)$('toasts').firstChild.remove();setTimeout(()=>p.remove(),8000)}
function snap(){touched=1;for(const d of mv.D)rec1(d);stash();hist.push(mvSave());if(hist.length>30)hist.shift();$('undo').disabled=false}
/* après une modification : nouvelle référence d'énergie, et nouvelles conditions initiales si l'on est à t = 0 */
function edited(){w.sec=null;dim.why=undefined;dim.lim=0;w.rebase();trk.clear();plot=[];if(w.t===0)start=w.save()}
function undo(){const h=hist.pop();if(!h)return;mvLoad(h,1);$('undo').disabled=!hist.length}
/* ---------- temps négatif ----------
   Chaque dimension garde la trace de ses états (toutes les 0,9 s, et juste avant chaque événement ou geste).
   Quand le temps recule, les orbites sont recalculées à l'envers et les événements se défont au passage de ces traces. */
function rec1(d){if(!cfg.mem){d.kf=[];d.kb=0}const W=d.w,L=d.kf||(d.kf=[],d.kb=0,d.kf);const s=W.str(),m=d===dim&&mv.civs.length?JSON.stringify(mv.save()):null;L.push({t:W.t,s,m});d.kb=(d.kb||0)+s.length+(m?m.length:0);const mx=Math.max(1,cfg.mem*1e6)/mv.D.length;while(d.kb>mx&&L.length>(cfg.mem?3:1)){const r=L.splice(1,1)[0];d.kb-=r.s.length+(r.m?r.m.length:0)}}
function recall(d){const W=d.w,L=d.kf||[],eps=1e-12*Math.max(1,Math.abs(W.t));let k=null;while(L.length&&L[L.length-1].t>=W.t-eps){k=L.pop();d.kb-=k.s.length+(k.m?k.m.length:0)}
 if(k){const old=new Map(W.B.map(b=>[b.id,b.name])),op=W.opt;W.load(k.s);W.opt=op;W.flat=d.law.f?1:0;if(k.m){mv.load(JSON.parse(k.m));mv.fl=[]}
  if(d===dim){const now=new Set(W.B.map(b=>b.id)),back=W.B.filter(b=>!old.has(b.id)),gone=[...old].filter(q=>!now.has(q[0]));if(back.length)toast(back.length>3?back.length+' astres réapparaissent.':cap(back.map(b=>leN(b.name)).join(', '))+(back.length>1?' réapparaissent.':' réapparaît.'));else if(gone.length)toast(gone.length>3?gone.length+' astres n’existaient pas encore.':cap(gone.map(q=>leN(q[1])).join(', '))+(gone.length>1?' n’existaient pas encore.':' n’existait pas encore.'));
   if(back.length||gone.length){for(const i of trails.keys())if(!now.has(i))trails.delete(i);lists();if(tab==='astre')form()}}}
 return L.length?W.t-L[L.length-1].t:Infinity}
function stepBack(d,dt,ms){const W=d.w,me=d===dim,sp=me?speed:d.speed,want=dt*sp;if(!d.lim||tick%20===0)d.lim=W.nbMax();const room1=recall(d),T=Math.min(want,room1);let got;
 if(sp>d.lim&&!W.sec){if(d.why===undefined||tick%15===0)d.why=W.secWhy();if(d.why===null){W.secIn();if(me)trails.clear()}}else if(sp<=d.lim&&W.sec){W.secOut();if(me)clearTrails()}
 if(W.sec){W.secStep(-T,-Math.min(T,dt*d.lim/25*.22));got=T}else got=W.back(T,ms);
 W.devolve(got);if(W.stop){if(me){toast(W.stop);play(false)}W.stop=null}return T<want&&got>=T*.999?want:got}
function setRev(r){if(rev===r)return;rev=r;$('toasts').textContent='';for(const d of mv.D){d.w.h=0;d.w.slow=0;if(!r)rec1(d)}prevSp=0;clearTrails();pk='';if(w.log.length)w.log=w.log.filter(l=>l.t<=w.t);seen=w.log.length;$('rev').setAttribute('aria-pressed',r);$('rev').title=$('rev').ariaLabel=r?'Remettre le temps à l’endroit':'Inverser le temps';hud();if(r&&!playing)play(true)}

/* ---------- dimensions ---------- */
function stash(){if(dim)Object.assign(dim,{w,sc,start,speed,sp0,show,frame,follow,off:{...off},sel,cam:{...cam},view0})}
function enter(d,fx1){if(dim&&dim!==d){stash();dim.w.onStep=null}if(!d.cam)d.cam={x:0,y:0,s:1};dim=d;setLaw(d.law);UV[0][1]=C;({w,sc,start,sp0,show,frame,sel,view0}=d);cam={...d.cam};follow=d.follow||null;off={...(d.off||{x:0,y:0})};lc=null;w.onStep=onStep;applyMod();dim.why=undefined;dim.lim=0;prevSp=0;fx=[];vis.clear();vkS=0;pk='';seen=w.log.length;clearTrails();
 $('sp').max=smax();setSpeed(d.speed);if(fx1)jump={t:performance.now()};w.tape=()=>rec1(dim);for(const q of mv.D)q.w.tape=()=>rec1(q);everything()}
const smax=()=>isGal(w)||['gw','theia','tde'].includes(sc.id)?3:Math.max(3,Math.log10(1e9*YR/sp0)).toFixed(2);
function everything(){lists();form();laws();shows();pal();evs();addForm();dims();if(tab==='vie')vie();if(tab==='peu')peu(1);if(tab==='mes')mes(1);$('undo').disabled=!hist.length}
function newDim(W,S,o){/* avec d'autres lois, certaines orbites de départ n'existent pas : l'astre part alors au repos */for(const b of W.B){for(const k of['vx','vy','x','y','S'])if(!isFinite(b[k]))b[k]=0}return mv.add(W,{sc:S,sp0:S.sp,speed:S.sp,show:{...SHOW,...(S.show||{})},frame:null,sel:(W.B[0]||{}).id,cam:{x:0,y:0,s:1},view0:1,start:W.save(),...o})}
function mvSave(){return{v:2,cur:dim.id,m:mv.save(),D:mv.D.map(d=>({id:d.id,name:d.name,law:d.law,sc:d.sc.id,epoch:d.w.epoch,speed:d.speed,show:d.show,frame:d.frame,follow:d.follow||null,off:d.off,sel:d.sel,cam:d.cam,view0:d.view0,w:d.w.save()}))}}
function mvLoad(u,keep){const old=new Map(mv?mv.D.map(d=>[d.id,d]):[]),c=keep&&{...cam},ci=dim&&dim.id,m=new Multi();m.load(u.m);
 for(const q of u.D){const W=new World();W.load(q.w);W.epoch=q.epoch;const S=SC.find(z=>z.id===q.sc)||SC.find(z=>z.id==='vide');W.view=S.span;for(const b of W.B)if(b.col&&!/^#[0-9a-f]{3,8}$/i.test(b.col))b.col='#c9c2b8';if(!W.ref)W.rebase();W.mv=m;W.flat=q.law.f?1:0;
  m.D.push({id:q.id,name:String(q.name).slice(0,40),law:q.law,acc:0,w:W,sc:S,sp0:S.sp,speed:q.speed,show:{...SHOW,...q.show},frame:q.frame,follow:q.follow===undefined?(typeof q.frame==='number'?q.frame:null):q.follow,off:q.off,sel:q.sel,cam:q.cam,view0:q.view0,start:old.get(q.id)&&keep?old.get(q.id).start:W.save(),...(old.get(q.id)&&keep?(L=>({kf:L,kb:L.reduce((s,k)=>s+k.s.length+(k.m?k.m.length:0),0)}))((old.get(q.id).kf||[]).filter(k=>k.t<W.t)):{})})}
 for(const c of m.civs)if(!/^#[0-9a-f]{3,8}$/i.test(c.col))c.col='#ff8a65';
 mv=m;dim=null;const d=m.D.find(d=>d.id===(keep&&m.D.some(q=>q.id===ci)?ci:u.cur))||m.D[0];if(keep&&d.id===ci)d.cam=c;enter(d)}
function open(id){
 if(id.startsWith('u:')){openU(id.slice(2));return}hist=[];past=[];tpl=null;rev=false;$('rev').setAttribute('aria-pressed',false);$('toasts').textContent='';
 if(booted)lastSet(id);curU=null;touched=0;$('scn').value=id;setLaw(null);const r=build(id),S=r.s;mv=new Multi();const nm=n=>r.w.B.find(b=>b.name===n),d=newDim(r.w,S,{name:'Dimension d’origine',follow:S.fr?nm(S.fr).id:null,frame:S.fr&&asOrigin?nm(S.fr).id:null,sel:(nm(S.sel)||nm('Terre')||r.w.B[r.w.B.length>1?1:0]||{}).id});
 if(S.peu)mv.seedAll(r.w,S.peu);
 if(S.law2){const W=mv.twin(r.w),e=newDim(W,S,{name:'Univers jumeau, lumière lente',law:{g:1,c:S.law2.c||1,f:0}});const x=1.24*AU,y=1.24*AU,[a]=mv.portal(r.w,x,y,W,x,y,{R:1.2e9});const L=r.w.launch(a,{nat:'sonde',name:'Voyageur',D:10,rho:900,v:16e3,n:1,dt:46*DAY,th:.7,col:'#ffffff'});for(const q of r.w.B)delete q.tir;if(L[0])d.sel=L[0].id;r.w.rebase();e.start=W.save()}
 d.start=r.w.save();mv.sync();dim=null;enter(d);fit();addInit();addForm();note1();ratio=1;stash();for(const e of mv.D)if(e!==d){e.cam={...cam};e.view0=view0}
 play(!['roche','theia','trois','gw','tde','vide','rien'].includes(id));document.querySelectorAll('.tab').forEach(q=>q.scrollTop=0);if(S.tab)go(S.tab);else if(tab==='ajout'||tab==='dieu')go('astre')}
function note1(u){$('nt').textContent=u?'Cet univers est le vôtre.':nb(sc.t);$('nx').innerHTML=u?'':'<b>À essayer.</b> '+esc(nb(sc.x))}
/* vitesse du temps : le curseur est logarithmique, zéro = vitesse conseillée du scénario */
function setSpeed(v){speed=clamp(v,sp0*1e-3,sp0*10**+$('sp').max);$('sp').value=Math.log10(speed/sp0)}
function fit(){cam.x=cam.y=0;off={x:0,y:0};lc=null;cam.s=room()*.96/sc.span;view0=cam.s}
function play(p){playing=p;$('play').textContent=p?'Pause':'Lecture'}

/* ---------- suivi à chaque pas du calcul : traces, périodes, précession ---------- */
function frameAt(Y,H2,n){if(!frame)return[0,0,0,0];const i=w.B.findIndex(b=>b.id===frame);if(i>=0)return[Y[2*i],Y[2*i+1],Y[H2+2*i],Y[H2+2*i+1]];
 let M=0,x=0,y=0,a=0,b=0;for(let k=0;k<n;k++){const m=w.gm[k];M+=m;x+=m*Y[2*k];y+=m*Y[2*k+1];a+=m*Y[H2+2*k];b+=m*Y[H2+2*k+1]}return[x/M,y/M,a/M,b/M]}
function onStep(q,h){const Y=q.Y,H2=q.H,n=q.n,o=frameAt(Y,H2,n);
 for(let i=0;i<n;i++){const b=q.B[i],x=Y[2*i]-o[0],y=Y[2*i+1]-o[1],vx=Y[H2+2*i]-o[2],vy=Y[H2+2*i+1]-o[3];
  if(b.id!==frame&&show.trails){let t=trails.get(b.id);if(!t)trails.set(b.id,t={x:[x],y:[y],a:vx,b:vy});
   const l=t.x.length-1,cr=Math.abs(t.a*vy-t.b*vx),dt=t.a*vx+t.b*vy,d=Math.hypot(x-t.x[l],y-t.y[l]);
   if(cr>.05*Math.abs(dt)||dt<0||d>.05*Math.hypot(x,y)+30/cam.s){t.x.push(x);t.y.push(y);t.a=vx;t.b=vy;if(l>cfg.tr){const z=Math.ceil(cfg.tr/5)+Math.max(0,l-cfg.tr);t.x.splice(0,z);t.y.splice(0,z)}}}
  if(rev)continue;const j=prim[i];if(j===undefined||j<0||j>=n)continue;
  const dx=Y[2*i]-Y[2*j],dy=Y[2*i+1]-Y[2*j+1],ux=Y[H2+2*i]-Y[H2+2*j],uy=Y[H2+2*i+1]-Y[H2+2*j+1],mu=q.gm[i]+q.gm[j];
  let k=trk.get(b.id);const th=Math.atan2(dy,dx);if(!k||k.j!==q.B[j].id){trk.set(b.id,k={j:q.B[j].id,th,acc:0,t0:q.t,T:0,n:0,rv:null,w0:null,k:0,pw:0});continue}
  let d=th-k.th;d-=TAU*Math.round(d/TAU);k.th=th;k.acc+=d;if(Math.abs(k.acc)>=TAU){const ov=Math.abs(k.acc)-TAU,tt=q.t-(d?h*ov/Math.abs(d):0);k.T=tt-k.t0;k.t0=tt;k.acc=Math.sign(k.acc)*ov;k.n++}
  const rv=dx*ux+dy*uy;
  if(k.rv!==null&&k.rv<0&&rv>=0||k.om===undefined||rv<0){const e=elems(dx,dy,ux,uy,mu);
   if(k.rv!==null&&k.rv<0&&rv>=0&&e.e<1){const f=k.rv/(k.rv-rv),z=k.om+f*an(e.w-k.om);if(k.w0===null){k.w0=z;k.lw=z;k.pw=0;k.k=0;k.tp=q.t}else{k.pw+=an(z-k.lw);k.lw=z;k.k++;k.tq=q.t}}
   k.om=e.w}
  k.rv=rv}}
const an=x=>x-TAU*Math.round(x/TAU);

/* ---------- dessin ---------- */
/* place prise par les panneaux flottants : la scène se centre dans ce qui reste */
const ins={r:0,b:0},SHORT=matchMedia('(max-height:500px) and (orientation:landscape)'),NARROW=matchMedia('(max-width:860px) and (min-height:501px),(max-width:860px) and (orientation:portrait)');
const side=()=>($('note').open||nap.sheet)&&W-ins.r>800?376:0,CX=()=>(side()+W-ins.r)/2,CY=()=>(H-ins.b)/2,room=()=>Math.max(60,Math.min(W-ins.r-side(),(H-ins.b)*1.1));
const sx=x=>CX()+(x-cam.x)*cam.s,sy=y=>CY()-(y-cam.y)*cam.s;
/* position à l'écran, en 2D comme en 3D */
let nQ=null;const pj=(X,Y)=>nap.on&&nQ?nPt(nQ,(X-cam.x)*cam.s,(Y-cam.y)*cam.s,zAt(X,Y)):[sx(X),sy(Y),1];
/* quadrillage : pas rond, lisible à tout zoom */
function gStep(){const q=100/cam.s,[,u]=unitOf(q*3),m=q/u,p=10**Math.floor(Math.log10(m)),n=m/p;return(n>5?10:n>2?5:n>1?2:1)*p*u}
/*GPU*/
function pxR(b){const r=b.R*cam.s;if(show.real)return Math.max(r,.8);if(b.nat==='galaxie')return 5;const m={sonde:2.2,neutron:5,quark:5,trou:6,blanche:5,ver:9,blanc:7,negatif:7}[b.nat]||clamp(2.2+1.9*Math.log10(b.R/3e5),2.2,11);return Math.max(r,m)}
function arrow(x,y,dx,dy,c){const l=Math.hypot(dx,dy);if(l<3)return;g.strokeStyle=g.fillStyle=c;g.lineWidth=1.8;g.beginPath();g.moveTo(x,y);g.lineTo(x+dx,y+dy);g.stroke();const a=dx/l,b=dy/l;g.beginPath();g.moveTo(x+dx+a*5,y+dy+b*5);g.lineTo(x+dx-a*4-b*4,y+dy-b*4+a*4);g.lineTo(x+dx-a*4+b*4,y+dy-b*4-a*4);g.fill()}
function conic(e,fx,fy,col,al,wd){g.globalAlpha=al;g.strokeStyle=col;g.lineWidth=wd||1;g.beginPath();
 if(e.p<1e-5*e.r){const t=e.w+e.dir*e.nu;g.moveTo(sx(fx),sy(fy));g.lineTo(sx(fx+e.r*Math.cos(t)),sy(fy+e.r*Math.sin(t)));g.stroke();g.globalAlpha=1;return}const big=e.e<1?e.a*cam.s>8000:1,lmt=e.e<1?Math.PI:Math.acos(-1/e.e)-.02,p=e.p;let on=0;
 const pt=nu=>{const r=p/(1+e.e*Math.cos(nu)),t=e.w+e.dir*nu,X=sx(fx+r*Math.cos(t)),Y=sy(fy+r*Math.sin(t));if(!(Math.abs(X)<1e6&&Math.abs(Y)<1e6)){on=0;return}on?g.lineTo(X,Y):g.moveTo(X,Y);on=1};
 if(big){for(let i=-160;i<=160;i++){const u=i/160,nu=e.nu+u*u*u*Math.PI;if(e.e<1||Math.abs(nu)<lmt)pt(nu)}}
 else{const N=200,s=Math.sqrt(1-e.e*e.e);for(let i=0;i<=N;i++){const E=TAU*i/N;pt(2*Math.atan2(Math.sqrt(1+e.e)*Math.sin(E/2),Math.sqrt(1-e.e)*Math.cos(E/2)))}}
 g.stroke();g.globalAlpha=1}
function ring(x,y,r,c,dash,al=1){if(r<3||r>1e5)return;g.globalAlpha=al;g.strokeStyle=c;g.lineWidth=1.2;g.setLineDash(dash||[]);g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();g.setLineDash([]);g.globalAlpha=1}
function text(t,x,y,c,al){g.globalAlpha=al||1;g.fillStyle=c;g.fillText(t,x,y);g.globalAlpha=1}
/* points de Lagrange du couple (P,b), en unités de leur séparation */
function lagrange(P,b){const m=b.m/(P.m+b.m),f=x=>x-(1-m)*(x+m)/Math.abs(x+m)**3-m*(x-1+m)/Math.abs(x-1+m)**3,
 bis=(a,c)=>{let fa=f(a);for(let i=0;i<70;i++){const q=(a+c)/2,v=f(q);if(v*fa>0){a=q;fa=v}else c=q}return(a+c)/2};
 const L=[[bis(-m+1e-4,1-m-1e-6),0],[bis(1-m+1e-6,2.5),0],[bis(-2.5,-m-1e-4),0],[.5-m,Math.sqrt(.75)],[.5-m,-Math.sqrt(.75)]];
 const dx=b.x-P.x,dy=b.y-P.y,cx=P.x+dx*m,cy=P.y+dy*m;return L.map(([u,v])=>[cx+u*dx-v*dy,cy+u*dy+v*dx])}
function field(o){const c=W>900?9:7,nx=Math.ceil(W/c)+1,ny=Math.ceil(H/c)+1,V=new Float32Array(nx*ny),n=w.B,st=.22;
 const bx=n.map(b=>sx(b.x-o.x)),by=n.map(b=>sy(b.y-o.y)),bm=n.map(b=>b.m),be=n.map(b=>b.nat==='galaxie'?(b.R*cam.s)**2:1);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let v=0;for(let k=0;k<n.length;k++)v+=bm[k]/Math.sqrt((i*c-bx[k])**2+(j*c-by[k])**2+be[k]);V[j*nx+i]=Math.log(Math.abs(v)+1e-9)/st}
 g.strokeStyle='#7fb3cf';g.globalAlpha=.42;g.lineWidth=1;g.beginPath();
 for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const a=V[j*nx+i],b=V[j*nx+i+1],d=V[(j+1)*nx+i],e=V[(j+1)*nx+i+1],lo=Math.ceil(Math.min(a,b,d,e)),hi=Math.min(lo+4,Math.floor(Math.max(a,b,d,e)));
  for(let l=lo;l<=hi;l++){const p=[];const t=(u,v,x0,y0,x1,y1)=>{if((u<l)!==(v<l)){const f=(l-u)/(v-u);p.push((x0+(x1-x0)*f)*c,(y0+(y1-y0)*f)*c)}};
   t(a,b,i,j,i+1,j);t(b,e,i+1,j,i+1,j+1);t(d,e,i,j+1,i+1,j+1);t(a,d,i,j,i,j+1);for(let k=0;k+3<p.length;k+=4){g.moveTo(p[k],p[k+1]);g.lineTo(p[k+2],p[k+3])}}}
 g.stroke();g.globalAlpha=1}
/* ---------- objets théoriques, sphère de Dyson, planètes vues de près ---------- */
function exotic(b,x,y,r,now){const k=b.nat;if(k!=='ver'&&k!=='blanc'&&k!=='negatif')return false;const t=CALM?0:now/1000;
 if(k==='ver'){const o=b.lk&&B(b.lk),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,o?o.col:'#22313c');q.addColorStop(.55,'#0b1a26');q.addColorStop(1,b.col);g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
  g.strokeStyle=b.col;g.lineWidth=2;for(let i=0;i<3;i++){const a=t*(.5+.2*i)+i*2.1,R=r*(.45+.25*i);g.globalAlpha=.9-.2*i;g.beginPath();g.arc(x,y,R,a,a+3.6);g.stroke()}g.globalAlpha=1;ring(x,y,r+1,b.col)}
 else if(k==='blanc'){const R=r*5,q=g.createRadialGradient(x,y,r*.5,x,y,R);q.addColorStop(0,'rgba(255,255,255,.75)');q.addColorStop(1,'rgba(255,240,220,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,R,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
 else{const q=g.createRadialGradient(x,y,r*.4,x,y,r*3);q.addColorStop(0,'rgba(201,160,255,.5)');q.addColorStop(1,'rgba(201,160,255,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,r*3,0,TAU);g.fill();g.fillStyle='#1b1030';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.strokeStyle='#c9a0ff';g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,TAU);g.moveTo(x-r*.5,y);g.lineTo(x+r*.5,y);g.stroke()}
 return true}
let ps=77;const pr1=()=>(ps=ps*16807%2147483647)/2147483647;const PT=Array.from({length:760},()=>{const z=1-2*pr1();return[Math.sqrt(1-z*z),pr1()*TAU,z,.6+.8*pr1()]});
function dyson(b,x,y,r,now){const D=b.dy,R=Math.max(D.r*cam.s,r+5);if(R>4e4)return;const q=g.createRadialGradient(x,y,R*.5,x,y,R*1.5);q.addColorStop(0,'rgba(255,96,60,'+.34*D.f+')');q.addColorStop(.67,'rgba(255,96,60,'+.2*D.f+')');q.addColorStop(1,'rgba(255,96,60,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,R*1.5,0,TAU);g.fill();
 const n=Math.round((R<14?90:R<60?300:760)*Math.max(.04,D.f)),t=CALM?0:now/9000,z=R<40?1:1.8;g.fillStyle='#ffc9a3';for(let i=0;i<n;i++){const p=PT[i],a=p[1]+t*p[3];g.globalAlpha=p[2]>0?.95:.4;g.fillRect(x+R*p[0]*Math.cos(a)-z/2,y+R*p[0]*Math.sin(a)-z/2,z,z)}g.globalAlpha=1}
const BL=new Map(),vis=new Map();
function blobs(id){let L=BL.get(id);if(L)return L;let s=id*7919%2147483647||1;const R=()=>(s=s*16807%2147483647)/2147483647;L=Array.from({length:8},()=>{const n=9;return{a:R()*TAU,d:.2+.7*R(),s:.2+.26*R(),p:Array.from({length:n},()=>.65+.6*R())}});L.dots=Array.from({length:90},()=>[R()*TAU,Math.sqrt(R())*.95]);BL.set(id,L);return L}
/* vue depuis le pôle : océans, continents, végétation, glace, cratères, lumières de nuit */
function planet(b,x,y,r,light){if(r>6e3){g.fillStyle=b.col;g.beginPath();g.arc(x,y,Math.min(r,3e4),0,TAU);g.fill();return}
 const v=b.v,wet=v&&v.ms.eau,ice=v&&v.w>=.02&&b.hz<0,hot=v&&v.hot>2e4&&v.w>.001,st=v?v.st:0,L=blobs(b.id),A=vis.get(b.id)||0,c=Math.cos,s=Math.sin;g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();
 g.fillStyle=ice?'#dcebf2':hot?'#e8d9b2':wet?st>1?'#2f78b7':'#2c6a86':b.col;g.fillRect(x-r,y-r,2*r,2*r);
 const big=ice||!wet?1:v.w<.3?1.3:v.w<3?1:.45;g.fillStyle=ice?'#bcd5e2':hot?'#cdb987':wet?st>2?'#5f9b57':'#a98a60':'rgba(20,12,8,.22)';
 for(const q of L){g.beginPath();const n=q.p.length;for(let i=0;i<=n;i++){const t=TAU*i/n,k=q.s*big*q.p[i%n]*r,u=q.a+A,X=x+q.d*r*c(u)+k*c(t+u),Y=y-q.d*r*s(u)-k*s(t+u),t0=TAU*(i-.5)/n,k0=q.s*big*(q.p[(i+n-1)%n]+q.p[i%n])/1.9*r,X0=x+q.d*r*c(u)+k0*c(t0+u),Y0=y-q.d*r*s(u)-k0*s(t0+u);i?g.quadraticCurveTo(X0,Y0,X,Y):g.moveTo(X,Y)}g.fill()}
 if(wet&&!ice&&r>12){g.fillStyle='rgba(245,250,252,.92)';g.beginPath();g.arc(x,y,r*.15,0,TAU);g.fill();g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=r*.07;for(let i=0;i<5;i++){const u=A*.8+i*1.3;g.beginPath();g.arc(x,y,r*(.32+.14*i),u,u+.9+.2*i);g.stroke()}}
 if(v)for(const q of v.cr){const k=wet?Math.exp(-(w.t-q.t)/(3e8*YR)):1;if(k<.04)continue;const u=q.a+A,R=Math.max(1.2,q.s*r);g.globalAlpha=k;g.fillStyle='rgba(38,18,10,.6)';g.beginPath();g.arc(x+q.d*r*c(u),y-q.d*r*s(u),R,0,TAU);g.fill();g.strokeStyle='rgba(255,205,170,.7)';g.lineWidth=Math.max(1,R*.12);g.stroke();g.globalAlpha=1}
 if(light&&light!==b){const a=Math.atan2(-(light.y-b.y),light.x-b.x);g.fillStyle='rgba(3,10,17,.64)';g.beginPath();g.arc(x,y,r+1,a+Math.PI/2,a+Math.PI*1.5);g.fill();
  if(st===4&&v.P>1e12){const n=Math.min(90,8+26*Math.log10(v.P/1e12)),lx=c(a),ly=s(a),z=Math.max(1.2,r/46);g.fillStyle='#ffd58a';for(let i=0;i<n;i++){const q=L.dots[i],X=q[1]*c(q[0]+A),Y=-q[1]*s(q[0]+A);if(X*lx+Y*ly<-.05)g.fillRect(x+X*r-z/2,y+Y*r-z/2,z,z)}}}
 g.restore();if(wet||ice||hot){g.strokeStyle=ice?'rgba(220,240,255,.5)':hot?'rgba(255,220,150,.6)':'rgba(140,200,255,.55)';g.lineWidth=Math.max(1,r*.05);g.beginPath();g.arc(x,y,r+g.lineWidth/2,0,TAU);g.stroke()}
 if(st===4&&v.P>=4e12&&w.opt.ev.esp&&r>9){const n=Math.min(22,4+Math.round(5*Math.log10(v.P/4e12))),t=CALM?0:performance.now()/1000;g.fillStyle='#fff';for(let i=0;i<n;i++){const R=r*(1.14+.1*(i%4)),u=i*2.4+t*(.9-.12*(i%4));g.fillRect(x+R*c(u)-1,y+R*s(u)-1,2,2)}}}
/* vaisseaux entre la planète mère et ses colonies */
function ships(o,now){if(CALM)return;for(const b of w.B){const v=b.v;if(!v||v.st!==4||!v.col.length)continue;const H=w.host(b),s=H&&H.s;v.col.forEach((id,i)=>{const q=B(id);if(!q)return;for(let n=0;n<2;n++){const u=(now/7000+i*.37+n*.5)%1,k=n?1-u:u;let X,Y;
   if(s&&w.primary(q)!==b){const a=Math.atan2(b.y-s.y,b.x-s.x),R=Math.hypot(b.x-s.x,b.y-s.y),e=Math.atan2(q.y-s.y,q.x-s.x),Q=Math.hypot(q.x-s.x,q.y-s.y),t=a+an(e-a)*k,r=R*(Q/R)**k;X=s.x+r*Math.cos(t);Y=s.y+r*Math.sin(t)}else{X=b.x+(q.x-b.x)*k;Y=b.y+(q.y-b.y)*k}
   g.globalAlpha=Math.min(1,6*u*(1-u));g.fillStyle='#fff';{const z=pj(X-o.x,Y-o.y);g.fillRect(z[0]-1.2,z[1]-1.2,2.4,2.4)}}});g.globalAlpha=1}}
/* éclairs d'impact, de supernova, de passage */
let fx=[];
function flash(l){if(!['choc','nova','ver'].includes(l.k))return;let id=0,d=Infinity;for(const b of w.B){const q=Math.hypot(b.x-l.x,b.y-l.y);if(q<d){d=q;id=b.id}}fx.push({id,k:l.k,t:performance.now()})}
function flashes(o,now){fx=fx.filter(f=>now-f.t<(f.k==='nova'?2600:1300)&&(!f.id||B(f.id)));for(const f of fx){const b=f.id?B(f.id):{x:f.x,y:f.y,R:1e6,nat:'sonde'},[x,y]=pj(b.x-o.x,b.y-o.y),u=(now-f.t)/(f.k==='nova'?2600:1300),r=pxR(b),R=Math.min(r,400)+(f.k==='nova'?260:46)*Math.sqrt(u);g.globalAlpha=(1-u)*.9;g.strokeStyle=f.k==='ver'?'#8fd0ff':'#ffd9a8';g.lineWidth=3*(1-u)+1;g.beginPath();g.arc(x,y,R,0,TAU);g.stroke();if(u<.35&&!CALM){g.globalAlpha=(1-u/.35)*.8;g.fillStyle='#fff3df';g.beginPath();g.arc(x,y,Math.min(r,400)+5,0,TAU);g.fill()}g.globalAlpha=1}}
/* liens entre peuples : guerre, alliance, commerce ; fronts et capitales */
const ECOL={guerre:'#ff5a4d',alliance:'#9fe3c0',commerce:'#8fd0ff',treve:'#ffc46b',paix:'#6d8ea0',inconnu:'#3a5568'};
function seat(c){if(c.dead||c.wd!==dim.id)return null;if(c.gal)return c.cp&&c.cp.o===c.id?c.cp:null;return B(c.home)||null}
function diplo(o,now){const P=new Map();for(const c of mv.alive()){const q=seat(c);if(q)P.set(c.id,[...pj(q.x-o.x,q.y-o.y).slice(0,2),c])}if(P.size<1)return;
 for(const k in mv.rel){const R=mv.rel[k],a=P.get(R.a),b=P.get(R.b);if(!a||!b||!['guerre','alliance','commerce'].includes(R.s))continue;const wr=R.s==='guerre';g.strokeStyle=ECOL[R.s];g.globalAlpha=wr?.75:.5;g.lineWidth=wr?2:1.4;g.setLineDash(R.s==='commerce'?[2,6]:wr?[9,6]:[]);g.lineDashOffset=CALM?0:-now/(wr?40:90);const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=d*.12;g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(mx-(b[1]-a[1])/d*n,my+(b[0]-a[0])/d*n,b[0],b[1]);g.stroke()}
 g.setLineDash([]);g.lineDashOffset=0;g.globalAlpha=1;
 const pl=[];for(const[x,y0,c]of P.values())if(c.gal){const on=c.id===who;ring(x,y0,on?9:6,c.col);if(on)ring(x,y0,14,'#fff',[3,3]);const t=c.n,tw=g.measureText(t).width;let y=y0,X=x+tw+30>W?x-tw-22:x+11;for(let i=0;i<8&&pl.some(q=>Math.abs(q[1]-y)<21&&X<q[0]+q[2]+10&&q[0]<X+tw+10);i++)y+=21;pl.push([X,y,tw]);g.globalAlpha=.72;g.fillStyle='#06121c';g.fillRect(X,y-10,tw+8,20);g.globalAlpha=1;text(t,X+4,y,c.col)}
 const N=Date.now();for(const f of mv.fl){const u=(N-f.t)/700;if(u>1||f.d!==dim.id)continue;{const z=pj(f.q.x-o.x,f.q.y-o.y);ring(z[0],z[1],3.2+9*u,f.c,null,1-u)}}}
/* passage d'une dimension à l'autre */
function tunnel(now){const u=(now-jump.t)/(CALM?250:1100);if(u>=1){jump=null;return}const x=CX(),y=CY(),R=Math.hypot(W,H)*.62;g.globalAlpha=1-u;g.fillStyle='#06121c';g.fillRect(0,0,W,H);if(!CALM)for(let i=0;i<16;i++){const k=((i/16+u*1.4)%1)**2,r=R*k;g.globalAlpha=(1-u)*(.25+.75*k);g.strokeStyle=i%2?'#8fd0ff':'#ffb0d8';g.lineWidth=1+9*k;g.beginPath();g.ellipse(x,y,r,r*(.82+.1*Math.sin(i+u*5)),u*2+i*.2,0,TAU);g.stroke()}g.globalAlpha=1}
let stars=[],zr=0;
let handle=null;
function disc(b,x,y,r,light,now){const c=colOf(b);
  if(exotic(b,x,y,r,now))return;
  if(b.dy&&b.dy.f>.002)dyson(b,x,y,r,now);
  if(b.nat==='etoile'||b.nat==='blanche'||b.nat==='neutron'||b.nat==='quark'||b.nat==='galaxie'){const R=Math.min(r*(b.nat==='galaxie'?7:3.2),r+200),q=g.createRadialGradient(x,y,r*.6,x,y,R);q.addColorStop(0,c);q.addColorStop(1,'rgba(6,18,28,0)');g.globalAlpha=.4*(1-.8*(b.dy?b.dy.f:0));g.fillStyle=q;g.beginPath();g.arc(x,y,R,0,TAU);g.fill();g.globalAlpha=1}
  if(b.nat==='galaxie'&&!show.real){g.fillStyle='#fff';g.beginPath();g.arc(x,y,3.5,0,TAU);g.fill();return}
  const near1=(b.nat==='roche'||b.nat==='glace')&&r>7;
  if(near1)planet(b,x,y,r,light);else if(r<2e4){g.fillStyle=c;g.globalAlpha=1-.75*(b.dy?b.dy.f:0);g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.globalAlpha=1}
  if(b.nat==='trou'){g.strokeStyle='#ffe2c9';g.lineWidth=2;g.beginPath();g.arc(x,y,r+1.5,0,TAU);g.stroke()}
  else if(!near1&&light&&light!==b&&b.nat!=='etoile'&&b.nat!=='sonde'&&r>2.6&&r<4000){const a=Math.atan2(-(light.y-b.y),light.x-b.x);g.fillStyle='rgba(3,10,17,.62)';g.beginPath();g.arc(x,y,r,a+Math.PI/2,a+Math.PI*1.5);g.fill()}
  if(r>9&&r<4000&&!near1&&b.nat!=='trou'&&b.S){g.strokeStyle='rgba(3,10,17,.55)';g.lineWidth=2;g.beginPath();g.moveTo(x+r*.55*Math.cos(b.ang),y-r*.55*Math.sin(b.ang));g.lineTo(x+r*.95*Math.cos(b.ang),y-r*.95*Math.sin(b.ang));g.stroke()}}
let TR=null,LN=0;const LB=[];function topc(){const t=$('top').getBoundingClientRect(),k=$('sky').getBoundingClientRect();TR=t.width>0&&t.height>0?[t.left-k.left,t.top-k.top,t.right-k.left,t.bottom-k.top]:null}
function names(P,S,rl){const lab=[],L=P.sort((a,b)=>(b.b===S)-(a.b===S)||b.b.m-a.b.m);for(const{b,x,y,r}of L){if(x<-20||y<-20||x>W-ins.r+20||y>H-ins.b+20||(b.nat==='galaxie'&&mv.alive().some(c=>c.gal)))continue;const ry=rl&&relYear(b),nm=b.name+(b.v&&b.v.st===4?' · civilisation type '+num(kard(b.v.P),2):b.cby?' (colonie)':''),t2=ry?'année '+fT(ry.T)+', retard '+fT(ry.lag,2):'',h2=ry?9:0,tw=Math.max(g.measureText(nm).width,ry?(g.font='500 13px Figtree,system-ui,sans-serif',g.measureText(t2).width):0);g.font='500 14px Figtree,system-ui,sans-serif';let X=x+Math.min(r,400)+8;if(b===S&&handle&&Math.abs(handle.y-y)<15&&handle.x>X-12&&handle.x<X+tw+12)X=handle.x+14;const ko=X=>lab.some(q=>X<q[0]+q[2]+4&&q[0]<X+tw+4&&Math.abs(q[1]-y)<16+h2+q[3])||TR&&X<TR[2]&&X+tw>TR[0]&&y+8+h2>TR[1]&&y-8-h2<TR[3];if(ko(X)||X+tw>W-ins.r-8){X=x-Math.min(r,400)-8-tw;if(ko(X)||X<side()+4)continue}lab.push([X,y,tw,h2]);{const o=LB[LN]||(LB[LN]={n:'',x:0,y:0,w:0,h:0});LN++;o.n=nm;o.x=X;o.y=y-h2-8;o.w=tw;o.h=16+2*h2}if(nap.on){g.lineWidth=3.5;g.strokeStyle='rgba(6,18,28,.75)';g.strokeText(nm,X,y-h2)}text(nm,X,y-h2,'#e8f1f5',b===S||nap.on?1:.86);if(ry){g.font='500 13px Figtree,system-ui,sans-serif';if(nap.on)g.strokeText(t2,X,y+h2-1);text(t2,X,y+h2-1,'#ffcdb4',1);g.font='500 14px Figtree,system-ui,sans-serif'}}}
 /* astres : en relief par le GPU, sinon en disques ; un astre cache les lignes qui passent derrière lui */
function bodies(P,q,o,light,now,net){if(GX){g.globalCompositeOperation='destination-out';g.fillStyle='#000';for(const{b,x,y,r,hid}of P)if(!hid&&b.nat!=='galaxie'&&b.nat!=='sonde'&&x>-r&&y>-r&&x<W+r&&y<H+r){g.beginPath();g.arc(x,y,Math.min(r,3e4),0,TAU);g.fill()}g.globalCompositeOperation='source-over';gpuFrame(P,q,o,now,net)}
 for(const p of P){const{b,x,y,r}=p;if(x<-r*3||y<-r*3||x>W+r*3||y>H+r*3)continue;if(GX&&b.nat!=='galaxie'&&b.nat!=='sonde'){if(b.dy&&b.dy.f>.002)dyson(b,x,y,r,now);if(b.nat==='trou'&&r<9)ring(x,y,r+1.5,'#ffe2c9');sats(b,x,y,r);continue}if(p.hid){g.globalAlpha=.5;g.fillStyle=colOf(b)==='#000'?'#222':colOf(b);g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.globalAlpha=1}else disc(b,x,y,r,light,now)}}
function sats(b,x,y,r){const v=b.v;if(!v||v.st!==4||!(v.P>=4e12)||!w.opt.ev.esp||r<=9||r>6e3)return;const n=Math.min(22,4+Math.round(5*Math.log10(v.P/4e12))),t=CALM?0:performance.now()/1000,k=nap.on&&nQ?nQ.se:1;g.fillStyle='#fff';for(let i=0;i<n;i++){const R=r*(1.14+.1*(i%4)),u=i*2.4+t*(.9-.12*(i%4)),Y=-R*Math.sin(u);if(Y<0&&Math.hypot(R*Math.cos(u),Y*k)<r)continue;g.fillRect(x+R*Math.cos(u)-1,y+Y*k-1,2,2)}}
function draw(){LN=0;track();const o=org(),now=performance.now();g.setTransform(DPR,0,0,DPR,0,0);if(GX)g.clearRect(0,0,W,H);else{g.fillStyle='#06121c';g.fillRect(0,0,W,H)}
 if(!GX&&qo.bg)for(const s of stars){g.globalAlpha=s[2];g.fillStyle='#bcd6e4';g.fillRect(s[0]*W,s[1]*H,s[3],s[3])}g.globalAlpha=1;
 g.font='500 14px Figtree,system-ui,sans-serif';g.textBaseline='middle';g.textAlign='left';
 if(nap.on&&drawNap(now))return;
 const S=cur(),main=S&&w.primary(S)?S:w.B.filter(b=>w.primary(b)).sort((a,b)=>b.m-a.m)[0],MP=main&&w.primary(main);
 if(show.hab){let L=0,bs=null;for(const b of w.B)if(b.nat==='etoile'){L+=b.L;if(!bs||b.L>bs.L)bs=b}if(bs){const[zi,zo]=zone(tEff(bs)),q=AU*Math.sqrt(L/LS*LS/(SOL*4*Math.PI*AU*AU)),x=sx(bs.x-o.x),y=sy(bs.y-o.y),a=q/Math.sqrt(zi)*cam.s,b=q/Math.sqrt(zo)*cam.s;if(b>4&&a<1e5){g.fillStyle='rgba(159,227,192,.13)';g.beginPath();g.arc(x,y,b,0,TAU);g.arc(x,y,a,0,TAU,true);g.fill();const ty=y-(a+b)/2;if(b-a>18)text('Zone habitable',x-46,ty,'#9fe3c0')}}}
 if(show.grid)grid(o);
 if(show.field&&w.B.length)field(o);
 if(show.orb)for(const b of w.B){if(b.nat==='galaxie'||(b===S&&!playing&&show.pred))continue;const e=w.orbit(b);if(!e||!isFinite(e.p))continue;conic(e,e.c.x-o.x,e.c.y-o.y,b.nat==='trou'?'#9dbccb':colOf(b),b===S?.75:.3,b===S?1.5:1)}
 if(show.trails){g.lineWidth=1.6;g.lineJoin='round';for(const b of w.B){const t=trails.get(b.id);if(!t||t.x.length<2)continue;g.strokeStyle=b.nat==='trou'?'#c9dbe4':colOf(b);const n=t.x.length,K=6;
  for(let k=0;k<K;k++){const a=Math.floor(k*n/K),z=Math.min(n-1,Math.floor((k+1)*n/K));if(z<=a)continue;g.globalAlpha=.12+.6*((k+1)/K)**1.5;g.beginPath();g.moveTo(sx(t.x[a]),sy(t.y[a]));for(let i=a+1;i<=z;i++)g.lineTo(sx(t.x[i]),sy(t.y[i]));if(k===K-1)g.lineTo(sx(b.x-o.x),sy(b.y-o.y));g.stroke()}}g.globalAlpha=1}
 /* particules ; une étoile de galaxie prend la couleur du peuple qui la tient */
 const CV=new Map(mv.civs.map(c=>[c.id,c])),terr=w.Q.some(q=>q.o);if(terr){const R=clamp(.95*KPC*cam.s,2,60);g.globalAlpha=.13;for(const c of mv.alive()){g.fillStyle=c.col;g.beginPath();for(const q of w.Q)if(q.o===c.id){const x=sx(q.x-o.x),y=sy(q.y-o.y);if(x<-R||y<-R||x>W+R||y>H+R)continue;g.moveTo(x+R,y);g.arc(x,y,R,0,TAU)}g.fill()}}
 const z0=w.Q.length>900?1.4:2;let lc=null;if(!GX)for(const q of w.Q){const x=sx(q.x-o.x),y=sy(q.y-o.y);if(x<0||y<0||x>W||y>H)continue;const cq=q.o&&CV.get(q.o),z=cq?2.6:z0,cl=cq?cq.col:q.ru?'#5a4640':q.col;if(cl!==lc)g.fillStyle=lc=cl;g.globalAlpha=q.dust?clamp((q.die-w.t)/(q.die-w.t+1)*.5,0,.5):.85;g.fillRect(x-z/2,y-z/2,z,z)}g.globalAlpha=1;
 if(show.hill)for(const b of w.B){const e=w.orbit(b);if(!e||e.e>=1||b.nat==='sonde'||b.nat==='galaxie')continue;const r=e.a*(1-e.e)*Math.cbrt(b.m/(3*e.c.m));ring(sx(b.x-o.x),sy(b.y-o.y),r*cam.s,'#9fe3c0',[4,5],.8);if(b===main&&r*cam.s>22)text('Hill',sx(b.x-o.x)+r*cam.s*.72+4,sy(b.y-o.y)-r*cam.s*.72-4,'#9fe3c0')}
 if(show.roche&&MP){const r=w.rocheR(main,MP)*cam.s,x=sx(MP.x-o.x),y=sy(MP.y-o.y);ring(x,y,r,'#ff7657',[7,5]);if(r>14)text('Roche pour '+main.name,x-50,y+r+13,'#ff9c84')}
 /* astres */
 const light=w.B.filter(b=>b.nat==='etoile').sort((a,b)=>b.L-a.L)[0],lab=[],P=w.B.map(b=>({b,x:sx(b.x-o.x),y:sy(b.y-o.y),r:pxR(b)})).sort((a,b)=>b.r-a.r);
 bodies(P,null,o,light,now,0);
 ships(o,now);flashes(o,now);diplo(o,now);
 if(show.lag&&MP){lagrange(MP,main).forEach((l,i)=>{const x=sx(l[0]-o.x),y=sy(l[1]-o.y);g.strokeStyle='#ffe9b8';g.lineWidth=1.6;g.beginPath();g.moveTo(x-5,y);g.lineTo(x+5,y);g.moveTo(x,y-5);g.lineTo(x,y+5);g.stroke();if(Math.hypot(main.x-MP.x,main.y-MP.y)*cam.s>60&&(i>1||Math.hypot(x-sx(main.x-o.x),y-sy(main.y-o.y))>16))text('L'+(i+1),x+7,y-9,'#ffe9b8')})}
 if(show.bary){const e=w.energy(),x=sx(e.x-o.x),y=sy(e.y-o.y);ring(x,y,7,'#fff');g.fillStyle='#fff';g.fillRect(x-1,y-1,2,2);text('Barycentre',x+12,y+12,'#fff',.9)}
 /* vecteurs */
 handle=null;const k=vk();
 if(show.vel)for(const b of w.B)if(b!==S||playing)arrow(sx(b.x-o.x),sy(b.y-o.y),(b.vx-o.vx)*k,-(b.vy-o.vy)*k,'#9fe3c0');
 if(S&&!playing&&S.id!==frame)handle=grip(S,o,'#9fe3c0');
 if(show.acc){const A=acc(),m=Math.max(...A.map(a=>Math.hypot(a[0],a[1])),1e-300);w.B.forEach((b,i)=>{const l=Math.hypot(A[i][0],A[i][1])||1,k=70*(l/m)**.3/l;arrow(sx(b.x-o.x),sy(b.y-o.y),A[i][0]*k,-A[i][1]*k,'#ffc46b')})}
 /* sélection et noms */
 if(S){const p=P.find(q=>q.b===S);ring(p.x,p.y,p.r+6,'#ff7657')}
 if(show.names)names(P,S,show.rel);

 if(S&&!playing&&show.pred&&!ghost)path(predict(S),o);
 if(drag&&(drag.k==='vel'||drag.k==='move')&&S)info(S,sx(S.x-o.x),sy(S.y-o.y));
 if(tab==='ajout'){if(ghost)drawGhost(ghostBody(ghost),o,1);else if(add.on){orbAdd();drawGhost(draft(add.x,add.y,add.vx,add.vy),o)}}
 if(tab==='dieu')aim(o,now);
 if(jump)tunnel(now)}
/* échelle des flèches : la plus rapide mesure environ 80 px ; l'échelle ne change que si elle devient illisible */
let vkFix=0,vkS=0;function vk(){if(vkFix)return vkFix;const o=org();let m=0;for(const b of w.B)m=Math.max(m,Math.hypot(b.vx-o.vx,b.vy-o.vy));
 if(m>0){if(!(vkS&&m*vkS>30&&m*vkS<300))vkS=80/m}
 else if(!vkS)vkS=80/Math.sqrt(G*Math.max(tpl!==null?TPL[tpl][2]:0,...w.B.map(b=>b.m),ME)/(.25*sc.span));
 return vkS}
/* la flèche part du bord de l'astre ; à vitesse nulle, la poignée reste à côté de lui */
const gap=b=>Math.min(pxR(b),200)+16;
function grip(b,o,c){const bx=b.x-o.x,by=b.y-o.y,vx=b.vx-o.vx,vy=b.vy-o.vy,v=Math.hypot(vx,vy),k=vk(),u=v?vx/v:1,s=v?vy/v:0,d=gap(b)+v*k,at=t=>pj(bx+u*t/cam.s,by+s*t/cam.s),A=at(Math.min(pxR(b),200)),E=at(Math.max(0,d-6)),[X,Y]=at(d);
 g.strokeStyle=c;g.lineWidth=2;if(v*k<3)g.setLineDash([3,4]);g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(E[0],E[1]);g.stroke();g.setLineDash([]);
 g.beginPath();g.arc(X,Y,7,0,TAU);if(v*k<3){g.fillStyle='#06121c';g.fill();g.stroke()}else{g.fillStyle=c;g.fill()}return{x:X,y:Y}}
function pull(b,o,X,Y){const[gx,gy]=at2(X,Y),dx=(gx-b.x+o.x)*cam.s,dy=(gy-b.y+o.y)*cam.s,d=Math.hypot(dx,dy),l=Math.min(Math.max(0,d-gap(b))/vk(),.99*C);return d?[l*dx/d,l*dy/d]:[0,0]}

/* ---------- repère gradué ---------- */
let gl=null,gf=1;
function unitOf(m){return m<1e4?['m',1]:m<2e9?['km',1e3]:m<2e4*AU?['UA',AU]:m<3e3*LY?['al',LY]:['kpc',KPC]}
function grid(o){const q=100/cam.s,[un,u]=unitOf(q*3),m=q/u,p=10**Math.floor(Math.log10(m)),n=m/p,st=(n>5?10:n>2?5:n>1?2:1)*p,s=st*u*cam.s;
 const x0=sx(0),y0=sy(0),dec=Math.max(0,-Math.floor(Math.log10(st)+1e-9)),f=i=>(i*st).toLocaleString('fr-FR',{maximumFractionDigits:Math.min(dec,12)});
 const i0=Math.ceil(-x0/s),i1=Math.floor((W-x0)/s),j0=Math.ceil((y0-H)/s),j1=Math.floor(y0/s);if(!(i1-i0<90&&j1-j0<90))return;
 const mv1=gl&&gl.s===cam.s?Math.hypot(cam.x-gl.x,cam.y-gl.y)*cam.s/s:0;gl={x:cam.x,y:cam.y,s:cam.s};gf=mv1>.3?0:Math.min(1,gf+.06);if(gf<.02)return;
 g.strokeStyle='#8fb4c8';g.lineWidth=1;g.globalAlpha=.2*gf;g.beginPath();for(let i=i0;i<=i1;i++){const x=Math.round(x0+i*s)+.5;g.moveTo(x,0);g.lineTo(x,H)}for(let j=j0;j<=j1;j++){const y=Math.round(y0-j*s)+.5;g.moveTo(0,y);g.lineTo(W,y)}g.stroke();
 g.globalAlpha=.4*gf;g.beginPath();if(x0>=0&&x0<=W){g.moveTo(x0,0);g.lineTo(x0,H)}if(y0>=0&&y0<=H){g.moveTo(0,y0);g.lineTo(W,y0)}g.stroke();
 const L=side(),WR=W-ins.r,HB=H-ins.b,top=W>700?8:108,ly=clamp(y0+13,top+6,HB-52),lx=clamp(x0+6,L+10,WR-120),old=g.font;g.font='13px Figtree,system-ui,sans-serif';
 for(let i=i0;i<=i1;i++){const x=x0+i*s;if(i&&x>L+16&&x<WR-70)text(f(i),x+4,ly,'#b5cfdc',.75)}
 for(let j=j0;j<=j1;j++){const y=y0-j*s;if(j&&y>top+20&&y<HB-60)text(f(j),lx,y-8,'#b5cfdc',.75)}
 if(x0>L&&x0<WR&&y0>top&&y0<HB)text('0',x0+5,y0+13,'#b5cfdc',.75);
 text('x ('+un+')',WR-58,clamp(y0-11,top+6,HB-180),'#e8f1f5',.9);text('y ('+un+')',lx,top+6+(W>700&&$('chips').dataset.h?$('chips').offsetHeight+8:0),'#e8f1f5',.9);g.font=old}

/* ---------- trajectoire prévue : même moteur, avec les corps qui comptent ici ---------- */
let pk='',pr=null;
function predict(b){const sg=rev?-1:1,key=[rev,b.id,b.x,b.y,b.vx,b.vy,b.m,b.R,w.t,frame,w.B.length,w.opt.gr,w.B.reduce((s,q)=>s+q.m+q.x+q.vx,0)].join();if(key===pk)return pr;if(playing&&pr&&tick%6)return pr;pk=key;
 const oth=w.B.filter(q=>q!==b),o=org(),F=B(frame),set=new Set(),P=near(b),add1=q=>{if(q&&q!==b)set.add(q)};
 add1(P);add1(F);if(F&&F!==b)add1(w.primary(F));oth.slice().sort((p,q)=>q.m/((q.x-b.x)**2+(q.y-b.y)**2)-p.m/((p.x-b.x)**2+(p.y-b.y)**2)).slice(0,4).forEach(add1);
 const L=[...set],z=new World();z.tol=1e-8;z.flat=w.flat;z.opt={gr:w.opt.gr&&[b,...L].some(q=>['trou','neutron'].includes(q.nat)),gw:false,coll:false,roche:false,rad:false};z.B=[b,...L].map(q=>({...q,vx:sg*q.vx,vy:sg*q.vy}));
 const fi=F?F===b?0:L.indexOf(F)+1:-1,vr=Math.hypot(b.vx-o.vx,b.vy-o.vy),view=W/cam.s;let hz=0,e=null;
 if(P&&!w.flat){e=elems(b.x-P.x,b.y-P.y,b.vx-P.vx,b.vy-P.vy,G*(P.m+b.m));hz=e.a>0?1.02*TAU*Math.sqrt(e.a**3/e.mu):0}
 if(!hz)hz=2.5*view/(Math.max(vr,P?Math.sqrt(G*P.m/view):0)||1);
 const R=pr={pts:[],end:null,e,P,ct:P?w.contact(b,P):0};let hit=0;
 const rec=(Y,H2,t)=>{const c=fi>=0?[Y[2*fi],Y[2*fi+1],Y[H2+2*fi],Y[H2+2*fi+1]]:[o.x+sg*o.vx*t,o.y+sg*o.vy*t,sg*o.vx,sg*o.vy];R.pts.push([Y[0]-c[0],Y[1]-c[1],Y[H2]-c[2],Y[H2+1]-c[3],t])};
 if(!L.length||!(hz<Infinity)){R.pts.push([b.x-o.x,b.y-o.y,sg*(b.vx-o.vx),sg*(b.vy-o.vy),0],[b.x-o.x+sg*(b.vx-o.vx)*hz,b.y-o.y+sg*(b.vy-o.vy)*hz,sg*(b.vx-o.vx),sg*(b.vy-o.vy),hz]);return R}
 z.onStep=q=>{const Y=q.Y,H2=q.H;rec(Y,H2,q.t);for(let j=1;j<q.n&&!hit;j++){const k=q.B[j],dx=Y[0]-Y[2*j],dy=Y[1]-Y[2*j+1],d=Math.hypot(dx,dy);if(k.nat==='galaxie'||b.nat==='galaxie')continue;const ct=w.contact(b,k);
   if(d<ct)hit=1,R.end={k:'choc',n:k.name,t:q.t};
   else{const[s,M]=b.m<k.m?[b,k]:[k,b];if(d<w.rocheR(s,M)){const r=elems(dx,dy,Y[H2]-Y[H2+2*j],Y[H2+1]-Y[H2+2*j+1],G*(b.m+k.m));if(r.p/(1+r.e)>ct&&d<w.rocheR(s,M,r.e))hit=1,R.end={k:'roche',n:M.name,s:s.name,t:q.t}}}}
  if(hit||R.pts.length>3000)throw R};
 z.pack();rec(z.Y,z.H,0);try{z.advance(hz,drag||ghost||playing?12:30)}catch(x){if(x!==R)throw x}
 return R}
/* corps central d'un astre, qu'il soit déjà placé ou non */
function inW(b,f){if(w.B.includes(b))return f();w.B.push(b);try{return f()}finally{w.B.pop()}}
const near=b=>inW(b,()=>w.primary(b));
function path(R,o){const P=R.pts;if(P.length<2)return;if(nap.on){nLine(nQ,P,'#ff7657',.95,1.8,[7,5]);if(R.end){const p=P[P.length-1],[X,Y]=pj(p[0],p[1]);g.strokeStyle='#ff7657';g.lineWidth=2.4;g.beginPath();g.moveTo(X-6,Y-6);g.lineTo(X+6,Y+6);g.moveTo(X+6,Y-6);g.lineTo(X-6,Y+6);g.stroke()}return}g.strokeStyle='#ff7657';g.lineWidth=1.7;g.setLineDash([7,5]);g.beginPath();let on=0;
 for(let i=0;i<P.length;i++){const p=P[i],X=sx(p[0]),Y=sy(p[1]);if(!(Math.abs(X)<3e5&&Math.abs(Y)<3e5)){on=0;continue}
  if(!on){g.moveTo(X,Y);on=1}else{const q=P[i-1],h=(p[4]-q[4])/3*cam.s;g.bezierCurveTo(sx(q[0])+q[2]*h,sy(q[1])-q[3]*h,X-p[2]*h,Y+p[3]*h,X,Y)}}
 g.stroke();g.setLineDash([]);if(R.end){const p=P[P.length-1],X=sx(p[0]),Y=sy(p[1]);g.lineWidth=2.4;g.beginPath();g.moveTo(X-6,Y-6);g.lineTo(X+6,Y+6);g.moveTo(X+6,Y-6);g.lineTo(X-6,Y+6);g.stroke()}}
const fate=R=>rev?'temps inversé : le tracé montre le passé':R.end?(R.end.k==='choc'?'impact avec '+leN(R.end.n):'dislocation par les marées '+deN(R.end.n))+' dans '+fT(R.end.t):w.flat?'orbite en rosace : la gravité en 1/r ne laisse rien s’échapper':!R.e?(w.B.length?'aucun corps plus massif pour l’attirer':'aucune masse alentour'):R.e.a>0&&R.e.a*(1-R.e.e)<R.ct?'impact avec '+leN(R.P.name)+' à venir':R.e.e<1?(R.e.e<.01?'orbite presque circulaire':'ellipse, e = '+num(R.e.e,2))+' autour '+deN(R.P.name)+', T = '+fT(TAU*Math.sqrt(R.e.a**3/R.e.mu)):'trajectoire ouverte, s’éloigne '+deN(R.P.name);
function info(b,X,Y){const o=org(),x=b.x-o.x,y=b.y-o.y,vx=b.vx-o.vx,vy=b.vy-o.vy,v=Math.hypot(vx,vy);
 const l=['x = '+fD(x,4)+'   y = '+fD(y,4),v?'vx = '+fV(vx)+'   vy = '+fV(vy):'au repos',...(v?['v = '+fV(v)+', direction '+num(Math.atan2(vy,vx)/DEG,3)+'°']:[]),cap(fate(predict(b)))];
 const tw=Math.max(...l.map(t=>g.measureText(t).width)),h=l.length*19+12,bx=clamp(X+20,8,Math.max(8,W-ins.r-tw-74)),by=clamp(Y+26,8,H-ins.b-h-8);g.fillStyle='rgba(13,37,54,.95)';g.beginPath();g.roundRect(bx,by,tw+18,h,6);g.fill();l.forEach((t,i)=>text(t,bx+9,by+16+i*19,'#e8f1f5'))}
function acc(){w.pack();const D=new Float64Array(w.Y.length);w.f(w.Y,D);return w.B.map((b,i)=>[D[w.H+2*i],D[w.H+2*i+1]])}

/* ---------- ajout d'un astre ---------- */
let add={x:0,y:0,vx:0,vy:0,on:0,mode:'repos',ux:AU,uv:1e3,cm:'xy',o:{P:0,a:AU,e:0,w:0,nu:0,dir:1}};
let proto=null,ptpl=-1;
function setTpl(i,keep){tpl=i;if(!(keep&&proto&&ptpl===i)){const t=TPL[i];proto=mk(t[0],t[1],t[2],t[3]||{});UID--;proto.id=-1;ptpl=i;for(const k in units)if(k.endsWith('-1'))delete units[k];if(isPl(proto))life(proto)}protoForm()}
/* tous les réglages de l'astre, avant de le placer */
let prow=[];const PREP={p:'q',snap(){add.on=1},edited(){},act(b,f){add.on=1;const m=f();if(m)toast(m);pfill(1)},refresh(f){pfill(f)},recheck(){if(proto&&$('pfm').dataset.n!==proto.nat)protoForm()}};
function pfill(f){if(proto){fill(prow,proto,'q',f);facts()}}
let stp=1;
/* trois étapes : modèle, réglages, position ; l'aperçu reste visible */
function step3(n){stp=n;$('t-ajout').dataset.st=n;document.querySelectorAll('#stps button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===n));for(const i of[1,2,3])$('st'+i).hidden=i!==n;$('anext').hidden=n===3;$('anext').textContent=n===1?'Régler':'Positionner';$('t-ajout').scrollTop=0;if(n===3)add.on=1;facts()}
document.querySelectorAll('#stps button').forEach(b=>b.onclick=()=>step3(+b.dataset.s));$('anext').onclick=()=>step3(stp+1);
function face(now){const b=proto;if(!b)return;const c=$('pcv'),z=84;if(c.width!==z*DPR){c.width=c.height=z*DPR}const x=c.getContext('2d');x.setTransform(DPR,0,0,DPR,0,0);x.clearRect(0,0,z,z);g=x;try{const r=['etoile','blanche','neutron','quark','blanc','negatif','galaxie'].includes(b.nat)?b.nat==='blanc'?9:13:clamp(20+3.4*Math.log10(b.R/6.4e6),9,33);if(GX&&b.nat!=='galaxie'&&b.nat!=='sonde')gpuFace(b,b.nat==='trou'||b.nat==='blanc'?10:r,z,x,now);else disc({...b,id:7,x:0,y:0,ang:0},z/2,z/2,r,{x:-1,y:1},now)}finally{g=G2}}
/* ce que deviendra l'astre à l'endroit choisi, avant de le poser */
function facts(){const b=proto;if(!b)return;if(stp===3&&add.cm==='orb')orbAdd();$('pti').textContent=b.name;$('psu').textContent=NAT[b.nat].n+', '+(b.m<0?'− ':'')+fM(Math.abs(b.m));const d=[],q=draft(add.x,add.y,add.vx,add.vy),solid=['roche','glace','gaz'].includes(b.nat);
 if(stp<3){if(!['trou','blanc','ver','negatif','galaxie','sonde'].includes(b.nat))d.push(['Gravité en surface',num(G*b.m/b.R**2,3)+' m/s²'],['Vitesse de libération',fV(Math.sqrt(2*G*b.m/b.R))]);if(b.nat==='etoile')d.push(['Température de surface',num(tEff(b),3)+' K']);if(b.nat==='trou')d.push(['Horizon (rayon)',fD(b.R)]);if(b.m>0&&b.nat!=='galaxie'&&b.nat!=='ver'&&b.nat!=='sonde'&&!['trou','blanc'].includes(b.nat))d.push(['Horloge posée dessus','retarde de '+slowT(G*b.m/(b.R*C2))])}
 else{if(solid){const T=w.tEq(q);if(T>0)d.push(['Température d’équilibre',num(T-273.15,3)+' °C'])}const y=inW(q,()=>relYear(q));if(y)d.push(['Son année',fT(y.T,4)],['Retard de son horloge',fT(y.lag,3)+' par année']);else d.push(['Son année','pas d’orbite fermée ici']);d.push(['Devenir',cap(fate(predict(q)))])}
 const h=d.map(q=>`<div><dt>${esc(q[0])}</dt><dd>${esc(q[1])}</dd></div>`).join('');if($('pfa').dataset.h!==h){$('pfa').dataset.h=h;$('pfa').innerHTML=h}}
/* modèles gardés par la personne */
const MK='gravite-modeles';function mods(){try{const L=JSON.parse(localStorage.getItem(MK)||'[]');return Array.isArray(L)?L.filter(b=>b&&NAT[b.nat]&&Number.isFinite(b.m)&&Number.isFinite(b.R)&&typeof b.name==='string'):[]}catch{return[]}}
function useB(b){const c=JSON.parse(JSON.stringify(b));for(const k of['lk','dim','tir','lag','dy','cby','evt'])delete c[k];c.id=-1;c.col=/^#[0-9a-f]{6}$/i.test(c.col)?c.col:'#c9c2b8';if(c.v){c.v.cid=0;c.v.col=[];c.v.cr=c.v.cr||[]}proto=c;let i=TPL.findIndex(t=>t[1]===c.nat);ptpl=tpl=i<0?4:i;for(const k in units)if(k.endsWith('-1'))delete units[k];protoForm();add.on=1;pal()}
function modl(){const L=mods();$('mine').hidden=!L.length;$('pmi').innerHTML=L.map((b,i)=>`<button data-k="${i}"><i style="width:12px;height:12px;background:${esc(colOf({...b,col:/^#[0-9a-f]{6}$/i.test(b.col)?b.col:'#c9c2b8'}))}"></i><span>${esc(b.name)}</span></button><button class="rmm" data-x="${i}" aria-label="Retirer ${esc(b.name)}">Retirer</button>`).join('');
 $('pmi').querySelectorAll('[data-k]').forEach(q=>q.onclick=()=>{useB(mods()[+q.dataset.k]);step3(2)});$('pmi').querySelectorAll('[data-x]').forEach(q=>q.onclick=()=>{const L=mods();L.splice(+q.dataset.x,1);try{localStorage.setItem(MK,JSON.stringify(L))}catch{}modl()})}
$('pkeep').onclick=()=>{const L=mods().filter(b=>b.name!==proto.name);L.unshift(proto);try{localStorage.setItem(MK,JSON.stringify(L.slice(0,24)));toast('« '+proto.name+' » est gardé dans vos modèles, dans ce navigateur.')}catch{toast('Ce navigateur refuse l’enregistrement.')}modl()};
$('prst').onclick=()=>{setTpl(ptpl);add.on=1};
$('dup').onclick=()=>{const b=cur();if(!b)return;if(b.nat==='ver'||b.nat==='galaxie'){toast('Cet objet ne peut pas servir de modèle.');return}go('ajout');useB(b);step3(2)};
function protoForm(){const b=proto,F=$('pfm');if(!b){F.innerHTML='';return}if(b.nat==='trou'||b.nat==='blanc')b.R=rOf(b.nat,b.m);const fixed=b.nat==='galaxie'||b.nat==='ver',pl=isPl(b);F.dataset.n=b.nat;prow=ROWS.filter(r=>!r.if||r.if(b));const v=pl&&life(b);
 F.innerHTML=`<div class="two"><label>Nom<input type="text" id="qnm" maxlength="30"></label><label>Nature<select id="qnat"${fixed?' disabled':''}>${Object.entries(NAT).filter(([k])=>fixed?k===b.nat:k!=='galaxie'&&k!=='ver').map(([k,n])=>`<option value="${k}"${k===b.nat?' selected':''}>${n.n}</option>`).join('')}</select></label></div>`+prow.map(r=>rowH(r,b,'q')).join('')
  +(hasCol(b)?'<label class="opt"><span>Couleur</span><input type="color" id="qcol"></label>':'')
  +(pl?`<div class="two" style="margin-top:8px"><label>Vie au départ<select id="qst">${STG.map((t,i)=>`<option value="${i}"${i===v.st?' selected':''}>${t}</option>`).join('')}</select></label><label>Tempérament du peuple<select id="qtp"${v.st<4?' disabled':''}><option value="">Au hasard</option>${Object.entries(TEMP).map(([k,t])=>`<option value="${k}"${v.tp===k?' selected':''}>${cap(t.n)}</option>`).join('')}</select></label></div>`:'');
 $('qnm').value=b.name;$('qnm').oninput=e=>{b.name=e.target.value.trim().slice(0,30)||TPL[ptpl][0];facts()};
 $('qnat').onchange=e=>{const k=e.target.value,[l,h]=NAT[k].m,m=k==='negatif'?-Math.abs(b.m):clamp(Math.abs(b.m),l,h);if(m!==b.m&&k!=='negatif')toast(NAT[k].n+' : masse ramenée à '+fM(m)+', dans le domaine où cet objet existe.');b.m=m;b.S=0;b.evo=null;become(b,k);if(isPl(b))life(b);else delete b.v;protoForm()};
 if($('qcol')){$('qcol').value=/^#[0-9a-f]{6}$/i.test(b.col)?b.col:'#c9c2b8';$('qcol').oninput=e=>b.col=e.target.value}
 if(pl){$('qst').onchange=e=>{v.st=+e.target.value;v.p=0;v.P=v.st===4?2e13:0;v.cid=0;v.ms={};if(v.st){v.w=Math.max(v.w,v.w<.02?1:v.w);v.ms.eau=1}if(v.st===4)Object.assign(v.ms,{ind:1,spa:1}),v.cy=0;protoForm()};$('qtp').onchange=e=>{v.tp=e.target.value||undefined}}
 for(const r of prow)bind(r,b,PREP);pfill(1)}
function draft(x,y,vx,vy){const o=org();if(!proto)setTpl(tpl??4);const b=JSON.parse(JSON.stringify(proto));b.x=o.x+x;b.y=o.y+y;b.vx=o.vx+vx;b.vy=o.vy+vy;return b}
/* vitesse circulaire à cet endroit autour du corps dominant */
function circV(b){const c=inW(b,()=>w.central(b));if(!c)return null;const x=b.x-c.x,y=b.y-c.y,r=Math.hypot(x,y),s=(c.P.nat==='galaxie'?c.P.R**2:0)+(b.nat==='galaxie'?b.R**2:0),v=Math.sqrt(Math.max(0,w.flat?G*(c.m+b.m)/AU:G*(c.m+b.m)*r*r/(r*r+s)**1.5))||0;if(!(r>0))return null;return[c.vx-v*y/r,c.vy+v*x/r]}
const at2=(X,Y)=>nap.on?nPick(X,Y):[cam.x+(X-CX())/cam.s,cam.y-(Y-CY())/cam.s];
function ghostBody(q){const o=org(),[x,y]=at2(q.x,q.y),b=draft(x,y,0,0);if(q.drag){const v=pull(b,o,q.px,q.py);b.vx+=v[0];b.vy+=v[1]}else if(add.mode==='orbite'){const v=circV(b);if(v){b.vx=v[0];b.vy=v[1]}}return b}
function drawGhost(b,o,tip){const[X,Y]=pj(b.x-o.x,b.y-o.y),c=colOf(b),r=Math.min(pxR(b),200);path(predict(b),o);g.globalAlpha=.75;g.fillStyle=c==='#000'?'#222':c;g.beginPath();g.arc(X,Y,r,0,TAU);g.fill();g.globalAlpha=1;ring(X,Y,r+6,'#ff7657',[3,3]);if(b.vx!==o.vx||b.vy!==o.vy)grip(b,o,'#ff7657');if(tip)info(b,X,Y)}
/* deux astres ne peuvent pas occuper le même endroit */
function busy(b,x,y,skip){return w.B.find(q=>q!==b&&!(skip&&skip.has(q))&&q.nat!=='galaxie'&&Math.hypot(q.x-x,q.y-y)<=w.contact(b,q))}
function place(b){const q=busy(b,b.x,b.y);if(q){toast('Cet endroit est occupé par '+leN(q.name)+'.');return false}
 snap();b.id=UID++;let n=b.name,i=2,msg='';
 if(b.nat==='ver'){const V=w.B.filter(q=>q.nat==='ver'),q=V.find(p=>!p.lk||!B(p.lk));n='Bouche '+'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[V.length%26];if(q){q.lk=b.id;b.lk=q.id;b.col=q.col==='#8fd0ff'?'#ffb0d8':'#8fd0ff';msg=n+' est reliée à '+leN(q.name)+' : ce qui entre par l’une ressort par l’autre.'}else msg='Placez maintenant la seconde bouche : les deux seront reliées.'}
 while(w.B.some(q=>q.name===n))n=b.name+' '+i++;b.name=n;if(isPl(b)&&(b.v||b.w))life(b);delete b.lag;w.B.push(b);sel=b.id;play(false);edited();lists();form();
 if(msg)toast(msg);else if(!nap.on&&told++<2)toast('Tirez la poignée verte pour régler la vitesse, puis Lecture.');return true}
let told=0;
/* position et vitesse tirées de l'orbite demandée autour d'un astre */
function orbAdd(){const q=add.o;if(add.cm!=='orb'||!q)return;const P=B(q.P)||w.B.slice().sort((a,b)=>b.m-a.m)[0];if(!P||!(P.m>0))return;const s=fromEl(q.a,q.e,q.w,q.nu,q.dir,G*(P.m+Math.max(0,proto?proto.m:0))),o=org();add.x=P.x+s[0]-o.x;add.y=P.y+s[1]-o.y;add.vx=P.vx+s[2]-o.vx;add.vy=P.vy+s[3]-o.vy}
function orbForm(){document.querySelectorAll('#cmode button').forEach(q=>q.setAttribute('aria-pressed',q.dataset.m===add.cm));$('cxy').hidden=add.cm==='orb';$('corb').hidden=add.cm!=='orb';const q=add.o,L=w.B.filter(b=>b.m>0).sort((a,b)=>b.m-a.m);if(!L.some(b=>b.id===q.P))q.P=L[0]?L[0].id:0;
 $('oP').innerHTML=L.map(b=>`<option value="${b.id}"${b.id===q.P?' selected':''}>${esc(b.name)}</option>`).join('');$('ou').innerHTML=UX.map(u=>`<option value="${u[1]}"${u[1]===add.ux?' selected':''}>${u[0]}</option>`).join('');const set=(i,x)=>{if(document.activeElement!==$(i))$(i).value=num(x,5)};set('oa',q.a/add.ux);set('oe',q.e);set('ow',q.w/DEG);set('on',q.nu/DEG);document.querySelectorAll('#odir button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.d===q.dir))}
const UX=[['km',1e3],['UA',AU],['al',LY],['kpc',KPC]];
function addForm(){$('aorg').textContent='Origine : '+orgName()+'. x vers la droite, y vers le haut. La direction se compte en degrés depuis l’axe x, dans le sens inverse des aiguilles d’une montre.';
 const u=(L,v)=>L.map(q=>`<option value="${q[1]}"${q[1]===v?' selected':''}>${q[0]}</option>`).join('');$('aux').innerHTML=u(UX,add.ux);$('auv').innerHTML=u(UV,add.uv);
 document.querySelectorAll('#amode button').forEach(q=>q.setAttribute('aria-pressed',q.dataset.m===add.mode));addVals();orbForm()}
function addVals(){const v=Math.hypot(add.vx,add.vy),set=(i,x)=>{if(document.activeElement!==$(i))$(i).value=num(x,6)};set('ax',add.x/add.ux);set('ay',add.y/add.ux);set('avx',add.vx/add.uv);set('avy',add.vy/add.uv);set('av',v/add.uv);set('ad',(v?Math.atan2(add.vy,add.vx):add.d||0)/DEG)}
function addInit(){const s=.3*sc.span,p=10**Math.floor(Math.log10(s/unitOf(s)[1])),u=unitOf(s)[1]===1?1e3:unitOf(s)[1];Object.assign(add,{x:Math.max(1,Math.round(s/u/p))*p*u,y:0,vx:0,vy:0,d:0,on:0,ux:u,uv:1e3,cm:add.cm||'xy'});add.o={P:0,a:add.x||AU,e:0,w:0,nu:0,dir:1}}
for(const[i,f]of Object.entries({ax:v=>add.x=v*add.ux,ay:v=>add.y=v*add.ux,avx:v=>add.vx=v*add.uv,avy:v=>add.vy=v*add.uv,
  av:v=>{const a=Math.hypot(add.vx,add.vy)?Math.atan2(add.vy,add.vx):add.d||0;add.vx=v*add.uv*Math.cos(a);add.vy=v*add.uv*Math.sin(a)},
  ad:v=>{const h=Math.hypot(add.vx,add.vy);add.d=v*DEG;add.vx=h*Math.cos(v*DEG);add.vy=h*Math.sin(v*DEG)}})){
 const q=$(i);q.onfocus=()=>{q.select();add.on=1};q.oninput=()=>{const v=parse(q.value);if(isFinite(v)){f(v);add.on=1;addVals()}};q.onblur=addVals;q.onkeydown=e=>{if(e.key==='Enter'){q.blur();placeForm()}}}
$('aux').onchange=e=>{add.ux=+e.target.value;add.on=1;addVals()};$('auv').onchange=e=>{add.uv=+e.target.value;add.on=1;addVals()};
$('arest').onclick=()=>{add.vx=add.vy=0;add.on=1;addVals()};
$('acirc').onclick=()=>{const o=org(),v=circV(draft(add.x,add.y,0,0));add.on=1;if(!v){toast('Aucun corps plus massif autour duquel tourner.');return}add.vx=v[0]-o.vx;add.vy=v[1]-o.vy;addVals()};
function placeForm(){if(tpl===null)setTpl(4,1);orbAdd();const v=Math.hypot(add.vx,add.vy);if(v>.99*C){add.vx*=.99*C/v;add.vy*=.99*C/v;toast('Rien ne peut atteindre la vitesse de la lumière : vitesse limitée à 0,99 c.')}
 if(place(draft(add.x,add.y,add.vx,add.vy))){add.on=0;const X=sx(add.x),Y=sy(add.y);if(X<side()||X>W-ins.r||Y<0||Y>H-ins.b){const r=Math.hypot(add.x-cam.x,add.y-cam.y);cam.s=Math.min(cam.s,room()*.42/r)}}pal();addVals()}
$('aput').onclick=placeForm;
document.querySelectorAll('#cmode button').forEach(q=>q.onclick=()=>{add.cm=q.dataset.m;add.on=1;orbForm();addVals()});document.querySelectorAll('#odir button').forEach(q=>q.onclick=()=>{add.o.dir=+q.dataset.d;add.on=1;orbForm()});
$('oP').onchange=e=>{add.o.P=+e.target.value;add.on=1};$('ou').onchange=e=>{add.ux=+e.target.value;add.on=1;addForm()};
for(const[i,f]of Object.entries({oa:v=>add.o.a=Math.max(1,Math.abs(v)*add.ux),oe:v=>add.o.e=clamp(v,0,.98),ow:v=>add.o.w=v*DEG,on:v=>add.o.nu=v*DEG})){const q=$(i);q.onfocus=()=>{q.select();add.on=1};q.oninput=()=>{const v=parse(q.value);if(isFinite(v)){f(v);add.on=1}};q.onblur=()=>orbForm();q.onkeydown=e=>{if(e.key==='Enter'){q.blur();placeForm()}}}
document.querySelectorAll('#amode button').forEach(q=>q.onclick=()=>{add.mode=q.dataset.m;addForm()});

/*NAPPE*/
/* ---------- pointeur ---------- */
const pts=new Map();let drag=null,pinch=0,ptr=null;
const at=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
function hit(X,Y){if(nap.on){const L=nap.P.map(p=>({...p,q:Math.hypot(p.x-X,p.y-Y)-Math.min(p.r,60)})).filter(p=>p.q<14).sort((a,b)=>a.q-b.q);if(!L.length)return null;return L.filter(p=>Math.hypot(p.x-L[0].x,p.y-L[0].y)<9).sort((a,b)=>b.b.m-a.b.m)[0].b}const o=org(),L=[];for(const b of w.B){const x=sx(b.x-o.x),y=sy(b.y-o.y),q=Math.hypot(x-X,y-Y)-Math.min(pxR(b),60);if(q<14)L.push({b,x,y,q})}if(!L.length)return null;L.sort((a,b)=>a.q-b.q);const t=L[0];/* astres confondus à l’écran : le plus massif l’emporte */return L.filter(p=>Math.hypot(p.x-t.x,p.y-t.y)<9).sort((a,b)=>b.b.m-a.b.m)[0].b}
function zoom(f,X=CX(),Y=CY()){const s=clamp(cam.s*f,view0*1e-5,view0*1e7);if(nap.on){const a=nPlane(X,Y);cam.s=s;const b=nPlane(X,Y);cam.x+=a[0]-b[0];cam.y+=a[1]-b[1];return}const k=1/cam.s-1/s;cam.x+=(X-CX())*k;cam.y-=(Y-CY())*k;cam.s=s}
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);$('toasts').textContent='';const[X,Y]=at(e);pts.set(e.pointerId,[X,Y]);
 if(pts.size===2){const[a,b]=[...pts.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);drag=null;ghost=null;vkFix=0;return}
 if(nap.on){ghost=null;const h=hit(X,Y),lib=e.button===2||e.button===1||e.shiftKey,on=handle&&Math.hypot(handle.x-X,handle.y-Y)<(e.pointerType==='mouse'?13:24);if(tab==='dieu'&&pw==='main'&&h&&!lib&&strike(X,Y,h))return;if(lib||!(on||(h&&!playing&&h.id===sel&&h.id!==frame)||(tpl!==null&&!h))){drag={k:'nap',X,Y,h,n:0,pan:(lib!==(cfg.drag==='pan'))&&!(tpl!==null&&lib)};return}}
 ghost=null;if(!nap.on&&tab==='dieu'&&pw&&!(pw==='main'&&handle&&Math.hypot(handle.x-X,handle.y-Y)<13)&&strike(X,Y,hit(X,Y)))return;if(handle&&Math.hypot(handle.x-X,handle.y-Y)<(e.pointerType==='mouse'?13:24)){vkFix=vk();snap();drag={k:'vel'};return}
 const h=hit(X,Y);if(h&&!playing&&h.id===sel&&h.id!==frame){drag={k:'move',X,Y,n:0};return}
 if(tpl!==null&&!h){vkFix=vk();add.on=0;ghost={x:X,y:Y};drag={k:'add'};return}
 drag={k:'pan',X,Y,h,n:0}});
cv.addEventListener('pointermove',e=>{const[X,Y]=at(e);ptr=[X,Y];if(!pts.size){const on=handle&&Math.hypot(handle.x-X,handle.y-Y)<13,h=!on&&hit(X,Y);cv.style.cursor=on||(h&&!playing&&h.id===sel)?'move':h?'pointer':'';ghost=tpl!==null&&e.pointerType==='mouse'&&!on&&!h?{x:X,y:Y}:null;if(ghost)add.on=0}
 if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[X,Y]);
 if(nap.on&&pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;zoom(d/(pinch||d));if(nap.m2)nPan(mx-nap.m2[0],my-nap.m2[1]);nap.m2=[mx,my];pinch=d;return}
 if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);zoom(d/pinch,(a[0]+b[0])/2,(a[1]+b[1])/2);pinch=d;return}
 if(!drag)return;const b=cur(),o=org();
 if(drag.k==='grab'){drag.X=X;drag.Y=Y;return}
 if(drag.k==='nap'){const dx=X-drag.X,dy=Y-drag.Y;drag.n+=Math.abs(dx)+Math.abs(dy);if(drag.n<5)return;drag.X=X;drag.Y=Y;if(drag.pan)nPan(dx,dy);else{nap.az-=dx*.006;nap.el=clamp(nap.el+dy*.005,.16,1.5)}return}
 if(drag.k==='add'){ghost.px=X;ghost.py=Y;if(Math.hypot(X-ghost.x,Y-ghost.y)>14)ghost.drag=1}
 else if(drag.k==='vel'){const v=pull(b,o,X,Y);w.shift(b,0,0,o.vx+v[0]-b.vx,o.vy+v[1]-b.vy);edited()}
 else{const dx=X-drag.X,dy=Y-drag.Y;drag.n+=Math.abs(dx)+Math.abs(dy);if(drag.n<4)return;drag.X=X;drag.Y=Y;
  if(drag.k==='move'){if(!drag.s){snap();drag.s=1}const z0=at2(X-dx,Y-dy),z1=at2(X,Y),nx=b.x+z1[0]-z0[0],ny=b.y+z1[1]-z0[1];if(!busy(b,nx,ny,w.family(b))){w.shift(b,nx-b.x,ny-b.y,0,0);edited();clearTrails()}}else{cam.x-=dx/cam.s;cam.y+=dy/cam.s}}});
const up=e=>{pts.delete(e.pointerId);nap.m2=null;const d=drag;drag=null;vkFix=0;if(!d)return;if(d.k==='nap'){if(d.n>=5)return;if(tab==='dieu'&&pw&&pw!=='main'&&strike(d.X,d.Y,d.h))return;d.k='pan'}if(d.k==='grab'){const b=B(d.id);if(b)edited();return}
 if(d.k==='add'&&ghost){const q=ghostBody(ghost);ghost=null;place(q)}
 else if(d.k==='pan'&&d.n<5){if(!d.h&&tab==='peu'&&d.X!==undefined){const c=civAt(d.X,d.Y);if(c){who=c.id;peu(1)}}if(d.h&&d.h.id!==sel){sel=d.h.id;plot=[];lists();form();if(['lois','vue','mes','vie','dieu','dim','peu'].includes(tab)||$('app').classList.contains('min')){if(tab==='vie')vie();return}go('astre')}}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{pts.delete(e.pointerId);drag=null;ghost=null;vkFix=0});cv.addEventListener('pointerleave',()=>{ptr=null;if(!pts.size)ghost=null});
cv.addEventListener('dblclick',e=>{const h=hit(...at(e));if(h&&h.nat==='ver'&&h.dim!==undefined){const d=mv.D.find(d=>d.id===h.dim);if(d){enter(d,1);return}}if(h&&tpl===null&&!(tab==='dieu'&&pw))center(h.id)});
cv.addEventListener('wheel',e=>{e.preventDefault();const[X,Y]=at(e),f=Math.exp(-clamp(e.deltaY,-120,120)*.0022);zoom(f,X,Y)},{passive:false});
cv.addEventListener('contextmenu',e=>{if(nap.on)e.preventDefault()});
function nPan(dx,dy){const q=nCam(),a=-dx,b=dy/q.se;cam.x+=(a*q.ca-b*q.sa)/cam.s;cam.y+=(a*q.sa+b*q.ca)/cam.s}
/* centrer la vue : l'astre devient l'origine du repère et ne bouge plus à l'écran */
function center(id,px){const b=B(id);follow=b?id:null;lc=null;if(b){off={x:0,y:0};sel=id;if(px)cam.s=px/b.R}
 if(asOrigin&&frame!=='bary'&&frame!==follow)setFrame(follow);track();lists();if(tab==='astre')form();if(tab==='vie')vie();chips()}
function chips(){const f=B(follow),L=rev?['<span class="rv">Temps inversé</span>']:[],X='<svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>';if(mv.D.length>1)L.push('<span>'+esc(dim.name)+'</span>');if(f)L.push('<button id="free" aria-label="Ne plus suivre '+esc(leN(f.name))+'">La vue suit '+esc(leN(f.name))+X+'</button>');if(f||frame)L.push('<button id="reft" title="Changer l’origine des positions et des vitesses">Origine : '+esc(frame?orgName():'point fixe')+'<b>Changer</b></button>');
 if(w.sec)L.push('<span>Temps long<em>\u00a0: orbites moyennées, positions indicatives</em></span>');else if(playing&&dim.why&&speed>dim.lim)L.push('<span>Temps limité à '+fT(speed*ratio,2)+' par seconde : '+esc(dim.why)+'</span>');
 const h=L.join('');if($('chips').dataset.h!==h){$('chips').dataset.h=h;$('chips').innerHTML=h;if($('free'))$('free').onclick=()=>center(null);if($('reft'))$('reft').onclick=()=>setFrame(frame===null&&follow?follow:null)}}
$('zi').onclick=()=>zoom(1.6);$('zo').onclick=()=>zoom(1/1.6);$('zf').onclick=fit;
addEventListener('keydown',e=>{if($('uni').open||$('home').open||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&e.target.type!=='range'&&e.target.type!=='checkbox')return;
 if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();undo()}else if(e.key===' '&&e.target.tagName!=='BUTTON'&&e.target.type!=='checkbox'){e.preventDefault();play(!playing)}
 else if((e.ctrlKey||e.metaKey)&&e.key==='s'){e.preventDefault();quick()}else if(e.ctrlKey||e.metaKey||e.altKey)return;else if(e.key==='n'||e.key==='N')setView(nap.sheet?'3d':'esp');else if(e.key==='v'||e.key==='V')setView(cfg.view==='2d'?'3d':'2d');else if(e.key==='h'||e.key==='H')cine(!$('app').classList.contains('cine'));else if(e.key==='r'||e.key==='R')setRev(!rev);else if(e.key==='Home'){if(e.target.closest&&e.target.closest('input,select,textarea,[contenteditable]'))return;e.preventDefault();homeOpen(false)}else if(e.key==='Delete')del();else if(e.key==='+')zoom(1.3);else if(e.key==='-')zoom(1/1.3);else if(e.key==='Escape'&&$('app').classList.contains('cine'))cine(false);else if(e.key==='Escape'&&tab==='ajout')go('astre')});

/* ---------- formulaire d'un astre ---------- */
const UM=[['Soleils',MS],['Jupiters',MJ],['Terres',ME],['Lunes',ML],['kg',1]],UR=[['R Soleil',RS],['R Jupiter',RJ],['R Terre',RE],['km',1e3]],UD=[['kpc',KPC],['UA',AU],['km',1e3]],UV=[['c',C],['km/s',1e3],['m/s',1]],UTi=[['ans',YR],['jours',DAY],['h',3600],['s',1]];
const LIM={quark:['',''],blanc:['',''],ver:['',''],negatif:['',''],etoile:['Aucune étoile stable ne descend sous 0,08 masse solaire.','Au-delà d’environ 300 masses solaires, le rayonnement disperse l’étoile (limite d’Eddington).'],blanche:['Les naines blanches connues pèsent au moins 0,17 masse solaire.',''],neutron:['Une étoile à neutrons naît avec au moins 1,1 masse solaire environ.',''],trou:['Plus léger, il s’évapore en un instant par rayonnement de Hawking.','Les trous noirs les plus massifs connus approchent 10¹¹ masses solaires.'],sonde:['',''],galaxie:['',''],roche:['',''],glace:['',''],gaz:['',''],brune:['','']};
function massTo(b,m){if(b.nat==='negatif')return setMass(b,-clamp(Math.abs(m),1e10,100*MS));const[l,h]=NAT[b.nat].m;let msg='';if(m<l&&!['gaz','brune','etoile'].includes(b.nat)){m=l;msg=LIM[b.nat][0]||'Masse minimale de cette nature atteinte.'}if(m<1e-9)m=l;if(m>h&&['etoile','trou','sonde','galaxie'].includes(b.nat)){m=h;msg=LIM[b.nat][1]||'Masse maximale de cette nature atteinte.'}return setMass(b,m)||msg}
const rel=b=>{const o=org();return{x:b.x-o.x,y:b.y-o.y,vx:b.vx-o.vx,vy:b.vy-o.vy,o}};
function setEl(b,ch){const c=w.central(b),e=w.orbit(b);if(!c||!e)return;const mu=G*(c.m+b.m);let{a,e:ec,w:om,nu,dir}=e;if(ec>=1||a<=0||e.p<1e-5*e.r){const q=Math.max(e.p/(1+ec),.3*e.r);if(ch.e===undefined&&ch.a===undefined)return'Trajectoire ouverte : réglez d’abord l’excentricité ou le demi-grand axe.';ec=.5;a=q/.5;nu=clamp(nu,-2.5,2.5)}
 if(ch.a!==undefined)a=ch.a;if(ch.e!==undefined)ec=clamp(ch.e,0,.98);if(ch.w!==undefined)om=ch.w;if(ch.nu!==undefined)nu=ch.nu;if(ch.dir)dir=ch.dir;
 const s=fromEl(a,ec,om,nu,dir,mu);w.shift(b,c.x+s[0]-b.x,c.y+s[1]-b.y,c.vx+s[2]-b.vx,c.vy+s[3]-b.vy);
 const q=a*(1-ec);if(q<c.P.R+b.R)return'Le périastre passe sous la surface de '+c.P.name+' : collision à venir.'}
const own=k=>!NOSPIN[k];
const ROWS=[
 {id:'m',l:'Masse',u:UM,get:b=>b.m,set:massTo,phy:1},
 {id:'R',l:b=>b.nat==='galaxie'?'Rayon de cœur':'Rayon',u:b=>b.nat==='galaxie'?[['kpc',KPC]]:UR,get:b=>b.R,set:setRadius,phy:1,if:b=>!['sonde','blanche','neutron','quark','blanc'].includes(b.nat)},
 {id:'d',l:'Masse volumique',u:[['g/cm³',1e3]],get:dens,set:(b,v)=>setRadius(b,sph(b.m,v)),phy:1,if:b=>!!NAT[b.nat].d},
 {id:'L',l:'Luminosité',u:[['L Soleil',LS]],get:b=>b.L,set:(b,v)=>{const s=b.m/MS,x=32000*s*LS;b.L=Math.min(v,x);return v>x?'Au-delà de la luminosité d’Eddington, la lumière soufflerait l’enveloppe de l’étoile.':null},phy:1,if:b=>b.nat==='etoile'},
 {id:'rot',l:'Période de rotation',u:UTi.slice(1),get:b=>b.S?TAU/omega(b):Infinity,set:(b,v)=>{setRot(b,v);return Math.abs(TAU/v)>wMax(b)?'Rotation limitée : au-delà, la surface se détacherait à l’équateur.':null},phy:1,if:b=>own(b.nat)&&b.nat!=='sonde'},
 {id:'eau',l:'Eau',u:[['océans',1]],nos:1,sg:1,get:b=>life(b).w,set:(b,v)=>{life(b).w=clamp(v,0,5000);if(v<.02)b.v.ms.eau=0},if:isPl},
 {id:'age',l:'Âge, en % de sa vie',un:'%',fix:[0,109,.5],get:b=>{const E=evo(b);return 100*E.age/E.tm},set:(b,v)=>{setAge(b,v/100)},if:b=>b.nat==='etoile'},
 {id:'kar',l:'Échelle de Kardashev',fix:[.5,2,.01],get:b=>kard(life(b).P),set:(b,v)=>{life(b).P=10**(10*clamp(v,.5,2)+6)},if:b=>isPl(b)&&life(b).st===4},
 {id:'spin',l:'Spin',fix:[0,1,.01],get:b=>Math.abs(C*b.S/(G*b.m*b.m)),set:(b,v)=>{b.S=clamp(v,0,1)*G*b.m*b.m/C},if:b=>b.nat==='trou'},
 {id:'A',l:'Albédo',fix:[0,.95,.01],get:b=>b.A,set:(b,v)=>{b.A=clamp(v,0,.95)},if:b=>['roche','glace','gaz'].includes(b.nat)}];
const ORB=[
 {id:'a',l:'Demi-grand axe',u:UD,get:b=>w.orbit(b).a,set:(b,v)=>setEl(b,{a:v})},
 {id:'e',l:'Excentricité',fix:[0,.98,.002],get:b=>w.orbit(b).e,set:(b,v)=>setEl(b,{e:v})},
 {id:'w',l:'Direction du périastre',un:'degrés',fix:[-180,180,1],get:b=>w.orbit(b).w/DEG,set:(b,v)=>setEl(b,{w:v*DEG})},
 {id:'nu',l:'Position sur l’orbite',un:'degrés',fix:[-180,180,1],get:b=>w.orbit(b).nu/DEG,set:(b,v)=>setEl(b,{nu:v*DEG})}];
function setV(b,vx,vy){const r=rel(b),h=Math.hypot(vx,vy),k=h>.99*C?.99*C/h:1;w.shift(b,0,0,vx*k-r.vx,vy*k-r.vy);return k<1?'Rien ne peut atteindre la vitesse de la lumière : vitesse limitée à 0,99 c.':null}
function setP(b,x,y){const o=org(),q=busy(b,o.x+x,o.y+y,w.family(b));if(q)return'Cet endroit est occupé par '+leN(q.name)+'.';w.shift(b,o.x+x-b.x,o.y+y-b.y,0,0);clearTrails()}
const hd=b=>{const r=rel(b);return Math.hypot(r.vx,r.vy)?Math.atan2(r.vy,r.vx):b.hd||0};
const ETA=[
 {id:'x',l:'x',u:UD,nos:1,sg:1,get:b=>rel(b).x,set:(b,v)=>setP(b,v,rel(b).y)},
 {id:'y',l:'y',u:UD,nos:1,sg:1,get:b=>rel(b).y,set:(b,v)=>setP(b,rel(b).x,v)},
 {id:'vx',l:'Vitesse vx',u:UV,nos:1,sg:1,get:b=>rel(b).vx,set:(b,v)=>setV(b,v,rel(b).vy)},
 {id:'vy',l:'Vitesse vy',u:UV,nos:1,sg:1,get:b=>rel(b).vy,set:(b,v)=>setV(b,rel(b).vx,v)},
 {id:'v',l:'Vitesse totale',u:UV,nos:1,sg:1,get:b=>Math.hypot(rel(b).vx,rel(b).vy),set:(b,v)=>{const a=hd(b);return setV(b,v*Math.cos(a),v*Math.sin(a))}},
 {id:'dir',l:'Direction',un:'degrés',fix:[-180,180,1],get:b=>hd(b)/DEG,set:(b,v)=>{const r=rel(b),h=Math.hypot(r.vx,r.vy);b.hd=v*DEG;setV(b,h*Math.cos(b.hd),h*Math.sin(b.hd))}}];
let rows=[],units={},fkey='';
const uOf=(r,b)=>typeof r.u==='function'?r.u(b):r.u;
function bestU(U,v){v=Math.abs(v);if(!isFinite(v))return Math.max(0,U.length-2);for(let i=0;i<U.length;i++)if(v>=U[i][1]*(U[i][0]==='kg'?0:.2))return i;return U.length-1}
function rowH(r,b,P=''){const U=uOf(r,b),l=typeof r.l==='function'?r.l(b):r.l;let i=0;if(U){const k=r.id+b.id;if(units[k]===undefined||units[k]>=U.length)units[k]=U===UV?(Math.hypot(rel(b).vx,rel(b).vy)>.05*C?0:1):U===UD&&r.sg?bestU(U,Math.max(Math.abs(r.get(b)),.2*sc.span)):bestU(U,r.get(b));i=units[k]}
 return`<div class="row" data-r="${r.id}"><div class="h"><label for="${P}f-${r.id}">${l}</label><input type="text" inputmode="decimal" id="${P}f-${r.id}" autocomplete="off">${U&&U.length>1?`<select aria-label="Unité" id="${P}u-${r.id}">${U.map((u,k)=>`<option value="${k}"${k===i?' selected':''}>${u[0]}</option>`).join('')}</select>`:`<span class="u">${U?U[0][0]:r.un||''}</span>`}</div>${r.nos?'':r.fix?`<input type="range" id="${P}s-${r.id}" aria-label="${l}" min="${r.fix[0]}" max="${r.fix[1]}" step="${r.fix[2]}">`:`<input type="range" class="mul" id="${P}s-${r.id}" aria-label="${l}, de divisé par 10 à multiplié par 10" min="-1" max="1" step=".005" value="0">`}</div>`}
/* rubriques repliables ; l'état ouvert ou fermé est retenu */
const FO={};function fold(F,p){for(const h of[...F.querySelectorAll(':scope>h2')]){const d=document.createElement('details'),k=p+h.textContent.split(' autour')[0];d.className='fo';d.open=FO[k]??!/^fOrbite/.test(k);const s=document.createElement('summary');h.before(d);s.append(h);d.append(s);while(d.nextSibling&&d.nextSibling.nodeName!=='H2')d.append(d.nextSibling);d.ontoggle=()=>FO[k]=d.open}}
function form(){const b=cur(),F=$('form');$('del').disabled=$('cen').disabled=$('near').disabled=!b;$('cen').textContent=b&&follow===b.id?'Libérer la vue':'Centrer dessus';if(!b){fkey='';rows=[];F.innerHTML='<p>L’univers est vide. Ajoutez un astre pour commencer.</p>';return}
 const c=w.central(b),isG=b.nat==='galaxie';fkey=b.id+b.nat+(c?c.P.id:'')+frame;
 const p=ROWS.filter(r=>!r.if||r.if(b)),ob=c&&!isG&&c.P.nat!=='galaxie'&&w.orbit(b)?ORB:[],et=b.id===frame?[]:ETA;rows=[...et,...p,...ob];
 F.innerHTML=`<div class="two"><label>Nom<input type="text" id="nm" maxlength="30"></label><label>Nature<select id="nat">${Object.entries(NAT).filter(([k])=>isG?k==='galaxie':b.nat==='ver'?k==='ver':k!=='galaxie'&&k!=='ver').map(([k,n])=>`<option value="${k}"${k===b.nat?' selected':''}>${n.n}</option>`).join('')}</select></label></div>`
  +(et.length?`<h2>Position et vitesse</h2><p class="s" style="margin:-4px 0 10px">Origine : ${esc(orgName())}. En pause, déplacez l’astre ou sa poignée verte directement dans l’espace.</p>`+et.map(r=>rowH(r,b)).join('')+'<div class="btns" style="margin-bottom:6px"><button id="stop">Mettre au repos</button>'+(c?'<button id="circ">Mettre en orbite circulaire</button>':'')+'</div>':'<p class="s">Cet astre est l’origine du repère : sa position et sa vitesse y sont nulles.</p>')
  +'<h2>Matière</h2>'+p.map(r=>rowH(r,b)).join('')+(hasCol(b)?'<label class="opt"><span>Couleur</span><input type="color" id="fcol"></label>':'')+(ob.length?`<h2>Orbite autour ${esc(deN(c.P.name))}${c.co?' et '+esc(deN(c.co.name)):''}</h2>`+ob.map(r=>rowH(r,b)).join('')+'<div class="btns"><button id="inv">Inverser le sens</button></div>':'')
  +'<h2>Année relativiste</h2><div class="yr" id="yr"></div><h2>Propriétés calculées</h2><dl id="drv"></dl>';
 if($('fcol')){$('fcol').value=/^#[0-9a-f]{6}$/i.test(b.col)?b.col:'#c9c2b8';$('fcol').onchange=e=>{snap();b.col=e.target.value}}
 $('nm').value=b.name;$('nm').onchange=e=>{snap();b.name=e.target.value.trim()||b.name;e.target.value=b.name;lists()};
 $('nat').onchange=e=>{snap();const k=e.target.value,[l,h]=NAT[k].m,m=k==='negatif'?-Math.abs(b.m):clamp(Math.abs(b.m),l,h);if(m!==b.m&&k!=='negatif')toast(NAT[k].n+' : masse ramenée à '+fM(m)+', dans le domaine où cet objet existe.');b.m=m;b.S=0;b.evo=null;b.dy=null;become(b,k);edited();lists();form()};
 if($('stop'))$('stop').onclick=()=>act(b,()=>setV(b,0,0));if($('circ'))$('circ').onclick=()=>act(b,()=>{const v=circV(b);if(v)w.shift(b,0,0,v[0]-b.vx,v[1]-b.vy)});if($('inv'))$('inv').onclick=()=>act(b,()=>setEl(b,{dir:-w.orbit(b).dir}));
 for(const r of rows)bind(r,b);fold(F,'f');refresh()}
const hasCol=b=>!['etoile','blanche','neutron','trou','blanc'].includes(b.nat);
function act(b,f){snap();toast(f());edited();refresh()}
const LIVE={p:'',act,refresh,recheck,snap:()=>snap(),edited:()=>edited()};
function bind(r,b,X=LIVE){const{p,act,refresh,recheck,snap,edited}=X,f=$(p+'f-'+r.id),s=$(p+'s-'+r.id),u=$(p+'u-'+r.id);
 f.onfocus=()=>f.select();f.onkeydown=e=>{if(e.key==='Enter')f.blur()};
 f.onchange=()=>{const v=parse(f.value);if(!isFinite(v)){refresh(1);return}const U=uOf(r,b);let x=U?v*U[units[r.id+b.id]][1]:v;if(U&&!r.sg&&r.id!=='rot'&&b.nat!=='negatif'&&x<=0){toast('Cette grandeur doit être positive.');refresh(1);return}act(b,()=>r.set(b,x));recheck();refresh(1)};
 if(u)u.onchange=()=>{units[r.id+b.id]=+u.value;refresh(1)};
 if(!s)return;let st=null,last='';
 const begin=()=>{snap();st={v:r.get(b),b:{nat:b.nat,m:b.m,R:b.R,L:b.L,S:b.S,A:b.A}}};
 s.oninput=()=>{if(!st)begin();if(r.phy)Object.assign(b,st.b);const q=+s.value,x=r.fix?q:st.v*10**(Math.sign(q)*Math.abs(q)**1.5);if(!isFinite(x))return;const m=r.set(b,x)||'';if(m&&m!==last)toast(m);last=m;edited();refresh()};
 s.onchange=()=>{st=null;last='';if(!r.fix)s.value=0;recheck()}}
function recheck(){const b=cur(),c=b&&w.central(b);lists();if(b&&fkey!==b.id+b.nat+(c?c.P.id:'')+frame)form()}
function fill(L,b,P,force){for(const r of L){const f=$(P+'f-'+r.id),s=$(P+'s-'+r.id);if(!f)continue;const v=r.get(b),U=uOf(r,b);if(force||document.activeElement!==f){const x=U?v/U[units[r.id+b.id]][1]:v,k=r.id==='a'&&w.orbit(b).e>=1;f.value=k?'ouverte':r.id==='rot'&&!isFinite(v)?'aucune':U===UV&&Math.abs(v)>.995*C&&units[r.id+b.id]===0?vc(x):num(x,r.id==='m'||r.id==='a'||r.id==='x'||r.id==='y'?5:4)}if(s&&r.fix&&document.activeElement!==s)s.value=v}}
function refresh(force){const b=cur();if(!b)return;if(rows.some(r=>ORB.includes(r))&&!w.orbit(b)){form();return}fill(rows,b,'',force);
 const D=$('drv');if(!D)return;if($('yr'))$('yr').innerHTML=yrCard(b);const e=w.orbit(b),P=e&&e.c.P,d=[];
 if(e&&b.nat!=='galaxie'&&P.nat!=='galaxie'){d.push(['Distance '+aN(P.name),fD(e.r,4)],['Vitesse orbitale',fV(e.v)]);if(e.e<1)d.push(['Période orbitale',fT(e.T,4)],['Périastre',fD(e.a*(1-e.e),4)],['Apoastre',fD(e.a*(1+e.e),4)]);else d.push(['Trajectoire',e.e<1.0005?'parabole':'hyperbole, e = '+num(e.e,3)]);if(e.p/(1+e.e)<w.contact(b,P))d.push(['Issue','impact '+(e.p<1e-5*e.r?'(chute directe)':'au passage au plus près')]);
  if(w.opt.gr&&!w.flat){const k=w.clock(b);if(e.e<1)d.push(['Retard de l’horloge par année',fT(w.slow1(k.orb+k.surf)*e.T,3)],['Périastre à périastre','+ '+fT(e.T*3*e.mu/(C2*e.a*(1-e.e**2)),3)]);if(b.nat==='sonde'&&['roche','glace'].includes(P.nat)&&e.e<1){const g=(w.clock(P).surf-k.own)*DAY;d.push(['Horloge contre le sol '+deN(P.name),(g>0?'+ ':'− ')+fT(Math.abs(g),3)+' par jour'])}}}
 {const bt=Math.hypot(b.vx,b.vy)/C;if(bt>.05&&w.opt.gr)d.push(['Facteur de Lorentz',num(1/Math.sqrt(Math.max(1e-15,1-bt*bt)),4)])}
 if(b.lag)d.push(['Retard cumulé depuis le départ',(b.lag<0?'− ':'')+fT(Math.abs(b.lag),3)]);
 if(b.nat==='trou'||b.nat==='blanc'){const a=C*b.S/(G*b.m*b.m);d.push(['Spin (0 à 1)',num(Math.abs(a),2)],['Dernière orbite stable',fD(6*G*b.m/C2)],['Sphère de photons',fD(3*G*b.m/C2)])}
 else if(b.nat!=='sonde'&&b.nat!=='galaxie'&&b.nat!=='ver'&&b.nat!=='negatif')d.push(['Gravité en surface',num(G*b.m/b.R**2,3)+' m/s²'],['Vitesse de libération',fV(Math.sqrt(2*G*b.m/b.R))],['Rayon de Schwarzschild',fD(2*G*b.m/C2)]);
 if(b.nat==='etoile')d.push(['Température de surface',num(tEff(b),3)+' K'],['Âge',fT(evo(b).age)],['Avant de devenir géante',evo(b).f?'c’est une géante':fT(evo(b).tm-evo(b).age)]);
 if(b.dy&&b.dy.f>0)d.push(['Sphère de Dyson',num(100*b.dy.f,3)+' % de la lumière captée'],['Rayon de la sphère',fD(b.dy.r)],['Température des capteurs','600 K, infrarouge']);
 if(b.nat==='trou'&&b.m<1e24)d.push(['Température de Hawking',num(HBAR*C**3/(8*Math.PI*G*b.m*KB),3)+' K'],['Évaporation dans',fT(5120*Math.PI*G*G*b.m**3/(HBAR*C**4))]);
 if(b.nat==='ver')d.push(['Reliée à',B(b.lk)?B(b.lk).name:'aucune bouche : elle est fermée']);
 if(b.v&&b.v.mi)d.push(['Masse reçue par impacts',fM(b.v.mi)]);
 if(['roche','glace','gaz','sonde'].includes(b.nat)){const T=w.tEq(b);if(T>0)d.push(['Température d’équilibre',num(T,3)+' K ('+num(T-273.15,3)+' °C)'])}
 if(e&&e.e<1&&b.nat!=='sonde'&&b.nat!=='galaxie')d.push(['Sphère de Hill',fD(e.a*(1-e.e)*Math.cbrt(b.m/(3*e.c.m)))]);
 if(e){const r=w.rocheR(b,P,e.e);if(r)d.push(['Limite de Roche '+deN(P.name),fD(r)]);const p=gwPow(G*b.m,G*P.m,b.x-P.x,b.y-P.y,b.vx-P.vx,b.vy-P.vy);if(p>1e-3&&b.nat!=='galaxie')d.push(['Ondes gravitationnelles',num(p,3)+' W'])}
 D.innerHTML=d.map(q=>`<div><dt>${esc(q[0])}</dt><dd>${esc(q[1])}</dd></div>`).join('')}

/* ---------- listes, lois, affichage ---------- */
function lists(){const o=w.B.slice().sort((a,b)=>b.m-a.m);if(!B(sel))sel=o[0]?.id;if(frame&&frame!=='bary'&&!B(frame)){frame=null;clearTrails()}if(follow&&!B(follow))follow=null;
 const op=s=>o.map(b=>`<option value="${b.id}"${b.id===s?' selected':''}>${esc(b.name)}</option>`).join('');
 $('sel').innerHTML=$('vsel').innerHTML=op(sel);$('fr').innerHTML='<option value="">Vue libre</option>'+op(follow);
 $('ref').innerHTML='<option value="">Un point fixe de l’espace</option><option value="bary"'+(frame==='bary'?' selected':'')+'>Le barycentre</option>'+op(frame)}
function del(){const b=cur();if(!b)return;snap();w.B=w.B.filter(q=>q!==b);trails.delete(b.id);edited();lists();form()}
const LAWS=[
 ['','Gravitation universelle','F = G m₁ m₂ / r² (ou G m₁ m₂ / r dans un monde plat)','Chaque astre attire tous les autres, sans exception : planètes, lunes, débris, étoiles. Les lois de Kepler en découlent, elles ne sont pas programmées.'],
 ['gr','Relativité générale','a = a Newton + termes en 1/c²','Équations d’Einstein, Infeld et Hoffmann. Elles font tourner le périastre des orbites, nettement près des trous noirs.'],
 ['gw','Ondes gravitationnelles','P = (32/5) G⁴ m₁² m₂² (m₁+m₂) / c⁵ a⁵','Deux masses en orbite perdent de l’énergie et se rapprochent. Sensible seulement pour les couples très compacts.'],
 ['rad','Pression de radiation','F = G M m (1 − β) / r²','La lumière d’une étoile repousse la poussière des comètes et forme leur queue. β dépend du grain et de la luminosité.'],
 ['','Marées et limite de Roche','d = 2,44 R ∛(M / m)','En deçà, les marées dépassent la gravité propre d’un satellite, qui se disloque. R et m sont ceux du satellite. Le facteur 2,44 vaut en orbite circulaire ; il descend à 1,69 en survol, 1,26 pour un petit corps rigide et 1 pour une étoile.'],
 ['','Collisions','quantité de mouvement, moment cinétique et masse conservés','Le choc est inélastique : l’énergie perdue devient chaleur. Entre corps solides, la masse éjectée suit Leinhardt et Stewart (2012).'],
 ['','Vie des étoiles','L(t), puis géante rouge, puis naine blanche ou supernova','L’éclat augmente avec l’âge (Gough, 1981). En fin de vie l’étoile enfle, perd sa masse, et les orbites s’élargissent. Au-delà de 8 masses solaires, elle explose.'],
 ['','Évaporation de Hawking','dM/dt = − ħ c⁴ / (15360 π G² M²)','Un trou noir perd de la masse d’autant plus vite qu’il est léger. Visible sous un milliard de tonnes environ.'],
 ['','Temps négatif','t → − t, v → − v','Les équations de Newton et d’Einstein sont les mêmes dans les deux sens : le passé se calcule comme l’avenir. Chocs, impacts et vie ne sont pas réversibles ; ils se défont grâce à la mémoire de la partie. Avant le départ, seules les lois comptent.'],
 ['','Temps long','a, e constants ; a M constant','Au-delà d’environ 25 tours par seconde, les orbites sont moyennées. Le simulateur vérifie d’abord que le système est stable (critère de Hill) ; sinon, le temps reste limité.'],
 ['','Structure des astres','R(M), L(M), masses limites','Rayon et luminosité suivent la masse. Au-delà de 13 masses de Jupiter, puis 0,08, 1,44 ou 2,2 masses solaires, l’astre change de nature. Comprimé sous 2GM/c², il devient trou noir.']];
function laws(){$('laws').innerHTML=LAWS.map(l=>`<div class="law"><b>${l[1]}</b>${l[0]?`<input type="checkbox" class="sw" id="o-${l[0]}" aria-label="${l[1]}"${w.opt[l[0]]?' checked':''}>`:'<span>toujours active</span>'}<em>${nb(l[2])}</em><p>${nb(l[3])}</p></div>`).join('');
 for(const l of LAWS)if(l[0])$('o-'+l[0]).onchange=e=>{snap();w.opt[l[0]]=e.target.checked;if(l[0]==='rad'&&!e.target.checked)w.Q=w.Q.filter(q=>!q.dust);edited()}}
const SH=[['grid','Repère et coordonnées'],['pred','Trajectoire prévue','de l’astre choisi, quand le temps est en pause'],['trails','Trajectoires parcourues'],['orb','Orbites képlériennes instantanées'],['names','Noms'],['vel','Vecteurs vitesse'],['acc','Vecteurs accélération','longueur comprimée pour rester lisible'],['field','Potentiel gravitationnel','lignes d’égal potentiel'],['lag','Points de Lagrange','de l’astre choisi et de son corps central'],['hill','Sphères de Hill','zone où un astre peut garder des lunes'],['roche','Limite de Roche','pour l’astre choisi'],['hab','Zone habitable','eau liquide possible en surface'],['rel','Années relativistes','sous chaque nom : durée de l’année et retard de l’horloge'],['bary','Barycentre'],['real','Tailles réelles','sinon, les petits astres sont grossis ; les collisions utilisent toujours le vrai rayon']];
function orib(){document.querySelectorAll('#orim button').forEach(q=>q.setAttribute('aria-pressed',+q.dataset.o===asOrigin))}
document.querySelectorAll('#orim button').forEach(q=>q.onclick=()=>{asOrigin=+q.dataset.o;try{localStorage.setItem('gravite-origine',asOrigin)}catch{}if(follow)setFrame(asOrigin?follow:null);orib();chips()});
function shows(){orib();$('shows').innerHTML=SH.map(s=>`<label class="opt"><span>${s[1]}${s[2]?`<small>${s[2]}</small>`:''}</span><input type="checkbox" class="sw" id="v-${s[0]}"${show[s[0]]?' checked':''}></label>`).join('');for(const s of SH)$('v-'+s[0]).onchange=e=>{show[s[0]]=e.target.checked?1:0;if(s[0]==='trails')trails.clear()}}
function pal(){const gal=w.B.some(b=>b.nat==='galaxie');const mkp=th=>TPL.map((t,i)=>{if(!!t[4]!==th)return'';if(gal!==(t[1]==='galaxie')&&(w.B.length||t[1]==='galaxie'))return'';const b=mk(t[0],t[1],t[2],t[3]||{});UID--;const d=clamp(5+2.4*Math.log10(b.R/1e5),5,18);return`<button data-i="${i}" title="${fM(t[2])}" aria-pressed="${tpl===i}"><i style="width:${d}px;height:${d}px;background:${colOf(b)};${t[1]==='trou'?'box-shadow:0 0 0 2px #ffe2c9':''}"></i><span>${t[0]}</span></button>`}).join('');$('pal').innerHTML=mkp(false);$('pat').innerHTML=mkp(true);$('path').hidden=gal;
 for(const q of[...$('pal').children,...$('pat').children])q.onclick=()=>{setTpl(+q.dataset.i);ghost=null;add.on=1;pal();step3(2)};cv.classList.toggle('add',tpl!==null)}
const TABS=[['astre','Astre'],['ajout','Ajouter'],['dieu','Pouvoirs'],['vie','Vie'],['peu','Peuples'],['dim','Mondes'],['plus','Données'],['vue','Réglages']],SUB=[['mes','Mesures'],['lois','Lois']];
const ICO={astre:'M12 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11M4.2 16.4C2.600 18.300 2.200 19.800 3 20.600c1.500 1.500 7.400-1.900 12.300-6.800S22.100 3 20.600 1.500',ajout:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 8v8M8 12h8',dieu:'M13 2 5 14h6l-1 8 8-12h-6z',vie:'M5 19c0-9 5-14 15-14 0 10-5 15-14 14M5 21c1-5 4-8 8-10',peu:'M6 21V4M6 4h12l-3 4 3 4H6',dim:'M9 5a6 6 0 1 0 0 12A6 6 0 0 0 9 5M15 7a6 6 0 1 1 0 12 6 6 0 0 1 0-12',plus:'M4 20V10M10 20V4M16 20v-7M21 20H3',vue:'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5'};
$('tabs').innerHTML=TABS.map(t=>`<button role="tab" id="b-${t[0]}" aria-controls="${t[0]==='plus'?'sub':'t-'+t[0]}"><svg class="i" viewBox="0 0 24 24"><path d="${ICO[t[0]]}"/></svg><span>${t[1]}</span></button>`).join('');$('sub').innerHTML=SUB.map(t=>`<button id="b-${t[0]}">${t[1]}</button>`).join('');
let last='mes';
function tabsMore(){const t=$('tabs');if(!NARROW.matches){t.classList.remove('more-r','more-l');return}t.classList.toggle('more-r',t.scrollLeft+t.clientWidth<t.scrollWidth-2);t.classList.toggle('more-l',t.scrollLeft>2)}
$('tabs').addEventListener('scroll',tabsMore,{passive:true});
function go(t){if(t==='plus')t=last;tab=t;const sb=SUB.some(q=>q[0]===t);if(sb)last=t;if(t!=='ajout'){tpl=null;ghost=null}else{const G1=isGal(w),ok=ptpl>=0&&(TPL[ptpl][1]==='galaxie')===G1;if(tpl===null)setTpl(ok?ptpl:G1?15:4,1);pal();addForm();modl();step3(stp)}add.on=0;cv.classList.toggle('add',t==='ajout'||t==='dieu');$('sub').hidden=!sb;
 for(const[k]of[...TABS,...SUB]){if(k!=='plus')$('t-'+k).hidden=k!==t;const on=k===t||(k==='plus'&&sb);$('b-'+k).setAttribute(SUB.some(q=>q[0]===k)?'aria-pressed':'aria-selected',on)}
 {const b=$('b-'+(sb?'plus':t));if(b&&b.scrollIntoView)try{b.scrollIntoView({block:'nearest',inline:'nearest'})}catch{}tabsMore()}
 if(t==='mes')mes(1);if(t==='astre')form();if(t==='vie')vie();if(t==='peu')peu(1);if(t==='dim')dims();if(t==='dieu')powers();if(t==='vue')perf()}
for(const[k]of[...TABS,...SUB])$('b-'+k).onclick=()=>{const a=$('app').classList;if((tab===k||(k==='plus'&&SUB.some(q=>q[0]===tab)))&&!a.contains('min'))a.add('min');else{a.remove('min');go(k)}relay()};

/* ---------- pouvoirs ---------- */
const isC=b=>['trou','blanc','ver','galaxie'].includes(b.nat);
const POW=[
 ['La matière',[
  ['main','Saisir et lancer','Attrapez un astre, même en marche, et lâchez-le en mouvement : il garde l’élan de votre geste.'],
  ['fige','Figer','Annule la vitesse de l’astre dans le repère choisi. La gravité reprend aussitôt ses droits.',b=>{const o=org();w.shift(b,0,0,o.vx-b.vx,o.vy-b.vy);return leN(b.name)+' s’arrête net.'}],
  ['gros','Doubler la masse','Le rayon suit les lois de la matière ; l’astre peut changer de nature.',b=>massTo(b,b.m*2)||cap(leN(b.name))+' pèse maintenant '+fM(b.m)+'.'],
  ['petit','Diviser la masse par 2','Même règle dans l’autre sens.',b=>massTo(b,b.m/2)||cap(leN(b.name))+' pèse maintenant '+fM(b.m)+'.'],
  ['etoile','Allumer une étoile','Donne assez de matière pour que l’hydrogène fusionne.',b=>{if(b.nat==='etoile')return'C’est déjà une étoile.';if(isC(b))return'Rien ne peut allumer cet objet.';b.m=Math.max(b.m,.3*MS);b.evo=null;b.v=undefined;become(b,'etoile');return cap(leN(b.name))+' s’allume.'}],
  ['noir','Effondrer en trou noir','Même masse, mais comprimée sous 2GM/c² : les orbites autour ne changent pas.',b=>{if(isC(b))return'Cet objet ne peut pas s’effondrer davantage.';b.evo=null;b.dy=null;b.v=undefined;become(b,'trou');return cap(leN(b.name))+' devient un trou noir.'}],
  ['boum','Pulvériser','Disperse toute la matière de l’astre. Masse et élan sont conservés.',b=>{if(isC(b))return'Rien ne ressort de cet objet : il ne peut pas exploser.';const n=leN(b.name);fx.push({id:0,k:'nova',x:b.x,y:b.y,t:performance.now()});boom(w,b);return cap(n)+' est pulvérisé.'}],
  ['copie','Dupliquer','Crée un double juste à côté, avec la même vitesse.',b=>{const q=JSON.parse(JSON.stringify(b));q.id=UID++;q.x+=Math.max(6*b.R,30/cam.s);let i=2;while(w.B.some(z=>z.name===b.name+' '+i))i++;q.name=b.name+' '+i;if(q.v){q.v.cid=0;q.v.col=[]}q.lk=0;w.B.push(q);return cap(leN(q.name))+' apparaît.'}]]],
 ['Le ciel',[
  ['trou','Trou noir ici','Cliquez dans le vide : un trou noir de 10 masses solaires, ou un de plus d’un million dans une galaxie.',null,'vide'],
  ['pluie','Pluie de météores','Huit astéroïdes de 2 à 30 km convergent vers la cible.',b=>{setRev(false);const L=[];setSafe();for(let i=0;i<8;i++)L.push(...w.launch(b,{...AST.roche,name:'Météore',D:2e3+2.8e4*Math.random()**2,v:14e3+8e3*Math.random(),n:1,dt:shotT(b)*(1+.12*i),tol:1e-8}));setSpeed(shotT(b)/4.5);play(true);return L.length+' météores sont en route vers '+leN(b.name)+'.'}],
  ['doux','Placer en zone habitable','Déplace la planète sur une orbite circulaire où elle reçoit autant de lumière que la Terre.',b=>{const s=w.B.filter(q=>q.nat==='etoile').sort((p,q)=>q.L-p.L)[0];if(!s||!isPl(b))return'Il faut une planète solide et une étoile.';const r=Math.sqrt(s.L/(4*Math.PI*SOL)),a=Math.atan2(b.y-s.y,b.x-s.x),v=Math.sqrt(G*(s.m+b.m)/r);w.shift(b,s.x+r*Math.cos(a)-b.x,s.y+r*Math.sin(a)-b.y,s.vx-v*Math.sin(a)-b.vx,s.vy+v*Math.cos(a)-b.vy);return cap(leN(b.name))+' rejoint la zone habitable.'}],
  ['portail','Relier par un portail','Dans une galaxie, reliez deux régions : cliquez l’entrée, puis la sortie.',null,'vide']]],
 ['La vie',[
  ['souffle','Souffle de vie','Fait franchir une étape à la vie de cette planète.',b=>{if(!isPl(b))return'Il faut une planète ou une grande lune solide.';const v=life(b);if(v.w<.02)v.w=1;if(v.st>=4){v.P=Math.min(v.P*30,4e26);return'La civilisation '+deN(b.name)+' fait un bond de géant.'}v.ms.eau=1;w.up(b,v);w.slow=0;mv.sync();const H=w.hab(b);return STG[v.st]+' sur '+leN(b.name)+'.'+(H.z||H.mass?' Mais ce monde ne pourra pas la garder.':'')}],
  ['deluge','Déluge','Ajoute l’eau d’un océan terrestre.',b=>{if(!isPl(b))return'Il faut une planète ou une grande lune solide.';const v=life(b);v.w+=1;return cap(leN(b.name))+' porte maintenant '+num(v.w,3)+' fois l’eau de la Terre.'}],
  ['seche','Assécher','Retire toute l’eau.',b=>{if(!isPl(b))return'Il faut une planète ou une grande lune solide.';const v=life(b);v.w=0;v.ms.eau=0;if(v.st&&kard(v.P)<1.05){v.st=0;v.p=0;v.P=0}return cap(leN(b.name))+' est un désert.'}],
  ['rayon','Rayon stérilisant','Éteint toute vie. Dans une galaxie, vide de ses habitants une région de 3 kpc.',b=>{if(!isPl(b)||!life(b).st)return'Il n’y a pas de vie ici.';const v=b.v;v.st=0;v.p=0;v.P=0;v.col=[];mv.sync();return'Toute vie s’éteint sur '+leN(b.name)+'.'},'peuple']]],
 ['Les peuples',[
  ['nouveau','Faire naître un peuple','Sur une planète solide, ou sur une étoile libre d’une galaxie.',b=>{if(!isPl(b))return'Il faut une planète ou une grande lune solide.';const v=life(b);if(v.st===4)return'Un peuple vit déjà ici.';v.st=4;v.p=0;v.P=2e13;v.cy=0;v.ms={eau:1,ind:1,spa:1};v.w=Math.max(v.w,1);mv.sync();const c=mv.civ(v.cid);who=c.id;return'Naissance : '+cLe(c)+' sur '+leN(b.name)+'.'},'peuple'],
  ['savoir','Don de savoir','Le peuple visé gagne un bond technologique.',null,'peuple'],
  ['fleau','Fléau','Il perd la moitié de ses territoires, ou 90 % de son énergie.',null,'peuple'],
  ['discorde','Semer la discorde','Il entre en guerre contre son voisin le plus proche.',null,'peuple'],
  ['paix','Paix divine','Toutes ses guerres cessent.',null,'peuple']]]];
const PW=new Map(POW.flatMap(p=>p[1]).map(p=>[p[0],p]));let pw='main',gateA=null;
function powers(){$('pows').innerHTML=POW.map(([t,L])=>`<h2>${t}</h2><div class="pg">${L.map(p=>`<button data-p="${p[0]}" aria-pressed="${p[0]===pw}">${p[1]}</button>`).join('')}</div>`).join('');document.querySelectorAll('#pows button').forEach(b=>b.onclick=()=>{pw=b.dataset.p;gateA=null;powers()});$('pwd').textContent=nb(PW.get(pw)[2])}
function setSafe(){if(w.sec){w.secOut();clearTrails()}}
function shotT(b){const e=w.orbit(b),view=Math.min(W-ins.r-side(),H-ins.b)/cam.s;return clamp(.26*view/16e3,60*Math.min(w.contact(b,b),1e12)/16e3,e&&e.e<1?.25*e.T:Infinity)}
function civAt(X,Y){const o=org();let m=22,c=0;for(const q of w.Q)if(q.o){const d=Math.hypot(sx(q.x-o.x)-X,sy(q.y-o.y)-Y);if(d<m){m=d;c=q.o}}if(c)return mv.civ(c);const b=hit(X,Y);if(b&&b.v&&b.v.cid)return mv.civ(b.v.cid);if(b&&b.cby){const p=B(b.cby);return p&&p.v?mv.civ(p.v.cid):null}return null}
const starAt=(X,Y,free)=>{const o=org();let m=26,s=null;for(const q of w.Q){if(q.m||q.dust||(free&&q.o))continue;const d=Math.hypot(sx(q.x-o.x)-X,sy(q.y-o.y)-Y);if(d<m){m=d;s=q}}return s};
/* énergie du miracle : ce que votre geste a ajouté ou retiré à l'univers */
function miracle(f){snap();const a=w.energy();let t=f();const b=w.energy(),d=Math.abs(b.E-a.E);if(d>1e20&&isFinite(d)&&!w.flat)t=(t||'')+' Énergie du miracle : '+num(d,2)+' J'+(d>1e30?', soit '+fT(d/LS,2)+' de lumière du Soleil':'')+'.';edited();lists();toast(t&&cap(t));if(tab==='vie')vie()}
function strike(X,Y,h){const P=PW.get(pw);if(!P)return false;const gal=isGal(w);
 if(pw==='main'){if(!h)return false;snap();sel=h.id;setSafe();lists();drag={k:'grab',id:h.id,X,Y,vx:0,vy:0};return true}
 if(pw==='trou'){miracle(()=>{const o=org(),[x,y]=at2(X,Y),b=mk('Trou noir','trou',gal?3e9*MS:10*MS);b.x=o.x+x;b.y=o.y+y;b.vx=o.vx;b.vy=o.vy;let i=2,n=b.name;while(w.B.some(q=>q.name===b.name))b.name=n+' '+i++;w.B.push(b);return'Un trou noir de '+fM(b.m)+' apparaît.'});return true}
 if(pw==='portail'){if(!gal){toast('Ce pouvoir agit dans une galaxie. Ailleurs, posez deux bouches de trou de ver dans l’onglet Ajouter, ou ouvrez une dimension dans l’onglet Mondes.');return true}const q=starAt(X,Y);if(!q){toast('Cliquez près d’une étoile.');return true}if(!gateA||!w.Q.includes(gateA)){gateA=q;toast('Entrée choisie. Cliquez maintenant la sortie.');return true}const a=gateA;gateA=null;miracle(()=>{mv.gate(w,a,q,'Portail divin');return'Les deux régions ne sont plus qu’à un pas l’une de l’autre.'});return true}
 if(P[4]==='peuple'){const c=civAt(X,Y);
  if(pw==='nouveau'&&gal){const q=starAt(X,Y,1);if(!q){toast('Cliquez une étoile libre.');return true}miracle(()=>{const c=mv.seed(w,q);who=c.id;return'Naissance : '+cLe(c)+'.'});return true}
  if(pw==='rayon'&&gal){const o=org(),[x,y]=at2(X,Y);miracle(()=>{let n=0;for(const q of w.Q)if(!q.m&&Math.hypot(q.x-o.x-x,q.y-o.y-y)<3*KPC){if(q.o)n++;q.o=0;q.cap=0;q.ru=w.t+3e7*YR;mv.fl.push({q,t:Date.now(),d:dim.id,c:'#fff3df'})}return n?n+' régions habitées s’éteignent.':'La région est désormais stérile.'});return true}
  if(P[3]){if(h)miracle(()=>P[3](h));else toast('Cliquez une planète.');return true}
  if(!c){toast('Cliquez un territoire ou la planète d’un peuple.');return true}
  who=c.id;miracle(()=>decree(pw,c));return true}
 if(!h){toast('Cliquez un astre.');return true}
 miracle(()=>P[3](h));return true}
function decree(k,c){const H=mv.homeOf(c),oth=mv.alive().filter(e=>e!==c);
 if(k==='savoir'){c.tech=Math.min(10,c.tech+1.5);if(H)H.b.v.P=Math.min(4e26,H.b.v.P*20);return cap(cLe(c))+' reçoit un savoir venu d’ailleurs.'}
 if(k==='fleau'){if(c.gal)for(const d of mv.D)for(const q of d.w.Q)if(q.o===c.id&&!q.cap&&Math.random()<.5)q.o=0;if(H)H.b.v.P*=.1;c.arm*=.5;return'Un fléau ravage '+cLe(c)+'.'}
 if(k==='discorde'){const p=seat(c);const e=oth.map(e=>[e,(R=>R.s==='inconnu'?1e9:R.s==='guerre'?1e12:0)(mv.r(c,e))+(()=>{const q=seat(e);return p&&q?Math.hypot(p.x-q.x,p.y-q.y)/KPC*1e-3:1})()]).sort((a,b)=>a[1]-b[1])[0];if(!e)return'Il n’y a personne à combattre.';mv.set(c,e[0],'guerre','Des présages poussent '+cLe(c)+' à la guerre contre '+cLe(e[0])+'.');return'La discorde est semée.'}
 for(const e of oth)if(mv.rs(c,e)==='guerre'){mv.set(c,e,'paix','Une voix venue du ciel réconcilie '+cLe(c)+' et '+cLe(e)+'.');mv.r(c,e).r=15;mv.r(c,e).g=0}return cap(cLe(c))+' dépose les armes.'}
function aim(o,now){if(!ptr||!pw)return;const h=hit(...ptr);g.globalAlpha=.9;ring(ptr[0],ptr[1],h?0:pw==='rayon'&&isGal(w)?3*KPC*cam.s:13,'#ffe9b8',[4,4]);if(h){const k=nap.on&&nap.P.find(p=>p.b===h),x=k?k.x:sx(h.x-o.x),y=k?k.y:sy(h.y-o.y);ring(x,y,Math.min(k?k.r:pxR(h),300)+11,'#ffe9b8',[6,4])}if(gateA&&w.Q.includes(gateA)){const z=pj(gateA.x-o.x,gateA.y-o.y);ring(z[0],z[1],12,'#8fd0ff')}}
/* astre tenu à la main : il suit le pointeur, sa vitesse est celle du geste dans le temps simulé */
function held(dt){const d=drag;if(!d||d.k!=='grab')return;const b=B(d.id);if(!b){drag=null;return}const o=b.id===frame?ZERO:org(),[x,y]=at2(d.X,d.Y),nx=o.x+x,ny=o.y+y,T=dt*speed;if(playing&&T>0){let vx=(nx-b.x)/T,vy=(ny-b.y)/T;const k=.25;d.vx+=(vx-o.vx-d.vx)*k;d.vy+=(vy-o.vy-d.vy)*k;const v=Math.hypot(d.vx,d.vy),l=.2*C;if(v>l){d.vx*=l/v;d.vy*=l/v}}
 if(busy(b,nx,ny,w.family(b)))return;w.shift(b,nx-b.x,ny-b.y,o.vx+d.vx-b.vx,o.vy+d.vy-b.vy);w.h=0}
$('back').oninput=e=>{const i=+e.target.value;if(past[i])$('backt').textContent=i===past.length-1?'maintenant':'il y a '+Math.round((past[past.length-1].n-past[i].n)/1000)+' s, t = '+fT(past[i].t,3)};
$('back').onchange=e=>{const i=+e.target.value;if(!past[i]||i===past.length-1)return;snap();const q=past[i];past=past.slice(0,i+1);mvLoad(q.s,1);play(false);backs();toast('Vous avez remonté le temps.')};
function backs(){const n=past.length-1;$('back').max=Math.max(0,n);$('back').value=n;$('back').disabled=n<1;$('backt').textContent=n<1?'rien à remonter pour l’instant':'jusqu’à '+Math.round((past[n].n-past[0].n)/1000)+' s en arrière'}

/* ---------- peuples ---------- */
let who=0,hold=0;addEventListener('pointerdown',()=>hold=1,true);addEventListener('pointerup',()=>setTimeout(()=>hold=0,60),true);addEventListener('pointercancel',()=>hold=0,true);
/* remplace un contenu vivant sans casser un clic ou un menu ouvert */
function put1(el,h){if(el._h===h||hold||(el.contains(document.activeElement)&&document.activeElement.tagName==='SELECT'))return;const k=el.contains(document.activeElement)&&document.activeElement.dataset.k;el._h=h;el.innerHTML=h;if(k){const q=el.querySelector('[data-k="'+k+'"]');if(q)q.focus()}}
const PEV=[['guerre','Guerres','Les tensions peuvent dégénérer.'],['allia','Commerce et alliances','Les peuples amis échangent et se défendent entre eux.'],['secess','Sécessions','Un empire trop vaste se brise : ses ordres ne vont pas plus vite que la lumière.'],['port','Portails bâtis par les peuples','Les plus avancés relient une autre galaxie.']];
function peu(full){const L=mv.alive().slice().sort((a,b)=>(b.gal?b.k:b.K)-(a.gal?a.k:a.K));if(!mv.civ(who)||mv.civ(who).dead)who=L[0]?L[0].id:0;const c=mv.civ(who);
 if(full){$('pev').innerHTML=PEV.map(e=>`<label class="opt"><span>${e[1]}<small>${nb(e[2])}</small></span><input type="checkbox" class="sw" id="p-${e[0]}"${mv.ev[e[0]]?' checked':''}></label>`).join('');for(const e of PEV)$('p-'+e[0]).onchange=q=>{snap();mv.ev[e[0]]=q.target.checked?1:0}}
 $('pone').hidden=!c;graph(L);
 put1($('plist'),L.map(q=>`<button data-k="c${q.id}" data-c="${q.id}" aria-pressed="${q.id===who}"><i style="background:${q.col}"></i><span>${esc(q.n)}<small>${TEMP[q.t].n}${q.wd!==dim.id?', autre dimension':''}</small></span><b${q.gal?'':' title="Échelle de Kardashev : 1 = toute l’énergie de sa planète, 2 = de son étoile, 3 = de sa galaxie"'}>${q.gal?q.k+' régions':'type '+num(q.K,2)}</b></button>`).join('')||'<p class="s">Aucun peuple pour l’instant. Faites-en naître un avec l’onglet Pouvoirs, ou ouvrez « Empires galactiques ».</p>');
 if(c){if(document.activeElement!==$('pn'))$('pn').value=c.n;if(document.activeElement!==$('pt'))$('pt').value=c.t;const sp=mv.span(c);
  put1($('pinf'),`<div><dt>${c.gal?'Territoire':'Mondes habités'}</dt><dd>${c.gal?c.k+' régions d’étoiles':c.k}</dd></div><div><dt>Échelle de Kardashev</dt><dd>${num(c.K,3)}</dd></div><div><dt>Technologie</dt><dd>${num(c.tech,2)} sur 10</dd></div><div><dt>Armement</dt><dd>${num(100*c.arm,2)} %</dd></div>${sp?`<div><dt>Un ordre met</dt><dd>${fT(sp,2)} à traverser l’empire</dd></div>`:''}`);
  const O=L.filter(q=>q!==c&&mv.rs(c,q)!=='inconnu');put1($('prel'),O.map(q=>{const R=mv.r(c,q);return`<div class="rel"><i style="background:${q.col}"></i><span>${esc(q.n)}</span><select data-k="r${q.id}" data-r="${q.id}" aria-label="Relation avec ${esc(q.n)}">${['guerre','treve','paix','commerce','alliance'].map(s=>`<option value="${s}"${s===R.s?' selected':''}>${ETAT[s]}</option>`).join('')}</select><em class="rb"><i style="left:${Math.min(50,50+R.r/2)}%;width:${Math.abs(Math.round(R.r))/2}%;background:${R.r<0?'#ff5a4d':'#9fe3c0'}"></i></em></div>`}).join('')||'<p class="s">Ce peuple se croit seul.</p>')}
 put1($('plog'),mv.log.slice(-14).reverse().map(l=>`<li style="border-left:3px solid ${ECOL[l.k]||'#6d8ea0'};padding-left:9px">${esc(nb(l.t))}</li>`).join('')||'<li>Rien encore.</li>')}
/* carte des relations */
function graph(L){const c=$('pgr'),w1=c.clientWidth,h1=c.clientHeight,x=c.getContext('2d');if(!w1)return;if(c.width!==w1*DPR){c.width=w1*DPR;c.height=h1*DPR}x.setTransform(DPR,0,0,DPR,0,0);x.clearRect(0,0,w1,h1);x.font='500 13px Figtree,system-ui,sans-serif';x.textBaseline='middle';const M=L.slice(0,12),n=M.length,P=new Map();M.sort((a,b)=>a.id-b.id).forEach((q,i)=>{const a=-Math.PI/2+TAU*i/n;P.set(q.id,[w1/2+(n<2?0:(w1/2-78)*Math.cos(a)),h1/2+(n<2?0:(h1/2-36)*Math.sin(a)),q])});
 for(const k in mv.rel){const R=mv.rel[k],a=P.get(R.a),b=P.get(R.b);if(!a||!b||R.s==='inconnu')continue;x.strokeStyle=ECOL[R.s];x.globalAlpha=R.s==='paix'?.35:.95;x.lineWidth=R.s==='guerre'?3:R.s==='paix'?1:2;x.setLineDash(R.s==='commerce'?[3,4]:[]);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}
 x.setLineDash([]);x.globalAlpha=1;for(const[X,Y,q]of P.values()){const r=q.gal?clamp(4+Math.sqrt(q.k)*.5,5,15):clamp(5+8*(q.K-.5),5,15);x.fillStyle=q.col;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill();if(q.id===who){x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.arc(X,Y,r+3,0,TAU);x.stroke()}const t=q.n.split(' ').pop(),tw=x.measureText(t).width,L1=X<w1/2-4;x.fillStyle='#e8f1f5';x.fillText(t,clamp(Math.abs(X-w1/2)<6?X-tw/2:L1?X-r-6-tw:X+r+6,2,w1-tw-2),Math.abs(X-w1/2)<6?(Y<h1/2?Y-r-9:Y+r+10):Y)}}
$('pgr').onclick=e=>{const r=$('pgr').getBoundingClientRect(),L=mv.alive().slice().sort((a,b)=>(b.gal?b.k:b.K)-(a.gal?a.k:a.K)).slice(0,12).sort((a,b)=>a.id-b.id),n=L.length;let m=30;L.forEach((q,i)=>{const a=-Math.PI/2+TAU*i/n,d=Math.hypot(r.width/2+(n<2?0:(r.width/2-78)*Math.cos(a))-(e.clientX-r.left),r.height/2+(n<2?0:(r.height/2-36)*Math.sin(a))-(e.clientY-r.top));if(d<m){m=d;who=q.id}});peu()};
$('plist').onclick=e=>{const b=e.target.closest('[data-c]');if(b){who=+b.dataset.c;hold=0;peu()}};
$('prel').onchange=e=>{const q=mv.civ(+e.target.dataset.r),c=mv.civ(who);if(!q||!c)return;snap();const s=e.target.value,R=mv.r(c,q);mv.set(c,q,s,'Par volonté divine, '+{guerre:cLe(c)+' entre en guerre contre '+cLe(q),treve:cLe(c)+' et '+cLe(q)+' cessent le feu',paix:cLe(c)+' et '+cLe(q)+' font la paix',commerce:cLe(c)+' et '+cLe(q)+' commercent',alliance:cLe(c)+' et '+cLe(q)+' s’allient'}[s]+'.');R.r={guerre:-70,treve:-20,paix:8,commerce:35,alliance:75}[s];R.g=s==='guerre'?30:0;e.target.blur();hold=0;peu()};
$('pn').onchange=e=>{const c=mv.civ(who);if(c&&e.target.value.trim()){snap();c.n=e.target.value.trim().slice(0,32);c.g='';peu()}};
$('pt').innerHTML=Object.entries(TEMP).map(([k,t])=>`<option value="${k}">${cap(t.n)}</option>`).join('');$('pt').onchange=e=>{const c=mv.civ(who);if(c){snap();c.t=e.target.value;e.target.blur();peu()}};
for(const[i,k]of[['psav','savoir'],['pfle','fleau'],['pdis','discorde'],['ppax','paix']])$(i).onclick=()=>{const c=mv.civ(who);if(c){miracle(()=>decree(k,c));peu()}};
$('pgo').onclick=()=>{const c=mv.civ(who);if(!c)return;const d=mv.D.find(d=>d.id===c.wd);if(d&&d!==dim)enter(d,1);const q=seat(c);if(!q)return;if(c.gal){follow=null;const o=org();cam.x=q.x-o.x;cam.y=q.y-o.y;cam.s=Math.max(cam.s,room()/(45*KPC));lists()}else center(c.home)};

/* ---------- mondes parallèles ---------- */
const PRE=[['Comme ici',1,1,0],['Gravité triplée',3,1,0],['Gravité faible',.2,1,0],['Lumière lente',1,100,0],['Monde plat, gravité en 1/r',1,1,1]];
const ltxt=l=>[l.g!==1?'G × '+num(l.g,3):'',l.c!==1?'lumière ÷ '+num(l.c,3):'',l.f?'gravité en 1/r':''].filter(Boolean).join(', ')||'lois réelles';
function dims(){if(!mv)return;$('dl').innerHTML=mv.D.map(d=>`<div class="dm${d===dim?' on':''}"><div><b>${esc(d.name)}</b><small>${ltxt(d.law)}, ${d.w.B.length} astre${d.w.B.length>1?'s':''}, t = ${fT(d.w.t,3)}</small></div>${d===dim?'<span>vous êtes ici</span>':`<button data-go="${d.id}">Y aller</button>`}${mv.D.length>1&&d!==dim?`<button data-rm="${d.id}" aria-label="Effacer ${esc(d.name)}">Effacer</button>`:''}</div>`).join('');
 $('dl').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>enter(mv.D.find(d=>d.id===+b.dataset.go),1));$('dl').querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{snap();const id=+b.dataset.rm;mv.D=mv.D.filter(d=>d.id!==id);for(const d of mv.D)d.w.B=d.w.B.filter(q=>q.dim!==id);edited();mv.sync();everything()});
 $('dnew').disabled=$('dport').disabled=mv.D.length>3}
$('dpre').innerHTML=PRE.map((p,i)=>`<option value="${i}">${p[0]}</option>`).join('')+'<option value="-1">Personnalisées</option>';
$('dwhat').innerHTML='<option value="copie">Copie de cet univers</option><option value="rien">Vide</option>'+SC.filter(s=>!['rien','miroir','empires','galaxies'].includes(s.id)).map(s=>`<option value="${s.id}">${s.n}</option>`).join('');
$('dpre').onchange=e=>{const p=PRE[+e.target.value];if(p){$('dg').value=num(p[1]);$('dc').value=num(p[2]);$('df').value=p[3]}};
for(const i of['dg','dc','df'])$(i).onchange=()=>{$('dpre').value=-1};
const getLaw=()=>({g:clamp(parse($('dg').value)||1,.01,50),c:clamp(parse($('dc').value)||1,.1,300),f:+$('df').value});
function mkDim(link){const L=getLaw(),k=$('dwhat').value;if(mv.D.length>3)return;snap();let W,S=sc;if(k==='copie')W=mv.twin(w);else{setLaw(L);const r=build(k);setLaw(dim.law);W=r.w;S=r.s}
 const p=PRE.find(p=>p[1]===L.g&&p[2]===L.c&&p[3]===L.f),n0=k==='copie'?'Univers parallèle':k==='rien'?'Néant':S.n,d=newDim(W,S,{name:n0+(p&&p[0]==='Comme ici'?'':', '+(p?p[0].toLowerCase():ltxt(L))),law:L,speed:k==='copie'?speed:S.sp});d.cam=k==='copie'?{...cam}:{x:0,y:0,s:room()*.96/S.span};d.view0=d.cam.s;setLaw(L);W.rebase();setLaw(dim.law);if(k==='copie'){const i=w.B.findIndex(b=>b.id===sel);d.sel=(W.B[i]||W.B[0]||{}).id}
 if(link){const o=org(),r1=.27*room()/cam.s,a=Math.random()*TAU,x=o.x+cam.x+r1*Math.cos(a),y=o.y+cam.y+r1*Math.sin(a),r2=.27*S.span,R=clamp(.012*Math.min(room()/cam.s,S.span),2e7,isGal(w)?.5*KPC:3e9);const go2=()=>mv.portal(w,x,y,W,k==='copie'?x:r2*Math.cos(a),k==='copie'?y:r2*Math.sin(a),{R,m:isGal(w)?1e6*MS:MJ});const[P]=go2();setLaw(L);{const q=W.B[W.B.length-1];W.B.pop();mv.park(W,q);W.B.push(q);W.rebase()}setLaw(dim.law);sel=P.id;toast('Un portail s’ouvre. Double-cliquez dessus pour le franchir, ou envoyez-y un astre.')}
 d.start=W.save();mv.sync();edited();everything();if(!link)enter(d,1)}
$('dnew').onclick=()=>mkDim(0);$('dport').onclick=()=>mkDim(1);
function law1(l){snap();dim.law=l;setLaw(dim.law);UV[0][1]=C;w.flat=dim.law.f?1:0;for(const b of w.B)if(b.nat==='trou'||b.nat==='blanc')b.R=rOf('trou',b.m);edited();clearTrails();everything();}
$('dlaw').onclick=()=>{law1(getLaw());toast('Les lois changent : '+ltxt(dim.law)+'.')};

/* ---------- mesures ---------- */
function curve(id,key,f){const c=$(id);if(!c)return;const w1=c.clientWidth,h1=c.clientHeight,x=c.getContext('2d');c.width=w1*DPR;c.height=h1*DPR;x.scale(DPR,DPR);x.font='13px Figtree,sans-serif';if(plot.length<2){x.fillStyle='#9dbccb';x.fillText('La courbe se trace quand le temps avance.',12,h1/2+4);return}
 let a=Infinity,b=-Infinity;for(const p of plot){a=Math.min(a,p[key]);b=Math.max(b,p[key])}const same=b-a<1e-6*Math.abs(b);if(same){a*=.99;b*=1.01}const t0=plot[0].t,t1=plot[plot.length-1].t,X=t=>8+(w1-16)*(t-t0)/(t1-t0||1),Y=v=>h1-24-(h1-46)*(v-a)/(b-a);
 x.strokeStyle='#ff7657';x.lineWidth=2;x.lineJoin='round';x.beginPath();plot.forEach((p,i)=>i?x.lineTo(X(p.t),Y(p[key])):x.moveTo(X(p.t),Y(p[key])));x.stroke();x.fillStyle='#9dbccb';
 x.fillText(same?'constante : '+f(plot[0][key]):'max '+f(b),8,15);if(!same)x.fillText('min '+f(a),8,h1-7);const s='durée '+fT(Math.abs(t1-t0));x.fillText(s,w1-8-x.measureText(s).width,h1-7)}
const pref=e=>sc.ref&&w.B.find(q=>q.name===sc.ref)||e.c.P;
let mkey='';
$('rbig').onclick=()=>{const on=(dim.law.c||1)>=99;law1({...dim.law,c:on?1:100});mes(1);if(!on)toast('La lumière est 100 fois plus lente : les retards et les rotations d’orbite sont 10 000 fois plus grands.')};
function mes(force){relTab();const b=cur(),e=b&&w.orbit(b),k=b&&trk.get(b.id),ky=b?b.id+'|'+(e?e.c.P.id:''):'';
 if(force||ky!==mkey){mkey=ky;$('mes').innerHTML=b?`<h2>${esc(b.name)}</h2>`+(e?`<span class="s">Distance ${esc(aN(pref(e).name))}</span><canvas class="plot" id="p1"></canvas><span class="s">Vitesse par rapport ${esc(aN(pref(e).name))}</span><canvas class="plot" id="p2"></canvas><dl id="m1"></dl>`:'<p class="s">Cet astre est le plus massif : il n’orbite autour d’aucun autre.</p>'):''}
 if(e&&$('m1')){curve('p1','r',fD);curve('p2','v',fV);const d=[];
  d.push(['Vitesse aréolaire (2ᵉ loi)',num(Math.abs(e.h)/2,5)+' m²/s']);
  if(e.e<1){d.push(['Période prévue (3ᵉ loi)',fT(e.T,5)],['Période chronométrée',k&&k.T?fT(k.T,5):'tour en cours']);
   if(e.e>.004&&b.nat!=='galaxie'){const gr=6*Math.PI*e.mu/(C2*e.a*(1-e.e**2)),u=x=>{const o=x/DEG;if(Math.abs(o)>.01)return num(o,3)+'° par tour';const c=o*3600*100*YR/e.T;return Math.abs(c)<.02?'nulle':num(c,3)+'″ par siècle'};
    d.push(['Précession mesurée',k&&k.k>=2?u(k.pw/k.k*e.dir):'après 3 périastres'],['Précession relativiste prévue',u(gr)])}}
  $('m1').innerHTML=(e.mu/(e.r*C2)>.002?'<p class="s">Champ fort : la relativité domine et les lois de Kepler ne s’appliquent plus telles quelles.</p>':'')+d.map(q=>`<div><dt>${q[0]}</dt><dd>${q[1]}</dd></div>`).join('')}
 $('k3').innerHTML=w.B.map(b=>[b,w.orbit(b),trk.get(b.id)]).filter(q=>q[1]&&q[1].e<1&&q[0].nat!=='galaxie'&&q[1].c.P.nat!=='galaxie').sort((a,b)=>a[1].a-b[1].a).slice(0,14).map(([b,e,k])=>{const T=k&&k.T;return`<tr><td>${esc(b.name)}</td><td>${fD(e.a)}</td><td>${T?fT(T):'en cours'}</td><td>${T?num((T/YR)**2*(e.mu/(G*MS))/(e.a/AU)**3*(AU**3/(YR**2*G*MS/(4*Math.PI**2))),4):'–'}</td></tr>`}).join('')||'<tr><td colspan="4">Aucune orbite fermée.</td></tr>';
 const E=w.energy(),R=w.ref,s=Math.max(Math.abs(R.E),R.K,1e-300),loss=w.egw>1e-9*s,dr=Math.abs(E.E+w.heat+w.egw-w.gw0-R.E)/s,dl=Math.abs(E.L-R.L)/Math.max(Math.abs(R.L),R.Ls,1e-300);
 let comp=0;for(const b of w.B){const o=w.orbit(b);if(o)comp=Math.max(comp,o.mu/(o.r*C2))}
 const q=x=>x<1e-13?'< 10⁻¹³':num(x,2);
 $('cons').innerHTML=[['Énergie cinétique',num(E.K)+' J'],['Énergie potentielle',num(E.W)+' J'],['Énergie totale',num(E.E)+' J'],...(w.shock>0?[['Dissipée dans les chocs',num(w.shock)+' J']]:[]),...(loss?[['Emportée par les ondes',num(w.egw)+' J']]:[]),['Écart sur l’énergie',q(dr)+(comp>1e-3?' (ordre 1/c⁴ négligé)':'')],['Moment cinétique',num(E.L)+' J·s'],['Écart sur le moment cinétique',q(dl)+(loss&&comp>1e-3?' (ondes)':'')]].map(q=>`<div><dt>${q[0]}</dt><dd>${q[1]}</dd></div>`).join('');
 $('jr').innerHTML=w.log.slice(-12).reverse().map(l=>`<li>${esc(nb(l.txt))}<small>t = ${fT(l.t)}</small></li>`).join('')||'<li>Aucun événement pour l’instant.</li>'}

/* ---------- onglet Vie ---------- */
const EV=[['abio','Apparition spontanée de la vie','Dans des océans liquides, après quelques centaines de millions d’années.'],['pans','Panspermie','Un astéroïde porteur de microbes peut ensemencer une planète habitable.'],['civ','Civilisation','La vie complexe peut donner une espèce technologique.'],['esp','Conquête spatiale','Satellites, puis colonies sur les autres mondes du système.'],['dys','Sphère de Dyson','Des capteurs entourent l’étoile. Leur matière vient d’une planète, qui maigrit.'],['vieil','Vieillissement des étoiles','Leur éclat augmente, puis elles deviennent géantes et s’éteignent.'],['pluie','Pluie naturelle d’astéroïdes','Un corps de 10 km tous les 100 millions d’années environ, bien plus au début.'],['fin','Effondrement possible','Une civilisation sans colonie dure 10 000 ans en moyenne.']];
const AST={roche:{nat:'roche',name:'Astéroïde rocheux',rho:2700,w:0,col:'#a39a90',l:'Rocheux'},glace:{nat:'glace',name:'Astéroïde glacé',rho:1100,w:.5,col:'#dff1ff',l:'Glacé'},vie:{nat:'roche',name:'Astéroïde porteur de vie',rho:1700,w:.1,bio:1,col:'#9fe3c0',l:'Porteur de vie'}};
const tir={k:'glace',D:800e3,v:12e3,n:1};
function evs(){$('evs').innerHTML=EV.map(e=>`<label class="opt"><span>${e[1]}<small>${nb(e[2])}</small></span><input type="checkbox" class="sw" id="e-${e[0]}"${w.opt.ev[e[0]]?' checked':''}></label>`).join('')+`<label class="opt"><span>Ralentir aux grandes étapes<small>Le temps ralentit seul quand une civilisation naît ou qu’une étoile meurt.</small></span><input type="checkbox" class="sw" id="e-slow"${show.slow?' checked':''}></label>`;
 for(const e of EV)$('e-'+e[0]).onchange=q=>{snap();w.opt.ev[e[0]]=q.target.checked?1:0;if(w.t===0)start=w.save()};$('e-slow').onchange=q=>show.slow=q.target.checked?1:0}
function shot(){const b=cur(),a=AST[tir.k];document.querySelectorAll('#akind button').forEach(q=>q.setAttribute('aria-pressed',q.dataset.k===tir.k));$('vgo').disabled=!b;$('vgo').textContent=b?'Lancer vers '+leN(b.name):'Choisissez une cible';
 for(const[i,v]of[['aD',tir.D/1e3],['aV',tir.v/1e3],['aN',tir.n]])if(document.activeElement!==$(i))$(i).value=num(v,4);
 const m=Math.PI/6*tir.D**3*a.rho,vi=b?Math.sqrt(tir.v**2+Math.max(0,2*G*b.m/b.R)):tir.v;$('ainf').textContent=nb('Chacun pèse '+num(m,3)+' kg et apportera environ '+num(.5*m*Math.min(vi,C)**2,2)+' J'+(a.w?', avec '+num(a.w*m*.8/OCEAN,2)+' océan d’eau':'')+'.')}
document.querySelectorAll('#akind button').forEach(q=>q.onclick=()=>{tir.k=q.dataset.k;if(tir.k==='vie'&&tir.D>2e4)tir.D=5e3;if(tir.k==='glace'&&tir.D<2e4)tir.D=8e5;shot()});
for(const[i,k,u,l,h]of[['aD','D',1e3,10,1.9e6],['aV','v',1e3,500,9e4],['aN','n',1,1,12]]){const q=$(i);q.onfocus=()=>q.select();q.onchange=()=>{const v=parse(q.value);if(isFinite(v)){tir[k]=clamp(v*u,l,h);if(k==='n')tir.n=Math.round(tir.n)}q.blur();shot()};q.onkeydown=e=>{if(e.key==='Enter')q.blur()}}
$('vgo').onclick=()=>{const b=cur();if(!b)return;setRev(false);snap();if(w.sec){w.secOut();clearTrails()}const back=speed>w.nbMax()?speed:0,v=Math.sqrt(tir.v**2+Math.max(0,2*G*b.m/b.R)),e=w.orbit(b),view=Math.min(W-ins.r-side(),H-ins.b)/cam.s,R=b.nat==='ver'?b.R:Math.min(w.contact(b,b),1e12),dt=clamp(.26*view/tir.v,50*R/v,e&&e.e<1?.3*e.T:Infinity);
 const a=AST[tir.k],L=w.launch(b,{...a,D:tir.D,v:tir.v,n:tir.n,dt});if(!L.length){toast('Tir impossible : la trajectoire est trop longue à calculer, ou la cible n’est plus là au moment prévu.');return}
 if(isPl(b))life(b);edited();lists();setSpeed(dt/4.5);if(back)prevSp=back;play(true);toast((L.length>1?L.length+' astéroïdes lancés':cap(leN(L[0].name))+' est lancé')+'. Impact dans '+fT(dt,2)+'.')};
$('vnext').onclick=()=>{const b=cur(),v=b&&isPl(b)&&life(b);if(!v)return;snap();if(v.w<.02){v.w=1;toast('L’eau manquait : la planète reçoit un océan terrestre.')}if(v.st<4){w.up(b,v);v.ms.eau=1}else v.P=Math.min(v.P*30,4e26);if(w.slow){if(show.slow)setSpeed(Math.min(speed,w.slow*YR));w.slow=0}const H=w.hab(b);if(H.z||H.mass)toast('Attention : '+(H.z>0?'cette planète est trop chaude':H.z<0?'cette planète est trop froide':'cette planète est trop légère')+', cette vie ne tiendra pas.');vie()};
const bar=(p,c)=>`<i class="bar"><i style="width:${clamp(p,0,100)}%${c?';background:'+c:''}"></i></i>`;
function vie(){const b=cur(),v=b&&isPl(b)&&life(b);shot();$('vnext').disabled=!v||(v.st===4&&v.P>3.8e26);$('vcen').textContent=b&&follow===b.id?'Libérer la vue':'Centrer dessus';
 if(!v){$('vst').innerHTML='<p class="s">'+nb(!b?'L’univers est vide.':'Cet astre ne peut pas porter la vie en surface : il faut une planète ou une lune solide de plus de 1 000 km de rayon. Il reste une cible possible pour vos astéroïdes.')+'</p>';$('vh').innerHTML='';return}
 const H=w.hab(b),row=(l,t,ok,x)=>`<div><dt>${l}</dt><dd>${t}<small class="${ok?'yes':'no'}">${x}</small></dd></div>`,lq=v.w>=.02;
 let h='<dl>'+row('Lumière reçue',num(H.S,3)+' fois celle de la Terre',!H.z,H.S===0?'aucune étoile':H.z>0?'trop chaud, la limite est '+num(H.in,3):H.z<0?'trop froid, la limite est '+num(H.out,2):'zone habitable')+row('Masse',fM(b.m),!H.mass,H.mass?'trop légère, il faut 0,3 masse terrestre':'suffisante pour garder son air')+row('Eau',num(v.w,3)+(v.w<2?' océan':' océans'),lq&&!H.z,!lq?'insuffisante, il en faut 0,02':H.z>0?'en vapeur':H.z<0?'gelée':'liquide')+(H.left!==null&&isFinite(H.left)?row('Habitable encore',fT(Math.max(0,H.left),2),H.left>1e8*YR,'avant que l’étoile brille trop'):'')+'</dl><ol class="steps">';
 for(let i=1;i<5;i++){const done=v.st>=i,now=v.st===i-1,p=done?100:now?100*v.p/v.nd[i-1]:0,off=(i===1&&!w.opt.ev.abio)||(i===4&&!w.opt.ev.civ);h+=`<li class="${done?'ok':now?'now':''}"><span>${STG[i]}</span><small>${done?'atteint':now?off?'événement désactivé':H.ok?'encore '+fT((v.nd[i-1]-v.p)*YR,2):'en attente de bonnes conditions':''}</small>${bar(p)}</li>`}
 if(v.st===4){const K=kard(v.P),s=H.s,D=s&&s.dy&&s.dy.by===b.id?s.dy.f:0;h+=`<li class="now"><span>Échelle de Kardashev : ${num(K,3)}</span><small>${num(v.P,2)} W</small>${bar(100*(K-.5)/1.56,'#ffc46b')}</li><li class="${v.col.length?'ok':''}"><span>Colonies</span><small>${v.col.length?v.col.map(i=>B(i)&&esc(B(i).name)).filter(Boolean).slice(0,5).join(', '):w.opt.ev.esp?'à partir de 3 × 10¹⁴ W':'événement désactivé'}</small></li><li class="${D>=.995?'ok':''}"><span>Sphère de Dyson</span><small>${D?num(100*D,2)+' %':w.opt.ev.dys&&w.opt.ev.esp?'après le type I':'événement désactivé'}</small>${bar(100*D,'#ff7657')}</li>`}
 $('vst').innerHTML=h+'</ol>';$('vh').innerHTML=v.h.slice(-9).reverse().map(l=>`<li>${esc(nb(l.x))}<small>t = ${fT(l.t)}</small></li>`).join('')||'<li>Rien encore.</li>'}

/*UNIVERS*/
/* relit un univers enregistré, y compris ceux des versions précédentes (une seule dimension) */
function resume(u){if(u.v!==2){const m=new Multi();u={v:2,cur:1,m:{...m.save(),did:2},D:[{id:1,name:'Dimension d’origine',law:{g:1,c:1,f:0},sc:u.sc,epoch:u.epoch,speed:u.sp,show:u.show,frame:u.frame,sel:u.sel,cam:null,view0:0,w:u.w}]}}
 mvLoad(u);if(!dim.cam||!view0)fit();else cam={...dim.cam};mv.sync();addInit();addForm();note1(1);ratio=1;play(false);if(tab==='ajout'||tab==='dieu')go('astre');everything()}

/* ---------- commandes ---------- */
$('scn').onchange=e=>open(e.target.value);$('orig').onclick=()=>open($('scn').value||sc.id);
$('play').onclick=()=>play(!playing);$('undo').onclick=undo;$('del').onclick=del;
$('rev').onclick=()=>setRev(!rev);
$('rst').onclick=()=>{setRev(false);snap();dim.kf=[];dim.kb=0;const o=w.opt;w.load(start);w.flat=dim.law.f?1:0;w.opt=o;w.log=[];w.rebase();dim.why=undefined;mv.sync();clearTrails();everything();play(false)};
$('sel').onchange=$('vsel').onchange=e=>{sel=+e.target.value;plot=[];lists();if(tab==='vie')vie();else form()};
$('cen').onclick=$('vcen').onclick=()=>center(follow===sel?null:sel);$('near').onclick=$('vnear').onclick=()=>center(sel,Math.min(W-ins.r-side(),H-ins.b)*.2);
$('fr').onchange=e=>center(+e.target.value||null);$('ref').onchange=e=>{const v=e.target.value;setFrame(v==='bary'?v:+v||null)};
$('sp').oninput=e=>{speed=sp0*10**+e.target.value;prevSp=0};
/* ---------- boucle ---------- */
const DF=new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
let lt=0,tick=0,seen=0,mvs=0,ptoast=0,lastP=0,lastK=0;
function hud(){const d=speed*(playing?ratio:1),per=x=>fT(x,2);$('spo').textContent=(rev?'− ':'')+per(speed)+' par seconde'+(playing&&ratio<.85&&!dim.why?', calcul limité à '+per(d):'');
 const y=w.epoch?new Date(w.epoch+w.t*1000):null;$('tm').textContent=y&&isFinite(y)?(y.getUTCFullYear()<1?num(1-y.getUTCFullYear(),6)+' av. J.-C.':DF.format(y)):w.t<0?'− '+fT(-w.t,4):fT(w.t,4);chips();$('tl').textContent=w.t<0?(y&&isFinite(y)?fT(-w.t,3)+' avant le départ':'avant le départ'):y&&isFinite(y)?'soit '+fT(w.t,3)+' écoulés':'temps écoulé';
 let m=120/cam.s;const u=m<1e4?1:m<2e9?1e3:m<2e4*AU?AU:m<3e3*LY?LY:KPC;m/=u;const p=10**Math.floor(Math.log10(m)),q=m/p,n=(q>=5?5:q>=2?2:1)*p;$('sct').textContent=fD(n*u,3);$('scb').style.width=n*u*cam.s+'px';$('scl').hidden=!!show.grid&&!nap.on;if(nap.on&&show.grid&&!nap.sheet)$('sct').textContent='1 carreau = '+fD(gStep(),3),$('scb').style.width=gStep()*cam.s+'px';
 const c=ptr&&at2(...ptr);$('xy').textContent=nap.sheet?(c&&w.B.length?'Ici, une horloge immobile perd '+slowT(phiAt(c[0]+org().x,c[1]+org().y)):''):!show.grid?'':c?'x = '+fD(c[0],4)+'   y = '+fD(c[1],4):B(follow)&&B(follow).id!==frame?cap(leN(B(follow).name))+' : x = '+fD(B(follow).x-org().x,4)+'   y = '+fD(B(follow).y-org().y,4):'Origine : '+orgName()}
/* choisir entre calcul complet à N corps et temps long */
let prevSp=0;
function step(d,dt,ms){const W=d.w,me=d===dim,sp=me?speed:d.speed,want=dt*sp;if(!d.lim||tick%20===0)d.lim=W.nbMax();W.fast=sp>d.lim;
 if(sp>d.lim){if(!W.sec){if(d.why===undefined||tick%15===0)d.why=W.secWhy();if(d.why===null){W.secIn();if(me){trails.clear();trk.clear();plot=[]}}}
  if(W.sec){W.secStep(want,Math.min(want,dt*d.lim/25*.22));W.evolve(want);return want}}
 else{d.why=null;if(W.sec){W.secOut();if(me)clearTrails()}}
 const got=W.advance(want,ms);W.evolve(got);return got}
/* filet de sécurité : une erreur ou une valeur impossible ramène au dernier état sain, sans jamais figer la page */
const BAD=[];let fails=0;
const fin=W=>{for(const b of W.B)if(!isFinite(b.x+b.y+b.vx+b.vy+b.m+b.R))return b;return null};
function rescue(why1){BAD.push(why1);console.warn('simulateur :',why1);fails++;drag=null;ghost=null;vkFix=0;setLaw(dim.law);let ok=false;
 for(const d of mv.D){const L=d.kf||[],dirty=fin(d.w)||fails>1;if(!dirty)continue;while(L.length){const k=L.pop();d.kb-=k.s.length+(k.m?k.m.length:0);try{const W=new World();W.load(k.s);if(fin(W))continue;d.w.load(k.s);d.w.flat=d.law.f?1:0;d.w.h=0;ok=true;break}catch{}}if(!ok&&fin(d.w))d.w.B=d.w.B.filter(b=>isFinite(b.x+b.y+b.vx+b.vy+b.m+b.R))}
 w.Q=w.Q.filter(q=>isFinite(q.x+q.y+q.vx+q.vy));if(!isFinite(cam.x+cam.y+cam.s)||!(cam.s>0)){follow=null;fit()}clearTrails();dim.why=undefined;dim.lim=0;
 if(fails>6){fails=0;try{open(SC.some(q=>q.id===sc.id)?sc.id:'solaire')}catch{open('solaire')}toast('Cet univers n’était plus calculable. Le scénario a été relancé.');return}
 try{lists();if(tab==='astre')form()}catch{}toast('Un calcul est devenu impossible : retour juste avant.')}
function loop(t){requestAnimationFrame(loop);if(cfg.fps&&t-lt<1000/cfg.fps-4)return;try{const t0=performance.now(),d0=t-lt;turn(t);meter(t,d0,performance.now()-t0);for(const d of mv.D){const b=fin(d.w);if(b)throw Error('valeur impossible : '+b.name+' '+b.nat+' '+[b.x,b.y,b.vx,b.vy,b.m,b.R].join(' '))}if(tick%120===0)fails=0}catch(e){try{rescue((e&&e.stack||String(e)).slice(0,700))}catch(f){console.error(f)}}}
function turn(t){if(!(cam.s>0&&isFinite(cam.x+cam.y+cam.s+view0)&&view0>0)){follow=null;fit()}const dt=Math.min(.05,(t-lt)/1000||.016);lt=t;
 if(playing&&w.B.length){prim=w.B.map(b=>{const p=w.primary(b);return p?w.B.indexOf(p):-1});held(dt);const want=dt*speed,go1=rev?stepBack:step,got=go1(dim,dt,mv.D.length>1&&MOD.dims?qo.ms*.7:qo.ms);if(!rev)dim.acc+=got;
  if(MOD.dims)for(const d of mv.D)if(d!==dim&&d.w.B.length){setLaw(d.law);const q=go1(d,dt,3);if(!rev)d.acc+=q;d.w.slow=0;d.w.dirty=false;setLaw(dim.law)}
  if(w.stop){toast(w.stop);w.stop=null;play(false)}
  ratio+=(got/want-ratio)*.08;for(const b of w.B){const a=omega(b);if(a)vis.set(b.id,((vis.get(b.id)||0)+(rev?-1:1)*Math.sign(a)*Math.min(Math.abs(a)*got,.014))%TAU)}
  if(w.slow){if(show.slow)setSpeed(w.slow<0?Math.min(sp0,10*DAY):Math.min(speed,w.slow*YR));w.slow=0}
  if(prevSp&&!rev&&!w.B.some(b=>b.tir&&b.tir>w.t)){const p=prevSp;prevSp=0;setTimeout(()=>{if(!prevSp)setSpeed(p)},2500)}
  if(w.gone){const q=w.gone;w.gone=null;if(follow===q.id||(sel===q.id&&sc.id==='miroir')){const d=mv.D.find(d=>d.id===q.to);if(d){if(follow===q.id){d.follow=q.id;d.off={x:0,y:0};d.cam.s=cam.s}if(frame===q.id)d.frame=q.id;d.sel=q.id;follow=null;if(frame===q.id)frame=null;enter(d,1)}}}
  if(w.dirty){w.dirty=false;prim=[];if(w.last){if(sel===w.last.b)sel=w.last.a;if(follow===w.last.b){follow=w.last.a;off={x:0,y:0};lc=null}if(frame===w.last.b){frame=w.last.a;clearTrails()}}for(const k of trails.keys())if(!B(k))trails.delete(k);lists();form()}
  while(seen<w.log.length){const l=w.log[seen++];toast(l.txt);flash(l)}if(w.log.length>400){w.log.splice(0,200);seen=w.log.length}
  const b=cur(),e=b&&!w.sec&&w.orbit(b);if(e){const S=pref(e);if(plot.ref!==S.id){plot=[];plot.ref=S.id}plot.push({t:w.t,r:Math.hypot(b.x-S.x,b.y-S.y),v:Math.hypot(b.vx-S.vx,b.vy-S.vy)});if(plot.length>900){const q=plot.ref;plot=plot.filter((p,i)=>i%2||i>600);plot.ref=q}}}
 if(seen>w.log.length)seen=w.log.length;
 if(playing&&rev&&tick%12===0)mv.light();
 if(playing&&!rev&&cfg.mem&&t-lastK>900){lastK=t;for(const d of mv.D){const k=d.kf&&d.kf[d.kf.length-1];if(!k||k.t<d.w.t)rec1(d)}}
 if(playing&&!rev&&MOD.peu&&tick%6===0){mv.tick(mv.D.map(d=>[d,d.acc]));for(const d of mv.D)d.acc=0;while(mvs<mv.log.length){const l=mv.log[mvs++];if(['guerre','portail','secession','alliance','naissance'].includes(l.k)&&t-ptoast>1500){ptoast=t;toast(l.t)}if(l.k==='guerre'&&show.slow&&!isGal(w)&&w.sec)setSpeed(Math.min(speed,YR))}}
 if(mvs>mv.log.length||mv.log.length>=80)mvs=mv.log.length;
 if(playing&&!rev&&cfg.mem&&t-lastP>(w.Q.length>600?4000:2000)&&!drag){lastP=t;stash();past.push({n:Date.now(),t:w.t,s:mvSave()});if(past.length>Math.min(45,3+cfg.mem))past.shift();if(tab==='dieu'&&document.activeElement!==$('back'))backs()}
 meterD(0);const vis1=!$('app').classList.contains('min')&&!$('app').classList.contains('cine');if(tab==='ajout'&&vis1&&tick%3===0)face(t);draw();meterD(1);if(tab==='ajout'&&vis1&&tick%12===0)facts();if(nap.sheet&&tick%10===0)napInfo();if(!vis1){if(++tick%10===0)hud();return}if(tab==='vue'&&tick%20===0)perf();if(++tick%10===0||(ptr&&tick%3===0&&!playing)){hud();if(tab==='astre'){const b=cur(),c=b&&w.central(b);if(playing&&b&&fkey!==b.id+b.nat+(c?c.P.id:'')+frame&&!$('form').contains(document.activeElement))form();else refresh()}else if(tab==='mes')mes();else if(tab==='vie')vie();else if(tab==='peu'&&tick%20===0)peu();else if(tab==='dim'&&tick%60===0&&!hold)dims()}}
/* la page peut être masquée ou réduite à rien (panneau fermé, changement d'onglet) : on garde alors la dernière taille utile, sinon l'échelle tomberait à zéro pour toujours */
let booted=0;function size(){const r=$('sky').getBoundingClientRect();if(!(r.width>=40&&r.height>=40))return;const z=zr;W=r.width;H=r.height;DPR=Math.min(2,devicePixelRatio||1,Math.max(1,qo.dpr*1.0001));{const a=Math.round(W*DPR),b=Math.round(H*DPR);if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b}}{const k=Math.min(devicePixelRatio||1,qo.dpr),c=$('gl');x=Math.max(1,Math.round(W*k)),y=Math.max(1,Math.round(H*k));if(c.width!==x||c.height!==y){c.width=x;c.height=y}}insets();zr=room();if(z>0&&w){const k=zr/z;cam.s*=k;view0*=k;for(const d of mv.D)if(d!==dim){if(d.cam)d.cam.s*=k;d.view0*=k}}
 /* changer la taille efface l'image : on redessine tout de suite, sinon l'écran clignote en noir */
 topc();tabsMore();if(w&&dim&&booted)try{draw()}catch(e){console.warn(e&&e.message)}}
function rez(){topc();const z=room();if(zr>0&&w)cam.s*=z/zr;zr=z}
$('note').addEventListener('toggle',rez);
$('home').addEventListener('keydown',e=>{if(e.key!=='Tab')return;const f=[...$('home').querySelectorAll('button:not([disabled]),input:not([disabled])')].filter(x=>x.offsetParent!==null);if(!f.length)return;const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&(i<0||i===f.length-1)){e.preventDefault();f[0].focus()}});
let rs=7;const rnd=()=>(rs=rs*16807%2147483647)/2147483647;stars=Array.from({length:170},()=>[rnd(),rnd(),.1+.45*rnd()**2,rnd()>.9?2:1.2]);
/*REGLAGES*/
const ro=new ResizeObserver(size);applyCfg(1);ro.observe($('sky'));ro.observe($('bar'));
$('note').open=false;
function boot(u){fold($('t-mes'),'m');fold($('t-vue'),'v');step3(1);scens();open('solaire');go('astre');let res=0;if(u&&(u.w||u.D))try{resume(u);touched=1;res=1}catch{}link();booted=1;requestAnimationFrame(loop);requestAnimationFrame(()=>{if(res)return;if(/^#[mj]=/.test(location.hash)){fromLink().then(ok=>{if(!ok)homeOpen(true)});return}let d=0;try{d=localStorage.getItem('gravite-accueil-direct')==='1'}catch{}/* mode direct : si le monde mémorisé ne s'ouvre pas, l'accueil prend le relais */if(d)cont(true).then(ok=>{if(!ok)homeOpen(true)});else homeOpen(true)})}
window.claude?.hot?.snapshot?.(()=>pack());
window.SIM={labels:()=>LB.slice(0,LN).map(r=>({...r})),home:v=>v?homeOpen(false):homeClose(),get homeOpen(){return $('home').open},get curU(){return curU},scn:()=>SC.map(s=>s.id),bad:BAD,nap,cfg,qo,MOD,setView,applyCfg,ins,get gpu(){return!!GX},get perf(){return pf},get kb(){return memo()},setNap:v=>setView(v?'esp':'3d'),pack,saveU,openU,allU,relYear,get proto(){return proto},get cloud(){return cloud},far:()=>far,hist:()=>hist,setRev:r=>setRev(r),get rev(){return rev},frameXY:()=>{const o=org();return[o.x,o.y]},get mv(){return mv},get dim(){return dim},enter:(d)=>enter(d,1),getLaw:()=>[G,C],setSpeed:v=>setSpeed(v),center:(i,p)=>center(i,p),get cam(){return cam},grip:()=>handle,predict,get w(){return w},open,play,go,get sel(){return cur()}};
if(window.claude?.hot?.ready)window.claude.hot.ready(boot);else boot(window.claude?.hot?.data);
})();
