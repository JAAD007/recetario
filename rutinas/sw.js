// Primero la red, para mostrar siempre la última versión. Si no hay conexión, usa la copia guardada.
const COPIA='rutinas-8d6ab8f5b7';
const ARCHIVOS=['./',...['web','app','ejercicios','logica','figuras','cuerpo'].map(f=>f+'.js?v=8d6ab8f5b7'),'manifest.webmanifest','icono-180.png','icono-192.png'];
self.addEventListener('install',ev=>{self.skipWaiting();ev.waitUntil(caches.open(COPIA).then(c=>c.addAll(ARCHIVOS.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',ev=>ev.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('rutinas-')&&k!==COPIA).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',ev=>{
 const url=new URL(ev.request.url),nav=ev.request.mode==='navigate';
 if(ev.request.method!=='GET'||url.origin!==location.origin)return;
 ev.respondWith(fetch(nav?url.href:ev.request,{cache:'no-cache'}).catch(()=>caches.open(COPIA).then(c=>c.match(nav?'./':ev.request)).then(r=>r||Response.error())));
});
