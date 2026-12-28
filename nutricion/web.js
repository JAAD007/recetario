window.NUTRICION_WEB=1;
// Pide que el navegador conserve los datos y guarda copia de las tres apps para abrir sin conexión.
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost"))for(const a of ["nutricion", "registro", "rutinas"])navigator.serviceWorker.register("../"+a+"/sw.js").catch(()=>{});
