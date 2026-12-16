const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');let ko=0;
const t=(n,ok,v='')=>{console.log((ok?'ok ':'ÉCHEC ')+n+' '+v);if(!ok)ko=1};
const js=rd('dist/app.js');
try{new Function(rd('physics.js')+rd('life.js')+rd('multi.js'));new Function('"use strict";'+js);t('syntaxe',true)}catch(e){t('syntaxe',false,e.message)}
const html=rd('shell.html'),ids=[...html.matchAll(/\bid="([^"$]+)"/g)].map(m=>m[1]),dup=ids.filter((x,i)=>ids.indexOf(x)!==i);
t('identifiants uniques',!dup.length,dup.join());
const all=new Set([...ids,...[...js.matchAll(/\bid="([\w-]+)"/g)].map(m=>m[1])]),miss=[...new Set([...js.matchAll(/\$\('([\w-]+)'\)/g)].map(m=>m[1]))].filter(x=>!all.has(x));
t('références vers la page',!miss.length,miss.join());
const X=require('../load.js')();
for(const s of X.SC){try{const{w}=X.build(s.id);w.advance(s.sp/60,50);const b=w.B.find(b=>!isFinite(b.x+b.y+b.vx+b.vy+b.m));if(b)t('scénario '+s.id,false,b.name)}catch(e){t('scénario '+s.id,false,e.message)}}
{const{w}=X.build('solaire');w.rebase();const a=w.energy();w.advance(30*X.DAY,5000);const b=w.energy(),d=Math.abs((b.E-a.E)/a.E);t('énergie conservée',d<1e-9,d)}
{const{w}=X.build('negatif');w.advance(1e5*X.YR,5000);const v=Math.max(...w.B.map(b=>Math.hypot(b.vx,b.vy)))/X.C;t('rien ne dépasse c',v<1&&v>.99,v)}
process.exit(ko);
