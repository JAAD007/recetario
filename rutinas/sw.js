// Abre al instante la copia guardada, con o sin conexión. El navegador busca una versión nueva cada vez que entras.
const COPIA='rutinas-01cfc10fb8';
const ARCHIVOS=["./", "marco.js?v=01cfc10fb8", "enlace.js?v=01cfc10fb8", "nube.js?v=01cfc10fb8", "cargas.js?v=01cfc10fb8", "ejercicios.js?v=01cfc10fb8", "logica.js?v=01cfc10fb8", "figuras.js?v=01cfc10fb8", "imagenes.js?v=01cfc10fb8", "cuerpo.js?v=01cfc10fb8", "app.js?v=01cfc10fb8", "manifest.webmanifest", "icono-180.png", "icono-192.png", "letra.woff2"];
self.addEventListener('install',ev=>{self.skipWaiting();ev.waitUntil(caches.open(COPIA).then(c=>c.addAll(ARCHIVOS.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',ev=>ev.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('rutinas-')&&k!==COPIA).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const guardado=r=>caches.open(COPIA).then(c=>c.match(r));
self.addEventListener('fetch',ev=>{
 const url=new URL(ev.request.url);
 if(ev.request.method!=='GET'||url.origin!==location.origin)return;
 if(url.pathname.includes('/img/')){ev.respondWith(caches.open('fotos-rutinas').then(c=>c.match(url.href).then(r=>r||fetch(url.href).then(f=>{if(f.ok)c.put(url.href,f.clone());return f}))).catch(()=>Response.error()));return}
 if(ev.request.mode!=='navigate'){ev.respondWith(guardado(ev.request).then(r=>r||fetch(ev.request)).catch(()=>Response.error()));return}
 ev.respondWith(guardado('./').then(r=>r||fetch(ev.request)).catch(()=>Response.error()));
});
