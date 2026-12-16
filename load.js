const fs=require('fs'),vm=require('vm');
module.exports=()=>{const c=fs.readFileSync(__dirname+'/physics.js','utf8')+fs.readFileSync(__dirname+'/life.js','utf8')+fs.readFileSync(__dirname+'/multi.js','utf8')+'\n;globalThis.X={G,C,C2,AU,YR,DAY,MS,ME,MJ,RS,KPC,World,mk,put,SC,TPL,build,elems,solar,setMass,setRadius,setRot,omega,spinMax,dens,lOf,rOf,tEff,setF:v=>{FRONDE=v},DEG,sph,life,hab:1,evo,kard,STG,zone,isPl,OCEAN,tEff,Multi,setLaw,boom,cLe,isGal,TEMP,getG:()=>G};';
const x=vm.createContext({performance,console,Math,Date});vm.runInContext(c,x);return x.X}
