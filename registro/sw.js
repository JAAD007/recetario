// Abre al instante la copia guardada, con o sin conexión. El navegador busca una versión nueva cada vez que entras.
const COPIA='registro-25bdeffdfd';
const ARCHIVOS=["./", "marco.js?v=25bdeffdfd", "almacen.js?v=25bdeffdfd", "enlace.js?v=25bdeffdfd", "nube.js?v=25bdeffdfd", "ejercicios.js?v=25bdeffdfd", "logic.js?v=25bdeffdfd", "plan.js?v=25bdeffdfd", "respaldo.js?v=25bdeffdfd", "app.js?v=25bdeffdfd", "conecta.js?v=25bdeffdfd", "manifest.webmanifest", "icono-180.png", "icono-192.png", "letra.woff2"];
self.addEventListener('install',ev=>{self.skipWaiting();ev.waitUntil(caches.open(COPIA).then(c=>c.addAll(ARCHIVOS.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',ev=>ev.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('registro-')&&k!==COPIA).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const guardado=r=>caches.open(COPIA).then(c=>c.match(r));
self.addEventListener('fetch',ev=>{
 const url=new URL(ev.request.url);
 if(ev.request.method!=='GET'||url.origin!==location.origin)return;
 if(ev.request.mode!=='navigate'){ev.respondWith(guardado(ev.request).then(r=>r||fetch(ev.request)).catch(()=>Response.error()));return}
 ev.respondWith(guardado('./').then(r=>r||fetch(ev.request)).catch(()=>Response.error()));
});
