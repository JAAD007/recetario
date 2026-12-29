// Primero la red, para mostrar siempre la última versión. Si no hay conexión, usa la copia guardada.
const COPIA='recetario-80fa5acbdc';
const ARCHIVOS=['./','manifest.webmanifest','icono-180.png','icono-192.png','icono-512.png','nube.js?v=80fa5acbdc','barlow-400.woff2','barlow-500.woff2','barlow-600.woff2','barlow-condensed-600.woff2','barlow-condensed-700.woff2'];
self.addEventListener('install',ev=>{self.skipWaiting();ev.waitUntil(caches.open(COPIA).then(c=>c.addAll(ARCHIVOS)))});
self.addEventListener('activate',ev=>ev.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('recetario-')&&k!==COPIA).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',ev=>{
 const url=new URL(ev.request.url);
 if(ev.request.method!=='GET'||url.origin!==location.origin||/\/(rutinas|nutricion|registro)\//.test(url.pathname))return;
 ev.respondWith(fetch(ev.request.mode==='navigate'?url.href:ev.request,{cache:'no-cache'}).then(r=>{
  if(r.ok){const copia=r.clone();ev.waitUntil(caches.open(COPIA).then(c=>c.put(ev.request.mode==='navigate'?'./':ev.request,copia)))}
  return r;
 }).catch(()=>caches.match(ev.request.mode==='navigate'?'./':ev.request).then(r=>r||Response.error())));
});
