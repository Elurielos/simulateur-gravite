/* ---------- rendu GPU ----------
   Un calque WebGL 2 sous le calque 2D : ciel, quadrillage, nappe, poussières et astres en relief.
   Sans WebGL 2, ou si la personne le coupe, tout est dessiné par le calque 2D. */
let GX=null,GK=null,gpuNo=false;
const VQ=`#version 300 es
precision highp float;uniform vec2 uRes;uniform vec3 uC;uniform float uExt;out vec2 p;
void main(){vec2 a=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;p=a*uExt;vec2 s=uC.xy+vec2(a.x,-a.y)*uExt*uC.z;gl_Position=vec4(s/uRes*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}`;
const NOI=`
float h3(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float no(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p,int n){float a=.5,s=0.,t=0.;for(int i=0;i<8;i++){if(i>=n)break;s+=a*no(p);t+=a;p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s/max(t,1e-3);}`;
const FB=`#version 300 es
precision highp float;precision highp int;in vec2 p;out vec4 o;
uniform vec3 uC,uCol,uCol2,uL,uR,uU,uW;uniform int uT,uOct,uNc;uniform float uSeed,uSpin,uTime,uNight,uAl,uGlow,uHasL;uniform vec4 uF,uCr[6];`+NOI+`
vec3 rz(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(c*v.x-s*v.y,s*v.x+c*v.y,v.z);}
void main(){float r=uC.z,d=length(p),aa=1.2/r,in1=smoothstep(1.+aa,1.-aa,d);vec3 n=vec3(p,sqrt(max(0.,1.-d*d)));vec3 wn=uR*n.x+uU*n.y+uW*n.z,q=rz(wn,-uSpin);vec3 sd=vec3(uSeed*7.13,uSeed*3.71,uSeed*5.17);
 vec3 c=uCol;float al=in1;vec3 add=vec3(0.);
 if(uT==2){float g=fbm(q*5.+sd+vec3(0.,0.,uTime*.12),uOct),mu=n.z;c=mix(uCol,vec3(1.),.5*mu+.12)*(.62+.45*mu+.5*(g-.5));
  float e=max(d,1.);float k=exp(-(e-1.)*2.6)*.75+.16/(e*e);float ed=smoothstep(4.2,1.4,e);float ray=.85+.3*no(vec3(normalize(p+1e-5)*3.,uTime*.15));add=uCol*k*ed*ray*uGlow*(1.-in1);
 }else if(uT==3){c=vec3(0.);float se=max(uW.z,.06);float ph=exp(-pow((d-1.07)/.045,2.));add=vec3(1.,.86,.68)*ph*.9;
  if(uGlow>0.){float ro=length(vec2(p.x,p.y/se));float an=atan(p.y/se,p.x);float w1=smoothstep(1.55,1.9,ro)*smoothstep(4.3,2.4,ro);float sp=.55+.7*fbm(vec3(cos(an-uTime*.9/ro)*ro*1.6,sin(an-uTime*.9/ro)*ro*1.6,uSeed),uOct);float dop=1.+.55*p.x/max(ro,.1)*(1.-se*.6);vec3 hot=mix(vec3(1.,.42,.16),vec3(1.,.93,.8),smoothstep(3.4,1.7,ro));float back=(p.y>0.)?smoothstep(1.,1.06,d):1.;add+=hot*w1*sp*dop*back*.95*uGlow;
   float arc=smoothstep(1.06,1.16,d)*smoothstep(1.62,1.25,d)*(1.-se)*(.35+.65*smoothstep(-.6,.6,p.y));add+=vec3(1.,.72,.45)*arc*.8*uGlow;}
 }else if(uT==4){float a=atan(p.y,p.x);float s=.5+.5*sin(a*3.+d*9.-uTime*1.6);float f=pow(clamp(d,0.,1.),3.);c=mix(uCol2*.35+uCol2*.4*fbm(vec3(p*2.4,uTime*.1),uOct),uCol,f)*(.75+.4*s*f);add=uCol*exp(-abs(d-1.)*9.)*.8*(1.-in1)+vec3(1.)*pow(max(0.,dot(n,normalize(vec3(-.5,.6,.7)))),24.)*.5*in1;
 }else if(uT==5){float f=pow(1.-n.z,2.2);c=uCol*(.1+f*1.1)+uCol*.12*fbm(q*3.+vec3(0,0,uTime*.2),uOct);add=uCol*exp(-(max(d,1.)-1.)*3.)*.45*(1.-in1)*uGlow;
 }else{
  float df=mix(.8,dot(n,uL),1.),bump=0.;
  if(uT==1){float tu=fbm(q*vec3(3.,3.,5.)+sd,uOct);float b=sin(q.z*15.+tu*5.)*.5+.5,b2=sin(q.z*41.+tu*8.)*.5+.5;c=uCol*(.72+.36*b+.12*b2);c=mix(c,uCol*vec3(1.15,.9,.75),.35*smoothstep(.55,.8,tu));
   float sp=length((q-normalize(vec3(.78,.3,-.42)))*vec3(1.,1.,1.9));c=mix(c,uCol*vec3(1.1,.62,.45),.75*smoothstep(.3,.16,sp));
  }else{float h=fbm(q*2.3+sd,uOct);if(uOct>3){vec3 l2=rz(uR*uL.x+uU*uL.y+uW*uL.z,-uSpin);bump=(h-fbm((q+l2*.035)*2.3+sd,uOct))*7.;}
   if(uF.x>0.||uF.y>0.||uF.z>0.){float sea=.5+(uF.x-.5)*.42;float land=smoothstep(sea-.012,sea+.012,h);vec3 dry=mix(vec3(.66,.54,.38),vec3(.5,.4,.3),smoothstep(sea,sea+.2,h)),gr=mix(vec3(.2,.42,.2),vec3(.42,.5,.28),smoothstep(sea,sea+.16,h));vec3 la=mix(dry,gr,uF.w*smoothstep(.95,.5,abs(q.z)));vec3 se=mix(vec3(.03,.13,.3),vec3(.08,.36,.5),smoothstep(sea-.14,sea,h));
    c=mix(se,la,land);float cap=smoothstep(.84,.9,abs(q.z)+.1*(h-.5));c=mix(c,vec3(.93,.96,.98),cap);if(uF.y>0.)c=mix(c,mix(vec3(.72,.83,.9),vec3(.95,.98,1.),h),.93);if(uF.z>0.)c=mix(c,vec3(.93,.83,.6)*(.8+.4*h),.95);
    float cl=smoothstep(.5,.72,fbm(rz(q,uTime*.004)*3.4+sd.zxy,uOct));c=mix(c,vec3(1.),cl*.72*step(uF.y+uF.z,.5));bump*=land*(1.-cl);
    vec3 hv=normalize(uL+vec3(0,0,1));add+=vec3(1.,.95,.85)*pow(max(0.,dot(n,hv)),60.)*.55*(1.-land)*(1.-cl)*in1*step(uF.y+uF.z,.5);
    if(uNight>0.){float ci=smoothstep(.66-.2*uNight,.86-.14*uNight,no(q*64.+sd))*smoothstep(.34,.62,fbm(q*7.+sd,3));add+=vec3(1.,.78,.42)*ci*land*smoothstep(.06,-.14,df)*in1*1.2;}
   }else{float g=uOct>2?fbm(q*9.+sd,2):.5;c=uCol*(.58+.62*h+.28*(g-.5));}
   for(int i=0;i<6;i++){if(i>=uNc)break;vec4 k=uCr[i];float e=length(q-k.xyz)/abs(k.w);c=mix(c,vec3(.16,.08,.05),.75*smoothstep(1.,.7,e));c=mix(c,vec3(1.,.8,.66),.6*smoothstep(.3,.0,abs(e-1.)));}
  }
  float li=smoothstep(-.1,.32,df+clamp(bump,-.35,.35)*.6)*(.35+.75*max(df,0.));float am=mix(.5,.045,smoothstep(7.,26.,r));c*=uHasL>.5?(am+li*(1.-am*.5)):(.5+.5*n.z);
  float at=step(.01,uF.x+uF.y+uF.z)+(uT==1?.35:0.);if(at>0.){vec3 ac=uF.z>0.?vec3(1.,.85,.55):uT==1?uCol:vec3(.45,.72,1.);float ll=uHasL>.5?smoothstep(-.35,.5,dot(normalize(vec3(p,.25)),uL)):.7;c+=ac*pow(1.-n.z,3.)*.55*at*ll*in1;add+=ac*exp(-(max(d,1.)-1.)*16.)*.5*at*ll*(1.-in1);}
 }
 o=vec4((c*al+add)*uAl,clamp(al+max(add.r,max(add.g,add.b))*.55,0.,1.)*uAl);}`;
/* ciel et quadrillage du plan */
const FS=`#version 300 es
precision highp float;in vec2 p;out vec4 o;uniform vec2 uScr;uniform vec3 uR,uU,uW;uniform sampler2D uSky;uniform int uBg;uniform vec4 uCam,uGr,uRot,uOff;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec3 st(vec3 d,float K,float th,float px){vec3 q=d*K,i=floor(q);vec3 c=vec3(0.);float a=h(i);if(a>th){vec3 s=i+.25+.5*vec3(h(i+7.),h(i+13.),h(i+29.));float e=length(cross(d,normalize(s)));float m=h(i+3.);float z=px*(.8+1.3*m*m);c=mix(vec3(1.,.82,.66),vec3(.72,.85,1.),h(i+41.))*(.25+.9*m*m)*smoothstep(z,z*.25,e);}return c;}
float ln(vec2 g){vec2 w=fwidth(g),a=abs(fract(g-.5)-.5)/max(w,1e-6);float l=1.-min(min(a.x,a.y),1.);return l*smoothstep(.6,.2,max(w.x,w.y));}
void main(){vec2 X=vec2(p.x*.5+.5,.5-p.y*.5)*uScr;vec2 c=(X-uCam.xy)*vec2(1.,-1.);vec3 base=vec3(.016,.045,.075);vec3 col=base;
 if(uBg>0){vec3 d=normalize(uR*c.x+uU*c.y-uW*uScr.y*.95);float px=1.3/(uScr.y*.95);if(uBg>1){vec2 uv=vec2(atan(d.y,d.x)/6.2831853+.5,asin(clamp(d.z,-1.,1.))/3.14159265+.5);col+=textureLod(uSky,uv,0.).rgb*.75;}col+=st(d,46.,.93,px)*.9+st(d,95.,.965,px*.8)*.6;}
 if(uGr.x>0.){float F=uCam.z,e=uCam.w,se=uRot.z,ce=uRot.w,b0=c.y,k0=F*se-b0*ce*e;if(k0>0.){float b=b0*F/k0,k=F/(F+b*ce*e);if(k>0.&&k<3.4){float a=c.x/k;vec2 g=vec2(a*uRot.x-b*uRot.y,a*uRot.y+b*uRot.x);float f=exp(-length(g)/uGr.z)*uGr.y;col+=vec3(.45,.68,.8)*(ln(g/uGr.x+uOff.xy)*.22+ln(g/(uGr.x*5.)+uOff.zw)*.32)*f;}}}
 o=vec4(col,1.);}`;
const FN=`#version 300 es
precision highp float;in vec2 p;out vec4 o;`+NOI+`
void main(){float a=p.x*3.14159265,b=p.y*1.5707963;vec3 d=vec3(cos(b)*cos(a),cos(b)*sin(a),sin(b));vec3 ax=normalize(vec3(.35,.5,.79));float z=dot(d,ax);float w=fbm(d*2.2+4.,6);float band=exp(-pow((z+.22*(w-.5))/.2,2.));float f=fbm(d*4.3+w*1.8,7),du=smoothstep(.42,.68,fbm(d*6.1+11.,7));
 vec3 c=band*(vec3(.1,.17,.25)*f+vec3(.2,.11,.07)*pow(f,3.)*1.5)*(1.-.8*du);c+=vec3(.02,.06,.09)*pow(fbm(d*1.7+20.,5),2.)+vec3(.09,.03,.02)*pow(fbm(d*2.6+33.,5),5.)*2.;o=vec4(c,1.);}`;
const VP=`#version 300 es
precision highp float;layout(location=0)in vec3 a;layout(location=1)in vec4 c;uniform vec2 uRes;uniform float uDpr;out vec4 k;void main(){k=c;gl_Position=vec4(a.xy/uRes*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);gl_PointSize=a.z*uDpr;}`;
const FP=`#version 300 es
precision mediump float;in vec4 k;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);float a=k.a*exp(-d*2.6)*smoothstep(1.,.6,d);o=vec4(k.rgb*a,a*.6);}`;
const VN=`#version 300 es
precision highp float;precision highp int;uniform highp sampler2D uZ;uniform int uN,uM;uniform vec4 uCam,uRot,uG;uniform vec2 uRes,uIJ;out vec3 nn;out float t;out vec2 ce;out vec2 gp;
float z(int i,int j){return texelFetch(uZ,ivec2(clamp(i,0,uN-1),clamp(j,0,uN-1)),0).r;}
void main(){int c=gl_VertexID/6,v=gl_VertexID%6,i=c%(uN-1),j=c/(uN-1);ivec2 d=v==0?ivec2(0,0):v==1||v==3?ivec2(1,0):v==2||v==4?ivec2(0,1):ivec2(1,1);i+=d.x;j+=d.y;vec2 f=texelFetch(uZ,ivec2(i,j),0).rg;t=f.g;float cs=uG.z;vec2 g=uG.xy+vec2(i,j)*cs;gp=g/uG.w;ce=(vec2(i,j)+uIJ)/float(uM);
 nn=normalize(vec3(z(i-1,j)-z(i+1,j),z(i,j-1)-z(i,j+1),2.*cs));float a=g.x*uRot.x+g.y*uRot.y,b=g.y*uRot.x-g.x*uRot.y,D=b*uRot.w-f.r*uRot.z,k=uCam.z/max(.3*uCam.z,uCam.z+D*uCam.w);vec2 s=vec2(uCam.x+k*a,uCam.y-k*(b*uRot.z+f.r*uRot.w));gl_Position=vec4(s/uRes*vec2(2.,-2.)+vec2(-1.,1.),clamp(D/(uCam.z*2.),-1.,1.),1.);}`;
const FG=`#version 300 es
precision highp float;in vec3 nn;in float t;in vec2 ce,gp;out vec4 o;uniform float uAl;uniform vec3 uV;
vec3 rp(float x){vec3 c[6]=vec3[6](vec3(.07,.2,.3),vec3(.13,.36,.49),vec3(.36,.56,.63),vec3(.84,.62,.44),vec3(1.,.45,.33),vec3(1.,.89,.75));float f=clamp(x,0.,1.)*5.;int i=min(int(f),4);return mix(c[i],c[i+1],smoothstep(0.,1.,f-float(i)));}
void main(){float r=dot(gp,gp);if(r>1.)discard;vec3 n=normalize(nn);vec3 c=t<0.?mix(vec3(.07,.2,.3),vec3(.47,.86,.66),-t):rp(t);float l=max(0.,dot(n,normalize(vec3(-.45,.35,.82))));float s=pow(max(0.,dot(n,normalize(normalize(vec3(-.45,.35,.82))+uV))),40.);c=c*(.28+.85*l)+vec3(.9,.97,1.)*s*.22;
 vec2 w=fwidth(ce),a=abs(fract(ce-.5)-.5)/max(w,1e-5);float g=1.-min(min(a.x,a.y),1.);c+=vec3(.75,.9,1.)*g*.2;float e=pow(clamp((1.-r)*2.2,0.,1.),1.3)*uAl;o=vec4(c*e,e);}`;
function prog(gl,v,f){const mkS=(t,s)=>{const q=gl.createShader(t);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error('shader : '+gl.getShaderInfoLog(q));return q},P=gl.createProgram();gl.attachShader(P,mkS(gl.VERTEX_SHADER,v));gl.attachShader(P,mkS(gl.FRAGMENT_SHADER,f));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS)&&!gl.isContextLost())throw Error('shader : '+gl.getProgramInfoLog(P));const u={},n=gl.getProgramParameter(P,gl.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const a=gl.getActiveUniform(P,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(P,a.name)}return{P,u}}
/* GK : moteur mis de côté quand la personne coupe le relief, repris tel quel ensuite */
function gpuStart(){if(GX||gpuNo)return;if(GK){GX=GK;GK=null;return}const c=$('gl');try{const gl=c.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});if(!gl)throw Error('WebGL 2 absent');
  const X={gl,c,body:prog(gl,VQ,FB),sky:prog(gl,VQ,FS),pts:prog(gl,VP,FP),net:prog(gl,VN,FG)};X.va=gl.createVertexArray();X.pa=gl.createVertexArray();X.pb=gl.createBuffer();gl.bindVertexArray(X.pa);gl.bindBuffer(gl.ARRAY_BUFFER,X.pb);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12);gl.bindVertexArray(X.va);
  /* la Voie lactée est peinte une seule fois dans une texture */
  X.tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,X.tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1024,512,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const fb=gl.createFramebuffer(),neb=prog(gl,VQ,FN);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,X.tx,0);gl.viewport(0,0,1024,512);gl.useProgram(neb.P);gl.uniform2f(neb.u.uRes,2,2);gl.uniform3f(neb.u.uC,1,1,1);gl.uniform1f(neb.u.uExt,1);gl.disable(gl.BLEND);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fb);gl.deleteProgram(neb.P);
  X.tz=gl.createTexture();X.zn=0;GX=X}catch(e){console.warn('GPU :',e&&e.message);gpuNo=true;GX=null}}
$('gl').addEventListener('webglcontextlost',e=>{e.preventDefault();GX=GK=null;$('gl').hidden=true});$('gl').addEventListener('webglcontextrestored',()=>{gpuNo=false;applyCfg(1)});
const CC=new Map();function rgb(c){let v=CC.get(c);if(v)return v;let m=/^rgb\((\d+),\s*(\d+),\s*(\d+)/.exec(c);if(m)v=[m[1]/255,m[2]/255,m[3]/255];else{let h=String(c).replace('#','');if(h.length===3)h=[...h].map(x=>x+x).join('');const n=parseInt(h,16)||0;v=[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}if(CC.size>600)CC.clear();CC.set(c,v);return v}
const TOP={ca:1,sa:0,se:1,ce:0};
function bodyGL(b,x,y,r,q,al,now){const{gl,body:{u}}=GX,k=b.nat,T={etoile:2,blanche:2,neutron:2,quark:2,blanc:2,trou:3,ver:4,negatif:5,gaz:1,brune:1}[k]||0,v=b.v,star=T===2;
 const ext=star?(qo.glow?4.2:1.05):T===3?(qo.glow?4.4:1.4):T>3?(qo.glow?2.6:1.6):1.35,R=r*ext;if(x<-R||y<-R||x>W+R||y>H+R)return;
 gl.uniform3f(u.uC,x,y,r);gl.uniform1f(u.uExt,ext);gl.uniform1i(u.uT,T);gl.uniform3fv(u.uCol,k==='trou'?[0,0,0]:rgb(colOf(b)));const l=k==='ver'&&b.lk&&B(b.lk);gl.uniform3fv(u.uCol2,l?rgb(l.col):[.15,.22,.3]);
 gl.uniform1f(u.uSeed,b.id%97+1);gl.uniform1f(u.uSpin,vis.get(b.id)||0);gl.uniform1i(u.uOct,r<14?Math.min(3,qo.det):qo.det);gl.uniform1f(u.uGlow,qo.glow?1:0);gl.uniform1f(u.uAl,al*(1-.75*(b.dy?b.dy.f:0)));
 const wet=T===0&&v&&v.ms.eau,ice=T===0&&v&&v.w>=.02&&b.hz<0,hot=T===0&&v&&v.hot>2e4&&v.w>.001;gl.uniform4f(u.uF,wet?clamp(.62+.2*Math.log10(Math.max(v.w,.001)),.12,.93):0,ice?1:0,hot?1:0,v&&v.st>2?1:v&&v.st>1?.4:0);gl.uniform1f(u.uNight,v&&v.st===4&&v.P>1e12?clamp(Math.log10(v.P/1e12)/4,.1,1):0);
 let L=null,m=0;if(!star)for(const s of w.B)if(s!==b&&s.L>0){const d=(s.x-b.x)**2+(s.y-b.y)**2,f=s.L/d;if(f>m){m=f;L=s}}if(b.lit){L=b.lit;m=1}
 if(L){const a=Math.atan2(L.y-b.y,L.x-b.x),X=Math.cos(a),Y=Math.sin(a),f=Y*q.ca-X*q.sa;gl.uniform3f(u.uL,X*q.ca+Y*q.sa,f*q.se,-f*q.ce)}else gl.uniform3f(u.uL,-.45,.5,.74);gl.uniform1f(u.uHasL,L?1:0);
 let n=0;if(T===0&&v&&v.cr)for(const c of v.cr.slice(-6)){const f=wet?Math.exp(-(w.t-c.t)/(3e8*YR)):1;if(f<.04)continue;const z=Math.sqrt(Math.max(0,1-c.d*c.d));gl.uniform4f((GX.cr=GX.cr||Array.from({length:6},(_,i)=>gl.getUniformLocation(GX.body.P,'uCr['+i+']')))[n],c.d*Math.cos(c.a),c.d*Math.sin(c.a),z,Math.max(.02,c.s));n++}gl.uniform1i(u.uNc,n);
 gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
function basis(P,q){const{gl}=GX;gl.uniform3f(P.u.uR,q.ca,q.sa,0);gl.uniform3f(P.u.uU,-q.sa*q.se,q.ca*q.se,q.ce);gl.uniform3f(P.u.uW,q.sa*q.ce,-q.ca*q.ce,q.se)}
let PB=new Float32Array(0);
/* une image complète : ciel, quadrillage, nappe, poussières, astres */
function gpuFrame(P,q0,o,now,net){const{gl,c,sky,body,pts,net:N}=GX,q=q0||TOP,t=CALM?0:now/1000%3600;gl.viewport(0,0,c.width,c.height);gl.bindVertexArray(GX.va);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);
 gl.useProgram(sky.P);gl.uniform2f(sky.u.uScr,W,H);gl.uniform1f(sky.u.uExt,1);
 basis(sky,q);gl.uniform1i(sky.u.uBg,qo.bg);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,GX.tx);gl.uniform1i(sky.u.uSky,0);const cx=q0?q.cx:CX(),cy=q0?q.cy:CY();gl.uniform4f(sky.u.uCam,cx,cy,q0?q.F:1e9,q0?q.e:0);gl.uniform4f(sky.u.uRot,q.ca,q.sa,q.se,q.ce);
 let G1=0;if(q0&&show.grid&&nap.h<1){const st=gStep()*cam.s;G1=st;const f=(x,m)=>{const z=x*cam.s/m;return z-Math.floor(z)};gl.uniform4f(sky.u.uOff,f(cam.x,st),f(cam.y,st),f(cam.x,st*5),f(cam.y,st*5));gl.uniform4f(sky.u.uGr,st,(1-nap.h)*Math.min(1,nap.t*1.5),2.6*nL(),0)}else gl.uniform4f(sky.u.uGr,0,0,1,0);
 full(sky);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 if(net){gl.useProgram(N.P);const{n,st,i0,j0,L,lo,hi}=nap,K=n*n;if(GX.zb===undefined||GX.zb.length!==2*K)GX.zb=new Float32Array(2*K);const z=GX.zb,pos=Math.max(lo,hi*1e-9,1e-300),lr=Math.log(Math.max(hi/pos,1.0001));for(let k=0;k<K;k++){const f=nF[k];z[2*k]=nZ[k];z[2*k+1]=lo<0?(f<0?-Math.sqrt(f/lo):Math.sqrt(f/Math.max(hi,1e-300))):lr<.02?.1:Math.log(Math.max(f,pos)/pos)/lr}
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,GX.tz);if(GX.zn!==n){gl.texImage2D(gl.TEXTURE_2D,0,gl.RG32F,n,n,0,gl.RG,gl.FLOAT,z);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);GX.zn=n}else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,n,n,gl.RG,gl.FLOAT,z);
  gl.uniform1i(N.u.uZ,1);gl.uniform1i(N.u.uN,n);gl.uniform1i(N.u.uM,nap.q);gl.uniform2f(N.u.uIJ,((i0%nap.q)+nap.q)%nap.q,((j0%nap.q)+nap.q)%nap.q);gl.uniform4f(N.u.uCam,q.cx,q.cy,q.F,q.e);gl.uniform4f(N.u.uRot,q.ca,q.sa,q.se,q.ce);gl.uniform4f(N.u.uG,(i0*st-cam.x)*cam.s,(j0*st-cam.y)*cam.s,st*cam.s,L);gl.uniform2f(N.u.uRes,W,H);gl.uniform1f(N.u.uAl,nap.h*(w.B.some(b=>b.nat==='ver')?.86:1));gl.uniform3f(N.u.uV,q.sa*q.ce,-q.ca*q.ce,q.se);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.drawArrays(gl.TRIANGLES,0,6*(n-1)*(n-1));gl.disable(gl.DEPTH_TEST)}
 /* poussières et étoiles des galaxies */
 const Q=w.Q;if(Q.length&&cfg.dust>0){if(PB.length<Q.length*7)PB=new Float32Array(Q.length*7+700);const CV=new Map(mv.civs.map(c=>[c.id,c])),gal=isGal(w),pas=100/cfg.dust;let k=0;for(let f=0;f<Q.length;f+=pas){const s=Q[Math.floor(f)],a=pj(s.x-o.x,s.y-o.y);if(!(a[0]>-9&&a[1]>-9&&a[0]<W+9&&a[1]<H+9))continue;const cq=s.o&&CV.get(s.o),cl=rgb(cq?cq.col:s.ru?'#5a4640':s.col||'#c9c2b8');PB[k++]=a[0];PB[k++]=a[1];PB[k++]=(cq?9:gal?7:5)*clamp(a[2],.5,2);PB[k++]=cl[0];PB[k++]=cl[1];PB[k++]=cl[2];PB[k++]=s.dust?clamp((s.die-w.t)/(s.die-w.t+1)*.6,0,.6):1}
  if(k){gl.bindVertexArray(GX.pa);gl.bindBuffer(gl.ARRAY_BUFFER,GX.pb);gl.bufferData(gl.ARRAY_BUFFER,PB.subarray(0,k),gl.STREAM_DRAW);gl.useProgram(pts.P);gl.uniform2f(pts.u.uRes,W,H);gl.uniform1f(pts.u.uDpr,c.width/W);gl.drawArrays(gl.POINTS,0,k/7);gl.bindVertexArray(GX.va)}}
 gl.useProgram(body.P);gl.uniform2f(body.u.uRes,W,H);basis(body,q);gl.uniform1f(body.u.uTime,t);for(const s of P)if(s.b.nat!=='galaxie'&&s.b.nat!=='sonde')bodyGL(s.b,s.x,s.y,s.r,q,s.hid?.42:1,now)}
function full(P){const{gl}=GX;gl.uniform2f(P.u.uRes,2,2);gl.uniform3f(P.u.uC,1,1,1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
/* portrait d'un astre, pour l'aperçu */
function gpuFace(b,r,z,x2d,now){const{gl,c,body}=GX,k=c.width/W,s=Math.ceil(z*k);gl.viewport(0,0,c.width,c.height);gl.bindVertexArray(GX.va);gl.disable(gl.DEPTH_TEST);gl.clearColor(.016,.045,.075,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(body.P);gl.uniform2f(body.u.uRes,W,H);const q={ca:1,sa:0,se:Math.sin(.45),ce:Math.cos(.45)};basis(body,q);gl.uniform1f(body.u.uTime,CALM?0:now/1000%3600);vis.set(7e6,CALM?.6:now/6000%TAU);bodyGL({...b,id:7e6,x:0,y:0,lit:{x:-1,y:-.55}},z/2,z/2,r,q,1,now);vis.delete(7e6);x2d.drawImage(c,0,0,s,s,0,0,z,z)}
