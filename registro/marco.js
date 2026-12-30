// Lo que comparten las cinco secciones: copia para abrir sin conexión, versión nueva y menú
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost")){
 for(const a of ["registro", "nutricion", "rutinas"])navigator.serviceWorker.register("../"+a+"/sw.js").catch(()=>{});
 // Se abre al instante la copia guardada. Si llegó una versión nueva recién abierta la app, se cambia a ella
 let habia=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(!habia){habia=true;return}const a=document.activeElement;if(performance.now()<20000&&!/^(INPUT|TEXTAREA|SELECT)$/.test(a&&a.tagName||"")&&!document.querySelector("dialog[open]")&&!window.OCUPADO)location.reload()})}
window.MENU={marca(k){for(const a of document.querySelectorAll("#menu a"))a.dataset.m===k?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current")}};
// Al cerrar el teclado, Safari puede dejar la página corrida
document.addEventListener("focusout",()=>setTimeout(()=>{if(!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName))scrollTo(0,0)},80));
