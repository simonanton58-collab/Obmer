const C='obmer-v15',CORE=['./','index.html','manifest.json'],EXTRA=['icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
self.oninstall=e=>e.waitUntil(caches.open(C).then(c=>c.addAll(CORE).then(()=>Promise.all(EXTRA.map(f=>c.add(f).catch(()=>{}))))).then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('obmer-')&&k!==C).map(k=>caches.delete(k)))).then(()=>clients.claim()));
self.onfetch=e=>{if(e.request.method!='GET')return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode=='navigate'?caches.match('index.html'):Response.error()))))};
