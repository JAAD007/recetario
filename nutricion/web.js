window.NUTRICION_WEB=1;
// Pide que el navegador no borre los datos y guarda una copia para abrir sin conexión.
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost"))navigator.serviceWorker.register("sw.js").catch(()=>{});
