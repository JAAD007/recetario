{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const DM=["dom","lun","mar","mié","jue","vie","sáb"],DL=["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"],ML=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"],MS=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const corta=f=>{const d=mk(f);return DM[d.getDay()]+" "+d.getDate()+" "+MS[d.getMonth()]};
const hoy=()=>iso(new Date()),n1=x=>x.toLocaleString("es-MX",{maximumFractionDigits:1});
const WEB=!!window.REGISTRO_WEB,METAS=WEB?{p:0,g:0,c:0}:{p:160,g:50,c:190};
// En la versión en línea las cargas de la rutina llegan con el respaldo, no con el código
if(WEB)for(const r of RUT)r.ej.forEach((e,i)=>{const c=REGISTRO_WEB.cargas[r.d+"_"+i];if(c)[e.w0,e.w1]=c});
const st={fecha:hoy(),dsel:0,ed:null,tab:"hoy",D:{},S:{},M:{...METAS},db:null,mcp:null,listo:false,falla:"",imp:[],msg:"",ver:{},mios:new Set(),auto:true};
const tecleando=()=>/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)&&document.activeElement.id!=="fecha";
const ses=()=>Object.values(st.S).filter(s=>!s.borrada);
const dir=x=>{const[c,i]=x.split("/");return c==="dias"?st.D:c==="sesiones"?st.S:null};

/* ---------- guardar: una escritura a la vez por documento ---------- */
const cola={};
function guarda(path,data){const o=dir(path),id=path.split("/")[1];if(WEB&&o)data={...data,sync:true};if(!st.env)st.msg="";if(o)o[id]=data;else st.M=data;
 if(o&&!data.sync){st.mios.add(path);programa(6000)}
 cola[path]=cola[path]||{};cola[path].d=data;vacia(path);cab()}
async function vacia(path){const q=cola[path];if(!st.db||q.on||!q.d)return;q.on=true;
 while(q.d){const d=q.d;q.d=null;try{await st.db.doc(path).set(d);st.falla=""}catch(e){if(!q.d)q.d=d;st.falla=e.code==="quota_exceeded"?"El almacenamiento está lleno.":"No se pudo guardar. Se reintenta con tu siguiente cambio.";break}}
 q.on=false;cab()}
const ocupado=path=>cola[path]&&(cola[path].on||cola[path].d);
const pend=()=>[Object.entries(st.D).filter(([,d])=>!d.sync),Object.entries(st.S).filter(([,s])=>!s.sync)];

/* ---------- semana, fecha y barra de envío ---------- */
const semana=()=>Array.from({length:7},(_,i)=>add(lunes(st.fecha),i)),entreno=f=>ses().find(s=>s.fecha===f&&s.ej.length);
function cab(){document.querySelector("main").inert=!st.listo;$("fecha").value=st.fecha;const x=mk(st.fecha);
 $("flab").textContent=st.tab==="prog"?"Tu progreso":(st.fecha===hoy()?"Hoy, "+DL[x.getDay()].toLowerCase():DL[x.getDay()])+" "+x.getDate()+" "+MS[x.getMonth()];
 $("dias").innerHTML=semana().map(f=>{const d=st.D[f]||{},A=d.peso!=null,B=kcalDe(d)!=null,C=!!entreno(f),K=(d.cardio||[]).length;return`<button data-dia="${f}" aria-pressed="${f===st.fecha}" aria-label="${corta(f)}. ${[A&&"peso",B&&"comida",C&&"entrenamiento",K&&"cardio"].filter(Boolean).join(", ")||"Sin registros"}">${DM[mk(f).getDay()]}<b>${mk(f).getDate()}</b><i><u class="${A?"a":""}"></u><u class="${B?"b":""}"></u><u class="${C?"c":""}"></u>${K?'<u class="d"></u>':""}</i></button>`}).join("");
 const[a,b]=pend(),n=a.length+b.length,resp=WEB&&st.listo?window.RESPALDO&&RESPALDO.toca(st.D,st.S):"";
 $("estado").textContent=st.msg||st.falla||(!st.listo?"Abriendo tus datos…":!st.db?"Aquí no se puede guardar. Abre el artefacto en claude.ai con tu cuenta.":n?[a.length&&a.length+(a.length>1?" días":" día"),b.length&&b.length+(b.length>1?" sesiones":" sesión")].filter(Boolean).join(" y ")+" por enviar":WEB?resp||"Guardado en este dispositivo":"Todo enviado");if($("respalda"))$("respalda").hidden=!resp||!!st.msg||!!st.falla;
 const solo=st.auto&&!!st.mcp;$("enviar").hidden=!n||!st.listo||!!st.env||solo;$("pie").hidden=st.listo&&!!st.db&&(!n||solo)&&!st.msg&&!st.falla&&!resp}
const guardada=f=>{const n=WEB&&ENLACE.elegida(f),r=n&&RUT.find(r=>r.n===n);return r?r.d:0},fijaRut=(f,d)=>{if(WEB&&RUT[d-1])ENLACE.elige(f,RUT[d-1].n)};
function dia(){if(st.dsel)return st.dsel;const g=guardada(st.fecha);if(g)return g;const s=ses().find(s=>s.fecha===st.fecha);return s?s.d:diaDe(st.fecha)}

/* ---------- peso, pasos y comida del día ---------- */
const CAMPOS=["peso","pasos","sueno","c","g","p"],MAC=["c","g","p"];
function metas(){const{p,g,c}=st.M;return{kcal:p*4+g*9+c*4,p,g,c}}
// Como en tu hoja de Excel: (meta × 7 − lo que llevas) ÷ los días que faltan. Si ya no faltan días, muestra lo que sobró o se pasó.
// Un día pasado sin comida anotada cuenta como meta cumplida, para no repartir su comida entre los días que siguen
// Una décima, con el mismo redondeo en toda la página (6.95 es 7.0)
const r1=v=>Math.round(Math.round(v*1e4)/1e3)/10;
const valor=(f,c)=>{const d=st.D[f]||{};return c==="kcal"?kcalDe(d):d[c]},metaDe=c=>(c==="pasos"?st.M.pasos:metas()[c])||0;
function quedan(fin){const F=semana(),h=hoy(),x=fin||(st.fecha<h?st.fecha:h),R={dia:F.filter(f=>f<=x).length};for(const c of[...MAC,"kcal","pasos"])R[c]=(c==="pasos"?restaPasos:restaSemana)(F,x,h,f=>valor(f,c),metaDe(c));
 // Si compensar pide comer muy poco, no se sugiere: se queda tu meta de siempre
 const K=R.kcal;R.sin=K.sin;R.bajo=K.t>0&&K.faltan>0&&K.r/K.faltan<Math.min(PISO,metas().kcal);return R}
// Nunca sugiere menos de 1,500 kcal para compensar: en ese caso muestra tu meta de siempre
const PISO=1500;
// Promedio de calorías y de los tres macros, para los encabezados
const promTxt=(k,c,g,p)=>`${n1(k)} kcal prom.<small>C ${c??"–"} · G ${g??"–"} · P ${p??"–"} g</small>`;
function pintaQuedan(){const R=quedan(),bajo=R.bajo,dl=f=>DL[mk(f).getDay()].toLowerCase(),fut=R.dia===0,K=R.kcal,m=metas(st.fecha).kcal;$("q-h").textContent=st.fecha===hoy()?"Hoy":"Ese día";$("q-t").textContent=bajo?"Tu meta al día":K.faltan?"Restantes al día":"Cierre de la semana";
 for(const c of[...MAC,"kcal"]){const x=R[c],q=$("q-"+c),b=$("b-"+c),mas=x.r<0,u=c==="kcal"?"kcal":"g";q.classList.toggle("mas",mas&&!bajo);b.classList.toggle("mas",mas);
  q.innerHTML=!x.t?"–":bajo?`${n1(metas(st.fecha)[c])}<small>${u}</small>`:mas?`${n1(-x.r)}<small>${u} de más</small>`:x.faltan?`${n1(x.dia)}<small>${u}</small>`:`${n1(x.r)}<small>${x.r?u+" de menos":u}</small>`;$("a-"+c).innerHTML=x.prom==null?"–":`${n1(x.prom)}<small>${u}</small>`;
  b.style.setProperty("--v",x.t?Math.min(100,x.u/x.t*100)+"%":"0%");b.style.setProperty("--d",Math.min(100,R.dia/7*100)+"%")}
 const L=R.sin.map(dl),lista=L.length>1?L.slice(0,-1).join(", ")+" y "+L.at(-1):L[0]||"",tot=c=>n1(Math.max(0,R[c].r));
 $("q-n").textContent=!K.t?"Completa tu plan en Nutrición para ver cuánto te queda de la semana.":fut?"Esta semana todavía no empieza: es tu meta de cada día.":(bajo?`Vas muy arriba de tus calorías de la semana. Para compensar tendrías que comer menos de ${n1(PISO)} kcal al día, y eso no conviene. Vuelve a tu meta diaria.`:K.faltan?`Restantes: lo que toca en cada uno de los ${K.faltan===1?"1 día que falta":K.faltan+" días que faltan"}. En total quedan ${tot("c")} g de carbos, ${tot("g")} g de grasa, ${tot("p")} g de proteína y ${tot("kcal")} kcal.`.replace("cada uno de los 1 día","el día"):"Ya no faltan días en esta semana.")+(L.length?` Sin comida anotada: ${lista}. ${L.length>1?"Los cuento":"Lo cuento"} como meta cumplida.`:"")+(!bajo&&K.faltan&&K.dia<m*.9?" Vas arriba de tu meta. No lo recortes de golpe: vuelve a tu meta diaria.":"")}
// Pasos: lo que falta ese día y lo que toca por día para cerrar la semana en tu meta
function pintaPasos(){const M=metaDe("pasos"),v=valor(st.fecha,"pasos"),h=hoy(),es=st.fecha===h,q=$("q-pasos"),x=quedan().pasos,d=v==null?null:M-v;q.hidden=!M||st.fecha>h;if(q.hidden)return"";
 const a=d==null?(es?`Tu meta de hoy: ${n1(M)} pasos.`:"Sin pasos ese día."):d>0?`${es?"Te faltan":"Ese día faltaron"} ${n1(d)} pasos.`:`Meta cumplida${d<0?`, con ${n1(-d)} de más`:""}.`,s=x.r<0?`En la semana llevas ${n1(-x.r)} de más.`:!x.faltan?(x.r?`La semana cierra ${n1(x.r)} abajo de tu meta.`:"La semana cierra justo en tu meta."):x.dia>M*1.5?`En la semana vas muy abajo. No los recuperes de golpe: vuelve a tu meta diaria.`:`Para cerrar la semana en tu meta: ${n1(x.dia)} ${x.abierto?(x.faltan===1?"en total hoy":`al día en ${x.faltan} días, contando hoy`):x.faltan===1?"el día que falta":`en cada uno de los ${x.faltan} días que faltan`}.`;
 q.innerHTML=`<b>${a}</b> ${s}`;return d==null?"":d>0?`${es?"Faltan":"Faltaron"} ${n1(d)} pasos`:"Meta de pasos cumplida"}
function pintaDia(){const d=st.D[st.fecha]||{},m=metas(st.fecha),k=kcalDe(d);
 for(const c of CAMPOS)if(document.activeElement!==$("d-"+c))$("d-"+c).value=d[c]??"";
 for(const c of MAC)$("u-"+c).textContent=m[c]?"de "+m[c]+" g":"g";
 $("u-pasos").textContent=st.M.pasos?"de "+n1(st.M.pasos):"";
 $("u-sueno").textContent=d.sueno==null?"horas":Math.floor(Math.round(d.sueno*60)/60)+" h "+Math.round(d.sueno*60)%60+" m";
 $("kcal").textContent=k==null?"–":n1(k);$("u-kcal").textContent=m.kcal?"de "+n1(m.kcal):"kcal";pintaQuedan();
 const f=[d.peso==null&&"peso",d.pasos==null&&"pasos",d.sueno==null&&"sueño"].filter(Boolean),n=MAC.filter(c=>d[c]!=null).length;
 const la=!f.length,lb=n===3,va=st.ver.a??!la,vb=st.ver.b??!lb;
 const tp=pintaPasos();$("e-a").innerHTML=(la?(va?"✓ Listo":"✓ "+n1(d.peso)+" kg · "+n1(d.pasos)+" · "+n1(d.sueno)+" h"):f.length===3?"Falta":f.length===2?"Faltan 2":"Falta "+f[0])+(tp&&!va?`<small>${tp}</small>`:"");
 {// El encabezado de Comida compara tu promedio de la semana con tu meta
  const Q=quedan(),B=[["kcal","kcal"],["c","Carbos"],["g","Grasa"],["p","Proteína"]],u=c=>c==="kcal"?"":" g",z=(x,c)=>x?n1(x)+u(c):"–",fila=(t,g,k)=>`<b class="${k}">${t}</b>`+B.map(([c])=>`<u class="${k}">${g(c)}</u>`).join("");
  $("e-b").textContent=lb?"✓ Listo":st.fecha>hoy()?"":n?n+" de 3":"Falta";$("bt").innerHTML="<i></i>"+B.map(x=>`<i>${x[1]}</i>`).join("")+fila("Promedio",c=>Q[c].prom==null?"–":n1(Q[c].prom)+u(c),"")+fila("Meta",c=>z(m[c],c),"mm");
  $("bt-t").textContent=". Promedio de la semana: "+(Q.kcal.prom==null?"sin datos":B.map(([c,t])=>`${t} ${Q[c].prom??"sin datos"}`).join(", "))+". Meta: "+(m.kcal?B.map(([c,t])=>`${t} ${m[c]}`).join(", "):"sin definir")+"."}
 for(const[q,v]of[["a",va],["b",vb],["c",st.ver.c??true],["d",!!st.ver.d]]){$("s-"+q).hidden=!v;$("h-"+q).setAttribute("aria-expanded",v)}
 pintaCardio(); $("puente").hidden=Object.values(st.D).some(d=>d.auto&&d.auto.de&&d.auto.via!=="pega")}
// Un dato que no se entiende o es imposible no se guarda ni borra el anterior
const NOMC={peso:"peso",pasos:"pasos",sueno:"sueño",c:"carbos",g:"grasa",p:"proteína"},malo=(c,k,t)=>{const[a,b]=LIMITE[k];aviso(`No guardé «${t.trim().slice(0,12)}» en ${c}. Escribe un número de ${n1(a)} a ${n1(b)}.`)};
function gDia(){const f=st.fecha,a=st.D[f]||{},v={...a,sync:false};for(const c of CAMPOS){const x=leeCampo(c,$("d-"+c).value);if(Number.isNaN(x))continue;if(x!=null)v[c]=x;else delete v[c]}
 if(CAMPOS.every(c=>(a[c]??null)===(v[c]??null)))return;if(MAC.some(c=>(a[c]??null)!==(v[c]??null)))delete v.kcal;guarda("dias/"+f,v);pintaDia()}

/* ---------- cardio ---------- */
const cardioDe=f=>(st.D[f]||{}).cardio||[],minC=L=>L.reduce((a,c)=>a+c.m,0),semC=()=>semana().flatMap(cardioDe),sesC=n=>n+(n===1?" sesión":" sesiones");
function pintaCardio(){const L=cardioDe(st.fecha),W=semC(),P=WEB&&REGISTRO_WEB.plan();$("e-d").innerHTML=(L.length?"✓ ":"")+(P?`${W.length} de ${P.d} esta semana`:W.length?sesC(W.length)+" esta semana":"Sin cardio")+(L.length?`<small>${st.fecha===hoy()?"Hoy":"Ese día"}, ${minC(L)} min</small>`:"");
 $("k-l").innerHTML=L.map((c,i)=>`<div class="kc"><b>${esc(c.t)}</b><span class="num">${c.m} min</span><button data-kx="${i}" aria-label="Borrar ${esc(c.t)}, ${c.m} minutos"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13M10 11v5.500M14 11v5.500"/></svg></button>${c.de==="atajo"?"<small>Del Apple Watch</small>":""}</div>`).join("");
 $("k-s").innerHTML=`<b>Esta semana:</b> ${W.length?sesC(W.length)+", "+minC(W)+" min":"todavía nada"}.${P?` Tu plan es de ${sesC(P.d)} de ${P.m} min.`:""}`}
$("k-l").addEventListener("click",e=>{const b=e.target.closest("[data-kx]");if(!b)return;const f=st.fecha,L=cardioDe(f).filter((_,i)=>i!==+b.dataset.kx),v={...st.D[f],sync:false};if(L.length)v.cardio=L;else delete v.cardio;guarda("dias/"+f,v);pintaDia()});
$("k-f").addEventListener("submit",e=>{e.preventDefault();const m=duraC($("k-m").value);if(!m){$("k-e").hidden=false;return}$("k-e").hidden=true;suelta();const f=st.fecha;guarda("dias/"+f,{...st.D[f],cardio:[...cardioDe(f),{t:$("k-t").value,m,de:"mano"}],sync:false});$("k-m").value="";$("k-m").blur();pintaDia()});

/* ---------- tabla de la semana, solo lectura ---------- */
function pintaSemana(){const F=semana(),K=["c","g","p","kcal"],h=hoy(),V=valor,pr=c=>{const v=F.map(f=>V(f,c)).filter(x=>x!=null);return v.length?v.reduce((a,b)=>+a+ +b)/v.length:null},m=metas(),P=pr("peso"),Q=promPasos(F.map(f=>[f,V(f,"pasos")]),h),Z=pr("sueno"),R=quedan(F[6]<h?F[6]:h);
 // La resta usa el mismo cálculo que Comida y Cuerpo. Solo en la semana en curso, mientras falten días
 const X=F[0]<=h&&F[6]>=h?["pasos",...K].map(c=>{const x=R[c];return!x.t||!x.faltan?"":c==="pasos"?Math.max(0,x.dia):R.bajo?m[c]:x.r<0?"−"+-x.r:x.dia}):[],hay=X.some(x=>x!==""),men=X.some(x=>/^−/.test(x)),red=c=>{const v=pr(c);return v==null?"":Math.round(v)};
 const L=(t,a,k="")=>`<div class="${k}"><b>${t}</b>${a.map(x=>`<span>${x??""}</span>`).join("")}</div>`;
 $("tabla").innerHTML=L("",["Peso","Pasos","Sueño","Carb","Grasa","Prot","kcal"])+F.map(f=>L(DM[mk(f).getDay()]+" "+mk(f).getDate(),["peso","pasos","sueno",...K].map(c=>c==="sueno"&&V(f,c)!=null?V(f,c).toFixed(1):V(f,c)))).join("")+L("Prom.",[P&&r1(P).toFixed(1),Q?Math.round(Q.v):"",Z!=null?r1(Z).toFixed(1):"",...K.map(red)],"m")+L("Meta",["",st.M.pasos||"","",...K.map(c=>m[c]||"")])+(hay?L("Resta",["",X[0],"",...X.slice(1)]):"");
 $("nota").hidden=!hay;$("nota").textContent="Resta: lo que toca en cada día que falta para cerrar la semana en tu meta."+(R.sin.length||R.pasos.t&&R.pasos.sin.length?" Un día pasado sin datos cuenta como meta cumplida.":"")+(R.pasos.t&&X[0]!==""&&R.pasos.abierto?" En pasos, hoy también cuenta como día que falta.":"")+(Q&&Q.n&&F.includes(h)&&V(h,"pasos")!=null?" El promedio de pasos no incluye hoy, porque el día sigue en curso.":"")+(R.bajo?" En comida va tu meta de siempre, porque compensar pediría menos de 1,500 kcal.":"")+(men?" Con signo menos: lo que ya te pasaste.":"");$("p-sem").textContent=corta(F[0]).slice(4)+" a "+corta(F[6]).slice(4)}

/* ---------- Salud: los datos llegan en la dirección que abre el Atajo ---------- */
const PRE=(WEB?location.origin+location.pathname:"")+"#salud-";
function salud(pegado){if(!st.db||!st.listo)return;const pega=typeof pegado==="string",h=pega?pegado.trim():location.hash;if(/salud7-/i.test(h))return saludSemana(h,pega);const R=leeSalud(h,hoy());
 if(!R){if(/salud/i.test(h)||pega&&h)aviso("Llegó un texto de Salud, pero no lo pude leer: "+h.slice(-90));return}
 if(WEB){for(const f in R.otros)if(f<ENLACE.inicio)delete R.otros[f];if(R.f<ENLACE.inicio){if(!pega)limpiaLiga();return aviso("Ese día es anterior al inicio de tu registro. No lo guardé.")}}
 suelta();const a=st.D[R.f]||{};if(!pega&&Object.values(st.D).some(d=>d.auto&&d.auto.de===huella(h))){if(WEB){limpiaLiga();aviso("Esos datos ya estaban guardados.",4000)}return}llena(R.f,R.v,h,pega,R.cardio);for(const f in R.otros)llena(f,{},null,pega,R.otros[f]);if(!pega)limpiaLiga();st.fecha=R.f;st.dsel=0;st.ed=null;st.tab="hoy";cierra();pinta();const y=Object.keys(R.v),com=y.some(c=>MAC.includes(c)||c==="kcal"),si=[y.includes("peso")&&"peso",y.includes("pasos")&&"pasos",y.includes("sueno")&&"sueño",com&&"comida",(R.cardio&&R.cardio.length||Object.keys(R.otros).length)&&"cardio"].filter(Boolean),no=[!y.includes("pasos")&&"pasos",!y.includes("sueno")&&(R.n.x>0?"sueño (Salud tiene registros, pero ninguno de tiempo dormido)":"sueño"),!com&&(R.n.y==null?"comida":R.n.y>0?"comida de hoy (sí hay de otros días)":"comida (Salud no tiene proteína en 7 días)")].filter(Boolean);
 aviso("Salud: "+(si.length===1&&si[0]!=="pasos"?"llegó ":"llegaron ")+si.join(", ")+(no.length?". Sin datos: "+no.join(", "):""))}
// Una corrida actualiza los últimos 7 días. Lo que escribiste a mano no se toca
function saludSemana(h,pega){const D=leeSemana(h,hoy(),WEB?ENLACE.inicio:""),H=hoy();if(!D)return aviso("Llegó un texto de Salud, pero no lo pude leer. Corre el atajo otra vez.");
 suelta();if(!pega&&Object.values(st.D).some(d=>d.auto&&d.auto.de===huella(h))){limpiaLiga();return aviso("Esos datos ya estaban guardados.",4000)}
 const cam=Object.keys(D).sort().filter(f=>llena(f,D[f].v,null,pega,D[f].cardio));llena(H,{},h,pega);if(!pega)limpiaLiga();st.fecha=H;st.dsel=0;st.ed=null;st.tab="hoy";cierra();pinta();
 const v=(D[H]||{v:{}}).v,no=[v.peso==null&&"peso",v.pasos==null&&"pasos",v.sueno==null&&"sueño",!MAC.some(c=>v[c]!=null)&&"comida"].filter(Boolean),n=cam.map(f=>f===H?"hoy":f===add(H,-1)?"ayer":DL[mk(f).getDay()].toLowerCase()+" "+mk(f).getDate()),y=n.length>1?n.slice(0,-1).join(", ")+" y "+n.at(-1):n[0];
 aviso((y?"Salud: actualicé "+y+".":"Salud: todo estaba al día.")+(no.length?" Hoy sin datos: "+no.join(", ")+".":""))}
const limpiaLiga=()=>{if(WEB)history.replaceState(null,"",location.pathname)};
addEventListener("hashchange",()=>salud());
$("pega-s").addEventListener("input",e=>{clearTimeout(st.tp);st.tp=setTimeout(()=>{const t=e.target.value;if(!t.trim())return;e.target.value="";e.target.blur();salud(t)},250)});
// Solo llena lo vacío o lo que ya venía de Salud; nunca pisa lo que escribiste.
function llena(f,V,de,pega,K){const a=st.D[f]||{},v={...a,auto:{...a.auto},sync:false};let n=0;if(de){v.auto.de=huella(de);v.auto.via=pega?"pega":"liga"}
 for(const c in V)if((a[c]==null||(a.auto&&a.auto[c]===a[c]))&&a[c]!==V[c]){v[c]=v.auto[c]=V[c];n++}
 if(K&&K.length){v.cardio=uneCardio(a.cardio,K);if(JSON.stringify(v.cardio)!==JSON.stringify(a.cardio))n++}
 if(n||de)guarda("dias/"+f,v);return n}

/* ---------- sesión del día ---------- */
const carga=w=>w===0?"peso corporal":w==null?"carga por encontrar":n1(w)+" lb";
const series=x=>x.sets.map(z=>(z.w?n1(z.w)+"×":"")+z.r).join(", ");
const idSes=()=>st.fecha+"_"+dia();
function proxima(d,desde){let f=desde<ARRANQUE?ARRANQUE:desde;for(let i=0;i<8;i++,f=add(f,1))if(d?diaDe(f)===d:diaDe(f))return f}
const deSes=()=>{const s=st.S[idSes()];return s&&!s.borrada?s:null},deEj=(s,e)=>s&&s.ej.find(y=>norm(y.s)===norm(e.s));
const cabEj=(e,i,p,x)=>`<button class="ck" data-ok="${i}" aria-pressed="${!!x}" aria-label="${esc(e.s)}: ${x?"hecho, abrir":"marcar como hecho"}">✓</button><button class="nom" data-ed="${i}" aria-expanded="${st.ed===i}"><b>${esc(e.s)}</b>${x?series(x)+(x.rir!=null?" · RIR "+x.rir:""):p.n+" × "+p.r+" · "+carga(p.w)+" · RIR "+p.rir}</button>`;
function pintaSes(){const d=dia(),box=$("ses");const hz=hechas(st.fecha),op=(d?"":`<option value="0">${st.fecha<ARRANQUE?"Sin rutina":"Descanso"}</option>`)+RUT.map(r=>`<option value="${r.d}">${r.n}${hz.has(r.d)?" ✓ hecha":r.d===diaDe(st.fecha)&&r.d!==d?" (la de este día)":""}</option>`).join("");
 // La lista no se vuelve a armar si no cambió: hacerlo mientras está abierta la cerraba
 if(st.op!==op)$("cual").innerHTML=st.op=op;if($("cual").value!==String(d))$("cual").value=String(d);avisaRut(d,hz);
 if(!d){const f=proxima(0,st.fecha);$("n-ej").hidden=true;$("e-c").innerHTML=st.fecha<ARRANQUE?"Empiezas el 28":fuerzaTxt()+"<small>Descanso</small>";$("pista").hidden=true;box.innerHTML=`<p class="mut" style="margin-top:8px">Sigue ${RUT[diaDe(f)-1].n}, ${corta(f)}. Si entrenas este día, elige la rutina arriba.</p>`;return}
 const r=RUT[d-1],s=deSes(),S=ses(),extra=s?s.ej.filter(x=>!r.ej.some(e=>norm(e.s)===norm(x.s))):[];
 box.innerHTML=r.ej.map((e,i)=>{const p=plan(e,st.fecha,S),x=deEj(s,e);let ed="";
  if(st.ed===i){const u=ultima(S,e,st.fecha),n=Math.max(p.n,x?x.sets.length:0);
   ed=`<div class="ed"><small>${x?`Plan: ${p.n} × ${p.r} · ${carga(p.w)} · RIR ${p.rir}. `:""}Descanso ${e.desc>=120?n1(e.desc/60)+" min":e.desc+" s"}. ${st.fecha<NORMAL?"":esc(p.por)+". "}${u?"Última vez, "+corta(u.fecha)+": "+series(u)+".":""}</small><div class="set cabs"><span></span><span>Peso (lb)</span><span></span><span>Reps</span></div><div class="sets">${Array.from({length:n},(_,k)=>filaSet(i,k,p,x&&x.sets[k])).join("")}</div>
   <div class="acc"><label>RIR final<input inputmode="numeric" id="rir-${i}" value="${x&&x.rir!=null?x.rir:""}"></label><button data-mas="${i}"${n>=4?" hidden":""}>Otra serie</button>${x?`<button data-quita="${i}">Quitar</button>`:""}</div></div>`}
  return`<div class="ej" data-i="${i}">${cabEj(e,i,p,x)}${ed}</div>`}).join("")+(extra.length?`<p class="aviso">También guardado: ${extra.map(x=>esc(x.s)+" ("+series(x)+")").join("; ")}. ${WEB?"No está en la rutina de este día.":"No está en la rutina, así que no va al documento."}</p>`:"");cuenta()}
const cuenta=()=>{const r=RUT[dia()-1],s=deSes();const n=r.ej.filter(e=>deEj(s,e)).length,t=r.ej.length;$("e-c").innerHTML=(n===t?"✓ ":"")+fuerzaTxt()+`<small>${st.fecha===hoy()?"Hoy: ":""}${r.n}</small>`;$("n-ej").hidden=false;$("n-ej").textContent=`${r.n}: ${n} de ${t} ejercicios hechos`;$("pista").hidden=n>0};
// Rutinas ya hechas en la semana, con su fecha
const hechas=f=>new Map(ses().filter(s=>lunes(s.fecha)===lunes(f)&&s.ej.length).map(s=>[s.d,s.fecha]));
function avisaRut(d,hz){const q=$("otra-r"),c=diaDe(st.fecha),y=L=>L.length>1?L.slice(0,-1).join(", ")+" y "+L.at(-1):L[0],u=d&&hz.get(d),fal=RUT.filter(r=>!hz.has(r.d)).map(r=>r.n);let t="";
 if(u&&u!==st.fecha)t=`Ya hiciste ${RUT[d-1].n} el ${corta(u)}.${fal.length?` Esta semana te ${fal.length>1?"faltan":"falta"} ${y(fal)}.`:""}`;else if(d&&c&&d!==c&&!hz.has(c))t=`Cambiaste ${RUT[c-1].n} por ${RUT[d-1].n}. ${RUT[c-1].n} queda pendiente esta semana.`;q.hidden=!t;q.textContent=t}
// Sesiones de fuerza de la semana elegida: cada día de la rutina cuenta una vez
const fuerzaS=f=>new Set(ses().filter(s=>lunes(s.fecha)===lunes(f)&&s.ej.length).map(s=>s.d)).size,fuerzaTxt=()=>`${fuerzaS(st.fecha)} de ${RUT.length} esta semana`;
const filaSet=(i,k,p,z)=>`<div class="set${k>=p.n?" extra":""}"><span class="num">${k+1}</span><input inputmode="decimal" id="w-${i}-${k}" aria-label="Carga en lb, serie ${k+1}" placeholder="${p.w?p.w+" lb":p.w===0?"corporal":"lb"}" value="${z&&z.w?z.w:""}"><span class="por" aria-hidden="true">×</span><input inputmode="numeric" id="r-${i}-${k}" aria-label="Repeticiones, serie ${k+1}" placeholder="${p.r} reps" value="${z?z.r:""}"><button data-x="${i}-${k}" aria-label="Borrar serie ${k+1}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13M10 11v5.500M14 11v5.500"/></svg></button></div>`;
// Guarda un ejercicio de la sesión abierta. sets vacío = quitarlo.
function ponEj(i,sets,rir){const d=dia(),e=RUT[d-1].ej[i],id=idSes(),v=st.S[id],s=deSes(),x=deEj(s,e);
 if(!sets.length&&!x)return;if(x&&JSON.stringify([x.sets,x.rir??null])===JSON.stringify([sets,rir??null]))return;
 const N=x=>norm(x.s),ord=RUT[d-1].ej.map(N),ej=[...(s?s.ej:[]).filter(y=>N(y)!==norm(e.s)),...(sets.length?[{s:e.s,sets,rir:rir??null}]:[])].sort((a,b)=>(ord.indexOf(N(a))+99)%99-(ord.indexOf(N(b))+99)%99);
 guarda("sesiones/"+id,ej.length?{fecha:st.fecha,d,ej,sync:false}:{fecha:st.fecha,d,ej:[],borrada:true,sync:false});cuenta();
 // Actualiza el renglón un poco después, para no quitarle el botón a un toque en curso.
 const n=$("ses").querySelector(`.ej[data-i="${i}"] .nom`),k=$("ses").querySelector(`.ej[data-i="${i}"] .ck`);
 setTimeout(()=>{if(!n||!n.isConnected||idSes()!==id)return;const y=deEj(deSes(),e),t=document.createElement("div");t.innerHTML=cabEj(e,i,plan(e,st.fecha,ses()),y);n.innerHTML=t.lastChild.innerHTML;k.setAttribute("aria-pressed",!!y)},350)}
function juntaEj(completa){const i=st.ed,d=dia();if(i==null||!d||!$("r-"+i+"-0"))return;const e=RUT[d-1].ej[i],p=plan(e,st.fecha,ses()),sets=[];
 for(let k=0;$("r-"+i+"-"+k);k++){const R=num($("r-"+i+"-"+k).value);let w=num($("w-"+i+"-"+k).value);if(!(R>=1&&R<=200))continue;if(w<0||w>2000)w=null;if(w==null){w=p.w??0;if(completa&&w)$("w-"+i+"-"+k).value=w}sets.push({w,r:R})}
 const ri=num($("rir-"+i).value);ponEj(i,sets,ri>=0&&ri<=10?ri:null)}

/* ---------- Strong ---------- */
function revisa(t){t=t||$("txt").value;const b=$("prev-s");if(!t.trim()){st.imp=[];b.innerHTML="";return}
 st.imp=leeStrong(t,{desde:$("desde").value,uni:$("uni").value,fix:$("fix").checked,fecha:st.fecha});
 if(!st.imp.length){b.innerHTML=`<p class="aviso">No encontré entrenamientos de Strong ahí. El texto debe traer líneas como «Serie 1: 260 lb × 8»; el archivo debe ser el CSV que exporta Strong.</p>`;return}
 const ok=st.imp.filter(s=>s.d);
 const caja=st.imp.map(s=>`<div class="aviso"><h3>${s.d?RUT[s.d-1].n:esc(s.nombre)} · ${corta(s.fecha)}</h3>${s.d?"":"<p>No coincide con tus cinco rutinas, así que no se guarda.</p>"}<p>${st.imp.length>2?s.ej.reduce((a,e)=>a+e.sets.length,0)+" series en "+s.ej.length+" ejercicios":s.ej.map(x=>`${esc(x.s)}: ${series(x)}${x.fix?" <b>(corregido a lb)</b>":""}`).join("<br>")}</p></div>`).join("");
 b.innerHTML=(ok.length?`<p style="margin-top:12px;font-weight:600">Encontré ${ok.length} ${ok.length===1?"sesión":"sesiones"}</p>${WEB?'<button class="pri ancho" id="g" style="margin-top:8px">Guardar</button>':'<button class="pri ancho" id="g-env" style="margin-top:8px">Guardar y enviar</button><button class="ancho" id="g" style="margin-top:8px">Solo guardar</button>'}`:"")+caja}
function importa(){const v=st.imp.filter(s=>s.d);for(const s of v){const id=s.fecha+"_"+s.d,a=st.S[id],ant=a&&!a.borrada?a.ej:[],eq=(x,y)=>norm(x.s)===norm(y.s);
  // Strong manda en lo que trae; se conserva el RIR y los ejercicios que solo se anotaron aquí.
  guarda("sesiones/"+id,{fecha:s.fecha,d:s.d,ej:[...s.ej.map(x=>({s:x.s,sets:x.sets,rir:x.rir??(ant.find(y=>eq(x,y))||{}).rir??null})),...ant.filter(y=>!s.ej.some(x=>eq(x,y)))],sync:false})}
 st.imp=[];$("txt").value="";$("csv").value="";$("prev-s").innerHTML="";abrePega(false);for(const x of v)fijaRut(x.fecha,x.d);st.fecha=v[0].fecha;st.dsel=v[0].d;st.ed=null;pinta();aviso(v.length===1?"Sesión guardada":v.length+" sesiones guardadas")}

/* ---------- Google Sheets ---------- */
const GS="Google Sheets",REG="'Registro'",DIA="'Diario'";
const saca=r=>{let p=r&&r.payload;if(typeof p==="string")try{p=JSON.parse(p)}catch{p=null}if(p&&!p.values&&!p.range&&p.content)p=p.content;if(!p||!(p.values||p.range))throw{code:"lectura"};return p.values||[]};
const lee=async rg=>saca(await st.mcp.callTool(GS,"get_values",{spreadsheetId:SHEET,range:rg}));
const pon=(rg,v)=>st.mcp.callTool(GS,"update_values",{spreadsheetId:SHEET,range:rg,values:v});
const fHoja=t=>{const m=String(t||"").match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);return m?(m[3].length===2?"20"+m[3]:m[3])+"-"+m[2].padStart(2,"0")+"-"+m[1].padStart(2,"0"):String(t||"").slice(0,10)};
const ERR={needs_reauth:"Google Sheets pide que vuelvas a conectarlo en los conectores de Claude.",server_not_connected:"Conecta Google Sheets en los conectores de Claude y vuelve a intentar.",approval_required:"No se envió: falta tu permiso para escribir en Google Sheets.",not_granted:"No se envió: falta tu permiso para usar Google Sheets.",blocked_by_policy:"Tu cuenta no permite que esta página use Google Sheets."};
// Envío automático: 6 s después del último cambio hecho aquí. Si algo falla, se detiene y aparece el botón.
let tp;function programa(ms){clearTimeout(tp);tp=setTimeout(()=>{if(!st.auto||!st.listo||!st.mcp||document.hidden)return;if(st.env)return programa(3000);envia(true)},ms)}
async function envia(solo){if(st.env)return;if(!st.mcp){aviso("Google Sheets no está disponible en esta vista. Abre el artefacto en claude.ai.");return}
 if(!solo)st.msg="Enviando al documento…";st.env=true;cab();
 try{const[dd,ss]=pend();if(!dd.length&&!ss.length){st.env=false;return cab()}
  if(ss.length){const F=await lee(REG+"!A8:M1507"),fila=new Map();let fin=0;F.forEach((r,i)=>{if(r.slice(0,3).some(Boolean))fin=i+1;if(String(r[12]||"").startsWith("app "))fila.set(r[12],i+8)});
   const nuevas=[];
   for(const[id,s]of ss){const V=s.borrada?[]:filasSesion(id,s),K=new Set(V.map(v=>v[12]));
    for(const[k,n]of fila)if(k.startsWith("app "+id+"_")&&!K.has(k))await pon(`${REG}!A${n}:M${n}`,[Array(13).fill("")]);
    for(const v of V){const n=fila.get(v[12]);if(n)await pon(`${REG}!A${n}:M${n}`,[v]);else nuevas.push(v)}}
   if(nuevas.length){const a=fin+8;if(a+nuevas.length>1508)throw{code:"lleno"};await pon(`${REG}!A${a}:M${a+nuevas.length-1}`,nuevas)}}
  if(dd.length){const F=await lee(DIA+"!A6:A405"),fila=new Map();let fin=0;F.forEach((r,i)=>{if(r[0]){fin=i+1;fila.set(fHoja(r[0]),i+6)}});
   const nuevas=[];for(const[f,d]of dd.sort((a,b)=>a[0]<b[0]?-1:1)){const v=filaDia(f,d),n=fila.get(f);if(n)await ponDia(n,[v]);else nuevas.push(v)}
   if(nuevas.length){const a=fin+6;if(a+nuevas.length>406)throw{code:"lleno"};await ponDia(a,nuevas)}}
  for(const[c,L,O]of[["dias",dd,st.D],["sesiones",ss,st.S]])for(const[id,x]of L)if(O[id]===x)guarda(c+"/"+id,{...x,sync:true});
  st.env=false;st.auto=true;aviso("Guardado en tu documento",3000)
 }catch(e){st.env=false;st.auto=false;aviso(e.code==="lectura"?"No pude leer el documento, así que no escribí nada en él.":e.code==="lleno"?"La pestaña del documento ya no tiene filas libres.":ERR[e.code]||"No se completó el envío. Intenta de nuevo: no se duplica nada.")}
 if(tecleando())cab();else pinta()}
const ponDia=async(a,V)=>{const z=a+V.length-1;await pon(`${DIA}!A${a}:B${z}`,V.map(v=>v[0]));await pon(`${DIA}!D${a}:I${z}`,V.map(v=>v[1]))};
let td,ts,tm;function aviso(t,ms=9000){st.msg=t;cab();clearTimeout(tm);tm=setTimeout(()=>{st.msg="";cab()},ms)}

/* ---------- progreso ---------- */
// Cada sección de Progreso se abre y se cierra, y este aparato recuerda cómo la dejaste
const PL="registro-progreso",pl={semana:true,peso:true,sincro:!(window.NUBE&&NUBE.cfg()),...(()=>{try{return JSON.parse(localStorage.getItem(PL))||{}}catch{return{}}})()};
function pliega(){for(const b of document.querySelectorAll("[data-pl]")){const v=!!pl[b.dataset.pl];b.setAttribute("aria-expanded",v);$("g-"+b.dataset.pl).hidden=!v}}
function abreSec(k,v=true){pl[k]=v;try{const o={...pl};delete o.sincro;localStorage.setItem(PL,JSON.stringify(o))}catch{}pliega()}
$("v-prog").addEventListener("click",e=>{const b=e.target.closest("[data-pl]");if(!b)return;abreSec(b.dataset.pl,!pl[b.dataset.pl]);if(b.dataset.pl==="peso")pintaProg()});
// El plan arranca en tu primer pesaje y se queda fijo; solo cambia si cambias tus calorías o tu meta en Nutrición
function rutaDe(f,w){let o=(REGISTRO_WEB.lee().ajustes||{}).ruta;if(!o||o.f!==f||o.w!==w){o=PLANPESO.parte(f,w);if(!o)return null;if(st.db)st.db.doc("ajustes/ruta").set(o).catch(()=>{})}return PLANPESO.ruta(o)}
// Plan contra tu promedio, semana por semana. Si ya hay pesajes, el plan se lee en esos mismos días; si no, a media semana
function tablaRuta(Q,P,A,C7){const h=hoy(),l0=lunes(P[0][0]),lh=lunes(h),M=new Map(A.map(x=>[x[0],x]));let L=[];for(let l=l0;l<=add(lh,28);l=add(l,7))L.push(l);L=L.slice(-7);
 const plan=l=>{const V=P.filter(x=>lunes(x[0])===l);return V.length?V.reduce((a,[f])=>a+Q.en(f),0)/V.length:Q.en(add(l,3))},d=r1(r1(C7.real)-r1(C7.plan)),listo=(mk(h)-mk(P[0][0]))/864e5>=7&&C7.n>=2,baja=Q.sem<0,x=Math.abs(d)<.5?"Vas según tu plan.":`Vas ${n1(Math.abs(d))} kg ${d>0?"arriba":"abajo"} de tu plan.`;
 return`<p class="aviso">${listo?x:`Tu plan empieza en ${n1(P[0][1].peso)} kg y ${baja?"baja":"sube"} unos ${n1(Math.abs(Q.sem))} kg por semana. En una semana te digo si vas al día.`}${Q.meta&&Q.fin?` Con él llegarías a ${n1(Q.meta)} kg hacia ${ML[mk(Q.fin).getMonth()]} de ${mk(Q.fin).getFullYear()}.`:""}</p><table class="ruta"><thead><tr><th>Semana del</th><th>Plan</th><th>Real</th><th>Diferencia</th></tr></thead><tbody>${L.map(l=>{const m=M.get(l);return`<tr${l===lh?' class="hoy"':""}><td>${mk(l).getDate()} ${MS[mk(l).getMonth()]}${l===lh?" (esta)":""}</td><td>${plan(l).toFixed(1)} kg</td><td>${m?`${r1(m[1]).toFixed(1)} kg`:"–"}</td><td>${m?(x=>(x>0?"+":x<0?"−":"")+Math.abs(x).toFixed(1))(r1(r1(m[1])-Number(plan(l).toFixed(1)))):"–"}</td></tr>`}).join("")}</tbody></table><small>Es una estimación: tu gasto real puede ser distinto. Los primeros días cambia sobre todo el agua.</small>`}
// Próximas cargas: un grupo por día de tu rutina. Se abre el que sigue; los demás, al tocarlos
const abG={};function pintaCargas(S,h){const dh=guardada(h)||diaDe(h),G=RUT.map(r=>{const u=S.filter(s=>s.d===r.d&&s.fecha>=h&&s.ej.length).map(s=>s.fecha).sort().at(-1);const c=diaDe(h);return{r,f:r.d===dh&&!u?h:proxima(r.d,u||c===r.d&&dh!==c?add(u||h,1):h)}}),s=G.reduce((a,b)=>b.f<a.f?b:a),cu=f=>f===h?"Hoy":f===add(h,1)?"Mañana":corta(f);$("p-cargas").textContent=cu(s.f)+": "+s.r.n;
 $("cargas").innerHTML=G.map(({r,f})=>`<details class="gd" data-g="${r.d}" ${(abG[r.d]??r.d===s.r.d)?"open":""}><summary><b>${r.dia} · ${r.n}</b><span>${cu(f)}</span></summary>${r.ej.map(e=>{const u=ultima(S,e),q=plan(e,f,S);return`<div class="cg"><b>${esc(e.s)}</b><span>${q.n} × ${q.r} · ${carga(q.w)}</span><small>${esc(q.por)}${u?". Último, "+corta(u.fecha)+": "+series(u):""}</small></div>`}).join("")}</details>`).join("")}
$("cargas").addEventListener("click",e=>{const x=e.target.closest("summary");if(x)abG[x.parentNode.dataset.g]=!x.parentNode.open});
function pintaProg(){pliega();pintaSemana();const P=Object.entries(st.D).filter(([f,d])=>d.peso&&(!WEB||f>=ENLACE.inicio)).sort((a,b)=>a[0]<b[0]?-1:1),W=new Map();for(const[f,d]of P){const l=lunes(f);(W.get(l)||W.set(l,[]).get(l)).push(d.peso)}
 const A=[...W].map(([l,v])=>[l,v.reduce((a,b)=>a+b)/v.length,v.length]),ult=A.at(-1),pre=A.at(-2),h=hoy(),d7=Object.entries(st.D).filter(([f])=>f>add(h,-7)&&f<=h&&(!WEB||f>=ENLACE.inicio)).map(x=>x[1]),prom=g=>{const v=d7.map(g).filter(x=>x!=null);return v.length?Math.round(v.reduce((a,b)=>a+b)/v.length):null};
 const z7=d7.map(d=>d.sueno).filter(x=>x!=null),zs=z7.length?n1(r1(z7.reduce((a,b)=>a+b)/z7.length))+" h":"–",k=prom(kcalDe),p=prom(d=>d.p),pc=prom(d=>d.c),pg=prom(d=>d.g),q=promPasos(Object.entries(st.D).filter(([f])=>f>add(h,-8)&&f<=h&&(!WEB||f>=ENLACE.inicio)).map(([f,d])=>[f,d.pasos]),h),lap=WEB&&add(ENLACE.inicio,6)>h?"desde el "+mk(ENLACE.inicio).getDate()+" de "+ML[mk(ENLACE.inicio).getMonth()]:"últimos 7 días",sm=new Set(ses().filter(s=>lunes(s.fecha)===lunes(h)&&s.ej.length).map(s=>s.d)).size;
 const PC=WEB&&REGISTRO_WEB.plan(),kS=Array.from({length:7},(_,i)=>add(lunes(h),i)).flatMap(cardioDe);const mp=WEB?REGISTRO_WEB.pesoMeta():null,mt=metas(),cel=(k,t,v,x)=>`<div data-k="${k}"><small>${t}</small><span class="num">${v}</span>${x?`<small>${x}</small>`:""}</div>`,gr=(t,L)=>`<div class="gp"><h3>${t}</h3><div class="gc" style="--n:${L.length}">${L.join("")}</div></div>`,mg=(v,u)=>v?"meta "+n1(v)+u:"",dif=ult&&pre?r1(ult[1]-pre[1]):null;
 $("big").innerHTML=gr("Cuerpo",[cel("peso","Peso",ult?n1(r1(ult[1]))+" kg":"–",dif!==null?dif?(dif>0?"+":"−")+n1(Math.abs(dif))+" kg en la semana":"igual que la anterior":mg(mp," kg")),cel("pasos","Pasos",q?n1(Math.round(q.v)):"–",mg(st.M.pasos,"")),cel("sueno","Sueño",zs,"por noche")])
  +gr("Comida",[cel("kcal","kcal",k==null?"–":n1(k),mg(mt.kcal,"")),cel("c","Carbos",pc==null?"–":pc+" g",mg(mt.c," g")),cel("g","Grasa",pg==null?"–":pg+" g",mg(mt.g," g")),cel("p","Proteína",p==null?"–":p+" g",mg(mt.p," g"))])
  +gr("Entrenamiento",[cel("fuerza","Fuerza",sm+" de "+RUT.length,"esta semana"),cel("cardio","Cardio",PC?kS.length+" de "+PC.d:String(kS.length),"esta semana, "+minC(kS)+" min")])
  +`<small class="mut">Pasos, sueño y comida: promedio por día, ${lap}. ${!q||q.n?"Los pasos no cuentan hoy, porque el día sigue en curso.":"Los pasos son los de hoy hasta ahora."} El peso es el promedio de tu última semana con pesajes.</small>`;
 const MP=WEB?REGISTRO_WEB.pesoMeta():null,Q=WEB&&P.length?rutaDe(P[0][0],P[0][1].peso):null;$("p-peso").textContent=P.length?n1(P.at(-1)[1].peso)+" kg"+(MP?" · meta "+n1(MP):""):"";$("p-prom").innerHTML=k==null?"":promTxt(k,pc,pg,p);const sv=$("chart");sv.style.display=P.length>1||Q?"":"none";const dd=(a,b)=>Math.round((mk(b)-mk(a))/864e5),pf=P.length?P[0][0]:"",uf=P.length?P.at(-1)[0]:"",mdd=v=>v.reduce((a,b)=>a+b,0)/v.length;
 // Tendencia: promedio de 7 días centrado en cada pesaje, para que no se atrase cuando vas bajando. En las orillas la ventana se hace más chica
 const TR=P.map(([f])=>{const m=Math.min(3,dd(pf,f),dd(f,uf));return[f,mdd(P.filter(x=>Math.abs(dd(f,x[0]))<=m).map(x=>x[1].peso))]});
 // Real contra plan: tus últimos 7 días y el plan en esos mismos días
 const U7=P.filter(x=>x[0]>add(uf,-7)),C7=P.length?{n:U7.length,real:mdd(U7.map(x=>x[1].peso)),plan:Q?mdd(U7.map(x=>Q.en(x[0]))):null}:null;
 $("leg").hidden=!P.length;$("leg").innerHTML=P.length?`<span><svg viewBox="0 0 34 14" aria-hidden="true"><path d="M1 7h32" stroke="var(--link)" stroke-width="4"/><circle cx="17" cy="7" r="5" fill="var(--bg)" stroke="var(--link)" stroke-width="2.5"/></svg>Real <b>${n1(r1(C7.real))} kg</b></span>`+(Q?`<span><svg viewBox="0 0 34 14" aria-hidden="true"><path d="M3 7h28" stroke="light-dark(#e0a800,#ffcd00)" stroke-width="4" stroke-dasharray="8 7" stroke-linecap="round"/></svg>Plan <b>${n1(r1(C7.plan))} kg</b></span>`:"")+`<small>${C7.n>1?"Promedio de tus últimos 7 días, al "+corta(uf):"Tu pesaje del "+corta(uf)}</small>`:"";
 $("chn").textContent=P.length>1||Q?`Cada punto es un pesaje. La línea azul es tu tendencia real: suaviza los pesajes de cada semana.${P.length<2?" Aparece desde tu segundo pesaje.":""}${Q?" La amarilla punteada es tu plan.":""} Decide con dos o tres semanas de tendencia, no con un solo día.`:P.length?"Completa tu plan en Nutrición para ver cuánto deberías pesar cada semana.":"La gráfica aparece con tu primer pesaje.";
 if((P.length>1||Q)&&sv.clientWidth){const w=sv.clientWidth,H=220,f0=P[0][0],f1=[Q?add(f0,28):add(f0,14),add(P.at(-1)[0],Q?14:0)].sort().at(-1),t0=+mk(f0),t1=+mk(f1),R=[];if(Q){for(let f=f0;f<f1;f=add(f,7))R.push([f,Q.en(f)]);R.push([f1,Q.en(f1)])}
  const arr=!Q||P.length<2?true:TR.at(-1)[1]<=Q.en(uf),v=[...P.map(x=>x[1].peso),...R.map(x=>x[1])],lo=Math.floor(Math.min(...v)-(arr?.3:(Math.max(...v)-Math.min(...v))*.16)),hi=Math.ceil(Math.max(...v)+.3),X=f=>44+(+mk(f)-t0)/(t1-t0)*(w-60),Y=q=>12+(hi-q)/(hi-lo)*(H-44),paso=Math.max(1,Math.ceil((hi-lo)/4));let g="";
  for(let q=lo;q<=hi;q+=paso)g+=`<line x1="44" x2="${w}" y1="${Y(q)}" y2="${Y(q)}" stroke="var(--line)"/><text x="0" y="${Y(q)+5}">${q} kg</text>`;
  if(Q){const u=R.at(-1)[1];g+=`<polyline id="l-plan" fill="none" stroke="light-dark(#e0a800,#ffcd00)" stroke-width="3.5" stroke-dasharray="8 7" stroke-linecap="round" points="${R.map(([f,q])=>X(f)+","+Y(q)).join(" ")}"/><text x="${w-4}" y="${arr?Math.min(Y(u),Y(Q.en(iso(new Date(t0+(w-104-44)/(w-60)*(t1-t0))))))-12:Math.max(Y(u),Y(Q.en(iso(new Date(t0+(w-104-44)/(w-60)*(t1-t0))))))+22}" text-anchor="end" style="fill:var(--ink);font-weight:600">Plan ${n1(u)} kg</text>`}
  const mu=P.length>14;
  g+=`<polyline id="l-real" fill="none" stroke="var(--link)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" points="${TR.map(([f,m])=>X(f)+","+Y(m)).join(" ")}"/>`+P.map(([f,d])=>`<circle cx="${X(f)}" cy="${Y(d.peso)}" ${mu?`r="3" fill="var(--link)" fill-opacity=".45"`:`r="5" fill="var(--bg)" stroke="var(--link)" stroke-width="2.5"`}/>`).join("")+`<text x="44" y="${H-4}">${corta(f0)}</text><text x="${w-4}" y="${H-4}" text-anchor="end">${corta(f1)}</text>`;sv.innerHTML=g}
 if($("ruta"))$("ruta").innerHTML=Q?tablaRuta(Q,P,A,C7):"";
 const S=ses();$("p-ses").textContent=S.length||"Ninguna";pintaCargas(S,h);
 $("lista").innerHTML=S.sort((a,b)=>a.fecha<b.fecha?1:-1).slice(0,40).map(s=>`<div class="gs"><div><h3>${RUT[s.d-1].n} · ${corta(s.fecha)}</h3><small>${s.ej.reduce((a,e)=>a+e.sets.length,0)} series en ${s.ej.length} ejercicios${s.sync?"":" · sin enviar"}</small></div><div class="acc" style="margin:0"><button data-abre="${s.fecha}_${s.d}">Abrir</button><button data-borra="${s.fecha}_${s.d}">${st.arm===s.fecha+"_"+s.d?"Toca otra vez para borrar":"Borrar"}</button></div></div>`).join("")||`<p class="aviso">Todavía no hay sesiones. Regístralas en Hoy o tráelas de Strong.</p>`}

/* ---------- navegación ---------- */
function pinta(){suelta();const act=document.activeElement,sel=act&&act.dataset&&Object.entries(act.dataset).map(([k,v])=>`[data-${k}="${v}"]`).join("");cab();for(const t of["hoy","prog"])$("v-"+t).hidden=st.tab!==t;$("vista").textContent=st.tab==="prog"?"Registro":"Progreso";$("cal").hidden=st.tab==="prog";
 if(st.tab==="hoy"){pintaMetas();pintaDia();pintaSes()}else if(st.tab==="prog")pintaProg()
 if(sel&&!act.isConnected){const n=document.querySelector(sel);n&&n.focus({preventScroll:true})}}
const cierra=()=>{const d=st.D[st.fecha]||{};st.ver={a:["peso","pasos","sueno"].some(c=>d[c]==null),b:MAC.some(c=>d[c]==null),c:!completa(),d:false}};
const completa=()=>{const d=dia(),s=d&&deSes();return!!s&&RUT[d-1].ej.every(e=>deEj(s,e))};
const ve=(f,d=0)=>{suelta();st.fecha=f;st.dsel=d;st.ed=null;cierra();pinta()};
function suelta(){if(td){clearTimeout(td);td=0;gDia()}if(ts){clearTimeout(ts);ts=0;juntaEj(true)}}
$("vista").onclick=()=>{suelta();st.tab=st.tab==="prog"?"hoy":"prog";pinta();scrollTo(0,0)};
const abrePega=v=>{$("pega").hidden=!v;$("pegar").setAttribute("aria-expanded",v)};
$("prev").onclick=()=>ve(add(st.fecha,-7));$("next").onclick=()=>ve(add(st.fecha,7));$("fecha").onchange=e=>e.target.value&&ve(e.target.value);
for(const q of["a","b","c","d"])$("h-"+q).onclick=()=>{suelta();st.ver[q]=$("s-"+q).hidden;pintaDia()};
$("dias").onclick=e=>{const b=e.target.closest("[data-dia]");if(b)ve(b.dataset.dia)};
for(const c of CAMPOS){const q=$("d-"+c);q.addEventListener("input",()=>{clearTimeout(td);td=setTimeout(()=>{td=0;gDia()},700)});q.addEventListener("change",()=>{clearTimeout(td);td=0;const t=q.value,mal=Number.isNaN(leeCampo(c,t));if(mal)q.value=(st.D[st.fecha]||{})[c]??"";gDia();q.value=(st.D[st.fecha]||{})[c]??"";if(mal)malo(NOMC[c],c,t)});
 q.addEventListener("focus",()=>q.select());q.addEventListener("keydown",e=>{if(e.key!=="Enter")return;const n=CAMPOS[CAMPOS.indexOf(c)+1];if(n)$("d-"+n).focus();else q.blur()})}
$("pegar").onclick=()=>{const v=$("pega").hidden;abrePega(v);if(v)$("txt").focus()};
$("cual").onchange=e=>{suelta();st.dsel=+e.target.value;fijaRut(st.fecha,st.dsel);if(WEB)st.dsel=0;st.ed=null;pinta()};
const PLAN="https://docs.google.com/spreadsheets/d/"+SHEET+"/edit#gid=9004";
const pintaMetas=()=>{if($("mt-p").hidden)$("mt-e").textContent=st.M.pasos?"Cambiar mi meta de pasos":"Poner una meta de pasos";if(document.activeElement!==$("m-pasos"))$("m-pasos").value=st.M.pasos||"";
 $("m-de").innerHTML=WEB?'Tus metas de comida se cambian en tu <a href="../nutricion/">app de nutrición</a>.':(st.mm===false?"No pude leer tu documento; estas son las últimas metas guardadas. ":"")+`Los macros se cambian en la <a href="${PLAN}" target="_blank" rel="noopener">hoja Plan</a>.`};
const gMeta=fin=>{const q=$("m-pasos"),t=q.value,x=leeCampo("meta",t);if(Number.isNaN(x)){if(fin){q.value=st.M.pasos||"";malo("tu meta de pasos","meta",t)}return}if((x||0)!==(st.M.pasos||0)){guarda("ajustes/metas",{...st.M,pasos:x||0});pintaMetas();pintaDia();pintaSemana()}if(fin)q.value=st.M.pasos||""};let tq;
$("mt-e").onclick=()=>{const v=$("mt-p").hidden;$("mt-p").hidden=!v;$("mt-e").setAttribute("aria-expanded",v);if(v)$("mt-e").textContent="Listo";else pintaMetas()};
$("m-pasos").oninput=()=>{clearTimeout(tq);tq=setTimeout(gMeta,700)};$("m-pasos").onchange=()=>{clearTimeout(tq);gMeta(true)};$("m-pasos").onkeydown=e=>{if(e.key==="Enter")e.target.blur()};
// Corrige una sola cosa: el 29 de diciembre un toque accidental copió la comida del día 28. Se quita si sigue idéntica y no llegó de Salud
function sinCopia(){const f="2026-12-29",d=st.D[f],a=st.D["2026-12-28"];if(!st.listo||hoy()>"2026-12-31"||!d||!a||!MAC.every(c=>d[c]!=null&&d[c]===a[c]&&(d.auto||{})[c]==null))return;const v={...d,sync:false};for(const c of[...MAC,"kcal"])delete v[c];guarda("dias/"+f,v);if(!tecleando()){cierra();pinta()}aviso("Quité la comida del martes 29: era una copia de la del lunes.")}
function metasWeb(){const m=REGISTRO_WEB.metas();if(!m||!st.listo||["p","g","c"].every(k=>m[k]===st.M[k]))return;guarda("ajustes/metas",{...st.M,...m});if(!tecleando())pinta()}
// Las metas viven en la hoja Plan del constructor; aquí solo queda copia para cuando no hay conexión.
async function leeMetas(){if(WEB){sinCopia();return metasWeb()}if(!st.mcp||!st.db||!st.listo||st.lm)return;st.lm=true;
 try{const r=(await lee("'Plan'!A6:C6"))[0]||[],[p,g,c]=r.slice(0,3).map(x=>Number(String(x).replace(",",".")));if(![p,g,c].every(x=>x>0&&x<1000))throw 0;
  st.mm=true;if(p!==st.M.p||g!==st.M.g||c!==st.M.c){guarda("ajustes/metas",{...st.M,p,g,c});if(!tecleando())pinta()}
 }catch(e){st.mm=false}
 st.lm=false;if(st.tab==="hoy")pintaMetas()}
$("ses").addEventListener("input",()=>{clearTimeout(ts);ts=setTimeout(()=>{ts=0;juntaEj()},700)});
$("ses").addEventListener("change",()=>{clearTimeout(ts);ts=0;juntaEj(true)});
$("ses").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const x=b.dataset;
 suelta();const abre=(i,foco)=>{st.ed=i;pintaSes();const q=$(foco||"");q&&q.focus()};
 if(x.ok){const i=+x.ok,ej=RUT[dia()-1].ej[i],p=plan(ej,st.fecha,ses());if(deEj(deSes(),ej))return abre(st.ed===i?null:i);
  if(p.w===null)return abre(i,"w-"+i+"-0");ponEj(i,Array.from({length:p.n},()=>({w:p.w,r:p.r})),null);pintaSes()}
 if(x.ed){const i=+x.ed;abre(st.ed===i?null:i)}
 if(x.quita){ponEj(+x.quita,[]);abre(null)}
 if(x.mas){const i=+x.mas,c=b.closest(".ej").querySelector(".sets"),k=c.children.length;c.insertAdjacentHTML("beforeend",filaSet(i,k,plan(RUT[dia()-1].ej[i],st.fecha,ses())));b.hidden=k>=3;$("w-"+i+"-"+k).focus()}
 if(x.x){ // quita la serie y recorre las demás; nunca quedan menos renglones que los del plan
  const[i,k]=x.x.split("-").map(Number),ej=b.closest(".ej"),c=ej.querySelector(".sets"),p=plan(RUT[dia()-1].ej[i],st.fecha,ses()),V=[...c.children].map((_,j)=>({w:$("w-"+i+"-"+j).value,r:$("r-"+i+"-"+j).value}));
  V.splice(k,1);while(V.length<p.n)V.push(null);c.innerHTML=V.map((z,j)=>filaSet(i,j,p,z)).join("");ej.querySelector("[data-mas]").hidden=V.length>=4;juntaEj()}});
$("salud").onclick=()=>{const v=$("atajo").hidden;$("atajo").hidden=!v;$("salud").setAttribute("aria-expanded",v)};
$("liga").value=PRE+"FECHA-pasos-PASOS-s-SUENO-p-PROTE-g-GRASA-c-CARBO";$("copialiga").onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText($("liga").value)}catch{ok=false;$("liga").select()}$("copialiga").textContent=ok?"Texto copiado":"Cópiala a mano"};
let tt;$("txt").addEventListener("input",()=>{clearTimeout(tt);tt=setTimeout(revisa,300)});
$("csv").onchange=async e=>{const f=e.target.files[0];if(f){const t=await f.text();revisa(t);e.target.value="";$("prev-s").scrollIntoView({block:"center"})}};
$("desde").value="2026-12-01";
$("prev-s").onclick=e=>{if(e.target.id==="g")importa();if(e.target.id==="g-env"){importa();envia()}};
$("enviar").onclick=()=>{suelta();envia()};
$("lista").onclick=e=>{const b=e.target.closest("button");if(!b)return;const id=b.dataset.abre||b.dataset.borra,[f,d]=id.split("_");
 if(b.dataset.abre){st.tab="hoy";return ve(f,+d)}
 if(st.arm===id){st.arm="";guarda("sesiones/"+id,{...st.S[id],ej:[],borrada:true,sync:false});pintaProg()}else{st.arm=id;pintaProg();setTimeout(()=>{if(st.arm===id){st.arm="";if(st.tab==="prog")pintaProg()}},5000)}};
// Una liga de conexión abre directo su sección
const vaSin=()=>{suelta();st.tab="prog";abreSec("sincro");pinta();$("sincro").closest("section").scrollIntoView({block:"start"})};addEventListener("hashchange",()=>{if(window.CONECTA&&CONECTA.mira())vaSin()});setTimeout(()=>{if(window.CONECTA&&CONECTA.va)vaSin()},400);addEventListener("conectado",()=>{RESPALDO.pinta();pinta();if(st.tab==="hoy")aviso("Listo. Este aparato ya se sincroniza.",5000)});addEventListener("ver-sincro",vaSin);
addEventListener("respaldo",()=>aviso("Respaldo guardado.",4000));addEventListener("storage",e=>{if(e.key==="jesus-metas")metasWeb();if(e.key==="nutricion-jesus"&&st.tab==="prog"&&!tecleando())pintaProg()});
const ro=new ResizeObserver(()=>{if(st.tab==="prog")pintaProg()});ro.observe(document.body);
addEventListener("pagehide",suelta);
// Al salir de un campo, la barra de abajo reaparece. Por un momento no recibe toques, para no tapar el botón que estás tocando
document.addEventListener("focusout",()=>{const p=$("pie");p.style.pointerEvents="none";clearTimeout(st.tpie);st.tpie=setTimeout(()=>{p.style.pointerEvents=""},450)});
addEventListener("visibilitychange",()=>{if(document.hidden)return;leeMetas();if(pend().flat().length)programa(2000)});
const inicio=x=>{if(x&&x.fecha){Object.assign(st,{fecha:x.fecha,dsel:x.dsel,tab:x.tab==="prog"?"prog":"hoy",ed:x.ed??null});$("txt").value=x.txt||"";abrePega(!!x.txt)}pinta()};
const hot=window.claude&&window.claude.hot;hot&&hot.snapshot&&hot.snapshot(()=>{suelta();return{fecha:st.fecha,dsel:st.dsel,tab:st.tab,ed:st.ed,txt:$("txt").value}});
pinta();if(hot&&hot.ready)hot.ready(inicio);else if(hot&&hot.data)inicio(hot.data);

/* ---------- datos ---------- */
(async()=>{const C=window.claude,usa=n=>C&&C.use?C.use(n).catch(()=>null):null;
 Promise.resolve(usa("mcp")).then(m=>{st.mcp=m;cab();programa(5000);leeMetas()});
 const db=await usa("db");if(!db){st.listo=true;pinta();return}st.db=db;
 let faltan=3;const t=setTimeout(()=>{if(!st.listo){st.falla="No se alcanzan tus datos todavía. Revisa tu conexión.";cab()}},10000);
 const oye=(q,fn)=>{let v=false;q.onSnapshot(s=>{fn(s);if(!v){v=true;if(!--faltan){st.listo=true;st.falla="";clearTimeout(t);for(const p in cola)vacia(p);cierra();const m=RESPALDO.mensaje();if(m)aviso(m);salud();leeMetas()}}if(tecleando()){cab();if(st.tab==="hoy")pintaDia()}else pinta()},()=>{clearTimeout(t);st.falla="Se perdió la conexión con tus datos. Vuelve a abrir la página.";cab()})};
 for(const[c,O]of[["dias",st.D],["sesiones",st.S]])oye(db.collection(c),s=>{const hay=new Set(s.docs.map(x=>x.id));for(const x of s.docs)if(!ocupado(c+"/"+x.id))O[x.id]=x.data();for(const k in O)if(!hay.has(k)&&!ocupado(c+"/"+k))delete O[k]});
 oye(db.doc("ajustes/metas"),s=>{if(s.exists&&!ocupado("ajustes/metas"))st.M={...METAS,...s.data()}});
 for(const p in cola)vacia(p)})();
}
