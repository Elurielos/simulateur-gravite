/* ===== Dimensions parallèles, peuples et diplomatie ===== */
const TEMP={pac:{n:'pacifique',p:['Concorde','f'],a:.12,e:.8,w:0},mar:{n:'marchand',p:['Ligue','f'],a:.28,e:1,w:.3},exp:{n:'expansionniste',p:['Empire','v'],a:.45,e:1.5,w:.8},bel:{n:'belliqueux',p:['Horde','f'],a:.85,e:1.2,w:1.6},iso:{n:'isolationniste',p:['Sanctuaire','m'],a:.4,e:.5,w:.2}};
const ETAT={inconnu:'sans contact',paix:'paix',commerce:'commerce',alliance:'alliance',treve:'trêve',guerre:'guerre'};
const PCOL=['#ff8a65','#7fb8ff','#9fe3c0','#ffd166','#c9a0ff','#ff9fc4','#8fe0e8','#d4e08a','#f2a65a','#b0b8ff','#e8c0a0','#a8d0a0'];
const SY1=['Vel','Or','Tha','Ky','Zu','Ser','Mir','Ul','Qa','Bel','Ny','Dra','Eo','Ish','Lum','Pha','Cal','Ry'],SY2=['ari','oth','ene','une','ak','is','ora','ix','em','ua','ond','esh','avi','une'];
const pick=a=>a[Math.floor(Math.random()*a.length)],chance=(r,h)=>Math.random()<1-Math.exp(-r*h);
const low1=s=>s[0].toLowerCase()+s.slice(1);
const cLe=c=>({m:'le ',f:'la ',v:'l’'}[c.g]||'')+(c.g&&c.n!=='Humanité'?low1(c.n):c.n),cDe=c=>({m:'du ',f:'de la ',v:'de l’'}[c.g]||(/^[AEIOUÉ]/.test(c.n)?'d’':'de '))+(c.g&&c.n!=='Humanité'?low1(c.n):c.n),cA=c=>({m:'au ',f:'à la ',v:'à l’'}[c.g]||'à ')+(c.g&&c.n!=='Humanité'?low1(c.n):c.n);
const isGal=W=>W.B.some(b=>b.nat==='galaxie');
class Multi{
 constructor(){this.D=[];this.civs=[];this.rel={};this.nid=1;this.did=1;this.log=[];this.ev={guerre:1,allia:1,secess:1,port:1};this.fl=[]}
 add(w,o){const d=Object.assign({id:this.did++,name:'Dimension '+this.D.length,law:{g:1,c:1,f:0},acc:0},o,{w});w.mv=this;w.flat=d.law.f?1:0;this.D.push(d);return d}
 world(id){const d=this.D.find(d=>d.id===id);return d&&d.w}
 dim(W){return this.D.find(d=>d.w===W)}
 say(t,k,c){this.log.push({t:cap(t),k,c:c?c.id:0,n:Date.now()});if(this.log.length>80)this.log.shift()}
 /* copie d'un univers : mêmes positions et vitesses, nouveaux identifiants */
 twin(W){const s=W.save(),m=new Map(s.B.map(b=>[b.id,UID++])),f=i=>m.get(i)||0;for(const b of s.B){b.id=f(b.id);if(b.lk){b.lk=b.dim===undefined?f(b.lk):0;delete b.dim}if(b.cby)b.cby=f(b.cby);if(b.v){b.v.col=b.v.col.map(f);b.v.cid=0}if(b.dy){b.dy.by=f(b.dy.by);b.dy.don=f(b.dy.don)}delete b.tir;delete b.gu}
  for(const q of s.Q){q.o=0;q.cap=0}const w=new World();w.load(s);w.epoch=W.epoch;w.view=W.view;return w}
 /* met un corps en orbite circulaire, ou au repos s'il n'y a rien autour */
 park(W,b){const c=(W.B.push(b),W.central(b));W.B.pop();if(!c){b.vx=b.vy=0;return b}const x=b.x-c.x,y=b.y-c.y,r=Math.hypot(x,y),e=eps2(c.P),v=Math.sqrt(Math.max(0,W.flat?G*c.m/AU:G*c.m*r*r/(r*r+e)**1.5))||0;if(!(r>0)){b.vx=c.vx;b.vy=c.vy;return b}b.vx=c.vx-v*y/r;b.vy=c.vy+v*x/r;return b}
 portal(W1,x1,y1,W2,x2,y2,o={}){const R=o.R||8e8,m=o.m||MJ,n=o.name||'Portail',a=mk(n,'ver',m,{R,col:'#8fd0ff'}),b=mk(n+(W1===W2?' (sortie)':''),'ver',m,{R,col:'#ffb0d8'});
  for(const[W,p,x,y,v]of[[W1,a,x1,y1,o.v1],[W2,b,x2,y2,o.v2]]){p.x=x;p.y=y;if(v){p.vx=v[0];p.vy=v[1]}else this.park(W,p)}
  a.lk=b.id;b.lk=a.id;if(W1!==W2){a.dim=this.dim(W2).id;b.dim=this.dim(W1).id}for(const[W,p]of[[W1,a],[W2,b]]){let k=2,nm=p.name;while(W.B.some(q=>q.name===p.name))p.name=nm+' '+k++;W.B.push(p);W.sec=null;W.rebase()}return[a,b]}
 /* --- peuples --- */
 civ(id){return this.civs.find(c=>c.id===id)}
 alive(){return this.civs.filter(c=>!c.dead)}
 found(o={}){const t=o.t||pick(Object.keys(TEMP)),T=TEMP[t],used=new Set(this.alive().map(c=>c.col));let n,g0=0;do n=pick(SY1)+pick(SY2)+(g0>30?' '+['II','III','IV','V','VI','VII','VIII','IX'][Math.floor(Math.random()*8)]:'');while(++g0<60&&this.alive().some(c=>c.n.includes(n)));if(this.civs.length>80)this.civs=this.civs.filter((c,i)=>!c.dead||i>this.civs.length-30);
  const c={id:this.nid++,n:o.n||T.p[0]+' '+n,g:o.n?o.g||'':T.p[1],col:o.col||PCOL.find(q=>!used.has(q))||`hsl(${Math.floor(Math.random()*360)},75%,72%)`,t,tech:o.tech||1,arm:T.a*.6,k:1,K:0,wd:o.wd,home:o.home||0,h:0};
  if(c.col.startsWith('hsl'))c.col='#'+[0,1,2].map(()=>Math.floor(130+Math.random()*120).toString(16)).join('');this.civs.push(c);return c}
 r(a,b){const k=a.id<b.id?a.id+'-'+b.id:b.id+'-'+a.id;return this.rel[k]||(this.rel[k]={a:Math.min(a.id,b.id),b:Math.max(a.id,b.id),r:0,s:'inconnu',t:0,g:0})}
 set(a,b,s,why){const R=this.r(a,b);if(R.s===s)return R;const o=R.s;R.s=s;R.t=0;if(s==='guerre'){R.g+=30;R.r=Math.min(R.r,-50);R.k0=[a.k,b.k]}if(s==='alliance')R.r=Math.max(R.r,60);if(s==='commerce')R.r=Math.max(R.r,25);if(s==='paix'&&o==='guerre')R.r=Math.max(R.r,-15);
  const A=cLe(a);this.say(why||{guerre:A+' déclare la guerre '+cA(b)+'.',alliance:A+' et '+cLe(b)+' concluent une alliance.',commerce:A+' et '+cLe(b)+' ouvrent des routes commerciales.',treve:A+' et '+cLe(b)+' signent une trêve.',paix:o==='inconnu'?A+' découvre l’existence '+cDe(b)+'.':A+' et '+cLe(b)+' font la paix.'}[s],s,a);return R}
 /* force militaire ; les combats suivent la loi du carré de Lanchester (1916) */
 F(c){return c.gal?Math.max(.1,c.k)**.75*c.tech*(.3+c.arm):(.2+6*Math.max(0,c.K-.5))*(.3+c.arm)*(1+.15*(c.k-1))}
 sync(){for(const d of this.D)for(const b of d.w.B){const v=b.v;if(!v)continue;if(v.st===4&&!this.civ(v.cid)){const hu=b.name==='Terre'&&!this.civs.some(c=>c.n==='Humanité'),c=this.found(hu?{n:'Humanité',g:'v',t:'mar',col:'#7fb8ff'}:{t:TEMP[v.tp]?v.tp:undefined});c.home=b.id;c.wd=d.id;v.cid=c.id}
   else if(v.st<4&&v.cid){const c=this.civ(v.cid);v.cid=0;if(c&&!c.dead&&c.home===b.id)this.end(c)}}
  const ids=new Set();for(const d of this.D)for(const b of d.w.B)if(b.v&&b.v.st===4)ids.add(b.v.cid);for(const c of this.alive())if(!c.gal&&!ids.has(c.id))this.end(c)}
 end(c,t){c.dead=1;c.k=0;this.say(t||cLe(c)+' n’existe plus.','fin',c);for(const k in this.rel)if(this.rel[k].a===c.id||this.rel[k].b===c.id)delete this.rel[k]}
 seed(W,q,o={}){const c=this.found(o);c.gal=1;c.wd=this.dim(W).id;q.o=c.id;q.cap=c.id;q.ru=0;return c}
 seedAll(W,n){const G=W.B.filter(b=>b.nat==='galaxie'),ts=Object.keys(TEMP).sort(()=>Math.random()-.5);let i=0;for(const g of G){const S=W.Q.filter(q=>Math.hypot(q.x-g.x,q.y-g.y)<16*KPC);for(let k=0;k<n;k++){const a=TAU*(k+.3*Math.random())/n,x=g.x+9*KPC*Math.cos(a),y=g.y+9*KPC*Math.sin(a);let b=null,m=1/0;for(const q of S){const e=(q.x-x)**2+(q.y-y)**2;if(!q.o&&e<m){m=e;b=q}}if(b)this.seed(W,b,{t:ts[i++%5]})}}}
 touch(a,b,n=1){if(a===b)return;const k=a<b?a+'-'+b:b+'-'+a;this.ct[k]=(this.ct[k]||0)+n}
 tick(T){this.ct={};this.sync();for(const c of this.civs)if(!c.dead){c.k=0;c.h=0}
  for(const[d,dt]of T)if(dt>0){if(isGal(d.w))this.galaxy(d,Math.min(1.5,dt/(1e6*YR)));else this.system(d,Math.min(40,2.5*dt/YR))}else this.count(d);
  for(const c of this.alive())if(c.gal&&!c.k)this.end(c,cLe(c)+' perd sa dernière étoile et disparaît.');
  this.politics();if(this.alive().some(c=>c.gal)&&T.some(t=>t[1]>0)&&this.ev.secess)this.split()}
 count(d){if(isGal(d.w)){for(const q of d.w.Q){const c=q.o&&this.civ(q.o);if(c&&!c.dead){c.k++;c.gal=1;if(q.cap){c.cp=q;c.wd=d.id}}}}else for(const b of d.w.B)if(b.v&&b.v.st===4){const c=this.civ(b.v.cid);if(c){c.k=1+b.v.col.length;c.K=kard(b.v.P)}}}
 /* temps inversé : on compte les territoires sans faire avancer la diplomatie */
 light(){for(const c of this.civs)if(!c.dead)c.k=0;for(const d of this.D)this.count(d)}
 /* échelle d'un système : planètes mères et colonies */
 system(d,h){const W=d.w,L=[];for(const b of W.B)if(b.v&&b.v.st===4){const c=this.civ(b.v.cid);if(!c||c.dead)continue;c.k=1+b.v.col.length;c.K=kard(b.v.P);c.h=h;c.wd=d.id;c.home=b.id;c.tech=Math.max(c.tech,1+4*Math.max(0,c.K-.6));L.push([c,b])}
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(L[i][1].v.P>1e12&&L[j][1].v.P>1e12)this.touch(L[i][0].id,L[j][0].id,6+2*(L[i][0].k+L[j][0].k));
  /* contact à travers les portails */
  for(const p of W.B)if(p.nat==='ver'&&p.dim!==undefined){const O=this.world(p.dim);if(O)for(const b of O.B)if(b.v&&b.v.st===4&&b.v.cid)for(const[c,a]of L)if(a.v.P>4e12||b.v.P>4e12)this.touch(c.id,b.v.cid,5)}
  let shot=0;for(const[c,b]of L)for(const[e,x]of this.foes(c)){const eb=this.homeOf(e);if(!eb)continue;const v=b.v;
    v.P*=Math.exp(-.015*h*x);if(v.col.length&&chance(.02*x,h)&&eb.W===W){const id=v.col.pop(),q=W.B.find(z=>z.id===id);if(q&&eb.b.v.P>4e12){eb.b.v.col.push(id);q.cby=eb.b.id;this.say(cLe(e)+' s’empare '+deN(q.name)+'.','prise',e)}}
    else if(!v.col.length&&x>.62&&chance(.02*(x-.5),h)){v.st=3;v.p=.9*v.nd[3];v.P=0;v.cid=0;if(eb.W===W){eb.b.v.col.push(b.id);b.cby=eb.b.id}W.note(b,cap(leN(b.name))+' tombe aux mains '+cDe(e)+'.');this.end(c,cLe(c)+' capitule : '+leN(b.name)+' est annexée par '+cLe(e)+'.');break}
    /* tirs d'astéroïdes détournés, seulement quand on suit les orbites pas à pas */
    if(!c.dead&&!shot&&!W.sec&&!W.fast&&eb.W===W&&W.t>(e.cd||0)&&W.B.filter(q=>q.gu).length<3&&eb.b.v.P>4e12){shot=1;e.cd=W.t+(1.1+Math.random())*YR;const A=W.launch(b,{nat:'roche',name:'Projectile '+low1(e.n.split(' ').pop()),D:1200+2600*Math.random(),rho:2700,v:26e3,n:1,dt:.16*YR,col:e.col,tol:1e-8});for(const q of A){q.gu=c.id;q.col=e.col;const p=clamp(.35+.45*(c.K-e.K)*3+.06*(c.tech-e.tech)+.15*c.arm,.15,.85);if(Math.random()<p)q.icp=W.t+.1*YR}if(A.length)W.dirty=true}}
  for(const q of W.B)if(q.icp&&W.t>q.icp){const c=this.civ(q.gu);W.B=W.B.filter(z=>z!==q);W.dirty=true;W.last=null;W.say((c?cap(cLe(c)):'La défense')+' détruit '+leN(q.name)+' avant l’impact.','ver',q)}}
 homeOf(c){const W=this.world(c.wd),b=W&&W.B.find(q=>q.id===c.home);return b&&b.v&&b.v.st===4?{W,b}:null}
 /* ennemis de c, avec la part des combats qu'ils gagnent : F²/(F²+f²) */
 foes(c){const L=[];for(const k in this.rel){const R=this.rel[k];if(R.s!=='guerre'||(R.a!==c.id&&R.b!==c.id))continue;const e=this.civ(R.a===c.id?R.b:R.a);if(!e||e.dead)continue;const a=this.F(e)**2,b=this.F(c)**2;L.push([e,a/(a+b)])}return L}
 /* échelle d'une galaxie : chaque point est une région d'étoiles, gagnée de proche en proche */
 galaxy(d,h){const W=d.w,R=1.9*KPC,Q=W.Q.filter(q=>!q.m&&!q.dust&&!q.die),M=new Map(),key=(i,j)=>i*8192+j,ci=x=>Math.floor(x/R);for(const q of Q){const k=key(ci(q.x),ci(q.y));let L=M.get(k);if(!L)M.set(k,L=[]);L.push(q)}
  const gates=[];for(const p of W.B)if(p.nat==='ver'){const m=W.mate(p);if(m)gates.push([p,m.W.Q.filter(q=>q.o&&Math.hypot(q.x-m.o.x,q.y-m.o.y)<2.6*KPC)])}
  const near=q=>{const L=[],i=ci(q.x),j=ci(q.y);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const z of M.get(key(i+a,j+b))||[])if(z!==q&&z.o&&(z.x-q.x)**2+(z.y-q.y)**2<R*R)L.push(z);for(const[p,S]of gates)if(Math.hypot(q.x-p.x,q.y-p.y)<2.6*KPC)L.push(...S);return L};
  const war=new Map(),atw=(a,b)=>{const k=a+'-'+b;if(!war.has(k)){const A=this.civ(a),B=this.civ(b);let v=0;if(A&&B&&this.r(A,B).s==='guerre'){const x=this.F(A)**2,y=this.F(B)**2;v=x/(x+y)}war.set(k,v)}return war.get(k)};
  let free=0;for(const q of Q){if(q.ru&&W.t>q.ru)q.ru=0;const L=near(q);
   if(!q.o){free++;if(!L.length||q.ru)continue;const z=pick(L),c=this.civ(z.o);if(c&&!c.dead&&chance(.1*TEMP[c.t].e*Math.min(3,L.length)*(1+.1*c.tech),h)){q.o=c.id;free--}}
   else{const c=this.civ(q.o);if(!c||c.dead){q.o=0;q.cap=0;continue}const E=L.filter(z=>z.o!==q.o);for(const z of E)this.touch(q.o,z.o);
    if(E.length){const z=pick(E),x=atw(z.o,q.o);if(x&&chance(.5*x*E.length/L.length+.12*x,h)){const a=this.civ(z.o);this.fl.push({q,t:Date.now(),d:d.id,c:a.col});if(q.cap){this.say(cLe(c)+' perd sa capitale, prise par '+cLe(a)+'.','prise',a);q.cap=0;c.tech=Math.max(1,c.tech*.8)}if(Math.random()<.14){q.o=0;q.ru=W.t+2.5e7*YR}else q.o=z.o}}}}
  if(this.fl.length>160)this.fl.splice(0,this.fl.length-160);
  for(const q of Q)if(q.o){const c=this.civ(q.o);if(c&&!c.dead){c.k++;c.gal=1;c.h=Math.max(c.h,h);if(q.cap)c.cp=q,c.wd=d.id}}
  for(const c of this.alive())if(c.gal&&c.k&&c.wd===d.id&&!(c.cp&&c.cp.o===c.id&&Q.includes(c.cp))){const S=Q.filter(q=>q.o===c.id);c.cp=S.length?pick(S):null;if(c.cp)c.cp.cap=c.id}
  for(const c of this.alive())if(c.gal&&c.wd===d.id)c.K=kard(c.k*1.9e8*LS*Math.min(1,.004*c.tech**2.2));
  if(W.opt.ev.civ&&free>.35*Q.length&&this.alive().length<10&&chance(.006,h)){const q=pick(Q.filter(q=>!q.o&&!q.ru));if(q){const c=this.seed(W,q);this.say('Un nouveau peuple s’élance vers les étoiles : '+cLe(c)+'.','naissance',c)}}
  /* un peuple avancé ouvre un portail vers l'autre galaxie */
  if(this.ev.port&&W.B.filter(b=>b.nat==='ver').length<6)for(const c of this.alive())if(c.gal&&c.wd===d.id&&!c.gate&&c.tech>=3.5&&c.k>=70&&chance(.03,h)){const S=Q.filter(q=>q.o===c.id),a=pick(S),T=Q.filter(q=>Math.hypot(q.x-a.x,q.y-a.y)>28*KPC&&q.o!==c.id);if(T.length>80){c.gate=1;this.gate(W,a,pick(T),'Portail '+c.n.split(' ').pop());this.say(cLe(c)+' ouvre un portail vers l’autre galaxie.','portail',c)}}}
 gate(W,a,b,name){return this.portal(W,a.x,a.y,W,b.x,b.y,{R:.25*KPC,m:1e6*MS,name,v1:[a.vx,a.vy],v2:[b.vx,b.vy]})}
 /* relations : course aux armements de Richardson (1960), frontières, commerce, ennemis communs */
 politics(){const L=this.alive(),by=new Map(L.map(c=>[c.id,c]));
  for(const c of L){let th=0;for(const k in this.rel){const R=this.rel[k];if(R.a!==c.id&&R.b!==c.id)continue;const e=by.get(R.a===c.id?R.b:R.a);if(e&&(R.s==='guerre'||R.r<-20))th+=e.arm*(R.s==='guerre'?1.6:.8)}
   const h=c.h;c.arm=clamp(c.arm+h*(.1*th*(1-c.arm)+.05*TEMP[c.t].a*(1-c.arm)-.07*c.arm),.02,1);let tr=0;for(const k in this.rel){const R=this.rel[k];if((R.a===c.id||R.b===c.id)&&(R.s==='commerce'||R.s==='alliance'))tr++}if(c.gal)c.tech=Math.min(10,c.tech+h*.045*(1+.3*tr)*(1-.4*c.arm))}
  for(const k in this.ct){const[a,b]=k.split('-').map(i=>by.get(+i));if(!a||!b)continue;const R=this.r(a,b),h=Math.max(a.h,b.h),n=this.ct[k];if(R.s==='inconnu'){this.set(a,b,'paix');R.r=10*(Math.random()-.5)}R.c=n}
  for(const k in this.rel){const R=this.rel[k],a=by.get(R.a),b=by.get(R.b);if(!a||!b){delete this.rel[k];continue}const h=Math.max(a.h,b.h);if(!h)continue;R.t+=h;const c=this.ct[k]||0;if(R.s==='inconnu')continue;R.g*=Math.exp(-.03*h);
   const A=TEMP[a.t],B=TEMP[b.t],Fa=this.F(a),Fb=this.F(b),fr=Math.min(1,c/22);let com=0;for(const e of L)if(e!==a&&e!==b&&this.rs(a,e)==='guerre'&&this.rs(b,e)==='guerre')com=1;
   const S=39-40*(A.w+B.w)/2-27*fr-R.g+(R.s==='commerce'?16:R.s==='alliance'?30:0)+28*com-(Math.max(Fa/Fb,Fb/Fa)>2.2?12:0);R.r=clamp(R.r+(S-R.r)*(1-Math.exp(-.05*h))+gauss()*5*Math.sqrt(Math.min(1,h*.2)),-100,100);
   if(R.s==='guerre'){const big=Fa>Fb?a:b,sm=big===a?b:a,x=Math.max(Fa,Fb)/Math.min(Fa,Fb);if(!this.ev.guerre)this.set(a,b,'paix');else if(R.t>6&&chance(x>2.5?.05:.03,h)){R.g+=10;R.r=-25;this.set(sm,big,'treve',x>2.5?cLe(sm)+' cède et demande une trêve '+cA(big)+'.':null)}}
   else if(R.s==='treve'){if(R.t>14&&chance(.1,h))this.set(a,b,'paix')}
   else{if(this.ev.guerre&&c&&R.r<-34&&chance(.09*(.4+Math.max(A.w,B.w)),h)){const at=A.w*Fa>=B.w*Fb?a:b,df=at===a?b:a;this.set(at,df,'guerre');for(const e of L)if(e!==at&&e!==df){if(this.rs(df,e)==='alliance'&&this.rs(at,e)!=='alliance'&&this.rs(at,e)!=='guerre'&&this.r(at,e).s!=='inconnu')this.set(e,at,'guerre',cLe(e)+' honore son alliance et entre en guerre contre '+cLe(at)+'.')}}
    else if(this.ev.allia){if(R.s==='paix'&&R.r>14&&R.t>3&&chance(.12,h))this.set(a,b,'commerce');else if(R.s==='commerce'&&R.r>38&&R.t>8&&chance(.06,h))this.set(a,b,'alliance');else if((R.s==='commerce'||R.s==='alliance')&&R.r<-8&&chance(.12,h))this.set(a,b,'paix',cLe(a)+' et '+cLe(b)+' rompent leurs accords.')}}}}
 rs(a,b){const k=a.id<b.id?a.id+'-'+b.id:b.id+'-'+a.id;return this.rel[k]?this.rel[k].s:'inconnu'}
 /* un empire trop vaste se brise : rien ne va plus vite que la lumière, les ordres non plus */
 span(c){const W=this.world(c.wd);if(!c.gal||!W||!c.cp)return 0;let m=0;for(const q of W.Q)if(q.o===c.id)m=Math.max(m,Math.hypot(q.x-c.cp.x,q.y-c.cp.y));return m/C0}
 split(){for(const c of this.alive())if(c.gal&&c.k>150&&c.cp&&this.alive().length<11&&chance(.006*(c.k/200)**2,c.h)){const W=this.world(c.wd),S=W.Q.filter(q=>q.o===c.id);let f=null,m=0;for(const q of S){const e=Math.hypot(q.x-c.cp.x,q.y-c.cp.y);if(e>m){m=e;f=q}}if(!f)continue;const n=this.seed(W,f,{tech:c.tech});let k=0;for(const q of S)if(Math.hypot(q.x-f.x,q.y-f.y)<.8*Math.hypot(q.x-c.cp.x,q.y-c.cp.y)){q.o=n.id;k++}n.k=k;c.k-=k;const R=this.r(c,n);R.s='paix';R.r=-30;R.g=25;
   this.say(cLe(n)+' fait sécession '+cDe(c)+' : un ordre de la capitale mettait '+fr(m/C0/YR/1000,2)+' 000 ans à arriver.'.replace('  ',' '),'secession',n)}}
 save(){return JSON.parse(JSON.stringify({civs:this.civs.map(c=>({...c,cp:undefined})),rel:this.rel,nid:this.nid,did:this.did,ev:this.ev,log:this.log.slice(-30)}))}
 load(s){Object.assign(this,JSON.parse(JSON.stringify(s)))}
}
/* pouvoirs : destruction totale d'un astre, matière et élan conservés */
function boom(W,b){const s=b.nat==='etoile',N=s?260:200,ve=Math.sqrt(2*G*Math.abs(b.m)/b.R),m=b.m/N,D=[];let px=0,py=0;for(let i=0;i<N;i++){const t=i*2.39996323,r=b.R*Math.sqrt((i+.5)/N)+b.R*.2,v=s?6e6*(.4+Math.random()):ve*(.75+1.1*Math.random());D.push({x:b.x+r*Math.cos(t),y:b.y+r*Math.sin(t),vx:v*Math.cos(t),vy:v*Math.sin(t),m,col:i%3?'#ffb08a':b.nat==='etoile'?'#ffe2b8':b.col,die:W.t+(s?90:4000)*DAY});px+=D[i].vx/N;py+=D[i].vy/N}
 for(const q of D){q.vx+=b.vx-px;q.vy+=b.vy-py}W.B=W.B.filter(q=>q!==b);W.Q.push(...D);W.sec=null}
