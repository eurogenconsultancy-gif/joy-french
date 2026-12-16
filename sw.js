// keeps the app usable offline: the page and lessons are cached on install, each lesson's audio the first time it plays
const C='joy-fr-v2',CORE=['./','index.html','l1.js','l2.js','l3.js','l4.js','l5.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png','logo.svg','favicon-32.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('joy-fr-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  const same=u.origin===location.origin,font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(!same&&!font)return;
  const net=()=>fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res});
  if(same&&(r.mode==='navigate'||/\.(html|js)$/.test(u.pathname)))e.respondWith(net().catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))));
  else e.respondWith(caches.match(r).then(m=>m||net()));
});
