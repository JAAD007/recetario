// Guarda los datos de Registro en este navegador. Hace el papel de la base de datos que usa la versión de Claude.
window.REGISTRO_WEB=(()=>{const K="registro-jesus",sub=[],copia=x=>JSON.parse(JSON.stringify(x));
const lee=()=>{let t=null;try{t=localStorage.getItem(K)}catch{}if(!t)return{dias:{},sesiones:{},ajustes:{}};try{const o=JSON.parse(t);return{dias:o.dias||{},sesiones:o.sesiones||{},ajustes:o.ajustes||{}}}catch{try{localStorage.setItem(K+"-danado",t)}catch{}return{dias:{},sesiones:{},ajustes:{}}}};
const emite=()=>sub.forEach(f=>f()),col=c=>({docs:Object.entries(lee()[c]||{}).map(([id,d])=>({id,data:()=>d})),metadata:{fromCache:false}});
// Se vuelve a leer antes de escribir, para no borrar lo que guardó otra pestaña
const pon=(c,i,d)=>{const o=lee();o[c][i]=copia(d);const t=JSON.stringify(o);localStorage.setItem(K,t);if(localStorage.getItem(K)!==t)throw 0};
const db={collection:c=>({onSnapshot:f=>{const g=()=>f(col(c));sub.push(g);setTimeout(g,0)}}),doc:p=>{const[c,i]=p.split("/");return{set:async d=>{try{pon(c,i,d)}catch{throw{code:"quota_exceeded"}}setTimeout(emite,0)},onSnapshot:f=>{const g=()=>{const d=(lee()[c]||{})[i];f({exists:!!d,data:()=>d,metadata:{fromCache:false}})};sub.push(g);setTimeout(g,0)}}}};
addEventListener("storage",e=>{if(e.key===K||e.key===null)emite()});document.addEventListener("visibilitychange",()=>{if(!document.hidden)emite()});
window.claude={use:async n=>n==="db"?db:null};
const metas=()=>{try{const m=JSON.parse(localStorage.getItem("jesus-metas"));return["p","g","c"].every(k=>m[k]>0&&m[k]<1500)?{p:m.p,g:m.g,c:m.c}:null}catch{return null}};
// Días y minutos de cardio que escribiste en Nutrición
const plan=()=>{try{const d=JSON.parse(localStorage.getItem("nutricion-jesus")).S.d;return d.cd>0&&d.cm>0?{d:+d.cd,m:+d.cm}:null}catch{return null}};
// Tu peso meta, el que escribiste en Nutrición
const pesoMeta=()=>{try{const v=+JSON.parse(localStorage.getItem("nutricion-jesus")).S.m.pesoMeta;return v>=35&&v<=250?v:null}catch{return null}};
return{K,lee,metas,plan,pesoMeta,cargas:lee().ajustes.cargas||{}}})();
window.REGISTRO_EN_LINEA=1;
// Pide que el navegador conserve los datos y guarda copia de las tres apps para abrir sin conexión.
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost"))for(const a of ["registro", "nutricion", "rutinas"])navigator.serviceWorker.register("../"+a+"/sw.js").catch(()=>{});
// En pantalla completa no hay barra del navegador: este menú cambia entre las tres apps
if(navigator.standalone===true||matchMedia("(display-mode: standalone)").matches){const n=document.createElement("div");n.id="apps";n.setAttribute("role","navigation");n.setAttribute("aria-label","Mis apps");n.innerHTML='<style>#apps{flex:none;position:sticky;top:0;z-index:4;background:#14161a;padding:max(8px,env(safe-area-inset-top,0px)) 12px 8px}#apps>div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;max-width:680px;margin:auto;background:#0003;border-radius:12px;padding:3px}#apps a{display:grid;place-items:center;min-height:44px;border-radius:9px;color:#fff;text-decoration:none;font-size:15px;font-weight:600}#apps [aria-current]{background:#fff;color:#14161a}#apps a:focus-visible{outline:3px solid #fff;outline-offset:-3px}#apps+header{padding-top:10px!important}</style><div>'+[["registro", "Registro"], ["nutricion", "Nutrición"], ["rutinas", "Rutinas"]].map(([a,t])=>'<a href="../'+a+'/"'+(a==="registro"?' aria-current="page"':"")+">"+t+"</a>").join("")+"</div>";document.body.prepend(n)}
