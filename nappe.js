/* ---------- nappe de l'espace-temps ----------
   La hauteur suit le potentiel GM/rc², c'est-à-dire la fraction de temps que perd une horloge immobile à cet endroit. */
const nap={on:0,to:0,t:0,sheet:0,h:0,az:-.42,el:.78,mode:'amp',rel:1,q:2,ms:6,amp:1,k:0,P:[],n:0,st:1,lo:0,hi:0,ht:0};
let nZ=new Float64Array(0),nF=new Float64Array(0),nX=new Float32Array(0),nY=new Float32Array(0);
/* couleurs : froid = le temps s'écoule normalement, chaud = il ralentit, vert = il accélère (masse négative) */
const NR=[[24,62,88],[44,102,134],[104,150,168],[214,164,120],[255,118,87],[255,226,190]],NL=[];
for(let i=0;i<=40;i++){const u=i/40*(NR.length-1),a=Math.min(NR.length-2,Math.floor(u)),f=u-a,c=NR[a].map((v,k)=>v+(NR[a+1][k]-v)*f);NL.push(Array.from({length:9},(_,s)=>{const q=.62+.1*s;return`rgb(${c.map(v=>Math.round(clamp(v*q,0,255))).join()})`}))}
const NG=Array.from({length:41},(_,i)=>Array.from({length:9},(_,s)=>{const q=.62+.1*s;return`rgb(${[120,214,168].map((v,k)=>Math.round(clamp((NR[0][k]+(v-NR[0][k])*i/40)*q,0,255))).join()})`}));
const nL=()=>Math.min(room()*.8,(H-ins.b)*1.05);
/* repère de la caméra : position au sol (en pixels du plan) et hauteur -> écran */
function nCam(){const e=1-(1-nap.t)**3,el=Math.PI/2+(nap.el-Math.PI/2)*e,az=nap.az*e;return{ca:Math.cos(az),sa:Math.sin(az),se:Math.sin(el),ce:Math.cos(el),F:2.6*nL(),cx:CX(),cy:CY()-.04*(H-ins.b)*e,e}}
function nPt(q,u,v,z){const a=u*q.ca+v*q.sa,b=v*q.ca-u*q.sa,k=q.F/Math.max(.3*q.F,q.F+(b*q.ce-z*q.se)*q.e);return[q.cx+k*a,q.cy-k*(b*q.se+z*q.ce),k]}
/* point du plan sous le pointeur, dans le repère choisi */
function nPick(X,Y){let p=nPlane(X,Y);if(!nap.n)return p;const q=nCam();for(let i=0,z=0;i<9;i++){const t=zAt(p[0],p[1]);z+=(t-z)*.6;const k=nPt(q,(p[0]-cam.x)*cam.s,(p[1]-cam.y)*cam.s,z)[2];p=nPlane(X,Y+k*z*q.ce)}return p}
function nPlane(X,Y){const q=nCam(),a0=X-q.cx,b0=q.cy-Y,c=q.F*q.se-b0*q.ce*q.e,b=clamp(b0*q.F/Math.max(c,1),-2*nL(),(nap.n?3:9)*nL()),k=q.F/(q.F+b*q.ce*q.e),a=a0/k;return[cam.x+(a*q.ca-b*q.sa)/cam.s,cam.y+(a*q.sa+b*q.ca)/cam.s]}
/* potentiel réel divisé par c², en un point */
function phiAt(x,y,eps){let f=0;for(const b of w.B){if(b.nat==='sonde')continue;const r=Math.hypot(x-b.x,y-b.y,b.nat==='galaxie'?b.R:0),q=Math.max(r,b.R*(b.nat==='trou'||b.nat==='blanc'?1.02:1),eps||0);f+=w.flat?G*b.m/(AU*C2)*Math.log(Math.max(1,nap.far/q)):G*b.m/(q*C2)}return f}
const slowT=f=>f>.49?'tout son temps':f>.004?num(100*w.slow1(f),2)+' % du temps':fT(Math.abs(f)*YR,2)+' par an';
/* ondes : seulement pour deux astres compacts serrés ; motif en spirale, retardé par la vitesse de la lumière */
function ripple(){const c=w.B.filter(b=>['trou','neutron','quark','blanche'].includes(b.nat)).sort((a,b)=>b.m-a.m).slice(0,2);if(c.length<2||!w.opt.gr||!w.opt.gw||w.flat)return null;const[a,b]=c,dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),M=a.m+b.m,x=G*M/(C2*d);if(x<3e-4||x>1)return null;
 const h=(dx*(b.vy-a.vy)-dy*(b.vx-a.vx))/(d*d);return{x:(a.x*a.m+b.x*b.m)/M,y:(a.y*a.m+b.y*b.m)/M,ph:Math.atan2(dy,dx),k:2*Math.abs(h)/C,s:Math.sign(h),d,A:4*G*a.m*b.m/M/C2*x}}
function nGrid(o){const L=nL(),s=cam.s,st=2**Math.ceil(Math.log2(2*L/s/(W>700?96:56)))/nap.q,i0=Math.floor((cam.x-L/s)/st),j0=Math.floor((cam.y-L/s)/st),n=Math.ceil(2*L/s/st)+2,N=n*n;
 if(nZ.length<N){nZ=new Float64Array(N);nF=new Float64Array(N);nX=new Float32Array(N);nY=new Float32Array(N)}
 nap.far=4*L/s;const bs=w.B.filter(b=>b.nat!=='sonde'&&Math.abs(b.m)>0).sort((a,b)=>Math.abs(b.m)-Math.abs(a.m)).slice(0,26),Lw=L/s;
 /* masse de référence : la plus grande présente dans la vue, sans saut quand elle en sort */
 let mr=0;for(const b of bs){const d=Math.hypot(b.x-o.x-cam.x,b.y-o.y-cam.y)/Lw;mr=Math.max(mr,Math.abs(b.m)*(d<1?1:d**-6))}
 const A=bs.map(b=>{const q=Math.abs(b.m)/(mr||1),amp=Math.sign(b.m)*Math.min(q,1)**.125*(q>1?1/q**.3:1),soft=b.nat==='galaxie'?b.R:0;return{x:b.x-o.x,y:b.y-o.y,m:G*b.m/C2,e2:Math.max(b.R,.036*Lw,st)**2+soft*soft,a:amp,w2:Math.max(b.R,st,.13*Lw*Math.abs(amp)**.75,soft)**2}});
 const R=ripple(),real=nap.mode==='vrai',rx=R&&R.x-o.x,ry=R&&R.y-o.y;let lo=Infinity,hi=-Infinity,pk1=0;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i0+i)*st,y=(j0+j)*st;let f=0,z=0;for(const b of A){const r2=(x-b.x)**2+(y-b.y)**2;if(w.flat)f+=b.m/AU*Math.log(Math.max(1,nap.far/Math.sqrt(r2+b.e2)));else f+=b.m/Math.sqrt(r2+b.e2);if(!real)z+=b.a*(w.flat?Math.log(Math.max(1,nap.far/Math.sqrt(r2+b.w2)))/Math.log(nap.far/Math.sqrt(b.w2)):Math.sqrt(b.w2/(r2+b.w2)))}
  let q=0;if(R){const r=Math.hypot(x-rx,y-ry);q=R.A/Math.max(r,R.d)*(r*r/(r*r+R.d*R.d*4))*Math.cos(2*Math.atan2(y-ry,x-rx)-2*R.ph+R.s*R.k*r)}
  const k=j*n+i;nF[k]=f;nZ[k]=real?f+q:z;if(R&&!real)nX[k]=q;if(f<lo)lo=f;if(f>hi)hi=f}
 const H0=nap.amp*(real?.34:.3)*Math.min(room(),(H-ins.b)*1.25);let zl=Infinity,zh=-Infinity;for(let k=0;k<N;k++){if(nZ[k]<zl)zl=nZ[k];if(nZ[k]>zh)zh=nZ[k]}
 if(!(hi>lo)||!bs.length){zl=0;zh=0}
 const amp=Math.max(zh-zl,1e-300),base=lo<0&&real?0:lo<0?Math.max(zl,0):zl,T=Math.log(amp);nap.ht=nap.key===st+nap.mode&&Math.abs(T-nap.ht)<1.2?nap.ht+(T-nap.ht)*.25:T;nap.key=st+nap.mode;const K=hi>lo&&bs.length?H0*nap.h/Math.exp(nap.ht):0,kr=R&&!real?H0*nap.h*8/Math.max(hi,1e-300):0;
 for(let k=0;k<N;k++)nZ[k]=clamp(-(nZ[k]-base)*K,-2*H0,2*H0)-(kr?clamp(nX[k]*kr,-.16*H0,.16*H0):0);
 Object.assign(nap,{n,st,i0,j0,L,lo,hi,R});return nap}
function zAt(x,y){if(!nap.n)return 0;const{n,st,i0,j0}=nap,u=clamp(x/st-i0,0,n-1.001),v=clamp(y/st-j0,0,n-1.001),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*n+i;return(nZ[k]*(1-a)+nZ[k+1]*a)*(1-b)+(nZ[k+n]*(1-a)+nZ[k+n+1]*a)*b}
function nLine(q,L,c,al,wd,dash){g.globalAlpha=al*(nap.n?Math.min(1,.25+nap.t):1);g.strokeStyle=c;g.lineWidth=wd;g.lineJoin='round';if(dash)g.setLineDash(dash);g.beginPath();let on=0;const R2=nap.n?(nap.L*1.01)**2:(40*nap.L)**2;for(const p of L){const u=(p[0]-cam.x)*cam.s,v=(p[1]-cam.y)*cam.s;if(!(u*u+v*v<R2)||(v*q.ca-u*q.sa)*q.ce<-.6*q.F){on=0;continue}const P=nPt(q,u,v,nap.n?zAt(p[0],p[1])+1.5:0);on?g.lineTo(P[0],P[1]):g.moveTo(P[0],P[1]);on=1}g.stroke();if(dash)g.setLineDash([]);g.globalAlpha=1}
/* gorge d'un trou de ver, sous la nappe */
function throat(q,a,b,o){const A=[(a.x-o.x-cam.x)*cam.s,(a.y-o.y-cam.y)*cam.s],Z=[(b.x-o.x-cam.x)*cam.s,(b.y-o.y-cam.y)*cam.s],l=Math.hypot(Z[0]-A[0],Z[1]-A[1]);if(!(l>12)||l>6*nap.L)return;const ux=(Z[0]-A[0])/l,uy=(Z[1]-A[1])/l,za=zAt(a.x-o.x,a.y-o.y),zb=zAt(b.x-o.x,b.y-o.y),dp=(.3*Math.min(room(),H)+.1*l)*nap.h,ro=9,n=34;
 for(let i=0;i<=n;i++){const t=i/n,e=Math.PI*t,h=.5-.5*Math.cos(e),c=[A[0]+ux*l*h,A[1]+uy*l*h,za+(zb-za)*h-dp*Math.sin(e)],tx=l*.5*Math.sin(e),tz=(zb-za)*.5*Math.sin(e)-dp*Math.cos(e),m=Math.hypot(tx,tz)||1,nx=-tz/m,nz=tx/m,r=ro*(1+1.1*Math.abs(2*t-1)**5);
  g.globalAlpha=(GX?.4:.75)*nap.h;g.strokeStyle=t<.5?a.col:b.col;g.lineWidth=1.4;g.beginPath();for(let k=0;k<=16;k++){const w1=TAU*k/16,s=r*Math.sin(w1),d=r*Math.cos(w1),P=nPt(q,c[0]-uy*s+ux*nx*d,c[1]+ux*s+uy*nx*d,c[2]+nz*d);k?g.lineTo(P[0],P[1]):g.moveTo(P[0],P[1])}g.stroke()}g.globalAlpha=1}
/* sans GPU, la nappe est peinte maille par maille */
function mesh2(q){const{n,st,i0,j0,L,lo,hi}=nap,s=cam.s,op=w.B.some(b=>b.nat==='ver')?.84:1;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i,P=nPt(q,((i0+i)*st-cam.x)*s,((j0+j)*st-cam.y)*s,nZ[k]);nX[k]=P[0];nY[k]=P[1]}
 /* mailles, de la plus lointaine à la plus proche */
 const pos=Math.max(lo,hi*1e-9,1e-300),lr=Math.log(Math.max(hi/pos,1.0001)),cs=st*s,di=q.sa>0?1:-1,dj=q.ca>0?-1:1,jo=Math.abs(q.ca)>=Math.abs(q.sa);g.lineWidth=1;g.lineJoin='round';const fr=Math.min(1,nap.t*1.5);
 for(let A=0;A<n-1;A++)for(let Z=0;Z<n-1;Z++){const a=jo?Z:A,b=jo?A:Z,i=di>0?a:n-2-a,j=dj>0?b:n-2-b,u=((i0+i+.5)*st-cam.x)*s/L,v=((j0+j+.5)*st-cam.y)*s/L,r2=u*u+v*v;if(r2>1)continue;const k=j*n+i,z0=nZ[k],z1=nZ[k+1],z2=nZ[k+n],z3=nZ[k+n+1],f=(nF[k]+nF[k+1]+nF[k+n]+nF[k+n+1])/4;
  const gx=(z1+z3-z0-z2)/(2*cs),gy=(z2+z3-z0-z1)/(2*cs),sh=clamp(Math.round(4*(1+(.62*gx-.5*gy)/Math.sqrt(1+gx*gx+gy*gy))),0,8),c=lo<0?(f<0?NG:NL)[clamp(Math.round(40*Math.sqrt(f<0?f/lo:f/Math.max(hi,1e-300))),0,40)][sh]:NL[lr<.02?4:clamp(Math.round(40*Math.log(Math.max(f,pos)/pos)/lr),0,40)][sh];
  const ed=clamp((1-r2)*2.4,0,1)**1.3*fr;g.beginPath();g.moveTo(nX[k],nY[k]);g.lineTo(nX[k+1],nY[k+1]);g.lineTo(nX[k+n+1],nY[k+n+1]);g.lineTo(nX[k+n],nY[k+n]);g.closePath();g.globalAlpha=op*ed;g.fillStyle=c;g.fill();if(op===1){g.strokeStyle=c;g.lineWidth=.7;g.stroke()}
  const m=nap.q,e0=(i0+i)%m===0,e1=(i0+i+1)%m===0,e2=(j0+j)%m===0,e3=(j0+j+1)%m===0;if(e0||e1||e2||e3){g.globalAlpha=.3*ed;g.strokeStyle='#d8ecf5';g.lineWidth=1;g.beginPath();if(e0){g.moveTo(nX[k],nY[k]);g.lineTo(nX[k+n],nY[k+n])}if(e1){g.moveTo(nX[k+1],nY[k+1]);g.lineTo(nX[k+n+1],nY[k+n+1])}if(e2){g.moveTo(nX[k],nY[k]);g.lineTo(nX[k+1],nY[k+1])}if(e3){g.moveTo(nX[k+n],nY[k+n]);g.lineTo(nX[k+n+1],nY[k+n+1])}g.stroke()}}}
function plane2(q){if(!show.grid)return;const st=gStep(),R=2.6*nL()/cam.s,i0=Math.ceil((cam.x-R)/st),i1=Math.floor((cam.x+R)/st),j0=Math.ceil((cam.y-R)/st),j1=Math.floor((cam.y+R)/st);for(let i=i0;i<=i1;i++){const d=Math.sqrt(Math.max(0,R*R-(i*st-cam.x)**2));nLine(q,[-1,-.6,-.3,0,.3,.6,1].map(k=>[i*st,cam.y+k*d]),'#8fb4c8',i%5?.16:.3,1)}for(let j=j0;j<=j1;j++){const d=Math.sqrt(Math.max(0,R*R-(j*st-cam.y)**2));nLine(q,[-1,-.6,-.3,0,.3,.6,1].map(k=>[cam.x+k*d,j*st]),'#8fb4c8',j%5?.16:.3,1)}}
/* cercle posé sur le plan */
function gring(q,X,Y,R,c,al,dash,fill){if(!(R*cam.s>2))return;const P=[];for(let i=0;i<=96;i++)P.push([X+R*Math.cos(TAU*i/96),Y+R*Math.sin(TAU*i/96)]);nLine(q,P,c,al,1.4,dash)}
function nExtras(q,o,S){const main=S&&w.primary(S)?S:w.B.filter(b=>w.primary(b)).sort((a,b)=>b.m-a.m)[0],MP=main&&w.primary(main),lb=(t,X,Y,c)=>{const p=pj(X,Y);text(t,p[0]+6,p[1]-8,c)};
 if(show.hab){let L=0,bs=null;for(const b of w.B)if(b.nat==='etoile'){L+=b.L;if(!bs||b.L>bs.L)bs=b}if(bs){const[zi,zo]=zone(tEff(bs)),k=AU*Math.sqrt(L/LS*LS/(SOL*4*Math.PI*AU*AU)),X=bs.x-o.x,Y=bs.y-o.y,a=k/Math.sqrt(zi),b=k/Math.sqrt(zo);if(b*cam.s<3*nL()){g.fillStyle='rgba(159,227,192,.15)';g.beginPath();for(const[R,d]of[[a,1],[b,-1]])for(let i=0;i<=90;i++){const t=d*TAU*i/90,p=pj(X+R*Math.cos(t),Y+R*Math.sin(t));i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.fill('evenodd')}gring(q,X,Y,a,'#9fe3c0',.5);gring(q,X,Y,b,'#9fe3c0',.5);if((b-a)*cam.s>18)lb('Zone habitable',X,Y+(a+b)/2,'#9fe3c0')}}
 if(show.hill)for(const b of w.B){const e=w.orbit(b);if(!e||e.e>=1||b.nat==='sonde'||b.nat==='galaxie')continue;const r=e.a*(1-e.e)*Math.cbrt(b.m/(3*e.c.m));gring(q,b.x-o.x,b.y-o.y,r,'#9fe3c0',.8,[4,5]);if(b===main&&r*cam.s>22)lb('Hill',b.x-o.x+r,b.y-o.y,'#9fe3c0')}
 if(show.roche&&MP){const r=w.rocheR(main,MP);gring(q,MP.x-o.x,MP.y-o.y,r,'#ff7657',.9,[7,5]);if(r*cam.s>14)lb('Roche pour '+main.name,MP.x-o.x+r,MP.y-o.y,'#ff9c84')}
 if(show.lag&&MP)lagrange(MP,main).forEach((l,i)=>{const p=pj(l[0]-o.x,l[1]-o.y);g.strokeStyle='#ffe9b8';g.lineWidth=1.6;g.beginPath();g.moveTo(p[0]-5,p[1]);g.lineTo(p[0]+5,p[1]);g.moveTo(p[0],p[1]-5);g.lineTo(p[0],p[1]+5);g.stroke();text('L'+(i+1),p[0]+7,p[1]-9,'#ffe9b8')});
 if(show.bary){const e=w.energy(),p=pj(e.x-o.x,e.y-o.y);ring(p[0],p[1],7,'#fff');text('Barycentre',p[0]+12,p[1]+12,'#fff',.9)}
 const ar=(b,dx,dy,c)=>{const a=pj(b.x-o.x,b.y-o.y),e=pj(b.x-o.x+dx/cam.s,b.y-o.y+dy/cam.s);arrow(a[0],a[1],e[0]-a[0],e[1]-a[1],c)};
 if(show.vel){const k=vk();for(const b of w.B)if(b!==S||playing)ar(b,(b.vx-o.vx)*k,(b.vy-o.vy)*k,'#9fe3c0')}
 if(show.acc){const A=acc(),m=Math.max(...A.map(a=>Math.hypot(a[0],a[1])),1e-300);w.B.forEach((b,i)=>{const l=Math.hypot(A[i][0],A[i][1])||1,k=70*(l/m)**.3/l;ar(b,A[i][0]*k,A[i][1]*k,'#ffc46b')})}}
function drawNap(now){const go=(v,to,k)=>CALM?to:clamp(v+(to?1:-1)*k,0,1);nap.t=go(nap.t,nap.to,.05);nap.h=go(nap.h,nap.sheet&&nap.to?1:0,.05);if(!nap.to&&nap.t<=0){nap.on=0;nap.n=0;nQ=null;return false}
 if(cfg.rot&&!drag&&!CALM)nap.az+=.0011;const o=org(),q=nQ=nCam(),S=cur(),s=cam.s;nap.q=qo.mesh;if(nap.h>0)nGrid(o);else{nap.n=0;nap.L=nL()}const L=nap.L,st=nap.n?nap.st:L/30/s;
 if(!GX){if(nap.n)mesh2(q);else plane2(q)}
 for(const b of w.B)if(nap.n&&b.nat==='ver'&&b.lk>b.id){const c=B(b.lk);if(c)throat(q,b,c,o)}
 /* orbites et trajectoires posées sur la nappe */
 if(show.orb)for(const b of w.B){if(b.nat==='galaxie')continue;const e=w.orbit(b);if(!e||!isFinite(e.p)||e.p<1e-5*e.r)continue;const fx1=e.c.x-o.x,fy=e.c.y-o.y,P=[],l=e.e<1?Math.PI:Math.acos(-1/e.e)-.02;for(let i=-90;i<=90;i++){let nu;if(e.e<1){const E=Math.PI*i/90;nu=2*Math.atan2(Math.sqrt(1+e.e)*Math.sin(E/2),Math.sqrt(1-e.e)*Math.cos(E/2))}else nu=l*i/90;if(e.a*cam.s>6000||e.e>=1){const z=(i/90)**3*Math.PI;nu=e.nu+z;if(e.e>=1&&Math.abs(nu)>l)continue}const r=e.p/(1+e.e*Math.cos(nu)),t=e.w+e.dir*nu;P.push([fx1+r*Math.cos(t),fy+r*Math.sin(t)])}nLine(q,P,b.nat==='trou'?'#e8f1f5':colOf(b),b===S?.95:.55,b===S?2:1.2)}
 if(show.trails)for(const b of w.B){const t=trails.get(b.id);if(!t||t.x.length<2)continue;const m=t.x.length,k=Math.max(1,Math.floor(m/220)),P=[];for(let i=Math.max(0,m-1-220*k);i<m;i+=k)P.push([t.x[i],t.y[i]]);P.push([b.x-o.x,b.y-o.y]);nLine(q,P,b.nat==='trou'?'#e8f1f5':colOf(b),.6,1.6)}
 const L2=nap.n?(L*1.02)**2:(40*L)**2,cs=st*s;g.globalAlpha=.8;const z0=w.Q.length>900?1.4:2,CV=new Map(mv.civs.map(c=>[c.id,c]));if(!GX)for(const p of w.Q){const u=(p.x-o.x-cam.x)*s,v=(p.y-o.y-cam.y)*s;if(u*u+v*v>L2)continue;const P=nPt(q,u,v,zAt(p.x-o.x,p.y-o.y)+1),c=p.o&&CV.get(p.o);g.fillStyle=c?c.col:p.col||'#c9c2b8';g.fillRect(P[0]-z0/2,P[1]-z0/2,z0,z0)}g.globalAlpha=1;
 /* astres posés sur la nappe ; ceux que le relief cache restent visibles en transparence */
 const te=Math.tan(Math.atan2(q.se,q.ce)),light=w.B.filter(b=>b.nat==='etoile').sort((a,b)=>b.L-a.L)[0],P=[];
 for(const b of w.B){const X=b.x-o.x,Y=b.y-o.y,u=(X-cam.x)*s,v=(Y-cam.y)*s;if(u*u+v*v>L2||(v*q.ca-u*q.sa)*q.ce<-.6*q.F)continue;const z=zAt(X,Y),r0=nap.n?Math.min(pxR(b),.5*L):pxR(b),p=nPt(q,u,v,z),r=r0*p[2],up=nap.n?r*q.ce*nap.h:0;let hid=0;if(nap.n&&te<6){const dx=q.sa/s,dy=-q.ca/s;for(let d=r0+cs*.4;d<L&&!hid;d+=cs*.5){const h=z+r0+d*te;if(h>H*.5)break;if(zAt(X+dx*d,Y+dy*d)>h)hid=1}}P.push({b,x:p[0],y:p[1]-up,r,hid,d:v*q.ca-u*q.sa})}
 P.sort((a,b)=>b.d-a.d);nap.P=P;bodies(P,q,o,light,now,nap.n?1:0)
 const sp=P.find(p=>p.b===S);if(sp)ring(sp.x,sp.y,sp.r+6,'#ff7657');
 nExtras(q,o,S);ships(o,now);flashes(o,now);diplo(o,now);
 handle=null;if(S&&!playing&&S.id!==frame&&w.B.includes(S))handle=grip(S,o,'#9fe3c0');
 if(tab==='ajout'){if(ghost)drawGhost(ghostBody(ghost),o,1);else if(add.on){orbAdd();drawGhost(draft(add.x,add.y,add.vx,add.vy),o)}}
 else if(S&&!playing&&show.pred)path(predict(S),o);
 if(show.names)names(P.slice(),S,nap.sheet?nap.rel:show.rel);
 if(drag&&(drag.k==='vel'||drag.k==='move')&&S){const z=pj(S.x-o.x,S.y-o.y);info(S,z[0],z[1])}
if(tab==='dieu')aim(o,now);if(jump)tunnel(now);return true}
function napInfo(){if(!nap.sheet)return;document.querySelectorAll('#nmode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===nap.mode));
 const a=nap.lo,b=nap.hi,t=x=>x>0?slowT(x):x<0?'gagne '+fT(-x*YR,2)+' par an':'rien';$('nlo').textContent=w.B.length?t(a):'rien';$('nap').classList.toggle('neg',a<0);$('nhi').textContent=w.B.length?(b>.49?'temps arrêté':b>0?'plus de '+t(b):t(b)):'rien';
 const c=Math.round(dim.law.c||1);if(document.activeElement!==$('nli'))$('nli').value=Math.log10(Math.max(1,c));$('nlv').textContent=c>1?'divisée par '+num(c,3):'réelle';$('nsl').disabled=0;const y=cur();$('nyt').textContent=y?'Année '+deN(y.name):'Année relativiste';$('nyc').innerHTML=y?yrCard(y):'';$('nex').textContent=!w.opt.gr?'La relativité est coupée dans Réglages ou dans Données, Lois : la nappe reste dessinée, mais ni le temps ni les orbites n’en tiennent compte.':nap.mode==='vrai'?'La profondeur suit exactement GM/rc². Une planète creuse si peu à côté de son étoile qu’on ne voit rien : c’est la réalité.':'Les creux des petites masses et les ondes sont amplifiés pour être visibles. Les couleurs, elles, restent exactes.'}
document.querySelectorAll('#nmode button').forEach(b=>b.onclick=()=>{nap.mode=b.dataset.m;napInfo()});$('nrel').onchange=e=>nap.rel=e.target.checked?1:0;$('nyr').onclick=()=>{$('app').classList.remove('min');relay();go('mes');$('t-mes').scrollTop=0};

$('nsl').oninput=e=>nap.amp=+e.target.value;$('nli').oninput=e=>{$('nlv').textContent=+e.target.value?'divisée par '+num(10**+e.target.value,3):'réelle'};
$('nli').onchange=e=>{const c=Math.round(10**+e.target.value);e.target.blur();law1({...dim.law,c});napInfo()};
/* ---------- année relativiste ---------- */
/* la même année lue par deux horloges : l'une loin de tout, l'autre posée sur l'astre */
function dhm(s){if(!(s<3e6*DAY))return fT(s,5);const j=Math.floor(s/DAY);s-=j*DAY;const h=Math.floor(s/3600);s-=h*3600;const m=Math.floor(s/60);s-=m*60;return(j?j.toLocaleString('fr-FR')+' j ':'')+(j||h?h+' h ':'')+(j||h||m?m+' min ':'')+s.toFixed(j||h?2:5).replace('.',',')+' s'}
function yrCard(b){const r=relYear(b);if(!r)return'<p class="s">'+(!w.opt.gr?'La relativité est coupée dans Réglages ou dans Données, Lois.':w.flat?'La relativité n’est pas calculée dans un monde en 1/r.':'Pas d’orbite fermée : cet astre n’a pas d’année.')+'</p>';const su=r.lag-r.own;
 return'<div class="ck"><span>Vue de loin<b>'+dhm(r.T)+'</b></span><span>Vécue sur place<b>'+dhm(r.T-r.lag)+'</b></span></div><dl><div><dt>Retard par année</dt><dd>'+fT(r.lag,3)+'</dd></div><div><dt>dû à son orbite</dt><dd>'+fT(r.own,3)+'</dd></div><div><dt>dû à sa gravité et au reste</dt><dd>'+fT(Math.max(0,su),3)+'</dd></div><div><dt>Son orbite tourne de</dt><dd>'+fPr(r.pr,r.T)+'</dd></div>'+(b.lag?'<div><dt>Retard cumulé</dt><dd>'+(b.lag<0?'− ':'')+fT(Math.abs(b.lag),3)+'</dd></div>':'')+'</dl>'}
/* retard, en une année de l'astre, d'une horloge posée à sa surface par rapport à une horloge lointaine et immobile */
function relYear(b){if(!w.opt.gr||w.flat||b.nat==='galaxie')return null;const e=w.orbit(b);if(!e||!(e.e<1)||!(e.T>0)||e.c.P.nat==='galaxie')return null;const k=w.clock(b);return{e,T:e.T,lag:w.slow1(k.orb+k.surf)*e.T,own:w.slow1(k.own)*e.T,pr:6*Math.PI*e.mu/(C2*e.a*(1-e.e**2))}}
const fPr=(p,T)=>{const o=p/DEG;if(o>.01)return num(o,3)+'° par tour';const c=o*3600*100*YR/T;return c<.001?'moins de 0,001″ par siècle':num(c,3)+'″ par siècle'};
function relTab(){const L=w.B.map(b=>[b,b.nat!=='sonde'||w.B.length<14?relYear(b):null]).filter(q=>q[1]).sort((a,b)=>a[1].e.c.P.id===b[1].e.c.P.id?a[1].T-b[1].T:b[1].e.c.P.m-a[1].e.c.P.m).slice(0,16);
 $('ry').innerHTML=L.map(([b,r])=>`<tr><td>${esc(b.name)}</td><td>${fT(r.T)}</td><td>${fT(r.lag)}</td><td>${b.lag?(b.lag<0?'− ':'')+fT(Math.abs(b.lag)):'–'}</td></tr><tr class="x"><td colspan="4">son orbite tourne de ${fPr(r.pr,r.T)}</td></tr>`).join('')||`<tr><td colspan="4">${w.opt.gr?w.flat?'La relativité n’est pas calculée dans un monde en 1/r.':'Aucune orbite fermée.':'La relativité est coupée dans Réglages ou dans Données, Lois.'}</td></tr>`;
 const c=dim.law.c||1;$('rbig').textContent=c>=99?'Rendre à la lumière sa vitesse réelle':'Ralentir la lumière 100 fois';$('rbig').disabled=!w.opt.gr||w.flat}
