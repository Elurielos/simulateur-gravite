/* ---------- mes univers : sauvegarde ----------
   Chaque univers est gardé sur le compte de la personne quand la page y a accès, et toujours dans ce navigateur si la place le permet. */
const KEY='gravite-univers',LAST='gravite-session';
function saves(){try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');return s&&typeof s==='object'?s:{}}catch{return{}}}
function putLocal(f){try{const s=saves();f(s);localStorage.setItem(KEY,JSON.stringify(s));return true}catch{return false}}
const pack=()=>{stash();return mvSave()};
let cloud=null,far=new Map(),curU=null,touched=0,dl=null,renam=null,busyU=0,wait1=1;
/* liste commune au compte et au navigateur : le nom fait foi, la version la plus récente l'emporte */
function allU(){const M=new Map();for(const[n,p]of Object.entries(saves()))M.set(n,{n,t:p.when||0,d:p.desc||descOf(p),img:p.img,loc:1});for(const[n,m]of far){const q=M.get(n);M.set(n,!q||m.t>=q.t?{n,t:m.t,d:m.d,img:m.img,far:1,loc:q?1:0}:{...q,far:1,old:1})}return[...M.values()].sort((a,b)=>b.t-a.t)}
function descOf(p){try{const D=p.D||[p],c=D.find(d=>d.id===p.cur)||D[0],n=c.w.B.length,v=(p.m&&p.m.civs||[]).filter(c=>!c.dead).length;return n+' astre'+(n>1?'s':'')+', t = '+(c.w.t<0?'− ':'')+fT(Math.abs(c.w.t))+(D.length>1?', '+D.length+' dimensions':'')+(v?', '+v+' peuple'+(v>1?'s':''):'')}catch{return''}}
function thumb(){try{draw();const c=document.createElement('canvas');c.width=192;c.height=120;const x=c.getContext('2d'),a=side(),sw=W-ins.r-a,sh=H-ins.b,r=Math.min(sw/192,sh/120),ww=192*r,hh=120*r;for(const z of GX?[$('gl'),cv]:[cv]){const k=z.width/W;x.drawImage(z,(a+(sw-ww)/2)*k,(sh-hh)/2*k,ww*k,hh*k,0,0,192,120)};return c.toDataURL('image/jpeg',.72)}catch{return''}}
const okImg=s=>typeof s==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s)?s:'';
/* compression, puis découpage : un document du compte est limité en taille */
async function zip(t){const b=new Blob([t]);if(!window.CompressionStream)return[0,new Uint8Array(await b.arrayBuffer())];return[1,new Uint8Array(await new Response(b.stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer())]}
async function unzip(z,u){return z?new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text():new TextDecoder().decode(u)}
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)},un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
/* sous une fenêtre ouverte, un message d'angle serait caché */
function say(t){if($('uni').open){$('umsg').textContent=nb(t);$('umsg').hidden=false}else toast(t)}
const rid=()=>Math.random().toString(36).slice(2,10);
async function putFar(n,txt,meta){const{db,root}=cloud,old=far.get(n),id=old?old.id:'u'+rid(),gn=rid(),[z,u]=await zip(txt),s=b64(u),k=Math.ceil(s.length/180000);
 for(let i=0;i<k;i++)await db.doc(root+'/'+id+'/parts/'+gn+'-'+i).set({s:s.slice(i*180000,(i+1)*180000)});
 const m={n,t:meta.t,d:meta.d,img:meta.img,g:gn,k,z};await db.doc(root+'/'+id).set(m);far.set(n,{id,...m});
 if(old&&old.g!==gn)for(let i=0;i<old.k;i++)db.doc(root+'/'+id+'/parts/'+old.g+'-'+i).delete().catch(()=>{})}
async function getFar(n){const m=far.get(n),{db,root}=cloud;let s='';for(let i=0;i<m.k;i++){const q=await db.doc(root+'/'+m.id+'/parts/'+m.g+'-'+i).get();if(!q.exists)throw Error('incomplet');s+=q.data().s}return JSON.parse(await unzip(m.z,un64(s)))}
async function delFar(n){const m=far.get(n);if(!m||!cloud)return;const{db,root}=cloud;for(const q of[m,...(m.dup||[])]){await db.doc(root+'/'+q.id).delete();for(let i=0;i<q.k;i++)db.doc(root+'/'+q.id+'/parts/'+q.g+'-'+i).delete().catch(()=>{})}far.delete(n)}
let auto=0;try{auto=+(localStorage.getItem('gravite-auto')||0)}catch{}
async function saveU(n,mute){if(busyU)return;n=(n||'').trim().slice(0,60);if(!n)return;busyU=1;uniBtn();const p=pack();p.when=Date.now();p.desc=descOf(p);const img=thumb(),txt=JSON.stringify(p);let a=0;
 const l=putLocal(s=>{delete s[n];s[n]={...p,img}});if(cloud)try{await putFar(n,txt,{t:p.when,d:p.desc,img});a=1}catch(e){console.warn('sauvegarde :',e&&e.code||e)}
 busyU=0;if(a||l){curU=n;touched=0;scens('u:'+n);if(mute){uni();return}$('uni').close();toast('« '+n+' » est enregistré'+(a?' sur votre compte.':' dans ce navigateur.'))}else if(!mute)say('L’enregistrement a échoué. Téléchargez plutôt le fichier depuis Mes univers.');uni()}
/* un univers relu doit être complet avant de remplacer celui qui est affiché */
const okW=q=>q&&Array.isArray(q.B)&&q.B.every(b=>b&&NAT[b.nat]&&Number.isFinite(b.id)&&['m','x','y','vx','vy','R'].every(k=>Number.isFinite(b[k])));
const okU=u=>!!u&&(u.v===2?Array.isArray(u.D)&&u.D.length>0&&!!u.m&&u.D.every(d=>Number.isFinite(d.id)&&d.law&&okW(d.w)):okW(u.w));
function lastSet(k){try{localStorage.setItem('gravite-dernier',JSON.stringify({k,t:Date.now()}))}catch{}}
function lastGet(){try{const d=JSON.parse(localStorage.getItem('gravite-dernier')||'null');return d&&typeof d.k==='string'&&Number.isFinite(d.t)?d:null}catch{return null}}
function load1(u,n){if(!okU(u))throw Error('format');hist=[];past=[];tpl=null;setRev(false);resume(u);curU=n||null;touched=0;if(n)lastSet('u:'+n);scens(n?'u:'+n:null);if(!n)$('scn').selectedIndex=-1}
async function openU(n){const q=allU().find(q=>q.n===n);if(!q)return false;try{const u=q.far&&!q.old&&cloud?await getFar(n).catch(e=>{if(q.loc)return saves()[n];throw e}):saves()[n];load1(u,n);$('uni').close?.();toast('« '+n+' » est ouvert, en pause.');return true}catch{say('« '+n+' » n’a pas pu être relu.');scens(curU?'u:'+curU:sc&&sc.id);return false}}
function scens(v){const G1=[...new Set(SC.map(s=>s.g))],u=allU(),old=$('scn').value;$('scn').innerHTML=(u.length?`<optgroup label="Mes univers">${u.map(q=>`<option value="u:${esc(q.n)}">${esc(q.n)}</option>`).join('')}</optgroup>`:'')+G1.map(q=>`<optgroup label="${q}">${SC.filter(s=>s.g===q).map(s=>`<option value="${s.id}">${s.n}</option>`).join('')}</optgroup>`).join('');const k=v||old;if(k)$('scn').value=k;else $('scn').selectedIndex=-1}
const DT=new Intl.DateTimeFormat('fr-FR',{dateStyle:'medium',timeStyle:'short'});
function uniBtn(){$('usave').disabled=$('bsav').disabled=!!busyU;$('usave').textContent=busyU?'Enregistrement…':allU().some(q=>q.n===$('unom').value.trim())?'Remplacer':'Enregistrer'}
function uni(){if($('home').open)homeRender();$('bsav').title=curU?'Mettre à jour « '+curU+' » (Ctrl+S)':'Enregistrer cet univers (Ctrl+S)';if(!$('uni').open)return;const L=allU();let ses=null;try{const s=JSON.parse(localStorage.getItem(LAST)||'null');if(okU(s))ses=s}catch{}
 $('uwh').textContent=cloud?'Vos univers sont gardés sur votre compte : vous les retrouvez sur tous vos appareils. Vous seul les voyez.':wait1?'Connexion à votre compte…':'Vos univers sont gardés dans ce navigateur. Téléchargez un fichier pour les transporter.';
 $('ulist').innerHTML=L.map(q=>`<li data-n="${esc(q.n)}"${q.n===curU?' class="on"':''}>${okImg(q.img)?`<img alt="" src="${okImg(q.img)}">`:'<i></i>'}<div>${renam===q.n?`<input type="text" maxlength="60" aria-label="Nouveau nom" value="${esc(q.n)}">`:`<b>${esc(q.n)}${q.n===curU?'<em>ouvert</em>':''}</b>`}<small>${esc(q.d)}</small><small>${q.t?DT.format(q.t):'Version précédente du simulateur'}${cloud&&!q.far?', dans ce navigateur seulement':''}</small><span><button data-a="o">Ouvrir</button><button data-a="r">${renam===q.n?'Valider':'Renommer'}</button>${dl?'<button data-a="f">Télécharger</button>':''}<button data-a="d">Supprimer</button></span></div></li>`).join('')||'<li class="no">Aucun univers enregistré pour l’instant.</li>';
 $('uses').hidden=!ses;if(ses)$('usd').textContent=(ses.desc||descOf(ses))+(ses.when?', '+DT.format(ses.when):'');$('ufile').hidden=!dl;uniBtn();
 for(const li of $('ulist').querySelectorAll('li[data-n]')){const n=li.dataset.n,inp=li.querySelector('input');if(inp){inp.focus();inp.select();inp.onkeydown=e=>{if(e.key==='Enter')rename(n,inp.value);if(e.key==='Escape'){e.preventDefault();e.stopPropagation();renam=null;uni()}}}
  for(const b of li.querySelectorAll('button'))b.onclick=async()=>{const a=b.dataset.a;if(a==='o')openU(n);else if(a==='r'){if(inp)rename(n,inp.value);else{renam=n;uni()}}else if(a==='f'){const q=allU().find(q=>q.n===n);try{file(n,JSON.stringify(q.far&&!q.old?await getFar(n):saves()[n]))}catch{say('Ce fichier n’a pas pu être préparé.')}}
   else if(b.dataset.ok){try{await delFar(n);putLocal(s=>{delete s[n]});if(curU===n)curU=null;scens(sc&&!curU?sc.id:null);uni()}catch{say('La suppression a échoué.')}}else{b.dataset.ok=1;b.textContent='Confirmer la suppression';b.classList.add('warn');setTimeout(()=>{if(b.isConnected){delete b.dataset.ok;b.textContent='Supprimer';b.classList.remove('warn')}},4000)}}}}
async function rename(n,m){m=m.trim().slice(0,60);renam=null;if(!m||m===n){uni();return}if(allU().some(q=>q.n===m)){say('Ce nom est déjà pris.');uni();return}
 try{const f=far.get(n);if(f&&cloud){await cloud.db.doc(cloud.root+'/'+f.id).update({n:m});far.delete(n);far.set(m,{...f,n:m})}putLocal(s=>{if(s[n]){s[m]=s[n];delete s[n]}});if(curU===n)curU=m;scens(curU?'u:'+curU:null)}catch{say('Le nom n’a pas pu être changé.')}uni()}
async function file(n,t){try{await dl.save({filename:n.replace(/[^\p{L}\p{N} _.-]/gu,' ').replace(/\s+/g,' ').trim()+'.json',data:t});say('Fichier téléchargé.')}catch(e){const c=e&&e.code;if(c==='declined')return;say(c==='rate_limited'?'Une autre demande est en cours : réessayez dans un instant.':'Le téléchargement n’est pas possible ici : copiez plutôt le texte.')}}
const freeName=()=>{const d='Univers du '+new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long'}),L=allU();let n=d,i=2;while(L.some(q=>q.n===n))n=d+', '+i++;return n};
function openUni(f){renam=null;$('umsg').hidden=true;$('unom').value=curU||freeName();if(!$('uni').open)$('uni').showModal();uni();if(f){$('unom').focus();$('unom').select()}}
function quick(){if(curU&&allU().some(q=>q.n===curU))saveU(curU);else openUni(1)}
$('bsav').onclick=quick;$('buni').onclick=()=>openUni(0);$('uclose').onclick=()=>$('uni').close();$('uni').onclick=e=>{if(e.target===$('uni'))$('uni').close()};
$('unom').oninput=uniBtn;$('unom').onkeydown=e=>{if(e.key==='Enter')$('usave').click()};$('usave').onclick=async()=>{await saveU($('unom').value||freeName())};
$('ufile').onclick=()=>file(curU||$('unom').value.trim()||freeName(),JSON.stringify(pack()));
$('uopen').onclick=()=>$('uin').click();$('uin').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{load1(JSON.parse(await f.text()));$('uni').close();toast('Univers ouvert depuis le fichier. Enregistrez-le pour le garder.')}catch{say('Ce fichier n’est pas un univers de ce simulateur.')}};
$('usl').onclick=()=>{try{load1(JSON.parse(localStorage.getItem(LAST)));touched=1;$('uni').close();toast('Dernière session reprise, en pause.')}catch{say('La dernière session n’a pas pu être relue.')}};
$('ucopy').onclick=async()=>{const t=JSON.stringify(pack());$('utx').value=t;try{await navigator.clipboard.writeText(t);say('Univers copié.')}catch{$('utx').select();say('Copie automatique refusée : le texte est sélectionné, copiez-le au clavier.')}};
$('uload').onclick=()=>{try{load1(JSON.parse($('utx').value));$('uni').close();toast('Univers chargé. Enregistrez-le pour le garder.')}catch{say('Ce texte n’est pas un univers copié depuis ce simulateur.')}};
/* filet : la session en cours est gardée quand on quitte la page, si quelque chose a été modifié */
function keep(){if(!touched||!mv)return;try{const p=pack();p.when=Date.now();p.desc=descOf(p);localStorage.setItem(LAST,JSON.stringify(p))}catch{}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)keep()});addEventListener('pagehide',keep);setInterval(()=>{if(auto&&curU&&!busyU&&!document.hidden&&(playing||touched)&&!$('uni').open)saveU(curU,1);else keep()},60000);
$('uauto').checked=!!auto;$('uauto').onchange=e=>{auto=e.target.checked?1:0;try{localStorage.setItem('gravite-auto',auto)}catch{}};
/* compte : lecture unique, puis mises à jour */
async function link(){const c=window.claude;if(!c||!c.use){wait1=0;dl={save:async({filename,data})=>{const u=URL.createObjectURL(new Blob([data],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=filename;a.hidden=true;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),10000)}};uni();return}c.use('downloads').then(d=>{dl=d;uni()}).catch(()=>{});
 try{const[db,user]=await Promise.all([c.use('db'),c.use('user')]),id=db&&user&&await user.id();if(!id)throw 0;const root='data/users/'+id;
  db.collection(root).onSnapshot(s=>{if(!s.metadata.fromCache||!cloud){far=new Map();for(const q of s.docs){const m=q.data();if(m&&typeof m.n==='string'&&m.k>0&&typeof m.g==='string'){const o=far.get(m.n),e={...m,id:q.id,t:+m.t||0,d:String(m.d||''),dup:[]};if(!o)far.set(m.n,e);else if(e.t>o.t)far.set(m.n,{...e,dup:[...o.dup,o]});else o.dup.push(e)}}}
   if(!cloud){cloud={db,root};wait1=0}if(document.activeElement!==$('scn'))scens(curU?'u:'+curU:null);if(!renam)uni()},()=>{cloud=null;wait1=0;uni()});setTimeout(()=>{if(!cloud){wait1=0;uni()}},12000)}catch{wait1=0;uni()}}

/* ---------- accueil : dernier monde, mes mondes, mondes disponibles ---------- */
const firstS=t=>{const m=/^[\s\S]*?\.(?=\s|$)/.exec(t||'');return m?m[0]:(t||'')};
let homeBoot=0,homeScn=0;
function sessGet(){try{const s=JSON.parse(localStorage.getItem(LAST)||'null');return okU(s)?s:null}catch{return null}}
/* ce que « Continuer » ouvrira au lancement */
function bootPick(){const S=sessGet(),D=lastGet(),ok=D&&(D.k.startsWith('u:')?allU().some(q=>q.n===D.k.slice(2)):SC.some(s=>s.id===D.k));
 if(S&&(!ok||(S.when||0)>D.t))return{s:S,l:'Dernière session non enregistrée',t:S.when||0};
 if(ok){const n=D.k.startsWith('u:')?D.k.slice(2):SC.find(s=>s.id===D.k).n;return{k:D.k,l:n,t:D.t}}
 return null}
function homeRender(){const h=$('home');
 if(homeBoot){const p=bootPick();$('hcd').textContent=p?p.l+(p.t?', '+DT.format(p.t):''):'Système solaire aujourd’hui'}else $('hcd').textContent=curU||(sc&&sc.n)||'';
 const L=allU();$('hmine').innerHTML=L.map(q=>`<li data-n="${esc(q.n)}"${q.n===curU?' class="on"':''}><button>${okImg(q.img)?`<img alt="" src="${okImg(q.img)}">`:'<i></i>'}<div><b>${esc(q.n)}</b><small>${q.t?DT.format(q.t):'Version précédente du simulateur'}</small><small>${esc(q.d||'')}</small></div></button></li>`).join('')||'<li class="no">Aucun monde enregistré. Utilisez « Enregistrer » pour garder celui que vous explorez.</li>';
 if(!homeScn){homeScn=1;$('hscn').innerHTML=[...new Set(SC.map(s=>s.g))].map(g=>`<h3>${esc(g)}</h3><div class="grid">${SC.filter(s=>s.g===g).map(s=>`<button class="card" data-id="${esc(s.id)}" title="${esc(s.t)}"><b>${esc(s.n)}</b><span>${esc(firstS(s.t))}</span></button>`).join('')}</div>`).join('')}}
function homeOpen(atBoot){homeBoot=atBoot?1:0;homeRender();if(!$('home').open)$('home').showModal();$('hcont').focus()}
function homeClose(){if($('home').open)$('home').close()}
/* rend true si le monde voulu est ouvert (ou s'il n'y avait rien à rouvrir), false sinon */
async function cont(atBoot){if(!atBoot){homeClose();return true}
 const p=bootPick();if(!p){homeBoot=0;homeClose();return true}
 try{if(p.s){load1(p.s);touched=1}else if(p.k.startsWith('u:')){if(!await openU(p.k.slice(2)))return false}else open(p.k)}catch{toast('Ce monde n’a pas pu être ouvert.');return false}
 homeBoot=0;homeClose();return true}
$('hcont').onclick=()=>cont(homeBoot);
$('bhome').onclick=()=>homeOpen(false);
$('hmanage').onclick=()=>{homeClose();openUni(0)};
$('hnew').onclick=()=>{open('rien');homeClose();go('ajout')};
$('hscn').onclick=e=>{const b=e.target.closest&&e.target.closest('.card');if(!b)return;open(b.dataset.id);homeBoot=0;homeClose()};
$('hmine').onclick=async e=>{const li=e.target.closest&&e.target.closest('li[data-n]');if(!li||!e.target.closest('button'))return;if(await openU(li.dataset.n)){homeBoot=0;homeClose()}};
$('hskip').checked=(()=>{try{return localStorage.getItem('gravite-accueil-direct')==='1'}catch{return false}})();
$('hskip').onchange=e=>{try{localStorage.setItem('gravite-accueil-direct',e.target.checked?'1':'0')}catch{}};
$('home').addEventListener('close',()=>{homeBoot=0});
/* ---------- partage : le monde affiché voyage dans le lien (#m= compressé, #j= brut) ---------- */
const SITE='https://elurielos.github.io/simulateur-gravite/';
const b64u=u=>b64(u).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),unb64u=s=>un64(s.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((s.length+3)%4));
async function shareLink(){const[z,u]=await zip(JSON.stringify(pack())),h=location.host,base=/github\.io$|^localhost|^127\./.test(h)?location.origin+location.pathname:SITE;return base+'#'+(z?'m=':'j=')+b64u(u)}
async function shareU(){let url;try{url=await shareLink()}catch{say('Le lien n’a pas pu être préparé.');return}
 const big=url.length>60000?' Ce monde est très lourd : le lien est long et certaines messageries pourraient le couper.':'';
 if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{await navigator.share({title:'Simulateur de gravité',text:'Regarde le monde que j’ai créé :',url});if(big)say(big.trim());return}catch(e){if(e&&e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(url);say('Lien copié : collez-le dans WhatsApp ou un message.'+big)}catch{$('utx').value=url;$('utx').closest('details').open=true;$('utx').select();say('Copie automatique refusée : le lien est sélectionné, copiez-le au clavier.')}}
$('ushare').onclick=shareU;
/* au lancement : true si un monde partagé a été ouvert */
async function fromLink(){const m=/^#([mj])=([A-Za-z0-9_-]+)$/.exec(location.hash);if(!m)return false;
 try{const u=JSON.parse(await unzip(m[1]==='m',unb64u(m[2])));if(!okU(u))throw 0;load1(u);history.replaceState(null,'',location.pathname+location.search);toast('Monde partagé ouvert, en pause. Enregistrez-le pour le garder.');return true}catch{toast('Ce lien de partage est abîmé ou incomplet.');return false}}
