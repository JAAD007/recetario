// La página se pide a la red, pero si tarda más de 3 segundos o no hay conexión se abre la copia guardada.
const COPIA='registro-5e877991bb';
const ARCHIVOS=["./", "web.js?v=5e877991bb", "enlace.js?v=5e877991bb", "nube.js?v=5e877991bb", "logic.js?v=5e877991bb", "plan.js?v=5e877991bb", "respaldo.js?v=5e877991bb", "app.js?v=5e877991bb", "conecta.js?v=5e877991bb", "manifest.webmanifest", "icono-180.png", "icono-192.png", "barlow-400.woff2", "barlow-500.woff2", "barlow-600.woff2", "barlow-condensed-600.woff2", "barlow-condensed-700.woff2"];
self.addEventListener('install',ev=>{self.skipWaiting();ev.waitUntil(caches.open(COPIA).then(c=>c.addAll(ARCHIVOS.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',ev=>ev.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('registro-')&&k!==COPIA).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const guardado=r=>caches.open(COPIA).then(c=>c.match(r));
self.addEventListener('fetch',ev=>{
 const url=new URL(ev.request.url);
 if(ev.request.method!=='GET'||url.origin!==location.origin)return;
 if(ev.request.mode!=='navigate'){ev.respondWith(guardado(ev.request).then(r=>r||fetch(ev.request)).catch(()=>Response.error()));return}
 const red=fetch(url.href,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r}),lento=new Promise((s,n)=>setTimeout(n,3000));
 ev.respondWith(Promise.race([red,lento]).catch(()=>guardado('./').then(r=>r||red)).catch(()=>Response.error()));
});
