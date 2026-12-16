const X=require('./load')();const{G,C,C2,AU,YR,DAY,MS,World,mk,put,elems,build}=X;
const run=(w,T)=>{const e=w.t+T;let g=0;while(w.t<e*(1-1e-14)&&g++<1e5)w.advance(e-w.t,1e9)};
// 1 Mercure
for(const gr of[true,false]){const{w}=build('mercure');w.opt.gr=gr;w.opt.gw=false;w.rebase();
 const el=()=>{const[S,m]=w.B;return elems(m.x-S.x,m.y-S.y,m.vx-S.vx,m.vy-S.vy,G*(S.m+m.m))};
 const T=el().T;const w0=el().w;const t0=performance.now();const N=100;
 // measure at periapsis via onStep
 let ps=[],pr=null;w.onStep=(q,h)=>{const Y=q.Y,H=q.H,e=elems(Y[2]-Y[0],Y[3]-Y[1],Y[H+2]-Y[H],Y[H+3]-Y[H+1],G*(q.B[0].m+q.B[1].m)),rv=(Y[2]-Y[0])*(Y[H+2]-Y[H])+(Y[3]-Y[1])*(Y[H+3]-Y[H+1]);if(pr&&pr[0]<0&&rv>=0){const f=pr[0]/(pr[0]-rv);ps.push(pr[1]+f*(e.w-pr[1]))}pr=[rv,e.w]};
 run(w,N*T);const d=(ps[ps.length-1]-ps[0])/(ps.length-1);console.log('Mercure gr',gr,'arcsec/siecle',(d*206264.806*100*YR/T).toFixed(4),'ms',(performance.now()-t0).toFixed(0),'dE',(w.energy().E/w.ref.E-1).toExponential(2),'dL',(w.energy().L/w.ref.L-1).toExponential(2))}
// 2 EIH energy conservation, strong field
{const w=new World();w.opt.gw=false;const a=mk('a','trou',30*MS),b=mk('b','trou',10*MS);put(b,a,{a:3e7,e:.4});w.B=[a,b];w.center();w.rebase();const s=w.ref;const T=2*Math.PI*Math.sqrt(27e21/(G*40*MS));
 let mE=0,mN=0;const N0=s.K+s.W;for(let i=0;i<200;i++){run(w,T/20);const e=w.energy();mE=Math.max(mE,Math.abs(e.E/s.E-1));mN=Math.max(mN,Math.abs((e.K+e.W)/N0-1))}
 console.log('EIH dE',mE.toExponential(2),'newton-only E would vary',mN.toExponential(2),'(GM/rc2)^2~',((G*40*MS/3e7/C2)**2).toExponential(2),'dL',(w.energy().L/s.L-1).toExponential(2))}
// 3 Peters
{const w=new World();w.opt.gr=false;const a=mk('a','neutron',1.4*MS),b=mk('b','neutron',1.4*MS),r=1.0e6;put(b,a,{a:r});w.B=[a,b];w.center();w.rebase();const M=2.8*MS,k=64/5*G**3*1.96*MS*MS*M/C**5,T=r**4/(4*k);
 run(w,T/4);const d=Math.hypot(a.x-b.x,a.y-b.y);console.log('Peters sim/th',d/(r*(1-.25)**.25),'t_merge',T,'Egw/dE',w.egw/(w.ref.E-w.energy().E))}
// 4 tous scenarios: erreurs d'énergie
for(const s of X.SC){const{w}=build(s.id);const t0=performance.now();let st=0;w.onStep=()=>st++;let done=0,Ls=0;const lsc=()=>{let M=0,x=0,y=0,vx=0,vy=0;for(const b of w.B){M+=b.m;x+=b.m*b.x;y+=b.m*b.y;vx+=b.m*b.vx;vy+=b.m*b.vy}if(!(M>0))return 0;x/=M;y/=M;vx/=M;vy/=M;let a=0;for(const b of w.B)a+=b.m*Math.hypot(b.x-x,b.y-y)*Math.hypot(b.vx-vx,b.vy-vy);return a};Ls=lsc();for(let i=0;i<600&&performance.now()-t0<6000;i++){done+=w.advance(s.sp/30,40);Ls=Math.max(Ls,lsc())}
 const e=w.energy(),sc=Math.max(Math.abs(w.ref.E),Math.abs(w.ref.K),1),dLs=Math.max(Math.abs(w.ref.L),Ls,1e-300);
 console.log(s.id.padEnd(9),'N',w.B.length,'Q',w.Q.length,'sim/s voulue',(done/(s.sp*20)).toFixed(2),'ms/frame',((performance.now()-t0)/600).toFixed(2),'steps',st,'dE',((e.E+w.heat+(w.egw||0)-w.ref.E)/sc).toExponential(1),'dL',((e.L-w.ref.L)/dLs).toExponential(1),'heat',(w.heat/sc).toExponential(1),w.log.map(l=>(l.t/s.sp).toFixed(1)+'s:'+l.txt).join(' | '))}
