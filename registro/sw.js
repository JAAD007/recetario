// Abre al instante la copia guardada, con o sin conexión. El navegador busca una versión nueva cada vez que entras.
const COPIA='registro-8c8c19ed9f';
const ARCHIVOS=["./", "marco.js?v=8c8c19ed9f", "almacen.js?v=8c8c19ed9f", "enlace.js?v=8c8c19ed9f", "nube.js?v=8c8c19ed9f", "ejercicios.js?v=8c8c19ed9f", "logic.js?v=8c8c19ed9f", "plan.js?v=8c8c19ed9f", "respaldo.js?v=8c8c19ed9f", "app.js?v=8c8c19ed9f", "conecta.js?v=8c8c19ed9f", "manifest.webmanifest", "mancuerna-180.png", "mancuerna-192.png", "letra.woff2"];
self.addEventListener('install',ev=>{self.skipWaiting();ev.waitUntil(caches.open(COPIA).then(c=>c.addAll(ARCHIVOS.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',ev=>ev.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('registro-')&&k!==COPIA).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const guardado=r=>caches.open(COPIA).then(c=>c.match(r));
self.addEventListener('fetch',ev=>{
 const url=new URL(ev.request.url);
 if(ev.request.method!=='GET'||url.origin!==location.origin)return;
 if(ev.request.mode!=='navigate'){ev.respondWith(guardado(ev.request).then(r=>r||fetch(ev.request)).catch(()=>Response.error()));return}
 ev.respondWith(guardado('./').then(r=>r||fetch(ev.request)).catch(()=>Response.error()));
});
