const C='baustellenplan-v10',T='baustellenplan-tiles-v1',Z='baustellenplan-zeichen-v1';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png',
 './lib/leaflet.css','./lib/leaflet.js','./lib/jspdf.umd.min.js','./konten.js','./logo.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(SHELL.map(u=>c.add(new Request(u,{mode:'cors'})).catch(()=>{}))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==T&&x!==Z).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 if(/bayernwolke\.de|geoservices\.bayern\.de/.test(u.host)){ // Kacheln: Netz zuerst, sonst Zwischenspeicher (offline)
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(T).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request)));return}
 if(u.host==='upload.wikimedia.org'){ // Verkehrszeichen: einmal laden, dann aus dem Speicher
  e.respondWith(caches.open(Z).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(n=>{if(n.ok)c.put(e.request,n.clone());return n}))));return}
 if(/supabase\.co$/.test(u.host))return; // Anmeldung immer direkt
 if(u.origin===location.origin){ // App: Netz zuerst, damit Updates ankommen
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))));return}
 if(/fonts\.(googleapis|gstatic)\.com/.test(u.host))e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{const c=n.clone();caches.open(C).then(x=>x.put(e.request,c));return n})));
});
