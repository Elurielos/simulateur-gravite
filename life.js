/* modules que la personne peut couper pour alléger le calcul */
const MOD={vie:1,peu:1,clk:1,dims:1};
/* ===== Temps long, vie et civilisations ===== */
const OCEAN=1.4e21,SOL=1361,HBAR=1.054571817e-34,KB=1.380649e-23,GYR=1e9*YR;
const STG=['Stérile','Microbes','Oxygène','Vie complexe','Civilisation'];
/* durées de chaque étape en années, calées sur l'unique exemple connu : la Terre */
const NEED=[4e8,1.5e9,1.8e9,5.5e8];
const isPl=b=>(b.nat==='roche'||b.nat==='glace')&&b.R>1e6;
const fr=(x,p=3)=>{const a=Math.abs(x);if(!a)return'0';if(a>=1e5||a<1e-3){const e=Math.floor(Math.log10(a)+1e-12);return(x/10**e).toFixed(p-1).replace('.',',')+' × 10'+String(e).replace(/-/,'⁻').replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}return x.toLocaleString('fr-FR',{maximumFractionDigits:Math.max(0,p-1-Math.floor(Math.log10(a)))})};
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(TAU*Math.random());
const kard=P=>P>0?(Math.log10(P)-6)/10:0;
function life(b){return b.v||(b.v={w:b.w??(b.nat==='glace'?.3*b.m/OCEAN:0),st:0,p:0,nd:NEED.map(n=>n*Math.exp(.25*gauss())),P:0,col:[],h:[],cr:[],mi:0,ni:0,hot:0,cold:0,ms:{}})}
/* --- étoiles : éclat croissant sur la séquence principale (Gough 1981), puis géante, puis reste compact --- */
const tMS=m=>1e10*YR*(m/MS)/(lOf(m)/LS);
const gL=x=>1/(1+.4*(1-Math.min(x,1)/.457));
function evo(b){let E=b.evo;if(!E){const x=b.x0??.457,tm=tMS(b.m);E=b.evo={age:x*tm,tm,m0:b.m,R0:b.R/gL(x)**.4,Rk:b.R,L0:b.L/gL(x),Lk:b.L,mk:b.m,f:0}}
 if(E.mk!==b.m){const x=E.age/E.tm;E.tm=tMS(b.m);E.age=x*E.tm;E.m0=b.m;E.mk=b.m;if(!E.f){E.R0=b.R/gL(x)**.4;E.Rk=b.R;E.L0=b.L/gL(x);E.Lk=b.L}}
 if(E.Lk!==b.L&&!E.f){E.L0=b.L/gL(E.age/E.tm);E.Lk=b.L}
 if(E.Rk!==b.R&&!E.f){E.R0=b.R/gL(E.age/E.tm)**.4;E.Rk=b.R}
 return E}
function setAge(b,x){const E=evo(b);if(E.f){E.f=0;E.R0/=gL(1)**.4}E.age=x*E.tm;b.m=E.mk=E.m0;b.L=E.Lk=E.L0*gL(x);b.R=E.Rk=E.R0*gL(x)**.4}
/* zone habitable de Kopparapu et al. 2014 : flux limites, en unités du flux reçu par la Terre */
function zone(T){const t=clamp(T,2600,7200)-5780;return[1.107+1.332e-4*t+1.58e-8*t*t-8.308e-12*t**3-1.931e-15*t**4,.356+6.171e-5*t+1.698e-9*t*t-3.198e-12*t**3-5.575e-16*t**4]}

Object.assign(World.prototype,{
 host(b){let h=b;for(let i=0;i<5;i++){const P=this.primary(h);if(!P)return null;if(P.nat==='etoile'||P.nat==='blanche')return{s:P,o:this.orbit(h),h};h=P}return null},
 flux(b){const H=this.host(b);let S=0;for(const s of this.B){if(!s.L||s===b)continue;let q=(s.x-b.x)**2+(s.y-b.y)**2;if(H&&H.o&&H.o.e<.99&&(s===H.s||Math.hypot(s.x-H.o.c.x,s.y-H.o.c.y)<.5*H.o.a))q=H.o.a**2*Math.sqrt(1-H.o.e**2);S+=s.L/(4*Math.PI*q)}return{S:S/SOL,H}},
 hab(b){const{S,H}=this.flux(b),v=life(b);let T=5772,M=0;for(const s of this.B)if(s.nat==='etoile'&&s.L>M){M=s.L;T=tEff(s)}
  const[a,c]=zone(T),z=S>a?1:S<c?-1:0,mass=b.m<.3*ME?-1:0,s=H&&H.s;let left=null;
  if(!z&&s&&s.nat==='etoile'){const E=evo(s),x=E.age/E.tm,q=gL(x)*a/S;left=(Math.min(1,.457*(1-(1/q-1)/.4))-x)*E.tm}
  return{S,in:a,out:c,z,mass,water:v.w>=.02,s,left,ok:!z&&!mass&&v.w>=.02}},
 touch(){if(!this.e0&&!this.sec&&this.ref)this.e0=this.energy()},
 note(b,t,k='vie'){const v=b.v;if(v){v.h.push({t:this.t,x:t});if(v.h.length>14)v.h.shift()}this.say(t,k,b)},
 /* Temps propre : une horloge ralentit dans un puits de gravité (GM/rc²) et quand elle bouge (v²/2c²).
    Sur une orbite fermée, la moyenne des deux vaut 3GM/2ac² ; on additionne les niveaux (Lune autour de la Terre, Terre autour du Soleil). */
 clock(b){let f=0,h=b,own=null;if(this.gx||SOFT[b.nat])return{orb:0,own:0,surf:0};for(let i=0;i<5;i++){const P=this.primary(h);if(!P){const v2=(h.vx*h.vx+h.vy*h.vy)/(2*C2);if(v2>1e-6){f+=v2;if(own===null)own=v2}break}const e=this.orbit(h);let k;if(e&&e.e<1&&e.a>0)k=1.5*e.mu/(e.a*C2);else{const r=Math.hypot(P.x-h.x,P.y-h.y)||1;k=(this.flat?0:G*P.m/(r*C2))+((h.vx-P.vx)**2+(h.vy-P.vy)**2)/(2*C2)}if(own===null)own=k;f+=k;h=P}
  const surf=['trou','blanc','ver','negatif','galaxie','sonde'].includes(b.nat)?0:G*b.m/(b.R*C2);return{orb:f,own:own||0,surf}},
 /* fraction de temps perdue, sous sa forme exacte pour les champs forts */
 slow1(f){return 1-Math.sqrt(Math.max(1e-14,1-2*Math.max(0,f)))},
 tickClocks(dt){if(!this.opt.gr||this.B.some(b=>b.nat==='galaxie'))return;for(const b of this.B){const k=this.clock(b);b.lag=(b.lag||0)+this.slow1(k.orb+k.surf)*dt}},
 evolve(dt){if(!(dt>0))return;if(MOD.clk)this.tickClocks(dt);const yr=dt/YR,ev=this.opt.ev;this.e0=null;
  for(const b of this.B.slice()){
   if(b.nat==='etoile'&&ev.vieil)this.star(b,dt);
   else if(b.nat==='trou'&&b.m<1e15)this.hawking(b,dt);
   else if(MOD.vie&&isPl(b)&&(b.v||b.w))this.planet(b,yr)}
  if(this.e0){const e=this.energy();this.ref.E+=e.E-this.e0.E;this.ref.L+=e.L-this.e0.L;this.e0=null}},
 /* le temps recule : les étoiles rajeunissent, la vie et les civilisations reviennent en arrière */
 devolve(dt){if(!(dt>0))return;if(MOD.clk)this.tickClocks(-dt);const yr=dt/YR;for(const b of this.B.slice()){
   if(b.nat==='etoile'&&this.opt.ev.vieil){const E=evo(b);if(E.age<=dt){if(E.age>YR)this.stop='Avant cet instant, '+leN(b.name)+' n’était pas encore né'+(gen(b.name)==='m'?'':'e')+'. Le temps s’arrête ici.';E.age=YR;continue}
    E.age-=dt;if(E.f&&E.age<E.tm){E.f=0;E.R0/=gL(1)**.4;b.m=E.mk=E.m0}this.star(b,0)}
   const v=b.v;if(!v||!MOD.vie)continue;
   if(v.st<4){v.p-=yr;while(v.p<0&&v.st>0){v.st--;v.p+=v.nd[v.st]}if(v.p<0)v.p=0;continue}
   v.P*=Math.exp(-Math.min(600,.01*yr));const s=(this.host(b)||{}).s,D=s&&s.dy;
   if(D&&D.by===b.id&&D.m){const full=4*Math.PI*D.r**2*2,f=Math.min(D.f,v.P>1e18?v.P/s.L:0),dm=D.m-f*full,q=this.B.find(z=>z.id===D.don);if(dm>0){if(q)setMass(q,q.m+dm);s.m-=dm;if(s.evo)s.evo.mk=s.m;D.m-=dm;D.f=f}}
   if(v.P<3e14&&v.col.length){for(const q of this.B)if(v.col.includes(q.id))q.cby=0;v.col=[]}
   if(v.P<1e11){v.st=3;v.P=0;v.p=v.nd[3]-1;const c=this.mv&&this.mv.civ(v.cid);if(c)c.dead=1;v.cid=0}}},
 /* évaporation de Hawking : dM/dt = -ħc⁴/(15360 π G² M²) */
 hawking(b,dt){const k=3*HBAR*C2*C2/(15360*Math.PI*G*G),m=b.m**3-k*dt;if(m>1){this.touch();b.m=Math.cbrt(m);b.R=2*G*b.m/C2;return}
  this.mark();this.sec=null;this.B=this.B.filter(q=>q!==b);this.say(cap(leN(b.name))+' s’évapore entièrement par rayonnement de Hawking.','nova',b);this.dirty=true;this.last=null},
 star(b,dt){const E=evo(b),N=cap(leN(b.name));E.age+=dt;const x=E.age/E.tm,s=E.m0/MS;
  if(x<1){b.L=E.Lk=E.L0*gL(x);b.R=E.Rk=E.R0*gL(x)**.4;return}
  if(s<.5){this.mark();become(b,'blanche',rOf('blanche',Math.max(b.m,.17*MS)));b.evo=null;this.say(N+' a épuisé son hydrogène : trop légère pour devenir géante, elle finit en naine blanche.','nova',b);this.sec=null;return}
  if(!E.f){this.mark();E.f=1;E.Lf=E.L0*gL(1);E.R0*=gL(1)**.4;this.say(N+' quitte la séquence principale : son cœur n’a plus d’hydrogène, elle enfle en géante rouge.','nova',b);this.slow=Math.max(1e3,.012*E.tm/YR)}
  const u=(x-1)/.1,big=s>=8,q=Math.min(1,u/.85)**2,Rt=big?900*RS:256*RS*Math.sqrt(s),Lt=big?E.Lf*2.5:Math.max(2700*LS*s,E.Lf*3);
  const Mf=big?E.m0*.85:MS*Math.min(s*.95,s<2.85?.08*s+.489:s<3.6?.187*s+.184:.107*s+.471);
  const m=u<.85?E.m0-.77*(E.m0-Mf)*(u/.85)**6:E.m0-(E.m0-Mf)*(.77+.23*Math.min(1,(u-.85)/.15));
  if(Math.abs(m/b.m-1)>1e-9){this.touch();b.m=E.mk=m}
  b.R=E.R0*(Rt/E.R0)**q;b.L=E.Lk=E.Lf*(Lt/E.Lf)**q;
  if(u<1)return;
  this.mark();
  if(!big){this.touch();b.m=Mf;become(b,'blanche');b.evo=null;this.say(N+' souffle ses couches externes et laisse une naine blanche de '+fr(Mf/MS)+' masse solaire.','nova',b);return}
  /* supernova : le cœur s'effondre, l'enveloppe part à environ 8 000 km/s */
  this.touch();const M=b.m,r=s<25?1.4*MS:Math.max(3*MS,.2*E.m0),n=260,k=(M-r)/n,R=b.R;b.m=r;become(b,s<25?'neutron':'trou');b.evo=null;
  for(let i=0;i<n;i++){const t=TAU*i/n,v=8e6*(.7+.6*Math.random());this.Q.push({x:b.x+R*Math.cos(t),y:b.y+R*Math.sin(t),vx:b.vx+v*Math.cos(t),vy:b.vy+v*Math.sin(t),m:k,die:this.t+60*DAY,col:i%3?'#ffd2a8':'#bfe3ff'})}
  for(const p of this.B)if(p.v&&p.v.st&&kard(p.v.P)<2){p.v.st=0;p.v.p=0;p.v.P=0;this.note(p,'La supernova stérilise '+leN(p.name)+'.')}
  this.say(N+' explose en supernova et laisse '+(s<25?'une étoile à neutrons':'un trou noir')+' de '+fr(r/MS)+' masses solaires. Les planètes sont libérées si plus de la moitié de la masse s’en va.','nova',b);this.sec=null;this.h=0;this.slow=-1;this.dirty=true;this.last=null},
 planet(b,yr){const ev=this.opt.ev,v=life(b),H=this.hab(b),N=leN(b.name);b.hz=H.z;
  if(ev.pluie)this.rain(b,v,yr);
  if(v.w>=.02&&!v.ms.eau&&!H.z&&!H.mass){v.ms.eau=1;this.note(b,'Des océans liquides couvrent '+N+' ('+fr(v.w,2)+' fois l’eau de la Terre).')}
  if(H.z>0){v.hot+=yr;v.cold=0;if(v.hot>2e4){v.w*=Math.exp(-yr/3e8);if(v.ms.eau){v.ms.eau=0;this.note(b,'L’effet de serre s’emballe : les océans '+deN(b.name)+' s’évaporent.')}}}
  else if(H.z<0){v.cold+=yr;v.hot=0;if(v.cold>2e4&&v.ms.eau){v.ms.eau=0;this.note(b,cap(N)+' gèle : elle devient une planète boule de neige.')}}
  else v.hot=v.cold=0;
  const free=v.st===4&&kard(v.P)>=1.05;
  if(v.hot>2e4&&v.st&&!free){v.st=0;v.p=0;v.P=0;this.note(b,'Toute vie disparaît '+deN(b.name)+' : il n’y a plus d’eau liquide.')}
  if(v.cold>2e4&&v.st>1&&!free){v.st=1;v.p=0;v.P=0;this.note(b,'Le gel élimine la vie complexe : seuls des microbes survivent sous la glace.')}
  if(v.st<4){const go=H.ok&&(v.st?1:ev.abio)&&(v.st<3||ev.civ);if(go){v.p+=yr;let n=0;while(v.st<4&&v.p>=v.nd[v.st]&&n++<4&&(v.st<3||ev.civ)){v.p-=v.nd[v.st];this.up(b,v)}}}
  else this.civ(b,v,yr,H)},
 up(b,v){this.mark();v.st++;const N=leN(b.name);if(v.st===4){v.P=1e11;v.p=0;v.cid=0;v.ms={eau:v.ms.eau};v.cy=0}
  this.note(b,['','La vie apparaît sur '+N+' : des microbes peuplent les océans.','La photosynthèse transforme l’air '+deN(b.name)+' : l’oxygène s’accumule.','Plantes et animaux : la vie complexe gagne '+N+'.','Une civilisation naît sur '+N+'.'][v.st]);
  if(v.st===4)this.slow=60},
 /* Civilisation : énergie +1 % par an, bornée par la chaleur que la planète peut évacuer, puis par l'étoile */
 civ(b,v,yr,H){const ev=this.opt.ev,s=H.s,cap1=q=>{const S=this.flux(q).S;return .01*S*SOL*Math.PI*q.R**2*(1-q.A)};
  let lim=Math.max(2e13,cap1(b));const cols=v.col.map(i=>this.B.find(q=>q.id===i)).filter(Boolean);v.col=cols.map(q=>q.id);for(const q of cols)lim+=cap1(q);
  if(ev.esp&&v.P>=4e12)lim+=1e17;
  const dy=ev.esp&&ev.dys&&s&&s.nat==='etoile'&&v.P>5e16;let D=null;
  if(dy){if(!s.dy){const r=Math.sqrt(s.L/(4*Math.PI*SB*600**4));s.dy={f:0,r,m:0,by:b.id}}D=s.dy;D.r=Math.max(D.r,2*s.R);
   const full=4*Math.PI*D.r**2*2;let don=this.B.find(q=>q.id===D.don);
   if(!don||don.m<.02*full&&D.f<1){const L=this.B.filter(q=>q!==b&&(q.nat==='roche'||q.nat==='glace')&&q.R>2e5&&!(q.v&&q.v.st)&&(this.host(q)||{}).s===s);const d=q=>Math.hypot(q.x-s.x,q.y-s.y);don=L.filter(q=>q.m>1.1*(full-D.m)).sort((p,q)=>d(p)-d(q))[0]||L.sort((p,q)=>q.m-p.m)[0];D.don=don?don.id:0}
   const room=D.m+(don?.9*don.m:0);lim=Math.max(lim,s.L*Math.min(1,room/full));}
  const P0=v.P;v.P=v.P<lim?Math.min(lim,v.P*Math.exp(Math.min(600,.01*yr))):lim;const K=kard(v.P),N=leN(b.name);
  if(D&&v.P>1e18){const f=Math.max(D.f,Math.min(1,v.P/s.L)),full=4*Math.PI*D.r**2*2,dm=f*full-D.m,don=this.B.find(q=>q.id===D.don);
   if(dm>0&&don){const d=Math.min(dm,.9*don.m);this.touch();if(don.v)life(don);setMass(don,don.m-d);s.m+=d;if(s.evo)s.evo.mk=s.m;D.m+=d;if(!v.ms.dy){v.ms.dy=1;this.note(b,'Le chantier de la sphère de Dyson commence : '+leN(don.name)+' sert de carrière.')}}
   D.f=Math.min(1,D.m/full)}
  const M=(k,c,t)=>{if(c&&!v.ms[k]){v.ms[k]=1;this.note(b,t)}};
  M('ind',v.P>=1e12,cap(N)+' entre dans l’ère industrielle.');
  if(ev.esp){M('spa',v.P>=4e12,'Conquête spatiale : '+N+' met ses premiers satellites en orbite.');
   if(v.P>=3e14){v.cy=(v.cy||0)+yr;const Ho=this.host(b),ra=q=>{const h=this.host(q);return h&&h.o&&h.o.e<1?h.o.a:0},a0=ra(b)||AU;
    for(let g=0;g<40;g++){const L=this.B.filter(q=>q!==b&&(q.nat==='roche'||q.nat==='glace')&&q.R>2e5&&!q.tir&&!v.col.includes(q.id)&&!(q.v&&q.v.st)&&((this.host(q)||{}).s===(Ho||{}).s));if(!L.length)break;
     const cost=q=>this.primary(q)===b?0:Math.abs(Math.log((ra(q)||a0)/a0))+.2,q=L.sort((p,r)=>cost(p)-cost(r))[0],M0=H.s?H.s.m:MS,th=this.primary(q)===b?.02:Math.PI*Math.sqrt(((a0+(ra(q)||a0))/2)**3/(G*M0))/YR,need=40+th;if(v.cy<need)break;v.cy-=need;v.col.push(q.id);q.cby=b.id;this.note(b,cap(leN(q.name))+' est colonisée après '+(th<.1?'quelques jours':fr(th,2)+' ans')+' de voyage.')}}}
  M('k1',K>=1,'Civilisation de type I sur l’échelle de Kardashev : 10¹⁶ W maîtrisés.');
  M('d5',D&&D.f>=.5,'La sphère de Dyson capte la moitié de la lumière '+(s?deN(s.name):'')+'.');
  M('k2',D&&D.f>=.995,'Sphère de Dyson achevée : civilisation de type II. L’étoile ne brille plus qu’en infrarouge.');
  if(ev.fin&&v.P>1e12){const tau=v.col.length?1e7:1e4;if(Math.random()<1-Math.exp(-yr/tau)){v.st=3;v.p=.98*v.nd[3];v.P=0;v.col=[];for(const q of this.B)if(q.cby===b.id)q.cby=0;this.note(b,'La civilisation '+deN(b.name)+' s’effondre. La vie, elle, continue.')}}},
 /* pluie naturelle : un corps de 10 km tous les 100 millions d'années sur Terre, bien plus dans la jeunesse du système */
 rain(b,v,yr){const s=(this.host(b)||{}).s,age=s&&s.evo?s.evo.age/YR:4.5e9,k=4e-8*(b.R/RE)**2*(1+400*Math.exp(-age/1.2e8));let n=0,l=k*yr,p=Math.exp(-Math.min(l,30)),q=Math.random();while(q>p&&n<12){n++;q*=Math.random()}
  for(;n>0;n--){const D=Math.min(6e5,5e3/Math.sqrt(1-Math.random())),ice=Math.random()<.3,m=Math.PI/6*D**3*(ice?1100:2700),vi=Math.hypot(15e3+1e4*Math.random(),Math.sqrt(2*G*b.m/b.R));this.touch();const t=this.hit(b,{b:{name:'Un astéroïde',nat:ice?'glace':'roche',m,R:D/2,w:ice?.5:.02},m,D,v:vi,ve:vi,f:0,E:.5*m*vi*vi,nat:1});setMass(b,b.m+m);if(D>3e4||v.st>2)this.note(b,t)}},
 /* effets d'un impact : masse, eau, cratère (Collins et al. 2005), extinctions, panspermie */
 hit(a,o){const b=o.b,pl=isPl(a);if(!pl&&!(b.tir&&a.m>1e18))return null;const M=a.m,dm=o.m*(1-o.f),n=/^Un /.test(b.name)?b.name:cap(leN(b.name));
  let t=n+(o.D<1.9e6?' ('+(o.D<1e4?fr(o.D,2)+' m':fr(o.D/1e3,3)+' km')+')':'')+' percute '+leN(a.name)+' à '+fr(o.v/1e3)+' km/s : '+fr(o.E)+' J.';
  const pc=dm/(M-dm)*100;t+=' Masse +'+fr(dm,2)+' kg'+(pc>1e-4?' (+'+fr(pc,2)+' %)':'')+'.';if(!pl)return t;
  const v=life(a),ev=this.opt.ev,wm=isPl(b)?life(b).w*OCEAN:(b.w??(b.nat==='glace'?.5:0))*o.m;v.mi+=dm;v.ni++;
  const w0=v.w,keep=Math.max(0,1-o.f*2);v.w=v.w*keep+.8*keep*wm/OCEAN;if(v.w-w0>1e-4)t+=' Eau +'+fr(v.w-w0,2)+' océan.';
  const g=G*a.m/a.R**2,tr=1.161*Math.cbrt(o.m/(Math.PI/6*o.D**3)/2700)*o.D**.78*o.v**.44*g**-.22*.89,cr=tr>2.5e3?1.17*tr**1.13/3200**.13:1.25*tr;
  if(cr<1.6*a.R)t+=' Cratère de '+fr(cr/1e3,2)+' km.';v.cr.push({a:Math.random()*TAU,d:.15+.7*Math.random(),s:Math.min(.5,cr/2/a.R),t:this.t});if(v.cr.length>9)v.cr.shift();
  const boil=o.E*.25>Math.max(v.w,.02)*OCEAN*3e6||o.f>.01;
  if(boil&&v.st&&!(v.st===4&&v.col.length)){v.st=0;v.p=0;v.P=0;t+=' Les océans bouillent : toute vie est détruite.'}
  else if(o.E>1e23&&v.st>=3){if(v.st===4&&!v.col.length){v.st=3;v.P=0;v.p=.9*v.nd[3];t+=' Extinction de masse : la civilisation disparaît.'}else if(v.st===3){v.p=Math.max(0,v.p-(1+4*Math.random())*1e7);t+=' Extinction de masse : la vie complexe recule de plusieurs millions d’années.'}else t+=' Extinction de masse, mais les colonies survivent.'}
  else if(b.gu&&v.st===4&&v.P>3e12){v.P*=.3;t+=' La civilisation perd les deux tiers de sa puissance.'}
  else if(o.E>8e20&&v.st===4&&!v.col.length){v.st=3;v.P=0;v.p=.995*v.nd[3];t+=' L’hiver d’impact fait tomber la civilisation.'}
  if(b.bio&&!v.st){const H=this.hab(a);if(!ev.pans)t+=' Les microbes transportés ne comptent pas : la panspermie est désactivée.';else if(boil||o.E>1e25)t+=' Le choc est trop violent : les microbes transportés ne survivent pas. Un corps plus petit ferait mieux.';else if(H.ok){v.st=1;v.p=0;t+=' Les microbes qu’il transportait survivent : la vie commence.'}else t+=' Les microbes transportés meurent : '+(H.z?'la planète est hors de la zone habitable.':H.mass?'la planète est trop légère pour garder son air.':'il n’y a pas d’eau liquide.')}
  if(!o.nat){v.h.push({t:this.t,x:t});if(v.h.length>14)v.h.shift()}return t},

 /* --- tir d'astéroïdes : on simule jusqu'à l'impact voulu, puis on remonte le temps pour trouver d'où lancer --- */
 clone(){const z=new World();z.quiet=1;z.flat=this.flat;z.tol=this.tol;z.opt={...this.opt,gw:false,coll:false,roche:false,rad:false};z.t=0;z.B=this.B.map(b=>({...b}));return z},
 launch(T,o){const out=[],m=Math.PI/6*o.D**3*o.rho;for(let i=0;i<(o.n||1);i++){const dt=o.dt*(1+.22*i),z=this.clone();if(o.tol)z.tol=o.tol;z.advance(dt,350);const q=z.B.find(b=>b.id===T.id);if(!q)continue;if(z.t<dt*.999)break;
   const a=mk(o.name,o.nat,m,{R:o.D/2,col:o.col,w:o.w,bio:o.bio,A:.06}),rc=q.nat==='ver'?.6*q.R:z.contact(q,a)*.98,v=Math.sqrt(o.v*o.v+2*G*Math.max(0,q.m+m)/rc),th=o.th??TAU*Math.random(),be=(Math.random()-.5)*1.3*(o.n===1&&o.th!==undefined?0:1);
   a.x=q.x+rc*Math.cos(th);a.y=q.y+rc*Math.sin(th);const c=Math.cos(th+Math.PI+be),s=Math.sin(th+Math.PI+be);a.vx=q.vx+v*c;a.vy=q.vy+v*s;
   z.B.push(a);for(const b of z.B){b.vx=-b.vx;b.vy=-b.vy}z.h=0;z.t=0;z.advance(dt,500);if(z.t<dt*.999||!isFinite(a.x+a.vx))break;a.vx=-a.vx;a.vy=-a.vy;a.tir=this.t+dt*1.5;
   let nm=o.name,k=2;while(this.B.some(p=>p.name===nm)||out.some(p=>p.name===nm))nm=o.name+' '+k++;a.name=nm;out.push(a)}
  this.B.push(...out);return out},

 /* --- temps long : chaque astre suit son ellipse, les perturbations mutuelles sont moyennées --- */
 nbMax(){let T=Infinity;for(const b of this.B){if(b.tir)continue;const e=this.orbit(b);if(e&&e.T<T)T=e.T}return 25*T},
 secWhy(){const MA=(q,e,a)=>2.8*((1+q)*(1+e)/Math.sqrt(1-e))**.4*a, /* triples de masses comparables : Mardling & Aarseth 2001 */
  B=this.B,big=b=>Math.abs(b.m)>=3e22&&!['ver','sonde'].includes(b.nat),J=new Map();
  if(!B.length)return null;
  for(const b of B){if(SOFT[b.nat]||b.nat==='blanc')return'incompatible avec '+leN(b.name);if(b.tir){if(b.tir<this.t)delete b.tir;else return cap(leN(b.name))+' est en vol'}}
  for(const b of B){const P=this.primary(b);if(!P||!big(b))continue;const e=this.orbit(b);if(!e||!(e.e<.96))return cap(leN(b.name))+' n’est pas en orbite fermée';
   if(e.a*(1-e.e)<this.contact(b,P))return cap(leN(b.name))+' va percuter '+leN(P.name);
   const tm=5/256*C**5*e.a**4/(G**3*b.m*P.m*(b.m+P.m))*(1-e.e**2)**3.5;if(tm<1e6*e.T)return cap(leN(b.name))+' et '+leN(P.name)+' tombent en spirale';
   if(e.c.co&&e.c.co!==b){const c=this.orbit(e.c.co===P?P:e.c.co),mu=Math.min(P.m,e.c.co.m)/(P.m+e.c.co.m);if(c&&c.e<1){const q=c.e,ac=c.a*(1.6+5.1*q-2.22*q*q+4.12*mu-4.27*q*mu-5.09*mu*mu+4.61*q*q*mu*mu);if(e.a<ac||(b.m>.01*e.c.m&&e.a*(1-e.e)<MA(b.m/e.c.m,e.e,c.a)))return cap(leN(b.name))+' est trop proche du couple central'}}
   const g=this.primary(P);if(g){const h=this.orbit(P);if(h&&h.e<1&&e.a*(1+e.e)>.5*h.a*(1-h.e)*Math.cbrt(P.m/(3*g.m)))return cap(leN(b.name))+' est trop loin '+deN(P.name)+' pour y rester liée'}
   const k=P.id;if(!J.has(k))J.set(k,[]);J.get(k).push([b,e])}
  for(const L of J.values()){L.sort((p,q)=>p[1].a-q[1].a);for(let i=1;i<L.length;i++){const[p,e]=L[i-1],[q,f]=L[i],RH=Math.cbrt((p.m+q.m)/(3*f.c.m))*(e.a+f.a)/2;if(f.c.co!==p&&f.a*(1-f.e)-e.a*(1+e.e)<3.46*RH||(q.m+p.m>.02*f.c.m&&f.a*(1-f.e)<MA(q.m/f.c.m,f.e,e.a)))return'les orbites '+deN(p.name)+' et '+deN(q.name)+' sont trop proches pour rester stables'}}
  return null},
 secIn(){const S=this.sec={E:new Map(),free:[],Q:[],V:this.energy()},ids=new Map(this.B.map(b=>[b.id,b]));
  for(const b of this.B){const P=this.primary(b);if(!P){S.root=b.id;continue}const c=this.central(b,P),e=this.orbit(b);if(!e||!(e.e<.999)){S.free.push({id:b.id,x:b.x,y:b.y,vx:b.vx,vy:b.vy});continue}
   const R=.4*Math.hypot(P.x-b.x,P.y-b.y),co=this.B.filter(o=>o!==b&&Math.hypot(o.x-P.x,o.y-P.y)<=R).map(o=>o.id),E=2*Math.atan2(Math.sqrt(1-e.e)*Math.sin(e.nu/2),Math.sqrt(1+e.e)*Math.cos(e.nu/2));
   S.E.set(b.id,{a:e.a,e:e.e,w:e.w,dir:e.dir,M:E-e.e*Math.sin(E),co,P:P.id,mc:c.m+b.m})}
  for(const q of this.Q){if(q.dust||q.die)continue;let P=null,best=0;for(const o of this.B){const r=Math.hypot(o.x-q.x,o.y-q.y),k=o.m/r**3;if(k>best){best=k;P=o}}if(!P)continue;const e=elems(q.x-P.x,q.y-P.y,q.vx-P.vx,q.vy-P.vy,G*P.m);if(!(e.e<.98)||e.a*(1-e.e)<P.R)continue;const E=2*Math.atan2(Math.sqrt(1-e.e)*Math.sin(e.nu/2),Math.sqrt(1+e.e)*Math.cos(e.nu/2));q.k={a:e.a,e:e.e,w:e.w,dir:e.dir,M:E-e.e*Math.sin(E),P:P.id,mc:P.m};S.Q.push(q)}
  this.Q=S.Q;S.t0=this.t},
 /* dt : durée réellement écoulée ; dv : durée montrée à l'écran pour la phase des orbites, qui n'a plus de sens précis sur des millions d'années */
 secStep(dt,dv){const S=this.sec,B=new Map(this.B.map(b=>[b.id,b])),done=new Set(),self=this;
  const adv=(k,m)=>{const mu=G*m;k.a*=k.mc/m;k.mc=m;const n=Math.sqrt(mu/k.a**3);k.M=(k.M+n*dv)%TAU;if(self.opt.gr)k.w+=k.dir*clamp(3*mu/(C2*k.a*(1-k.e**2))*n*dt,-.01,.01);return mu};
  const set=(q,k,mu,x,y,vx,vy)=>{const s=fromEl(k.a,k.e,k.w,nuOfM(k.M,k.e),k.dir,mu);q.x=x+s[0];q.y=y+s[1];q.vx=vx+s[2];q.vy=vy+s[3]};
  const place=id=>{if(done.has(id))return;done.add(id);const b=B.get(id),k=S.E.get(id);if(!b)return;if(!k){if(id===S.root){b.x=b.y=b.vx=b.vy=0}return}
   let m=0,x=0,y=0,vx=0,vy=0;for(const c of k.co){const o=B.get(c);if(!o||(!S.E.has(c)&&c!==S.root))continue;place(c);m+=o.m;x+=o.m*o.x;y+=o.m*o.y;vx+=o.m*o.vx;vy+=o.m*o.vy}if(!(m>0))return;
   const P=B.get(k.P);if(self.opt.gw&&P){const be=64/5*G**3*b.m*P.m*(b.m+P.m)/C**5*(1+73/24*k.e**2+37/96*k.e**4)/(1-k.e**2)**3.5;k.a=Math.max(1,k.a**4-4*be*dt)**.25}
   const mu=adv(k,m+b.m);set(b,k,mu,x/m,y/m,vx/m,vy/m)};
  for(const b of this.B)place(b.id);
  let M=0,x=0,y=0,vx=0,vy=0;for(const b of this.B)if(S.E.has(b.id)||b.id===S.root){M+=b.m;x+=b.m*b.x;y+=b.m*b.y;vx+=b.m*b.vx;vy+=b.m*b.vy}
  const V=S.V,dx=V.x-x/M,dy=V.y-y/M,dvx=V.vx-vx/M,dvy=V.vy-vy/M;for(const b of this.B)if(S.E.has(b.id)||b.id===S.root){b.x+=dx;b.y+=dy;b.vx+=dvx;b.vy+=dvy}
  for(const f of S.free){const b=B.get(f.id);if(b){b.x=f.x+=f.vx*dt;b.y=f.y+=f.vy*dt}}
  const far=S.free.length&&Math.max(...[...S.E.values()].map(k=>k.a),AU)*3e3;if(far)this.B=this.B.filter(b=>{if(S.E.has(b.id)||b.id===S.root||Math.hypot(b.x-V.x,b.y-V.y)<far)return true;this.say(cap(leN(b.name))+' a quitté le système.','fin',b);this.dirty=true;this.last=null;return false});
  for(const q of this.Q){const P=B.get(q.k.P);if(P)set(q,q.k,adv(q.k,P.m),P.x,P.y,P.vx,P.vy)}
  this.t+=dt;
  /* géante rouge : les planètes trop proches sont freinées puis englouties */
  if(dt>0)for(const[id,k]of S.E){const b=B.get(id),P=B.get(k.P);if(!b||!P||!this.B.includes(b))continue;const q=k.a*(1-k.e);if(P.nat==='etoile'&&q<1.3*P.R||q<this.contact(b,P)){this.mark();const F=[...this.family(b)];P.m+=F.reduce((s,o)=>s+o.m,0);if(P.evo)P.evo.mk=P.m;this.B=this.B.filter(o=>!F.includes(o));this.say(cap(leN(P.name))+' engloutit '+F.map(o=>leN(o.name)).join(' et ')+'.','choc',P);this.dirty=true;this.last={a:P.id,b:b.id};this.sec=null;return}}},
 secOut(){for(const q of this.Q)delete q.k;this.sec=null;this.rebase()}
});
