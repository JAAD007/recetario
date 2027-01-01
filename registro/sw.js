// Abre al instante la copia guardada, con o sin conexión. El navegador busca una versión nueva cada vez que entras.
const COPIA='registro-97e87e003b';
const ARCHIVOS=["./", "marco.js?v=97e87e003b", "almacen.js?v=97e87e003b", "enlace.js?v=97e87e003b", "nube.js?v=97e87e003b", "ejercicios.js?v=97e87e003b", "logic.js?v=97e87e003b", "plan.js?v=97e87e003b", "respaldo.js?v=97e87e003b", "app.js?v=97e87e003b", "conecta.js?v=97e87e003b", "manifest.webmanifest", "mancuerna-180.png", "mancuerna-192.png", "letra.woff2"];
self.addEventListener('install',ev=>{self.skipWaiting();ev.waitUntil(caches.open(COPIA).then(c=>c.addAll(ARCHIVOS.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',ev=>ev.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('registro-')&&k!==COPIA).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const guardado=r=>caches.open(COPIA).then(c=>c.match(r));
self.addEventListener('fetch',ev=>{
 const url=new URL(ev.request.url);
 if(ev.request.method!=='GET'||url.origin!==location.origin)return;
 if(ev.request.mode!=='navigate'){ev.respondWith(guardado(ev.request).then(r=>r||fetch(ev.request)).catch(()=>Response.error()));return}
 ev.respondWith(guardado('./').then(r=>r||fetch(ev.request)).catch(()=>Response.error()));
});
