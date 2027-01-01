/* Versioned app shell: all required files must be cached before activation. */
const C='obmer-v29.9.2';
const CORE=['./','index.html','manifest.json','style.css','js/core.js','js/constraints.js','js/drafting.js','js/rooms.js','js/ceilings.js','js/project-tools.js','js/tools20.js','js/state.js','js/geometry.js','js/dimensions.js','js/export.js','js/doors.js','js/furniture-dimensions.js','js/wall-edges3.js','js/equipment.js','js/photo-links.js','js/print-album.js','js/work21.js','js/work22.js','js/work224.js','js/work230.js','js/work240.js','js/work250.js','js/work259.js','js/ac-basket.js','js/master270.js','js/master279.js','js/master289.js','js/master299.js','js/photo-markup.js','js/app.js','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
const urls=CORE.map(path=>new URL(path,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(urls.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('obmer-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
  const url=new URL(e.request.url);url.search='';url.hash='';
  if(e.request.mode==='navigate'&&(url.href===self.registration.scope||url.href===new URL('index.html',self.registration.scope).href)){
    e.respondWith(caches.open(C).then(async c=>(await c.match(new URL('index.html',self.registration.scope).href))||fetch(e.request)));return;
  }
  if(urls.includes(url.href))e.respondWith(caches.open(C).then(async c=>(await c.match(url.href))||fetch(e.request)));
});

