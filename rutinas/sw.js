// La página se pide a la red, pero si tarda más de 3 segundos o no hay conexión se abre la copia guardada.
const COPIA='rutinas-62b2cddf6a';
const ARCHIVOS=["./", "web.js?v=62b2cddf6a", "enlace.js?v=62b2cddf6a", "nube.js?v=62b2cddf6a", "cargas.js?v=62b2cddf6a", "ejercicios.js?v=62b2cddf6a", "logica.js?v=62b2cddf6a", "figuras.js?v=62b2cddf6a", "imagenes.js?v=62b2cddf6a", "cuerpo.js?v=62b2cddf6a", "app.js?v=62b2cddf6a", "manifest.webmanifest", "icono-180.png", "icono-192.png"];
self.addEventListener('install',ev=>{self.skipWaiting();ev.waitUntil(caches.open(COPIA).then(c=>c.addAll(ARCHIVOS.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',ev=>ev.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('rutinas-')&&k!==COPIA).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const guardado=r=>caches.open(COPIA).then(c=>c.match(r));
self.addEventListener('fetch',ev=>{
 const url=new URL(ev.request.url);
 if(ev.request.method!=='GET'||url.origin!==location.origin)return;
 if(url.pathname.includes('/img/')){ev.respondWith(caches.open('fotos-rutinas').then(c=>c.match(url.href).then(r=>r||fetch(url.href).then(f=>{if(f.ok)c.put(url.href,f.clone());return f}))).catch(()=>Response.error()));return}
 if(ev.request.mode!=='navigate'){ev.respondWith(guardado(ev.request).then(r=>r||fetch(ev.request)).catch(()=>Response.error()));return}
 const red=fetch(url.href,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r}),lento=new Promise((s,n)=>setTimeout(n,3000));
 ev.respondWith(Promise.race([red,lento]).catch(()=>guardado('./').then(r=>r||red)).catch(()=>Response.error()));
});
