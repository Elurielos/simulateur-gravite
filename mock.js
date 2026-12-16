/* imitation du stockage du compte, gardé côté test entre deux chargements */
(()=>{const subs=[];const freeze=o=>o&&JSON.parse(JSON.stringify(o));
 const snap=(id,d)=>({id,exists:d!==undefined,data:()=>freeze(d),metadata:{fromCache:false,hasPendingWrites:false}});
 const all=async()=>JSON.parse(await window.dbGet());
 const chk=p=>{const n=p.split('/').length;if(n%2)throw TypeError('document impair '+p);for(const s of p.split('/'))if(!/^[A-Za-z0-9_\-.~:@+]+$/.test(s))throw TypeError('segment '+s)};
 const push=async()=>{const a=await all();for(const s of subs){const n=s.root.split('/').length+1;s.f({docs:Object.keys(a).filter(k=>k.startsWith(s.root+'/')&&k.split('/').length===n).sort().map(k=>snap(k.split('/').pop(),a[k])),metadata:{fromCache:false}})}};
 const doc=p=>{chk(p);return{set:async d=>{const t=JSON.stringify(d);if(t.length>256*1024)throw{code:'invalid_argument'};if(window.__full)throw{code:'quota_exceeded'};await window.dbSet(p,t);await push()},update:async d=>{const a=await all();if(!a[p])throw{code:'invalid_argument'};await window.dbSet(p,JSON.stringify({...a[p],...d}));await push()},delete:async()=>{await window.dbSet(p,'');await push()},get:async()=>snap(p.split('/').pop(),(await all())[p])}};
 const db={doc,collection:root=>{if(root.split('/').length%2===0)throw TypeError('collection paire '+root);return{onSnapshot:(f)=>{subs.push({root,f});setTimeout(push,200);return()=>{}}}}};
 window.claude={use:async n=>n==='db'?db:n==='user'?{id:async()=>'moi_1'}:n==='downloads'?{save:async q=>{window.__file=q;return{status:'saved'}}}:null}})();
