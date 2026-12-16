/* ===== Moteur physique (unités SI) ===== */
/* G et c gardent leur valeur réelle, sauf dans une dimension dont on a changé les lois (setLaw) */
let G=6.6743e-11,C=299792458,C2=C*C;const G0=G,C0=C,SB=5.670374e-8;
function setLaw(l){G=G0*(l&&l.g||1);C=C0/(l&&l.c||1);C2=C*C}
const MS=1.98841e30,RS=6.957e8,LS=3.828e26,ME=5.9722e24,RE=6.371e6,MJ=1.89813e27,RJ=6.9911e7,ML=7.346e22;
const AU=1.495978707e11,DAY=86400,YR=31557600,KPC=3.0857e19,TAU=2*Math.PI;
const sph=(m,d)=>Math.cbrt(3*m/(4*Math.PI*d));
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));

/* Natures : k = coefficient du moment d'inertie (I = k M R²), m = domaine de masse, d = masses volumiques admises (kg/m³) */
const NAT={
 roche:{n:'Corps rocheux',k:.33,m:[1e10,10*ME],d:[1500,16000],solid:1},
 glace:{n:'Corps glacé',k:.33,m:[1e10,10*ME],d:[300,6000],solid:1},
 gaz:{n:'Géante gazeuse',k:.25,m:[2*ME,13*MJ],d:[60,30000]},
 brune:{n:'Naine brune',k:.22,m:[13*MJ,.08*MS],d:[5000,300000]},
 etoile:{n:'Étoile',k:.07,m:[.08*MS,300*MS],d:[1e-5,3e5]},
 blanche:{n:'Naine blanche',k:.2,m:[.17*MS,1.44*MS]},
 neutron:{n:'Étoile à neutrons',k:.35,m:[1.1*MS,2.2*MS]},
 quark:{n:'Étoile à quarks (théorique)',k:.4,m:[1e17,2*MS]},
 trou:{n:'Trou noir',k:1,m:[1e9,1e11*MS]},
 blanc:{n:'Trou blanc (théorique)',k:1,m:[1e20,1e9*MS]},
 negatif:{n:'Masse négative (théorique)',k:.4,m:[-100*MS,-1e10]},
 ver:{n:'Bouche de trou de ver (théorique)',k:1,m:[1e20,1e3*MS]},
 sonde:{n:'Sonde spatiale',k:.2,m:[1,1e6],solid:1},
 galaxie:{n:'Galaxie (masse totale)',k:.3,m:[1e8*MS,1e13*MS]}
};
/* objets sans surface : ni choc, ni limite de Roche ordinaires */
const SOFT={galaxie:1,negatif:1},RIG={trou:1,sonde:1,galaxie:1,blanc:1,negatif:1,ver:1};
const eps2=b=>SOFT[b.nat]?b.R*b.R:b.nat==='ver'?.25*b.R*b.R:0;
/* Relations masse–rayon : Chen & Kipping 2017 (planètes), séquence principale, Nauenberg 1972 (naines blanches) */
function rOf(k,m){const e=m/ME,s=m/MS;
 switch(k){
  case'roche':return Math.min(RE*1.008*e**.279,sph(m,2200));
  case'glace':return Math.min(RE*1.3*e**.27,sph(m,m<1e19?600:1100));
  case'gaz':case'brune':return RE*(e<132?.808*e**.589:17.74*e**-.044);
  case'etoile':return RS*(s<1?s**.8:s**.57);
  case'blanche':{const x=Math.min(s/1.44,.999);return RS*.01125*Math.sqrt(1-x**(4/3))/Math.cbrt(x)}
  case'neutron':return 12e3;
  case'quark':return sph(m,6e17);
  case'negatif':return m<-.05*MS?RS*Math.abs(s)**.8:sph(-m,5500);
  case'ver':return 5e8;
  case'trou':case'blanc':return 2*G*m/C2;
  case'sonde':return 5;
  case'galaxie':return 3*KPC*Math.sqrt(s/1e11);
 }}
/* Relation masse–luminosité de la séquence principale */
function lOf(m){const s=m/MS;return LS*(s<.43?.23*s**2.3:s<2?s**4:s<55?1.4*s**3.5:32000*s)}
const tEff=b=>(b.L/(4*Math.PI*b.R*b.R*SB))**.25;

/* articles : « du Soleil », « de la Terre », « d’Io » */
const gen=n=>/^(Soleil|Trou|Géo|Relais|Voyageur|Portail|Projectile)/.test(n)?'m':/^(Terre|Lune|Proto|Comète|Sonde|Super|Galaxie|Naine|Planète|Masse|Bouche)/.test(n)?'f':/^(Étoile|Astéroïde)/.test(n)?'v':'';
const low=n=>/^(Trou|Étoile|Astéroïde|Comète|Sonde|Galaxie|Naine|Super|Planète|Masse|Bouche|Portail|Projectile)/.test(n)?n[0].toLowerCase()+n.slice(1):n;
const leN=n=>({m:'le ',f:'la ',v:'l’'}[gen(n)]||'')+low(n),aN=n=>({m:'au ',f:'à la ',v:'à l’'}[gen(n)]||'à ')+low(n),deN=n=>({m:'du ',f:'de la ',v:'de l’'}[gen(n)]||(/^[AEIOUÉ]/.test(n)?'d’':'de '))+low(n);
const cap=s=>s[0].toUpperCase()+s.slice(1);
let UID=1;
function mk(name,nat,m,o={}){
 const b={id:UID++,name,nat,m,R:o.R||rOf(nat,m),x:0,y:0,vx:0,vy:0,S:0,A:o.A??.3,L:0,col:o.col||'#c9c2b8',ang:0};
 if(o.w!==undefined)b.w=o.w;if(o.bio)b.bio=1;
 if(nat==='etoile')b.L=o.L||lOf(m);
 if(nat==='blanche')b.L=o.L||LS*.002;
 if(nat==='brune')b.L=o.L||LS*1e-5;
 if(o.rot)setRot(b,o.rot);
 return b}
const inertia=b=>NAT[b.nat].k*b.m*b.R*b.R;
/* vitesse de rotation de rupture : la gravité à l'équateur ne retient plus la surface */
const wMax=b=>Math.sqrt(G*b.m/b.R**3);
const NOSPIN={trou:1,galaxie:1,blanc:1,negatif:1,ver:1};
const spinMax=b=>b.nat==='trou'||b.nat==='blanc'?G*b.m*b.m/C:NOSPIN[b.nat]?0:inertia(b)*wMax(b);
const omega=b=>NOSPIN[b.nat]?0:b.S/inertia(b);
function setRot(b,T){b.S=clamp(inertia(b)*TAU/T,-spinMax(b),spinMax(b))}
const clampS=b=>{const s=spinMax(b);b.S=clamp(b.S,-s,s)};
const dens=b=>b.m/(4/3*Math.PI*b.R**3);

/* Changer la masse : le rayon et la luminosité suivent les relations ci-dessus, en gardant l'écart propre à l'astre */
function setMass(b,m){const w=omega(b),o=b.m,k=b.nat,r=b.R/rOf(k,o),l=b.L&&k==='etoile'?b.L/lOf(o):1;
 b.m=m;const msg=settle(b);
 if(b.nat===k){b.R=rOf(k,m)*(k==='trou'||k==='blanc'?1:r);if(k==='etoile')b.L=lOf(m)*l}
 if(k!=='trou'&&b.nat===k){b.S=w*inertia(b);clampS(b)}
 return msg}
function become(b,k,R){b.nat=k;b.R=R||rOf(k,b.m);b.L=k==='etoile'?lOf(b.m):k==='blanche'?LS*.002:k==='brune'?LS*1e-5:0;clampS(b)}
/* Rayon : le moment cinétique est conservé (l'astre qui se contracte accélère) ; sous le rayon de Schwarzschild, il devient trou noir */
function setRadius(b,R){
 if(b.nat==='ver'){b.R=clamp(R,1e6,1e11);return null}if(b.nat==='negatif'){b.R=R;return null}
 if(b.nat==='trou'||b.nat==='blanc')return'Le rayon d’un trou noir est fixé par sa masse : 2GM/c².';
 const rs=2*G*b.m/C2;
 if(R<=rs){become(b,'trou');return cap(leN(b.name))+' passe sous son rayon de Schwarzschild : c’est désormais un trou noir.'}
 const d=NAT[b.nat].d;b.R=R;
 if(d){const q=dens(b);if(q<d[0]||q>d[1]){b.R=sph(b.m,clamp(q,d[0],d[1]));clampS(b);
  return'Masse volumique limitée à '+(clamp(q,d[0],d[1])/1000).toPrecision(2).replace('.',',')+' g/cm³ : au-delà, cette matière n’existe pas sous cette forme.'}}
 clampS(b);return null}
/* Seuils physiques de masse */
function settle(b){const s=b.m/MS,N=cap(leN(b.name));let k=b.nat,msg=null;
 for(let i=0;i<6;i++){const p=k;
  if((k==='roche'||k==='glace')&&b.m>10*ME){k='gaz';msg=N+' dépasse 10 masses terrestres : le noyau capture une enveloppe de gaz.'}
  else if(k==='gaz'&&b.m<2*ME){k='roche';msg=N+' passe sous 2 masses terrestres : trop léger pour retenir son enveloppe, il reste un corps rocheux.'}
  else if(k==='gaz'&&b.m>13*MJ){k='brune';msg=N+' dépasse 13 masses de Jupiter : le deutérium fusionne, c’est une naine brune.'}
  else if(k==='brune'&&b.m<13*MJ){k='gaz';msg=N+' passe sous 13 masses de Jupiter : plus de fusion du deutérium.'}
  else if(k==='brune'&&s>.08){k='etoile';msg=N+' dépasse 0,08 masse solaire : l’hydrogène s’allume, c’est une étoile.'}
  else if(k==='etoile'&&s<.08){k='brune';msg=N+' passe sous 0,08 masse solaire : la fusion de l’hydrogène s’éteint.'}
  else if(k==='blanche'&&s>1.44){k='neutron';msg=N+' dépasse la masse de Chandrasekhar (1,44 masse solaire) : effondrement en étoile à neutrons (ou supernova Ia si elle est riche en carbone).'}
  else if(k==='neutron'&&s>2.2){k='trou';msg=N+' dépasse environ 2,2 masses solaires : rien n’arrête l’effondrement, c’est un trou noir.'}
  else if(k==='quark'&&s>2){k='trou';msg=N+' dépasse environ 2 masses solaires : même la matière de quarks cède, c’est un trou noir.'}
  if(k===p)break}
 if(k!==b.nat)become(b,k);
 return msg}

/* Éléments orbitaux dans le plan */
function elems(x,y,vx,vy,mu){const r=Math.hypot(x,y),v2=vx*vx+vy*vy,h=x*vy-y*vx;
 const ex=vy*h/mu-x/r,ey=-vx*h/mu-y/r,e=Math.hypot(ex,ey),a=1/(2/r-v2/mu),w=e>1e-9?Math.atan2(ey,ex):0,dir=h<0?-1:1;
 let nu=(Math.atan2(y,x)-w)*dir;nu=Math.atan2(Math.sin(nu),Math.cos(nu));
 return{r,v:Math.sqrt(v2),h,e,a,w,nu,dir,mu,T:a>0&&e<1?TAU*Math.sqrt(a**3/mu):Infinity,p:h*h/mu}}
function fromEl(a,e,w,nu,dir,mu){const p=a*(1-e*e),r=p/(1+e*Math.cos(nu)),q=Math.sqrt(mu/p),t=w+dir*nu,c=Math.cos(t),s=Math.sin(t);
 const vr=q*e*Math.sin(nu),vt=q*(1+e*Math.cos(nu))*dir;
 return[r*c,r*s,vr*c-vt*s,vr*s+vt*c]}
function nuOfM(M,e){M=Math.atan2(Math.sin(M),Math.cos(M));let E=e>.8?Math.PI*Math.sign(M||1):M;
 for(let i=0;i<60;i++){const d=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));E-=d;if(Math.abs(d)<1e-14)break}
 return 2*Math.atan2(Math.sqrt(1+e)*Math.sin(E/2),Math.sqrt(1-e)*Math.cos(E/2))}

/* Dormand–Prince 5(4) */
const DA=[[],[1/5],[3/40,9/40],[44/45,-56/15,32/9],[19372/6561,-25360/2187,64448/6561,-212/729],[9017/3168,-355/33,46732/5247,49/176,-5103/18656],[35/384,0,500/1113,125/192,-2187/6784,11/84]];
const DE=[71/57600,0,-71/16695,71/1920,-17253/339200,22/525,-1/40];

/* événements activables */
const EV0={abio:1,pans:1,civ:1,esp:1,dys:1,vieil:1,pluie:0,fin:0};
class World{
 constructor(){this.B=[];this.Q=[];this.t=0;this.h=0;this.opt={gr:true,gw:true,coll:true,roche:true,rad:true,ev:{...EV0}};
  this.log=[];this.onStep=null;this.heat=0;this.egw=0;this.gw0=0;this.shock=0;this.ref=null;this.cap=0}
 say(txt,k,b){this.log.push({t:this.t,txt,k,x:b?b.x:0,y:b?b.y:0})}
 /* --- vecteur d'état --- */
 pack(){const n=this.B.length,p=this.Q.length,H=2*(n+p);
  if(!this.Y||this.Y.length!==2*H){this.Y=new Float64Array(2*H);this.Z=new Float64Array(2*H);this.K=DA.map(()=>new Float64Array(2*H));this.W=new Float64Array(2*H)}
  this.n=n;this.p=p;this.H=H;
  this.gm=Float64Array.from(this.B,b=>G*b.m);this.ep=Float64Array.from(this.B,eps2);
  this.lm=Float64Array.from(this.B,b=>b.L&&this.opt.rad?(b.L/LS)/(b.m/MS):0);
  this.pm=Float64Array.from(this.Q,q=>G*q.m);this.pb=Float64Array.from(this.Q,q=>q.b||0);
  this.gal=this.flat||this.B.some(b=>SOFT[b.nat]);{const G1=this.B.some(b=>b.nat==='galaxie'),mx=Math.max(0,...this.B.map(b=>Math.abs(b.m)));this.gx=G1;this.J=this.B.map((b,j)=>j).filter(j=>!G1||Math.abs(this.B[j].m)>1e-4*mx)}this.sR=new Float64Array(n+p);this.sV=new Float64Array(n+p);this.U=new Float64Array(n);
  let i=0;for(const b of this.B){this.Y[2*i]=b.x;this.Y[2*i+1]=b.y;this.Y[H+2*i]=b.vx;this.Y[H+2*i+1]=b.vy;i++}
  for(const b of this.Q){this.Y[2*i]=b.x;this.Y[2*i+1]=b.y;this.Y[H+2*i]=b.vx;this.Y[H+2*i+1]=b.vy;i++}
  this.fsal=false}
 unpack(){const Y=this.Y,H=this.H;let i=0;
  for(const b of this.B){b.x=Y[2*i];b.y=Y[2*i+1];b.vx=Y[H+2*i];b.vy=Y[H+2*i+1];i++}
  for(const b of this.Q){b.x=Y[2*i];b.y=Y[2*i+1];b.vx=Y[H+2*i];b.vy=Y[H+2*i+1];i++}}
 /* --- accélérations --- */
 f(Y,D){const{n,p,H,gm,ep,lm,pm,pb,U}=this,fl=this.flat,N=n+p,sr=this.opt.gr,gr=sr&&!this.gal&&!fl,gw=this.opt.gw&&!this.gal;
  for(let i=0;i<2*N;i++){D[i]=Y[H+i];D[H+i]=0}
  U.fill(0);
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
   const dx=Y[2*j]-Y[2*i],dy=Y[2*j+1]-Y[2*i+1],r2=dx*dx+dy*dy+ep[i]+ep[j]+1e-6,r=Math.sqrt(r2),q=1/(r2*(fl?AU:r));
   D[H+2*i]+=gm[j]*dx*q;D[H+2*i+1]+=gm[j]*dy*q;D[H+2*j]-=gm[i]*dx*q;D[H+2*j+1]-=gm[i]*dy*q;
   U[i]+=gm[j]/r;U[j]+=gm[i]/r}
  if(gr&&n>1){ /* Einstein–Infeld–Hoffmann, ordre 1/c² */
   const A=this.an||(this.an=[]);A.length=2*n;for(let i=0;i<2*n;i++)A[i]=D[H+i];
   for(let a=0;a<n;a++){const ax=Y[2*a],ay=Y[2*a+1],ux=Y[H+2*a],uy=Y[H+2*a+1],ua=ux*ux+uy*uy;let sx=0,sy=0;
    for(let b=0;b<n;b++){if(b===a)continue;
     const dx=ax-Y[2*b],dy=ay-Y[2*b+1],r=Math.sqrt(dx*dx+dy*dy+1e-6),nx=dx/r,ny=dy/r,wx=Y[H+2*b],wy=Y[H+2*b+1],k=gm[b]/(r*r*C2),nb=nx*wx+ny*wy;
     const S=ua+2*(wx*wx+wy*wy)-4*(ux*wx+uy*wy)-1.5*nb*nb-4*U[a]-U[b]-.5*(dx*A[2*b]+dy*A[2*b+1]);
     const T=nx*(4*ux-3*wx)+ny*(4*uy-3*wy),g=3.5*gm[b]/(C2*r);
     sx+=k*(-S*nx+T*(ux-wx))+g*A[2*b];sy+=k*(-S*ny+T*(uy-wy))+g*A[2*b+1]}
    /* Au premier ordre, c'est exactement EIH. Au-delà, la part de vitesse suit la relativité restreinte complète (a = [F − v(v·F)/c²]/γm) et les termes du premier ordre s'effacent : aucune vitesse ne peut atteindre c. */
    const b2=ua/C2,q=Math.sqrt(Math.max(0,1-b2)),h=q**4,kN=q-1+.5*b2*h,kU=(h-q)*(ux*A[2*a]+uy*A[2*a+1])/C2;
    D[H+2*a]+=sx*h+A[2*a]*kN+ux*kU;D[H+2*a+1]+=sy*h+A[2*a+1]*kN+uy*kU}}
  else if(sr)for(let a=0;a<n;a++){const ux=Y[H+2*a],uy=Y[H+2*a+1],q=Math.sqrt(Math.max(0,1-(ux*ux+uy*uy)/C2)),d=(ux*D[H+2*a]+uy*D[H+2*a+1])/C2;D[H+2*a]=q*(D[H+2*a]-ux*d);D[H+2*a+1]=q*(D[H+2*a+1]-uy*d)}
  if(gw)for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){ /* réaction de rayonnement gravitationnel, ordre 1/c⁵ */
   const dx=Y[2*i]-Y[2*j],dy=Y[2*i+1]-Y[2*j+1],r=Math.sqrt(dx*dx+dy*dy+1e-6),nx=dx/r,ny=dy/r,vx=Y[H+2*i]-Y[H+2*j],vy=Y[H+2*i+1]-Y[H+2*j+1];
   const v2=vx*vx+vy*vy,m=gm[i]+gm[j],k=(this.rev?-1:1)*1.6*gm[i]*gm[j]/(C2*C2*C*r**3),rd=nx*vx+ny*vy,a=k*rd*(3*v2+17/3*m/r),b=-k*(v2+3*m/r);
   const gx=a*nx+b*vx,gy=a*ny+b*vy,fi=gm[j]/m,fj=gm[i]/m;
   D[H+2*i]+=fi*gx;D[H+2*i+1]+=fi*gy;D[H+2*j]-=fj*gx;D[H+2*j+1]-=fj*gy}
  for(let k=0;k<p;k++){const i=n+k,x=Y[2*i],y=Y[2*i+1],m=pm[k],be=pb[k];let ax=0,ay=0,cx=0,cy=0;
   for(const j of this.J){const dx=Y[2*j]-x,dy=Y[2*j+1]-y,r2=dx*dx+dy*dy+ep[j]+1e-6,r=Math.sqrt(r2),q=1/(r2*(fl?AU:r)),g=gm[j]*q*(1-be*lm[j]);
    ax+=g*dx;ay+=g*dy;
    if(m){D[H+2*j]-=m*dx*q;D[H+2*j+1]-=m*dy*q}
    if(gr){const vx=Y[H+2*i]-Y[H+2*j],vy=Y[H+2*i+1]-Y[H+2*j+1],c=gm[j]*q/C2,s=4*gm[j]/r-vx*vx-vy*vy,d=-4*(dx*vx+dy*vy);
     cx+=c*(-s*dx+d*vx);cy+=c*(-s*dy+d*vy)}}
   if(sr){const ux=Y[H+2*i],uy=Y[H+2*i+1],b2=(ux*ux+uy*uy)/C2,q=Math.sqrt(Math.max(0,1-b2)),h=gr?q**4:0,kN=q-1+.5*b2*h,kU=(h-q)*(ux*ax+uy*ay)/C2,X=ax;ax+=cx*h+ax*kN+ux*kU;ay+=cy*h+ay*kN+uy*kU}
   D[H+2*i]=ax;D[H+2*i+1]=ay}}
 /* échelles locales (distance et vitesse) servant à la tolérance d'erreur */
 scales(Y){const{n,p,gm,ep,sR,sV}=this,N=n+p;let tm=Infinity;
  for(let i=0;i<N;i++){let best=0,R=Infinity,V=1;const g=i<n?gm[i]:0;
   for(let jj=0,JL=i<n?n:this.J.length;jj<JL;jj++){const j=i<n?jj:this.J[jj];if(j===i)continue;const dx=Y[2*j]-Y[2*i],dy=Y[2*j+1]-Y[2*i+1],r2=dx*dx+dy*dy+ep[j]+1e-6,r=Math.sqrt(r2),q=Math.abs(gm[j])+Math.abs(g)>0?(Math.abs(gm[j])+Math.abs(g))/(r2*(this.flat?AU:r)):0;
    if(q>best){best=q;R=r;V=r*Math.sqrt(q)}}
   sR[i]=R;sV[i]=V;if(best)tm=Math.min(tm,1/Math.sqrt(best))}
  return tm}
 try(h){const{K,Z,Y,n,H}=this,L=2*H,N=n+this.p;
  if(!this.fsal){this.f(Y,K[0]);this.fsal=true}
  for(let s=1;s<7;s++){const a=DA[s],m=a.length;
   for(let i=0;i<L;i++){let q=0;for(let k=0;k<m;k++)if(a[k])q+=a[k]*K[k][i];Z[i]=Y[i]+h*q}
   this.f(Z,K[s])}
  const tol=this.tol||(n<4&&!this.p?1e-12:1e-10),pt=1e-7;let er=0;
  for(let i=0;i<N;i++){const t=i<n?tol:pt;
   for(let c=0;c<2;c++){const a=2*i+c,b=H+a;let d=0,v=0;
    for(let s=0;s<7;s++)if(DE[s]){d+=DE[s]*K[s][a];v+=DE[s]*K[s][b]}
    er=Math.max(er,Math.abs(h*d)/(t*this.sR[i]+6e-16*Math.abs(Y[a])),Math.abs(h*v)/(t*this.sV[i]+6e-16*Math.abs(Y[b])))}}
  return er}
 contact(a,b){let r=a.R+b.R;if(this.opt.gr)r=Math.max(r,6*G*(a.m+b.m)/C2);return r}
 rocheR(s,M,e=0){const k=NAT[s.nat];if(RIG[s.nat]||M.m<=s.m||s.nat==='quark')return 0;
  /* 2,44 en orbite circulaire, 1,69 en survol parabolique (Sridhar & Tremaine 1992), puis moins si le survol est plus rapide */
  const c=k.solid&&s.R<2e5?1.26:(k.solid||s.nat==='gaz'?2.44-.75*Math.min(e,1):1)*(e>1?Math.cbrt(2/(1+e)):1);return c*s.R*Math.cbrt(M.m/s.m)}
 /* --- avance du temps ; rend la durée réellement simulée --- */
 advance(dt,ms=10){const t0=this.t,end=t0+dt,T0=performance.now();let k=0;
  if(!this.rev){if(this.opt.coll)this.overlap();this.prune();if(this.opt.rad)this.comets(dt);this.jets(dt)}this.pack();
  if(!this.B.length){this.t=end;return dt}
  while(this.t<end*(1-1e-15)||(end===0&&this.t<0)){
   if((++k&(this.p>300?0:7))===0&&performance.now()-T0>ms)break;
   const tm=this.scales(this.Y);if(!(this.h>0))this.h=isFinite(tm)?.01*tm:dt;
   if(this.n+this.p<2){this.h=dt}
   const left=end-this.t,last=left<=this.h,h=last?left:this.h;
   if(this.t+h===this.t){this.t=end;break}
   const er=this.try(h);
   if(!(er<=1)){this.fsal=false;if(h>1e-12*tm){this.h=h*(er>1&&er<1e300?Math.max(.2,.9*er**-.2):.1);continue}if(!isFinite(er)){this.stop='Deux astres sont si proches que le calcul n’est plus possible. Le temps s’arrête ici.';break}}
   const ev=this.events(h);
   if(ev==='redo'){this.h=h*.3;continue}
   if(this.opt.gw&&!this.gal)this.egw+=(this.rev?-h:h)*this.power();
   const o=this.Y;this.Y=this.Z;this.Z=o;const K=this.K,q=K[0];K[0]=K[6];K[6]=q;
   this.t+=h;const g=h*clamp(.9*(er||1e-10)**-.2,.2,5);if(!last||g<this.h)this.h=g;
   if(this.onStep)this.onStep(this,h);
   if(ev){this.unpack();const nw=performance.now();if(!ev.q||nw-(this.lm||0)>150){this.lm=nw;this.mark()}ev();this.pack();this.h=0;this.dirty=true;if(this.stop)break}}
  this.unpack();for(const b of this.B)b.ang=(b.ang+omega(b)*(this.t-t0))%TAU;
  return this.t-t0}
 /* à l'envers, aucun choc ne se produit : si deux corps se touchent, le passé n'est plus déterminé */
 past1(h){const{n,Y,Z,B}=this;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=B[i],b=B[j];if(SOFT[a.nat]||SOFT[b.nat]||a.nat==='ver'||b.nat==='ver')continue;const d=Math.hypot(Z[2*j]-Z[2*i],Z[2*j+1]-Z[2*i+1]);if(d<this.contact(a,b)&&d<Math.hypot(Y[2*j]-Y[2*i],Y[2*j+1]-Y[2*i+1]))return()=>{this.stop='Avant cet instant, '+leN(a.name)+' et '+leN(b.name)+' se touchaient : les lois ne disent pas ce qu’il y avait avant. Le temps s’arrête ici.'}}return null}
 /* deux corps placés l'un dans l'autre : le choc a lieu tout de suite, avant que la force ne devienne infinie */
 overlap(){for(let g=0;g<60;g++){let hit=null;const B=this.B;for(let i=0;i<B.length&&!hit;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j];if(SOFT[a.nat]||SOFT[b.nat]||a.nat==='ver'||b.nat==='ver')continue;const c=this.contact(a,b);if(Math.abs(a.x-b.x)<c&&Math.abs(a.y-b.y)<c&&Math.hypot(a.x-b.x,a.y-b.y)<c*.995){hit=[a,b,c];break}}
   if(!hit)return;const[a,b,c]=hit,s=a.m<b.m?a:b,M=s===a?b:a,d=Math.hypot(s.x-M.x,s.y-M.y);this.mark();if(d>0){s.x=M.x+(s.x-M.x)*c/d;s.y=M.y+(s.y-M.y)*c/d}else s.x=M.x+c;
   if(a.nat==='blanc'||b.nat==='blanc')this.repel(a.nat==='blanc'?a:b,a.nat==='blanc'?b:a);else this.collide(a,b);this.dirty=true;this.h=0}}
 events(h){if(this.rev)return this.past1(h);const{n,H,Y,Z,B,opt}=this;
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=B[i],b=B[j];if(SOFT[a.nat]||SOFT[b.nat]||(a.nat==='ver'&&(b.nat==='ver'||!a.lk))||(b.nat==='ver'&&!b.lk))continue;const vr=a.nat==='ver'?a:b.nat==='ver'?b:null;
   const x0=Y[2*j]-Y[2*i],y0=Y[2*j+1]-Y[2*i+1],x1=Z[2*j]-Z[2*i],y1=Z[2*j+1]-Z[2*i+1],d1=Math.hypot(x1,y1);
   if(opt.roche&&!vr){const s=a.m<b.m?a:b,M=s===a?b:a,rr=this.rocheR(s,M);if(rr>this.contact(a,b)&&d1<rr){ /* un impact direct va plus vite que la dislocation : on ne disloque que si l'orbite évite le choc */
     const g=s===b?1:-1,e=elems(g*x1,g*y1,g*(Z[H+2*j]-Z[H+2*i]),g*(Z[H+2*j+1]-Z[H+2*i+1]),G*(a.m+b.m));
     if(e.p/(1+e.e)>this.contact(a,b)&&d1<this.rocheR(s,M,e.e))return()=>this.disrupt(s,M)}}
   if(!opt.coll)continue;
   const rc=vr?vr.R:this.contact(a,b),ux=Z[H+2*j]-Z[H+2*i],uy=Z[H+2*j+1]-Z[H+2*i+1],wx=Y[H+2*j]-Y[H+2*i],wy=Y[H+2*j+1]-Y[H+2*i+1],sp=Math.hypot(wx,wy);
   let hit=d1<rc;
   if(!hit&&Math.hypot(x0,y0)<rc+2*sp*h+Math.hypot(x1-x0,y1-y0)&&x0*wx+y0*wy<0&&x1*ux+y1*uy>0){ /* passage au plus près dans le pas (Hermite) */
    for(let k=1;k<24&&!hit;k++){const s=k/24,s2=s*s,s3=s2*s,p=2*s3-3*s2+1,q=s3-2*s2+s,r=3*s2-2*s3,t=s3-s2;
     hit=Math.hypot(p*x0+q*h*wx+r*x1+t*h*ux,p*y0+q*h*wy+r*y1+t*h*uy)<rc}}
   if(hit){if(h*Math.max(sp,Math.hypot(ux,uy))>.08*rc&&Math.hypot(x0,y0)>rc)return'redo';return vr?()=>this.cross(vr,vr===a?b:a):a.nat==='blanc'||b.nat==='blanc'?()=>this.repel(a.nat==='blanc'?a:b,a.nat==='blanc'?b:a):()=>this.collide(a,b)}}
  if(this.gx&&!B.some(b=>b.nat==='trou'))return null;/* les étoiles d'une galaxie ne franchissent pas les portails : seuls les peuples les empruntent */
  for(let k=0;k<this.p;k++){const i=n+k;for(let j=0;j<n;j++){const b=B[j];if((this.gx&&b.nat==='ver')||SOFT[b.nat]||b.nat==='blanc'||(b.nat==='ver'&&!b.lk))continue;
   const dx=Z[2*i]-Z[2*j],dy=Z[2*i+1]-Z[2*j+1],r=b.nat==='trou'?4*G*b.m/C2:b.R;if(dx*dx+dy*dy<r*r){const f=()=>this.absorb();f.q=1;return f}}}
  return null}
 absorb(){const E0=this.energy().E;
  this.Q=this.Q.filter(q=>{for(const b of this.B){if(SOFT[b.nat]||b.nat==='blanc')continue;if(b.nat==='ver'){if(!this.gx&&Math.hypot(q.x-b.x,q.y-b.y)<b.R){const M=this.mate(b);if(M){this.warp(b,M.o,q);if(M.W!==this){delete q.k;M.W.Q.push(q);M.W.sec=null;M.W.h=0;return false}return true}}continue}const r=b.nat==='trou'?4*G*b.m/C2:b.R,dx=q.x-b.x,dy=q.y-b.y;
   if(dx*dx+dy*dy<r*r){if(q.m){const M=b.m+q.m,mu=b.m*q.m/M;this.shock+=.5*mu*((q.vx-b.vx)**2+(q.vy-b.vy)**2);b.S+=mu*(dx*(q.vy-b.vy)-dy*(q.vx-b.vx));
    b.x+=dx*q.m/M;b.y+=dy*q.m/M;b.vx+=(q.vx-b.vx)*q.m/M;b.vy+=(q.vy-b.vy)*q.m/M;const s=b.S;const msg=setMass(b,M);b.S=s;clampS(b);if(msg)this.say(msg,'nature',b)}
    return false}}
   return true});
  this.heat+=E0-this.energy().E}
 /* Collision : fusion inélastique ; pour les corps solides, masse éjectée d'après Leinhardt & Stewart 2012 */
 collide(a,b){if(b.m>a.m)[a,b]=[b,a];const I0=this.energy(),E0=I0.E,M=a.m+b.m,mu=a.m*b.m/M;
  const rx=b.x-a.x,ry=b.y-a.y,ux=b.vx-a.vx,uy=b.vy-a.vy,r=Math.hypot(rx,ry),v=Math.hypot(ux,uy),Lo=mu*(rx*uy-ry*ux);
  const X=(a.m*a.x+b.m*b.x)/M,Yy=(a.m*a.y+b.m*b.y)/M,VX=(a.m*a.vx+b.m*b.vx)/M,VY=(a.m*a.vy+b.m*b.vy)/M;
  const ve=Math.sqrt(2*G*M/r),sol=NAT[a.nat].solid&&NAT[b.nat].solid&&b.nat!=='sonde'&&a.nat!=='sonde';
  let f=0,rad=0,txt;
  if(sol){const g=b.m/a.m,Rc=sph(M,1000),Qs=1.9*.8*Math.PI*1000*G*Rc*Rc*((g+1)**2/(4*g))**(2/(3*.36)-1),QR=.5*mu*v*v/M;f=Math.min(.9,.5*QR/Qs);if(f<1e-5)f=0}
  if(a.nat==='trou'&&b.nat==='trou'&&this.opt.gw){const nu=mu/M;rad=M*((1-Math.sqrt(8/9))*nu+4*nu*nu*(4*.04827+Math.sqrt(8/9)-1))}
  const n1=a.name,n2=b.name,rk=['roche','glace','gaz','brune','etoile','blanche','neutron','quark','trou'],S=a.S+b.S+Lo;
  const kn=a.nat==='sonde'?b.nat:rk.indexOf(b.nat)>=5&&rk.indexOf(b.nat)>rk.indexOf(a.nat)?b.nat:a.nat;
  this.B=this.B.filter(q=>q!==b);
  const Mr=M*(1-f)-rad;let msg=null;
  if(kn!==a.nat){a.m=Mr;a.S=0;become(a,kn)}else msg=setMass(a,Mr);
  msg=settle(a)||msg;
  a.x=X;a.y=Yy;a.vx=VX;a.vy=VY;a.S=S;
  if(f){const N=140,s=Math.sign(Lo)||1,m=f*M/N,th=Math.atan2(ry,rx),D=[];
   const hard=clamp(f/.25,0,1);
   for(let i=0;i<N;i++){const q=th+(Math.random()-.5)*(2.4+hard*3.8),d=(Math.random()<.5?1.1:1.1+Math.random())*a.R*1.02,vl=Math.sqrt(2*G*M/d)*Math.max(1,v/ve);
    const vt=s*vl*(.62+.43*Math.random())*(1-hard*Math.random()),vr=vl*(.05+.35*Math.random()+hard*.7*Math.random()),c=Math.cos(q),z=Math.sin(q);
    D.push({dx:d*c,dy:d*z,ux:vr*c-vt*z,uy:vr*z+vt*c,m,col:i%3?'#ffa27e':'#ffd2b8'})}
   const put=k=>{let px=0,py=0,L=0;D.forEach(q=>{q.x=X+q.dx;q.y=Yy+q.dy;q.vx=VX+k*q.ux;q.vy=VY+k*q.uy;px+=m*k*q.ux;py+=m*k*q.uy;L+=m*k*(q.dx*q.uy-q.dy*q.ux)});a.vx=VX-px/a.m;a.vy=VY-py/a.m;a.S=S-L};
   this.Q.push(...D);let k=1;put(k);for(let i=0;i<40&&this.energy().E>E0;i++){k*=.93;put(k)}
   D.forEach(q=>{delete q.dx;delete q.dy;delete q.ux;delete q.uy})}
  a.S=0;a.S=I0.L-this.energy().L;clampS(a);const I1=this.energy();this.heat+=E0-I1.E;this.shock+=Math.max(0,I0.K-I1.K);
  if(rad){this.egw+=rad*C2;this.gw0=this.egw;this.heat=0;this.ref=I1}
  const kms=(v/1000).toPrecision(3).replace('.',',');
  txt=rad?cap(leN(n1))+' et '+leN(n2)+' fusionnent : '+(rad/MS).toPrecision(2).replace('.',',')+' masses solaires converties en ondes gravitationnelles.'
   :cap(leN(n2))+' percute '+leN(n1)+' à '+kms+' km/s ('+(v/ve).toPrecision(2).replace('.',',')+' × la vitesse de libération). '+(f?(f*100).toPrecision(2).replace('.',',')+' % de la masse est éjectée.':'Les deux corps fusionnent.');
  const hit=this.hit&&this.hit(a,{b,m:b.m,D:2*b.R,v,ve,f,E:.5*mu*v*v});
  if(hit)txt=hit;
  this.say(txt,'choc',a);if(msg)this.say(msg,'nature',a);this.last={a:a.id,b:b.id}}
 /* Limite de Roche : les marées l'emportent sur la cohésion, l'astre devient un courant de débris */
 disrupt(s,M){const E0=this.energy().E,N=s.nat==='etoile'?260:200,w=omega(s);this.B=this.B.filter(q=>q!==s);
  let sx=0,sy=0;const D=[];for(let i=0;i<N;i++){const r=s.R*Math.sqrt((i+.5)/N),t=i*2.39996323;D.push([r*Math.cos(t),r*Math.sin(t)]);sx+=D[i][0]/N;sy+=D[i][1]/N}
  for(const d of D){const x=d[0]-sx,y=d[1]-sy;this.Q.push({x:s.x+x,y:s.y+y,vx:s.vx-w*y,vy:s.vy+w*x,m:s.m/N,col:s.nat==='etoile'?'#ffd9b0':s.col})}
  this.heat+=E0-this.energy().E;
  this.say(cap(leN(s.name))+' franchit la limite de Roche '+deN(M.name)+' : dislocation par les marées.','roche',s);this.last={a:M.id,b:s.id}}
 /* Comètes : au-dessus d'environ 170 K la glace se sublime ; la poussière subit la gravité et la pression de radiation */
 comets(dt){for(const c of this.B){if(c.nat!=='glace'||c.R>2e5)continue;
  for(const s of this.B){if(s.nat!=='etoile')continue;const dx=c.x-s.x,dy=c.y-s.y,r=Math.hypot(dx,dy);if((s.L/LS)/(r/AU)**2<.128)continue;
   const tau=Math.sqrt(r**3/(G*s.m)),life=1.1*tau;let q=(c.em||0)+dt*620/life;const n=Math.min(30,Math.floor(q));c.em=q-Math.floor(q);
   for(let i=0;i<n;i++){const a=Math.random()*TAU,u=700*Math.random()*Math.sqrt(AU/r),k=Math.random()*dt;
    this.Q.push({x:c.x-c.vx*k+c.R*2*Math.cos(a),y:c.y-c.vy*k+c.R*2*Math.sin(a),vx:c.vx+u*Math.cos(a),vy:c.vy+u*Math.sin(a),m:0,b:.05+1.1*Math.random()**1.6,die:this.t+life,col:'#dff1ff',dust:1})}}}}
 prune(){if(this.Q.some(q=>q.die&&q.die<this.t))this.Q=this.Q.filter(q=>!(q.die&&q.die<this.t));
  if(this.Q.length>1600)this.Q.splice(0,this.Q.length-1600)}
 /* Trou de ver : on ressort à l'opposé avec la même vitesse relative. La bouche d'entrée gagne la masse et l'élan du voyageur, l'autre les perd (Visser 1995) */
 warp(a,o,q){const dx=q.x-a.x,dy=q.y-a.y,r=Math.hypot(dx,dy)||1,ux=q.vx-a.vx,uy=q.vy-a.vy,u=Math.hypot(ux,uy)||1;let nx=-dx/r,ny=-dy/r;if(nx*ux+ny*uy<=.05*u){nx=ux/u;ny=uy/u}
  const k=1.02*o.R+(q.R||0);q.x=o.x+nx*k;q.y=o.y+ny*k;q.vx=o.vx+ux;q.vy=o.vy+uy}
 mate(a){if(!a.lk)return null;const W=a.dim!==undefined?this.mv&&this.mv.world(a.dim):this,o=W&&W.B.find(p=>p.id===a.lk);return o?{o,W}:null}
 cross(a,b){const M=this.mate(a);if(!M)return void(a.lk=0);const o=M.o,X=M.W,far=X!==this;const E0=this.energy().E,m=b.m,bvx=b.vx,bvy=b.vy;
  if(Math.abs(m)>.5*o.m||b.nat==='trou'||b.nat==='ver'){a.lk=o.lk=0;this.say(cap(leN(b.name))+' est trop massif pour la bouche : le trou de ver se referme avant le passage.','ver',a);return}
  const av=[a.vx,a.vy],ov=[o.vx,o.vy];
  if(b.R>a.R){const N=180;this.B=this.B.filter(q=>q!==b);for(let i=0;i<N;i++){const r=o.R*(1.1+1.2*Math.random()),t=TAU*Math.random(),vl=Math.sqrt(2*G*m/b.R)*(.4+.8*Math.random());X.Q.push({x:o.x+r*Math.cos(t),y:o.y+r*Math.sin(t),vx:o.vx+bvx-a.vx+vl*Math.cos(t),vy:o.vy+bvy-a.vy+vl*Math.sin(t),m:m/N,col:b.nat==='etoile'?'#ffd9b0':b.col})}
   this.say(cap(leN(b.name))+' est plus large que la gorge : ses débris ressortent de l’autre côté.','ver',o)}
  else{this.warp(a,o,b);if(far){X.mark();this.B=this.B.filter(q=>q!==b);delete b.tir;X.B.push(b);const D=this.mv.dim(X);this.say(cap(leN(b.name))+' quitte cette dimension pour « '+D.name+' ».','ver',a);X.say(cap(leN(b.name))+' surgit d’une autre dimension.','ver',o);this.gone={id:b.id,to:D.id}}
   else this.say(cap(leN(b.name))+' entre par '+leN(a.name)+' et ressort par '+leN(o.name)+'.','ver',o)}
  a.vx=(a.m*a.vx+m*bvx)/(a.m+m);a.vy=(a.m*a.vy+m*bvy)/(a.m+m);const ex=ov[0]+bvx-av[0],ey=ov[1]+bvy-av[1];o.vx=(o.m*o.vx-m*ex)/(o.m-m);o.vy=(o.m*o.vy-m*ey)/(o.m-m);a.m+=m;o.m-=m;
  if(far){X.sec=null;X.dirty=true;X.last=null;X.rebase()}
  this.heat+=E0-this.energy().E;this.last={a:b.id,b:-1}}
 /* Trou blanc : même attraction qu'un trou noir, mais rien ne franchit son horizon vers l'intérieur */
 repel(h,b){const E0=this.energy().E,N=160,m=b.m,r0=1.6*this.contact(h,b),v=Math.hypot(b.vx-h.vx,b.vy-h.vy);this.B=this.B.filter(q=>q!==b);
  for(let i=0;i<N;i++){const t=TAU*i/N+.1*Math.random(),u=v*(.8+.2*Math.random());this.Q.push({x:h.x+r0*Math.cos(t),y:h.y+r0*Math.sin(t),vx:h.vx+u*Math.cos(t),vy:h.vy+u*Math.sin(t),m:m/N,col:'#ffe2c9'})}
  const px=m*(b.vx-h.vx),py=m*(b.vy-h.vy);h.vx+=px/h.m;h.vy+=py/h.m;this.heat+=E0-this.energy().E;this.say(cap(leN(b.name))+' ne peut pas entrer dans le trou blanc : sa matière est rejetée.','ver',h);this.last={a:h.id,b:b.id}}
 /* un trou blanc expulse de la matière ; on la suit à partir d'une petite distance, juste au-dessus de la vitesse de libération */
 jets(dt){if(this.quiet)return;for(const h of this.B){if(h.nat!=='blanc')continue;const V=this.view||4*AU,r=Math.max(V/60,40*h.R),ve=Math.sqrt(2*G*h.m/r);let q=(h.em||0)+dt*ve/V*260;const n=Math.min(16,Math.floor(q));h.em=q-Math.floor(q);
   for(let i=0;i<n;i++){const t=TAU*Math.random(),u=ve*(1.02+.25*Math.random()),m=h.m*1e-9;h.m-=m;h.R=2*G*h.m/C2;this.Q.push({x:h.x+r*Math.cos(t),y:h.y+r*Math.sin(t),vx:h.vx+u*Math.cos(t),vy:h.vy+u*Math.sin(t),m,die:this.t+3*V/ve,col:i%2?'#ffffff':'#ffd9b0'})}
   if(n&&this.ref){this.heat=0;this.ref=this.energy()}}}
 /* puissance des ondes gravitationnelles (quadrupôle) */
 power(){const{n,H,gm,Y}=this;let P=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)P+=gwPow(gm[i],gm[j],Y[2*i]-Y[2*j],Y[2*i+1]-Y[2*j+1],Y[H+2*i]-Y[H+2*j],Y[H+2*i+1]-Y[H+2*j+1]);return P}
 /* grandeurs conservées, avec les termes post-newtoniens si la relativité est active */
 energy(){const B=this.B,n=B.length,fl=this.flat,gr=this.opt.gr&&!fl&&!B.some(b=>SOFT[b.nat]);let Ma=0,Ls=0,K=0,W=0,X=0,L=0,px=0,py=0,M=0,cx=0,cy=0;
  const U=new Float64Array(n);
  for(const b of B){const v2=b.vx*b.vx+b.vy*b.vy;K+=.5*b.m*v2;L+=b.m*(b.x*b.vy-b.y*b.vx)+b.S;Ls+=b.m*Math.hypot(b.x,b.y)*Math.sqrt(v2);px+=b.m*b.vx;py+=b.m*b.vy;M+=b.m;Ma+=Math.abs(b.m);cx+=b.m*b.x;cy+=b.m*b.y;
   if(this.opt.gr){const u=v2/C2,q=Math.sqrt(Math.max(1e-15,1-u)),k=u/(q*(1+q));X+=b.m*(k*C2-.5*v2);L+=b.m*k*(b.x*b.vy-b.y*b.vx)}}
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=B[i],b=B[j],dx=a.x-b.x,dy=a.y-b.y,r=Math.sqrt(dx*dx+dy*dy+eps2(a)+eps2(b)+1e-6),g=G*a.m*b.m/r;
   W-=fl?-G*a.m*b.m/AU*Math.log(r/AU):g;U[i]+=G*b.m/r;U[j]+=G*a.m/r;
   if(gr){const nx=dx/r,ny=dy/r,na=nx*a.vx+ny*a.vy,nb=nx*b.vx+ny*b.vy;
    X+=g/(2*C2)*(3*(a.vx**2+a.vy**2+b.vx**2+b.vy**2)-7*(a.vx*b.vx+a.vy*b.vy)-na*nb);
    const k=g/(2*C2),qx=6*a.vx-7*b.vx-nb*nx,qy=6*a.vy-7*b.vy-nb*ny,sx=6*b.vx-7*a.vx-na*nx,sy=6*b.vy-7*a.vy-na*ny;
    L+=k*(a.x*qy-a.y*qx+b.x*sy-b.y*sx)}}
  if(gr)for(let i=0;i<n;i++)X+=.5*B[i].m*U[i]*U[i]/C2;
  for(const q of this.Q)if(q.m){K+=.5*q.m*(q.vx*q.vx+q.vy*q.vy);L+=q.m*(q.x*q.vy-q.y*q.vx);px+=q.m*q.vx;py+=q.m*q.vy;M+=q.m;cx+=q.m*q.x;cy+=q.m*q.y;
   for(const b of B){const rq=Math.sqrt((q.x-b.x)**2+(q.y-b.y)**2+eps2(b)+1e-6),u=fl?-G*b.m/AU*Math.log(rq/AU):G*b.m/rq;W-=u*q.m;
    if(gr){const v2=(q.vx-b.vx)**2+(q.vy-b.vy)**2;X+=q.m/C2*(1.5*u*v2+.5*u*u)}}
   if(gr)X+=.375*q.m*(q.vx**2+q.vy**2)**2/C2}
  if(Math.abs(M)<1e-9*Ma)M=0;
  return{K,W,X,E:K+W+X,L,Ls,px,py,M,x:M?cx/M:0,y:M?cy/M:0,vx:M?px/M:0,vy:M?py/M:0}}
 rebase(){this.heat=0;this.egw=0;this.gw0=0;this.shock=0;this.ref=this.energy();this.h=0}
 center(){const e=this.energy();if(!e.M)return;for(const b of[...this.B,...this.Q]){b.x-=e.x;b.y-=e.y;b.vx-=e.vx;b.vy-=e.vy}}
 /* corps central : celui dont la marée domine, parmi les plus massifs ; les compagnons internes comptent dans la masse centrale */
 primary(b){let best=0,P=null;const i=this.B.indexOf(b);
  this.B.forEach((o,j)=>{if(o===b||o.m<b.m||o.m<=0||(o.m===b.m&&j>i))return;const r=Math.hypot(o.x-b.x,o.y-b.y),q=o.m/r**3;if(q>best){best=q;P=o}});
  return P}
 central(b,P=this.primary(b)){if(!P)return null;const R=.4*Math.hypot(P.x-b.x,P.y-b.y);let M=0,x=0,y=0,vx=0,vy=0,co=null;
  for(const o of this.B){if(o===b)continue;if(Math.hypot(o.x-P.x,o.y-P.y)<=R){M+=o.m;x+=o.m*(o.x-P.x);y+=o.m*(o.y-P.y);vx+=o.m*(o.vx-P.vx);vy+=o.m*(o.vy-P.vy);if(o!==P&&o.m>.05*P.m)co=o}}
  if(!(M>.02*P.m)){M=P.m;x=y=vx=vy=0}
  return{P,co,m:M,x:P.x+x/M,y:P.y+y/M,vx:P.vx+vx/M,vy:P.vy+vy/M}}
 orbit(b){if(this.flat)return null;const c=this.central(b);if(!c||!(c.m+b.m>0))return null;const e=elems(b.x-c.x,b.y-c.y,b.vx-c.vx,b.vy-c.vy,G*(c.m+b.m));e.c=c;return e}
 /* déplacer un astre en emmenant ses satellites */
 family(b,S=new Set()){S.add(b);for(const o of this.B)if(!S.has(o)&&this.primary(o)===b){const e=this.orbit(o);if(e&&e.e<1)this.family(o,S)}return S}
 shift(b,dx,dy,dvx,dvy){for(const o of this.family(b)){o.x+=dx;o.y+=dy;o.vx+=dvx;o.vy+=dvy}}
 tEq(b){let s=0;for(const o of this.B)if(o!==b&&o.L)s+=o.L/((o.x-b.x)**2+(o.y-b.y)**2);return(s*(1-b.A)/(16*Math.PI*SB))**.25}
 /* reculer : on inverse les vitesses, on avance, on les inverse à nouveau. Newton et l'ordre 1/c² sont réversibles ; la réaction aux ondes change de signe */
 back(dt,ms){for(let i=0;i<this.B.length;i++)for(let j=i+1;j<this.B.length;j++){const a=this.B[i],b=this.B[j];if(SOFT[a.nat]||SOFT[b.nat]||a.nat==='ver'||b.nat==='ver')continue;const c=this.contact(a,b),dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy);/* deux corps qui venaient de se toucher s'écartent en reculant : c'est permis */if(d<c*.97&&(d<.3*c||dx*(a.vx-b.vx)+dy*(a.vy-b.vy)>=0)){this.stop=cap(leN(a.name))+' et '+leN(b.name)+' se touchent : leur passé n’est pas déterminé. Le temps s’arrête ici.';return 0}}
  const t0=this.t,fl=()=>{for(const b of this.B){b.vx=-b.vx;b.vy=-b.vy;b.S=-b.S}for(const b of this.Q){b.vx=-b.vx;b.vy=-b.vy}};fl();this.rev=1;this.t=0;const g=this.advance(dt,ms);this.rev=0;fl();this.t=t0-g;
  if(this.Q.length)this.Q=this.Q.filter(q=>{for(const b of this.B)if(!SOFT[b.nat]&&b.nat!=='ver'&&(q.x-b.x)**2+(q.y-b.y)**2<b.R*b.R)return false;return true});return g}
 /* mémoire des états, pour que les événements se défassent quand le temps recule */
 mark(){if(this.tape&&!this.quiet&&!this.rev)this.tape(this)}
 save(){return JSON.parse(this.str())}
 str(){return JSON.stringify({t:this.t,B:this.B,Q:this.Q.slice(-1600),opt:this.opt,flat:this.flat,heat:this.heat,egw:this.egw,gw0:this.gw0,shock:this.shock,ref:this.ref})}
 load(s){s=typeof s==='string'?JSON.parse(s):JSON.parse(JSON.stringify(s));Object.assign(this,{t:s.t,B:s.B,Q:s.Q,flat:s.flat,opt:{...this.opt,...s.opt,ev:{...EV0,...(s.opt&&s.opt.ev)}},sec:null,heat:s.heat||0,egw:s.egw||0,gw0:s.gw0||0,shock:s.shock||0,ref:s.ref,h:0});for(const b of s.B)UID=Math.max(UID,b.id+1)}
}
function gwPow(g1,g2,dx,dy,vx,vy){const r=Math.hypot(dx,dy)||1e-3,rd=(dx*vx+dy*vy)/r;return 8/15*(g1*g1*g2*g2)/(G*C**5*r**4)*(12*(vx*vx+vy*vy)-11*rd*rd)}

/* ===== Scénarios ===== */
const DEG=Math.PI/180,J2000=Date.UTC(2000,0,1,12);
function put(b,c,o){const mu=G*(c.m+b.m),e=o.e||0,nu=o.M!==undefined?nuOfM(o.M,e):(o.nu||0),s=fromEl(o.a,e,o.w||0,nu,o.dir||1,mu);
 b.x=c.x+s[0];b.y=c.y+s[1];b.vx=c.vx+s[2];b.vy=c.vy+s[3];return b}
/* Éléments moyens JPL (Standish), équinoxe J2000 : a, e, L, longitude du périhélie, et leurs dérivées séculaires */
const PLA=[
 ['Mercure','roche',3.3011e23,2.4397e6,'#b8aba0',.088,58.646,.38709927,.20563593,252.2503235,77.45779628,149472.67411175,.16047689],
 ['Vénus','roche',4.8675e24,6.0518e6,'#e9cf9a',.76,-243.02,.72333566,.00677672,181.9790995,131.60246718,58517.81538729,.00268329],
 ['Terre','roche',5.9722e24,6.371e6,'#5fa8e6',.306,.99727,1.00000261,.01671123,100.46457166,102.93768193,35999.37244981,.32327364],
 ['Mars','roche',6.4171e23,3.3895e6,'#d9704a',.25,1.02596,1.52371034,.0933941,-4.55343205,-23.94362959,19140.30268499,.44441088],
 ['Jupiter','gaz',1.89813e27,6.9911e7,'#dcb48c',.503,.41354,5.202887,.04838624,34.39644051,14.72847983,3034.74612775,.21252668],
 ['Saturne','gaz',5.6834e26,5.8232e7,'#e6d3a0',.342,.444,9.53667594,.05386179,49.95424423,92.59887831,1222.49362201,-.41897216],
 ['Uranus','gaz',8.6813e25,2.5362e7,'#a6dfe2',.3,-.71833,19.18916464,.04725744,313.23810451,170.9542763,428.48202785,.40805281],
 ['Neptune','gaz',1.02409e26,2.4622e7,'#5c7ee8',.29,.67125,30.06992276,.00859048,-55.12002969,44.96476227,218.45945325,-.32241464]];
const soleil=()=>mk('Soleil','etoile',MS,{R:RS,L:LS,rot:25.05*DAY});
const planete=i=>{const p=PLA[i],b=mk(p[0],p[1],p[2],{R:p[3],col:p[4],A:p[5],rot:p[6]*DAY,w:i===2?1:i===3?.003:undefined});
 if(i===2)Object.assign(life(b),{st:4,P:2e13,cy:0,ms:{eau:1,ind:1,spa:1}});return b};
function solar(ms){const d=(ms-J2000)/864e5,T=d/36525,S=soleil(),B=[S];
 PLA.forEach((p,i)=>{const b=planete(i),w=(p[10]+p[12]*T)*DEG,L=(p[9]+p[11]*T)*DEG;put(b,S,{a:p[7]*AU,e:p[8],w,M:L-w});B.push(b);
  if(i===2){const l=mk('Lune','roche',ML,{R:1.7374e6,col:'#cfcfcf',A:.11,rot:27.3217*DAY}),lw=(83.353+.111404*d)*DEG,lL=(218.316+13.176396*d)*DEG;put(l,b,{a:3.84399e8,e:.0549,w:lw,M:lL-lw});
   const q=ML/(b.m+ML);for(const[k,v]of[['x','vx'],['y','vy']]){const dx=(l[k]-b[k])*q,dv=(l[v]-b[v])*q;b[k]-=dx;l[k]-=dx;b[v]-=dv;l[v]-=dv}B.push(l)}});
 const h=mk('Halley','glace',2.2e14,{R:5.5e3,col:'#dff1ff',A:.04}),a=17.834*AU,n=Math.sqrt(G*MS/a**3);
 put(h,S,{a,e:.96714,w:306.1*DEG,dir:-1,M:n*(ms-Date.UTC(2061,6,28))/1000});B.push(h);return B}
const sys=(c,...l)=>[c,...l];
const SC=[
{id:'solaire',g:'Le Système solaire',n:'Système solaire aujourd’hui',span:3.6*AU,sp:12*DAY,date:()=>Date.now(),
 mk:d=>({B:solar(d)}),t:'Positions réelles des planètes à la date du jour, ramenées dans un même plan. Dézoomez pour les géantes et la comète de Halley, proche de son aphélie.',
 x:'Double-cliquez la Terre pour la suivre, puis touchez « Changer » pour en faire l’origine : Mars décrit des boucles, la rétrogradation observée depuis l’Antiquité.'},
{id:'halley',g:'Le Système solaire',n:'Retour de Halley, 2061',span:3.2*AU,sp:5*DAY,date:()=>Date.UTC(2061,3,20),
 mk:d=>({B:solar(d)}),t:'La comète plonge vers le Soleil à contresens des planètes. Sa poussière, poussée par la lumière, forme une queue tournée à l’opposé du Soleil.',
 x:'Coupez la pression de radiation dans l’onglet Lois : la queue disparaît, la poussière suit le noyau.'},
{id:'lune',g:'Le Système solaire',n:'Terre, Lune et satellites',span:9.4e8,sp:6*3600,fr:'Terre',
 mk:()=>{const T=planete(2),l=mk('Lune','roche',ML,{R:1.7374e6,col:'#cfcfcf',A:.11,rot:27.3217*DAY});put(l,T,{a:3.84399e8,e:.0549,nu:.6});
  const g=mk('Géostationnaire','sonde',3e3,{col:'#ffffff'});put(g,T,{a:4.2164e7,nu:2});const p=mk('Relais L4','sonde',1e3,{col:'#9fe3c0'});const c=Math.cos(Math.PI/3),s=Math.sin(Math.PI/3);
  const q=ML/(T.m+ML);p.x=c*l.x-s*l.y;p.y=s*l.x+c*l.y;p.vx=c*l.vx-s*l.vy;p.vy=s*l.vx+c*l.vy;return{B:[T,l,g,p]}},
 t:'Un satellite géostationnaire tourne en un jour sidéral ; un relais suit la Lune 60° en avance, au point de Lagrange L4.',x:'Doublez la masse de la Terre et comparez la nouvelle période de la Lune à l’ancienne.'},
{id:'jupiter',g:'Le Système solaire',n:'Jupiter et ses lunes galiléennes',span:4.6e9,sp:.35*DAY,fr:'Jupiter',
 mk:()=>{const J=planete(4),R=[['Io','roche',8.9319e22,1.8216e6,4.2170e8,.0041,180,'#f0dc6e',.63],['Europe','glace',4.7998e22,1.5608e6,6.7103e8,.0094,0,'#e8dcc8',.67],['Ganymède','glace',1.4819e23,2.6341e6,1.07041e9,.0013,0,'#b9a78f',.43],['Callisto','glace',1.0759e23,2.4103e6,1.8827e9,.0074,70,'#8d8175',.22]];
  return{B:[J,...R.map(r=>put(mk(r[0],r[1],r[2],{R:r[3],col:r[7],A:r[8]}),J,{a:r[4],e:r[5],nu:r[6]*DEG}))]}},
 t:'Io, Europe et Ganymède sont verrouillées en résonance 1:2:4. Elles ne se retrouvent jamais toutes les trois du même côté.',x:'Multipliez la masse d’Io par 100 et observez la résonance se défaire.'},
{id:'troyens',g:'Le Système solaire',n:'Troyens et points de Lagrange',span:13.5*AU,sp:.6*YR,fr:'Soleil',show:{lag:1,trails:0},sel:'Jupiter',
 mk:()=>{const S=soleil(),J=planete(4);put(J,S,{a:5.2044*AU,e:.0489});const Q=[];
  for(let i=0;i<420;i++){const s=i%2?1:-1,d=s*(60*DEG)+(Math.random()-.5)*.5,c={};put(Object.assign(c,{m:0}),S,{a:5.2044*AU*(1+(Math.random()-.5)*.03),e:.03*Math.random()+.03,w:d,M:(Math.random()-.5)*.12});Q.push({x:c.x,y:c.y,vx:c.vx,vy:c.vy,m:0,col:s>0?'#9fe3c0':'#ffc2a6'})}
  return{B:[S,J],Q}},
 t:'Les astéroïdes troyens oscillent autour de L4 et L5, à 60° de Jupiter. L’équilibre tient tant que la masse de la planète reste sous 1/25 de celle de l’étoile.',x:'Portez Jupiter au-delà de 40 masses de Jupiter : les deux essaims se dispersent.'},
{id:'fronde',g:'Le Système solaire',n:'Assistance gravitationnelle',ref:'Soleil',span:15*AU,sp:45*DAY,fr:'Soleil',sel:'Voyageur',
 mk:()=>{const S=soleil(),J=planete(4),v=mk('Voyageur','sonde',800,{col:'#ffffff'});put(J,S,{a:5.2044*AU,nu:FRONDE});put(v,S,{a:3.64*AU,e:1-1/3.64,nu:0});return{B:[S,J,v]}},
 t:'Une sonde lancée depuis l’orbite terrestre passe derrière Jupiter et lui prend un peu d’énergie. Elle quitte le Système solaire sans moteur.',x:'Suivez la courbe de vitesse dans l’onglet Mesures pendant le survol.'},
{id:'mercure',g:'Relativité',n:'Précession de Mercure',span:1.15*AU,sp:40*DAY,fr:'Soleil',sel:'Mercure',
 mk:()=>{const S=soleil(),m=planete(0);put(m,S,{a:.38709927*AU,e:.20563593,w:77.46*DEG});return{B:[S,m]}},
 t:'Avec Newton seul, l’ellipse est fixe. La relativité la fait pivoter de 43 secondes d’arc par siècle, comme l’observaient les astronomes avant Einstein.',x:'L’onglet Mesures donne la précession mesurée dans la simulation. Coupez la relativité : elle tombe à zéro.'},
{id:'sgr',g:'Relativité',n:'Rosette autour de Sgr A*',span:62*AU,sp:2.2*DAY,fr:'Sgr A*',sel:'Étoile proche',
 mk:()=>{const T=mk('Sgr A*','trou',4.3e6*MS),a=mk('Étoile proche','etoile',MS),b=mk('S2','etoile',13.6*MS);put(a,T,{a:17*AU,e:.6,w:.4,nu:Math.PI});put(b,T,{a:1034*AU,e:.88466,w:2.2,nu:2.6});return{B:[T,b,a]}},
 t:'Une étoile hypothétique frôle le trou noir central de la Voie lactée. Son orbite pivote de plusieurs degrés à chaque tour. La véritable étoile S2 orbite bien plus loin : dézoomez.',x:'Comparez avec et sans relativité dans l’onglet Lois.'},
{id:'gw',g:'Relativité',n:'Fusion de trous noirs GW150914',span:2.2e6,sp:.03,show:{orb:0},
 mk:()=>{const a=mk('Trou noir A','trou',35.6*MS),b=mk('Trou noir B','trou',30.6*MS);const r=1.15e6,M=a.m+b.m,g=G*M/(r*C2),nu=a.m*b.m/M/M;put(b,a,{a:r});{const u=(1-(4+2*nu)*g)/(1-(1+3*nu)*g);b.vy*=g<.15&&u>0?Math.sqrt(u):.6}b.vx=-Math.min(.1*C,64/5*G**3*a.m*b.m*M/(C**5*r**3));return{B:[a,b]}},
 t:'Deux trous noirs rayonnent leur énergie orbitale en ondes gravitationnelles et tombent en spirale, en moins d’une seconde. Le ralenti est indiqué en bas.',x:'Coupez les ondes gravitationnelles : les deux trous noirs tournent sans jamais se rapprocher.'},
{id:'tde',g:'Relativité',n:'Étoile déchirée par un trou noir',span:30*AU,sp:.25*DAY,fr:'Trou noir',show:{trails:0},
 mk:()=>{const T=mk('Trou noir','trou',1e6*MS),e=mk('Étoile','etoile',MS),rt=RS*100,p=.85*rt,r=7*AU,mu=G*(T.m+e.m),v=Math.sqrt(2*mu/r),vt=Math.sqrt(2*mu*p)/r;e.x=r;e.vy=vt;e.vx=-Math.sqrt(v*v-vt*vt);return{B:[T,e]}},
 t:'L’étoile passe trop près : les marées l’étirent en un long ruban de gaz. Environ la moitié s’échappe, l’autre revient vers le trou noir après une quarantaine de jours.',x:'Divisez par deux le rayon de l’étoile avant le passage : plus dense, elle survit.'},
{id:'roche',g:'Marées et collisions',n:'Naissance d’un anneau',span:4.6e8,sp:1.1*DAY,fr:'Saturne',show:{roche:1,trails:0},sel:'Chrysalide',
 mk:()=>{const S=planete(5),m=mk('Chrysalide','glace',1.8e21,{R:7.35e5,col:'#f1ead8',A:.5}),t=mk('Mimas','glace',3.75e19,{R:1.982e5,col:'#c9c9c9',A:.96}),d=2.44*m.R*Math.cbrt(S.m/m.m);put(m,S,{a:d*1.03,e:.045,nu:Math.PI});put(t,S,{a:1.8554e8,e:.0196,nu:1});return{B:[S,m,t]}},
 t:'Une lune glacée s’approche trop de Saturne. Sous la limite de Roche, les marées dépassent sa propre gravité et ses débris s’étalent en anneau.',x:'Avant la rupture, doublez la masse volumique de Chrysalide : la limite recule et la lune survit.'},
{id:'theia',g:'Marées et collisions',n:'Impact géant, Théia et la Terre',span:1.5e8,sp:1200,fr:'Proto-Terre',sel:'Théia',
 mk:()=>{const T=mk('Proto-Terre','roche',.9*ME,{col:'#d98e5f'}),h=mk('Théia','roche',.11*ME,{col:'#c65b46'}),mu=G*(T.m+h.m),r=5.5e7,Rc=T.R+h.R,L=Rc*Math.sqrt(2*mu/Rc)*Math.sin(45*DEG),v=Math.sqrt(2*mu/r),vt=L/r;h.x=r;h.vy=vt;h.vx=-Math.sqrt(v*v-vt*vt);return{B:[T,h]}},
 t:'Un corps de la taille de Mars heurte la jeune Terre à 45°, à la vitesse de libération. La Lune serait née du disque de débris.',x:'En pause, choisissez Théia, pointez sa flèche verte vers la Terre et allongez-la : un choc frontal et rapide éjecte davantage de matière.'},
{id:'genese',g:'Vie et civilisations',n:'Planète jeune et sans eau',span:3.7*AU,sp:8*DAY,sel:'Planète jeune',tab:'vie',
 mk:()=>{const S=soleil();S.name='Étoile jeune';S.x0=.02;S.L=LS*gL(.02);const P=[mk('Cendre','roche',3.3e23,{R:2.44e6,col:'#b8aba0',A:.09}),mk('Planète jeune','roche',ME,{R:RE,col:'#b98a63',A:.25,rot:.5*DAY,w:0}),mk('Ocre','roche',6.4e23,{R:3.39e6,col:'#d9704a',A:.25,rot:DAY}),mk('Géante','gaz',MJ,{R:RJ,col:'#dcb48c',A:.5,rot:.41*DAY})];
  [[.42,.05,1],[1,.015,2.4],[1.55,.06,5],[5.2,.04,.6]].forEach((o,i)=>put(P[i],S,{a:o[0]*AU,e:o[1],nu:o[2]}));const l=mk('Satellite','roche',ML,{R:1.7374e6,col:'#cfcfcf',A:.11});put(l,P[1],{a:3e8,e:.03,nu:1});life(P[1]);return{B:[S,...P,l]}},
 t:'Une planète comme la Terre, à la bonne distance d’une étoile toute jeune, mais sans une goutte d’eau. La vie attend un astéroïde glacé.',x:'Onglet Vie : lancez un astéroïde glacé de 800 km. Une fois les océans formés, poussez la vitesse du temps vers 100 millions d’années par seconde.'},
{id:'avenir',g:'Vie et civilisations',n:'L’avenir de la Terre',span:3.6*AU,sp:60*YR,sel:'Terre',tab:'vie',date:()=>Date.now(),
 mk:d=>({B:solar(d).filter(b=>b.name!=='Halley')}),t:'On part d’aujourd’hui à 60 ans par seconde : énergie, colonies, puis sphère de Dyson. C’est un scénario possible, pas une prévision.',x:'Désactivez la civilisation et poussez le temps : les océans s’évaporent dans un milliard d’années environ, puis le Soleil devient une géante rouge.'},
{id:'ver',g:'Objets théoriques',n:'Trou de ver',span:8*AU,sp:5*DAY,fr:'Soleil',sel:'Voyageur',
 mk:()=>{const S=soleil(),a=mk('Bouche A','ver',MJ,{R:9e8,col:'#8fd0ff'}),b=mk('Bouche B','ver',MJ,{R:9e8,col:'#ffb0d8'});a.lk=b.id;b.lk=a.id;put(a,S,{a:1.3*AU,nu:2.6});put(b,S,{a:3.2*AU,nu:.3});return{B:[S,a,b],init:w=>{w.launch(a,{nat:'sonde',name:'Voyageur',D:10,rho:900,v:12e3,n:1,dt:45*DAY,th:2.2,col:'#ffffff'});for(const q of w.B)delete q.tir}}},
 t:'Deux bouches reliées par un raccourci, solution d’Einstein jamais observée. Ce qui entre par A ressort par B avec la même vitesse relative.',x:'Lancez un astéroïde vers la bouche A. La masse passe d’une bouche à l’autre : A s’alourdit, B s’allège.'},
{id:'empires',g:'Peuples et dimensions',n:'Empires galactiques',span:98*KPC,sp:1.6e6*YR,show:{trails:0,orb:0,names:1},tab:'peu',peu:3,
 mk:()=>SC.find(s=>s.id==='galaxies').mk(0,58*KPC),
 t:'Deux galaxies s’approchent et six peuples s’y étendent d’étoile en étoile. Chaque point coloré est un territoire ; la rotation de la galaxie mélange les frontières.',x:'Onglet Pouvoirs : reliez les deux galaxies par un portail, et la guerre intergalactique commence avant leur rencontre.'},
{id:'rivaux',g:'Peuples et dimensions',n:'Deux peuples, un soleil',span:3.5*AU,sp:.7*YR,tab:'peu',sel:'Azur',
 mk:()=>{const S=soleil();S.name='Hélios';const P=[mk('Braise','roche',3.3e23,{R:2.44e6,col:'#b8aba0',A:.09}),mk('Azur','roche',.95*ME,{col:'#5fa8e6',A:.3,rot:DAY,w:1}),mk('Rubis','roche',.8*ME,{col:'#c9785a',A:.25,rot:1.2*DAY,w:.4}),mk('Titanide','gaz',MJ,{R:RJ,col:'#dcb48c',A:.5,rot:.41*DAY})];
  [[.4,.03,1],[.98,.01,2.4],[1.5,.02,5.4],[5.2,.04,.6]].forEach((o,i)=>put(P[i],S,{a:o[0]*AU,e:o[1],nu:o[2]}));const l=mk('Perle','roche',ML,{R:1.7374e6,col:'#cfcfcf',A:.11});put(l,P[1],{a:2.8e8,e:.02,nu:1});
  for(const[i,p]of[[1,2.6e14],[2,1.9e14]])Object.assign(life(P[i]),{st:4,P:p,cy:0,ms:{eau:1,ind:1,spa:1}});P[1].v.col=[l.id];l.cby=P[1].id;return{B:[S,...P,l]}},
 t:'Deux planètes habitées autour de la même étoile. Elles commercent, s’allient ou se font la guerre, à coups d’astéroïdes détournés qui suivent de vraies trajectoires.',x:'Onglet Peuples : changez le tempérament d’un peuple, ou imposez la guerre puis la paix.'},
{id:'miroir',g:'Peuples et dimensions',n:'Portail vers une autre dimension',span:3.6*AU,sp:6*DAY,tab:'dim',sel:'Voyageur',law2:{g:1,c:100},
 mk:()=>{const S=soleil();return{B:[S,...[[0,.3871,.2056,2],[1,.7233,.0068,5],[2,1,.0167,1],[3,1.524,.0934,4]].map(q=>put(planete(q[0]),S,{a:q[1]*AU,e:q[2],nu:q[3]}))]}},
 t:'Le portail mène à un univers jumeau où la lumière est cent fois plus lente : la relativité y devient visible à l’œil nu, surtout sur l’orbite de Mercure. Une sonde est déjà en route.',x:'Centrez la vue sur le Voyageur : vous franchirez le portail avec lui.'},
{id:'negatif',g:'Objets théoriques',n:'Masse négative, couple qui s’emballe',fr:'Étoile',span:13*AU,sp:12*DAY,
 mk:()=>{const a=mk('Étoile','etoile',MS),b=mk('Masse négative','negatif',-MS,{R:3e9,col:'#c9a0ff'});a.x=-4.2*AU;b.x=-5.4*AU;return{B:[a,b]}},
 t:'Une masse négative repousse tout, mais l’étoile l’attire : elle la poursuit et les deux accélèrent sans fin, en approchant la vitesse de la lumière sans jamais l’atteindre. L’élan total reste nul, l’énergie ne change pas (Bondi, 1957).',x:'Accélérez le temps : vers 10 000 ans, le couple dépasse 0,97 c et son horloge tourne quatre fois moins vite. Changez la masse négative : si les deux masses ne se compensent plus, l’écart entre elles varie.'},
{id:'blanc',g:'Objets théoriques',n:'Trou blanc',span:5*AU,sp:6*DAY,show:{trails:0},
 mk:()=>{const h=mk('Trou blanc','blanc',.5*MS),p=mk('Planète témoin','roche',ME,{R:RE,col:'#7fc0d8'});put(p,h,{a:1.4*AU,e:.1});return{B:[h,p]}},
 t:'L’inverse d’un trou noir dans le temps : il attire comme une masse ordinaire, mais ne fait que rejeter de la matière. Aucun n’a été observé.',x:'Lancez un astéroïde vers lui : rien ne peut y entrer, la matière est rejetée.'},
{id:'trappist',g:'Autres mondes',n:'TRAPPIST-1, sept planètes',span:.145*AU,sp:.7*DAY,show:{hab:1},
 mk:()=>{const S=mk('TRAPPIST-1','etoile',.0898*MS,{R:.1192*RS,L:5.53e-4*LS,rot:3.3*DAY}),D0=S.x0=.0076,D=[['b',1.374,1.116,.01154,.0062],['c',1.308,1.097,.0158,.0065],['d',.388,.788,.02227,.0084],['e',.692,.92,.02925,.0051],['f',1.039,1.045,.03849,.0101],['g',1.321,1.129,.04683,.0021],['h',.326,.755,.06189,.0057]],K=['#d98a5b','#e0ab7a','#cfc19b','#7fc0d8','#8fb3e0','#a9bfe6','#d6dfee'];
  return{B:[S,...D.map((d,i)=>put(mk('TRAPPIST-1 '+d[0],'roche',d[1]*ME,{R:d[2]*RE,col:K[i],A:.3,w:i>2&&i<6?1:undefined}),S,{a:d[3]*AU,e:d[4],M:i*2.4}))]}},
 t:'Sept planètes de taille terrestre autour d’une naine rouge, toutes plus proches de leur étoile que Mercure du Soleil. Les planètes e, f et g sont en zone habitable ; leur eau est une hypothèse.',x:'Remplacez la masse de l’étoile par 0,2 masse solaire : la zone habitable s’éloigne, les orbites se resserrent.'},
{id:'kepler16',g:'Autres mondes',n:'Kepler-16, deux soleils',span:2.1*AU,sp:8*DAY,
 mk:()=>{const A=mk('Kepler-16 A','etoile',.6897*MS,{R:.6489*RS,L:.148*LS}),b=mk('Kepler-16 B','etoile',.20255*MS,{R:.22623*RS,L:.0057*LS});put(b,A,{a:.22431*AU,e:.15944,nu:1});const M=A.m+b.m,c={m:M,x:b.x*b.m/M,y:b.y*b.m/M,vx:b.vx*b.m/M,vy:b.vy*b.m/M},p=put(mk('Kepler-16 b','gaz',.333*MJ,{R:.7538*RJ,col:'#d7c3a0',A:.34}),c,{a:.7048*AU,e:.0069});return{B:[A,b,p]}},
 t:'Une planète comme Saturne tourne autour de deux étoiles. L’orbite est stable parce qu’elle est assez loin du couple.',x:'Rapprochez la planète à 0,4 UA et accélérez le temps : son orbite devient chaotique, elle finit éjectée ou avalée.'},
{id:'trois',g:'Autres mondes',n:'Chaos à trois corps',span:13*AU,sp:70*DAY,
 mk:()=>{const D=[[3,1,3,'A'],[4,-2,-1,'B'],[5,1,-1,'C']];return{B:D.map(d=>{const b=mk('Trou noir '+d[3],'trou',d[0]*MS);b.x=d[1]*AU;b.y=d[2]*AU;return b})}},
 t:'Le problème pythagoricien de Burrau (1913) : 3, 4 et 5 masses solaires lâchées sans vitesse aux sommets d’un triangle 3-4-5. L’issue est un corps éjecté et un couple serré.',x:'Déplacez un des corps d’un millième d’UA puis relancez : l’histoire change complètement.'},
{id:'huit',g:'Autres mondes',n:'L’orbite en huit',span:3.1*AU,sp:22*DAY,
 mk:()=>{const v=Math.sqrt(G*MS/AU),D=[[.97000436,-.24308753,.466203685,.43236573],[-.97000436,.24308753,.466203685,.43236573],[0,0,-.93240737,-.86473146]];return{B:D.map((d,i)=>{const b=mk('Étoile '+'ABC'[i],'etoile',MS);b.x=d[0]*AU;b.y=d[1]*AU;b.vx=d[2]*v;b.vy=d[3]*v;return b})}},
 t:'Trois étoiles identiques se poursuivent sur une même courbe en huit, une solution exacte découverte en 1993 et prouvée en 2000.',x:'Ajoutez 2 % de masse à une seule étoile et regardez combien de temps la figure résiste.'},
{id:'galaxies',g:'Autres mondes',n:'Collision de deux galaxies',span:175*KPC,sp:38e6*YR,show:{trails:0},
 mk:(d,r=105*KPC)=>{const M=1.2e11*MS,a=mk('Galaxie A','galaxie',M,{col:'#bcd4ff'}),b=mk('Galaxie B','galaxie',M,{col:'#ffc6a8'}),mu=G*2*M,p=24*KPC,v=Math.sqrt(2*mu/r),vt=Math.sqrt(2*mu*p)/r,vr=Math.sqrt(v*v-vt*vt);
  a.x=-r/2;b.x=r/2;a.vx=vr/2;b.vx=-vr/2;a.vy=-vt/2;b.vy=vt/2;const Q=[];
  for(const g of[a,b])for(let i=0;i<640;i++){const R=(2+15*Math.sqrt((i+.5)/640))*KPC,t=i*2.39996323,q=Math.sqrt(G*M*R*R/(R*R+g.R*g.R)**1.5);Q.push({x:g.x+R*Math.cos(t),y:g.y+R*Math.sin(t),vx:g.vx-q*Math.sin(t),vy:g.vy+q*Math.cos(t),m:0,col:g.col})}
  return{B:[a,b],Q}},
 t:'Chaque point est une étoile témoin. Les marées arrachent de longues queues, comme dans les Antennes : c’est le calcul de Toomre et Toomre (1972).',x:'Divisez par deux la vitesse de la galaxie B au départ : le passage est plus serré et les deux galaxies restent liées.'},
{id:'vide',g:'Autres mondes',n:'Une seule étoile',span:4*AU,sp:8*DAY,
 mk:()=>({B:[soleil()]}),t:'Un Soleil seul, au centre du repère. Placez vos astres où vous voulez avec l’onglet Ajouter.',x:'Placez la Terre à x = 1 UA, au repos : elle tombe sur le Soleil en 65 jours. Donnez-lui ensuite vy = 29,8 km/s : elle tourne.'},
{id:'rien',g:'Autres mondes',n:'Univers vide',span:4*AU,sp:8*DAY,
 mk:()=>({B:[]}),t:'Rien, sauf le repère. Chaque astre placé reste où vous l’avez mis tant qu’aucune masse ne l’attire.',x:'Posez deux étoiles au repos, à quelques UA l’une de l’autre : elles tombent l’une vers l’autre.'}
];
var FRONDE=103*DEG; /* phase de Jupiter au lancement, trouvée par balayage numérique */
/* Modèles d'astres à ajouter */
const TPL=[
 ['Sonde','sonde',1e3,{col:'#ffffff'}],['Comète','glace',5e14,{col:'#dff1ff',A:.04,w:.5}],['Astéroïde','roche',9.4e20,{R:4.7e5,col:'#a39a90',A:.09}],['Lune','roche',ML,{R:1.7374e6,col:'#cfcfcf',A:.11}],
 ['Terre','roche',ME,{R:RE,col:'#5fa8e6',A:.306,w:1}],['Super-Terre','roche',5*ME,{col:'#86b98f',w:1}],['Neptune','gaz',1.02409e26,{R:2.4622e7,col:'#5c7ee8'}],['Jupiter','gaz',MJ,{R:RJ,col:'#dcb48c',A:.5}],
 ['Naine brune','brune',40*MJ,{col:'#9c5a4a'}],['Naine rouge','etoile',.3*MS],['Soleil','etoile',MS,{R:RS,L:LS}],['Étoile bleue','etoile',15*MS],
 ['Naine blanche','blanche',.6*MS],['Étoile à neutrons','neutron',1.4*MS],['Trou noir','trou',10*MS],['Galaxie','galaxie',1e11*MS,{col:'#bcd4ff'}],
 ['Trou de ver','ver',MJ,{col:'#8fd0ff',R:6e8},1],['Trou blanc','blanc',.5*MS,{col:'#ffffff'},1],['Étoile à quarks','quark',1.4*MS,{col:'#ff9fb4'},1],['Masse négative','negatif',-MJ,{col:'#c9a0ff',R:7e7},1],['Trou noir primordial','trou',1.2e11,{},1]];
function build(id,now){const s=SC.find(q=>q.id===id),w=new World(),d=s.date?(now||s.date()):0,r=s.mk(d);w.B=r.B;w.Q=r.Q||[];w.view=s.span;if(s.ev)Object.assign(w.opt.ev,s.ev);w.center();if(r.init)r.init(w);w.rebase();w.epoch=d;return{w,s}}
