{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const DM=["dom","lun","mar","mié","jue","vie","sáb"],DL=["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"],ML=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"],MS=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const corta=f=>{const d=mk(f);return DM[d.getDay()]+" "+d.getDate()+" "+MS[d.getMonth()]};
const hoy=()=>iso(new Date()),n1=x=>x.toLocaleString("es-MX",{maximumFractionDigits:1});
const WEB=!!window.REGISTRO_WEB,METAS=WEB?{p:0,g:0,c:0}:{p:160,g:50,c:190};
// En la versión en línea las cargas de la rutina llegan con el respaldo, no con el código
if(WEB)for(const r of FIJA)r.ej.forEach((e,i)=>{const c=REGISTRO_WEB.cargas[r.d+"_"+i];if(c)[e.w0,e.w1]=c});
// Los días y ejercicios salen de la rutina que tengas en uso en Rutinas. Sin ninguna, queda la de siempre
let rx=null;function ponRutina(){if(!WEB)return;const R=ENLACE.rutina(),t=JSON.stringify([R,ENLACE.cargas()]);if(t===rx)return;const a=rx!==null;rx=t;usaRutina(R,id=>EJN.get(id),ENLACE.cargas());if(a){st.ed=null;st.dsel=0;st.op=""}}
const st={fecha:hoy(),dsel:0,sid:null,en:{},ed:null,tab:({"#progreso":"prog","#mas":"mas"})[location.hash]||"hoy",sm:null,D:{},S:{},M:{...METAS},db:null,mcp:null,listo:false,falla:"",imp:[],msg:"",ver:{},vp:{},mios:new Set(),auto:true};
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
const semana=(f=st.fecha)=>Array.from({length:7},(_,i)=>add(lunes(f),i)),entreno=f=>ses().find(s=>s.fecha===f&&s.ej.length);
function cab(){document.querySelector("main").inert=!st.listo;$("fecha").value=st.fecha;const x=mk(st.fecha),es=st.fecha===hoy(),enHoy=st.tab==="hoy";
 $("flab").textContent=st.tab==="prog"?"Progreso":st.tab==="mas"?"Más":(es?"Hoy, "+DL[x.getDay()].toLowerCase():DL[x.getDay()])+" "+x.getDate()+" "+MS[x.getMonth()];$("fecha").hidden=!enHoy;$("fic").style.display=enHoy?"":"none";$("a-hoy").hidden=!enHoy||es;
 $("dias").innerHTML=semana().map(f=>{const d=st.D[f]||{},A=d.peso!=null,B=kcalDe(d)!=null,C=!!entreno(f),K=(d.cardio||[]).length;return`<button data-dia="${f}" aria-pressed="${f===st.fecha}" aria-label="${corta(f)}. ${[A&&"peso",B&&"comida",C&&"entrenamiento",K&&"cardio"].filter(Boolean).join(", ")||"Sin registros"}">${DM[mk(f).getDay()]}<b>${mk(f).getDate()}</b><i><u class="${A?"a":""}"></u><u class="${B?"b":""}"></u><u class="${C?"c":""}"></u>${K?'<u class="d"></u>':""}</i></button>`}).join("");
 $("estado").textContent=st.msg||st.falla||"Abriendo tus datos…";$("pie").hidden=!st.msg&&!st.falla&&(st.listo||performance.now()<2000)}
const guardada=f=>{const n=WEB&&ENLACE.elegida(f),r=n&&RUT.find(r=>norm(r.n)===norm(n));return r?r.d:0},fijaRut=(f,d)=>{if(WEB&&RUT[d-1])ENLACE.elige(f,RUT[d-1].n)};
// Una sesión de otra rutina se ve y se corrige con sus propios ejercicios. Su día es el 100
const ajenas=f=>Object.keys(st.S).filter(k=>{const s=st.S[k];return s.fecha===f&&!s.borrada&&s.ej.length&&diaS(s)===100}),sidA=()=>{const L=ajenas(st.fecha);return L.includes(st.sid)?st.sid:L[0]};
const RD=d=>{if(d!==100)return RUT[d-1];const s=st.S[sidA()];return{d:100,n:nomS(s),ej:s.ej.map(x=>{const n=nomE(x),R=x.sets.map(z=>z.r),lo=Math.min(...R)||1;return{s:n,e:n,c:n,n:x.sets.length,lo,hi:Math.max(lo,...R),rir:"1-2",desc:120,w0:null,r0:lo,w1:x.sets[0]?x.sets[0].w:null}})}};
function dia(){if(st.dsel===100&&!ajenas(st.fecha).length)st.dsel=0;if(st.dsel)return st.dsel;const g=guardada(st.fecha);if(g)return g;const s=ses().find(s=>s.fecha===st.fecha&&s.ej.length);return s?diaS(s):diaDe(st.fecha)}

/* ---------- peso, pasos y comida del día ---------- */
const CAMPOS=["peso","pasos","sueno","c","g","p"],MAC=["c","g","p"];
function metas(){const{p,g,c}=st.M,k=p*4+g*9+c*4,m=WEB&&k?PLANPESO.meta():null;return{kcal:m&&Math.abs(m-k)<=15?m:k,p,g,c}}
// Como en tu hoja de Excel: (meta × 7 − lo que llevas) ÷ los días que faltan. Si ya no faltan días, muestra lo que sobró o se pasó.
// Un día pasado sin comida anotada cuenta como meta cumplida, para no repartir su comida entre los días que siguen
// Una décima, con el mismo redondeo en toda la página (6.95 es 7.0)
const r1=v=>Math.round(Math.round(v*1e4)/1e3)/10;
const valor=(f,c)=>{const d=st.D[f]||{};return c==="kcal"?kcalDe(d):d[c]},metaDe=c=>(c==="pasos"?st.M.pasos:metas()[c])||0;
function quedan(fin,de=st.fecha){const F=semana(de),h=hoy(),x=fin||(de<h?de:h),R={dia:F.filter(f=>f<=x).length};for(const c of[...MAC,"kcal","pasos"])R[c]=(c==="pasos"?restaPasos:restaSemana)(F,x,h,f=>valor(f,c),metaDe(c));
 // Si compensar pide comer muy poco, no se sugiere: se queda tu meta de siempre
 const K=R.kcal;R.sin=K.sin;R.bajo=K.t>0&&K.faltan>0&&K.r/K.faltan<Math.min(PISO,metas().kcal);return R}
// Nunca sugiere menos de 1,500 kcal para compensar: en ese caso muestra tu meta de siempre
const PISO=1500;
// El promedio de comida es uno solo en Registro y en Nutrición: tus últimos 7 días completos. Hoy se suma mañana
const prom7=f=>{const z=f>=hoy()?add(hoy(),-1):f,L=Array.from({length:7},(_,i)=>add(z,-i)).filter(x=>!WEB||x>=ENLACE.inicio);return c=>{const v=L.map(x=>valor(x,c)).filter(x=>x!=null);return v.length?Math.round(v.reduce((a,b)=>a+ +b,0)/v.length):null}};
function pintaQuedan(){const R=quedan(),bajo=R.bajo,dl=f=>DL[mk(f).getDay()].toLowerCase(),fut=R.dia===0,K=R.kcal,m=metas(st.fecha).kcal;$("q-h").textContent=st.fecha===hoy()?"Hoy":"Ese día";$("q-t").textContent=bajo?"Tu meta al día":K.faltan?"Restantes al día":"Cierre de la semana";
 for(const c of[...MAC,"kcal"]){const x=R[c],q=$("q-"+c),b=$("b-"+c),mas=x.r<0,u=c==="kcal"?"kcal":"g";q.classList.toggle("mas",mas&&!bajo);b.classList.toggle("mas",mas);
  q.innerHTML=!x.t?"–":bajo?`${n1(metas(st.fecha)[c])}<small>${u}</small>`:mas?`${n1(-x.r)}<small>${u} de más</small>`:x.faltan?`${n1(x.dia)}<small>${u}</small>`:`${n1(x.r)}<small>${x.r?u+" de menos":u}</small>`;$("a-"+c).innerHTML=x.prom==null?"–":`${n1(x.prom)}<small>${u}</small>`;
  b.style.setProperty("--v",x.t?Math.min(100,x.u/x.t*100)+"%":"0%");b.style.setProperty("--d",Math.min(100,R.dia/7*100)+"%")}
 const L=R.sin.map(dl),lista=L.length>1?L.slice(0,-1).join(", ")+" y "+L.at(-1):L[0]||"",tot=c=>n1(Math.max(0,R[c].r));
 $("q-n").textContent=!K.t?"Escribe tus datos en Más para ver cuánto te queda de la semana.":fut?"Esta semana todavía no empieza: es tu meta de cada día.":(bajo?`Vas muy arriba de tus calorías de la semana. Para compensar tendrías que comer menos de ${n1(PISO)} kcal al día, y eso no conviene. Vuelve a tu meta diaria.`:K.faltan?`Restantes: lo que toca en cada uno de los ${K.faltan===1?"1 día que falta":K.faltan+" días que faltan"}. En total quedan ${tot("c")} g de carbos, ${tot("g")} g de grasa, ${tot("p")} g de proteína y ${tot("kcal")} kcal.`.replace("cada uno de los 1 día","el día"):"Ya no faltan días en esta semana.")+(L.length?` Sin comida anotada: ${lista}. ${L.length>1?"Los cuento":"Lo cuento"} como meta cumplida.`:"")+(!bajo&&K.faltan&&K.dia<m*.9?" Vas arriba de tu meta. No lo recortes de golpe: vuelve a tu meta diaria.":"")}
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
 const la=!f.length,lb=n===3,va=!!st.ver.a,vb=!!st.ver.b;
 const tp=pintaPasos();$("e-a").textContent=la?"✓ Listo":st.fecha>hoy()?"":f.length===3?"Falta":f.length===2?"Faltan 2":"Falta "+f[0];
$("e-b").textContent=lb?"✓ Listo":st.fecha>hoy()?"":n?n+" de 3":"Falta";verComida(d,m,k);verCuerpo(d,tp);
 for(const[q,v]of[["a",va],["b",vb],["c",!!st.ver.c],["d",!!st.ver.d],["e",!!st.ver.e]]){$("r-"+q).hidden=$("s-"+q).hidden=!v;$("h-"+q).setAttribute("aria-expanded",v)}
 pintaCardio();verGasto();pintaAvisos();ponTodo()}
const pct=(a,b)=>b?Math.max(0,Math.min(100,a/b*100)).toFixed(1)+"%":"0%",barra=(a,b,k="")=>`<i class="pb ${k}" style="--v:${pct(a,b)}" aria-hidden="true"></i>`,NM={c:"Carbos",g:"Grasa",p:"Proteína"};
// Comida: lo de este día contra tu meta y, abajo, tu promedio de 7 días
function verComida(d,m,k){const es=st.fecha===hoy(),Q=prom7(st.fecha),q=k==null||!m.kcal?null:m.kcal-k,alto=q!==null&&k>m.kcal*1.05;
 $("t-b").innerHTML=k==null?(st.fecha>hoy()?"":"<b>Sin anotar</b>")+(m.kcal?` ${st.fecha>hoy()?"Meta":"· meta"} ${n1(m.kcal)} kcal`:""):`<b>${n1(k)}</b> ${m.kcal?`de ${n1(m.kcal)} kcal · ${q<0?`<span class="${alto?"rojo2":""}">${n1(-q)} de más</span>`:q===0?"meta cumplida":(es?"te quedan ":"quedaron ")+n1(q)}`:"kcal"}`;
 $("r-b").innerHTML=`<div class="gran"><b class="num" id="hk">${k==null?"–":n1(k)}</b><span>${m.kcal?`de ${n1(m.kcal)} kcal`:"kcal"}</span>${q==null?k==null&&st.fecha<=hoy()?'<em class="mut">Sin anotar</em>':"":`<em class="${alto?"rojo2":"dif"}" id="hq">${q<0?n1(-q)+" de más":q===0?"Meta cumplida":(es?"Te quedan ":"Quedaron ")+n1(q)}</em>`}</div>${barra(k||0,m.kcal,alto?"mas":"")}
<div class="m3">${MAC.map(c=>`<div><small>${NM[c]}</small><b>${d[c]==null?"–":n1(Math.round(d[c]))}<small>${m[c]?"/"+m[c]:""} g</small></b>${barra(d[c]||0,m[c])}</div>`).join("")}</div>
<div class="p7" id="p7"><small>Tu promedio de 7 días</small>${["kcal",...MAC].map(c=>`<div><small>${NM[c]||"kcal"}</small><b data-q="${c}">${Q(c)==null?"–":n1(Q(c))+(c==="kcal"?"":" g")}</b></div>`).join("")}</div>`}
// Cuerpo: peso con su línea de las últimas semanas, pasos y sueño
function verCuerpo(d,tp){const f=st.fecha,W=Object.entries(st.D).filter(([x,z])=>z.peso&&x<=f&&x>=ENLACE.inicio&&x>add(f,-29)).map(([x,z])=>[x,z.peso]).sort((a,b)=>a[0]<b[0]?-1:1),W7=W.filter(x=>x[0]>add(f,-7)),p7=W7.length?r1(W7.reduce((a,x)=>a+x[1],0)/W7.length):null,v=d.peso??p7,M=metaDe("pasos");
 $("t-a").innerHTML=d.peso==null&&d.pasos==null&&d.sueno==null?p7!=null&&f<=hoy()?`<b>${n1(p7)} kg</b> · promedio de 7 días`:f>hoy()?"":"<b>Sin datos</b>":[`<b>${d.peso!=null?n1(d.peso)+" kg":"Sin peso"}</b>`,d.pasos!=null?n1(d.pasos)+" pasos":"sin pasos",d.sueno!=null?horas(d.sueno)+" de sueño":"sin sueño"].join(" · ");
 $("r-a").innerHTML=`<div class="cu1"><div><span class="num">${v==null?"–":n1(v)}<small> kg</small></span><small>${d.peso!=null?W7.length>1?`Promedio 7 días: ${n1(p7)}`:f===hoy()?"Peso de hoy":"Peso de ese día":p7!=null?"Promedio 7 días":"Sin pesajes"}</small></div>${W.length>1?linea1(W):""}</div>
<div class="cu2"><div><small>Pasos</small><b>${d.pasos==null?"–":n1(d.pasos)}</b>${M?`<small>${tp?tp.replace(/ pasos$/,"").replace("de pasos ",""):"Meta "+n1(M)}</small>${barra(d.pasos||0,M)}`:""}</div><div><small>Sueño</small><b>${d.sueno==null?"–":horas(d.sueno)}</b></div></div>`}
const horas=x=>{const m=Math.round(x*60);return Math.floor(m/60)+" h"+(m%60?" "+m%60+" min":"")};
const linea1=W=>{const t0=+mk(W[0][0]),t1=+mk(W.at(-1)[0]),V=W.map(x=>x[1]),lo=Math.min(...V),hi=Math.max(...V),X=f=>4+(+mk(f)-t0)/(t1-t0||1)*152,Y=v=>6+(hi>lo?(hi-v)/(hi-lo):.5)*40,P=W.map(([f,v])=>[r1(X(f)),r1(Y(v))]);return`<svg viewBox="0 0 160 52" preserveAspectRatio="none" role="img" aria-label="Peso de ${n1(V[0])} a ${n1(V.at(-1))} kg"><polyline points="${P.map(p=>p.join(",")).join(" ")}" fill="none" stroke="var(--oro)" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`};
// Tu gasto real: cuántos días llevas, qué falta y el resultado de cada periodo de 14 días. La cuenta es la misma de Comida
const f2=f=>mk(f).getDate()+" "+MS[mk(f).getMonth()],rg=q=>`${f2(q.de)} al ${f2(q.a)}`,PARA={bajar:"Para bajar grasa",recomp:"Para recomposición",mantener:"Para mantenerte",subir:"Para ganar músculo"},cta=(n,a,b)=>`${n} ${n===1?a:b}`;
function verGasto(){const G=WEB?PLANPESO.gasto(hoy()):null;$("gasto").hidden=!G||!G.u;if(!G||!G.u)return;const{L,u,b,MINP,MINK}=G,F=L.filter(q=>q.fin),z=F.at(-1),c=b&&G.come(b.v),queda=14-u.dia+1,fp=Math.max(0,MINP-u.np),fk=Math.max(0,MINK-u.nk),hp=u.dias.some(d=>d.t==="hoy"&&d.p);
 const tira=(q,t,n)=>`<div><div class="fl3"><span>${t}</span><span>${n} de 14</span></div><div class="d14" role="img" aria-label="${t}: ${n} de 14">${u.dias.map((d,i)=>`${i===7?"<u></u>":""}<i class="${d[q]?"si":d.t==="ya"?"no":d.t==="hoy"?"ho":""}"></i>`).join("")}</div></div>`;
 const tarde=u.dia>4&&!u.dias.slice(0,4).some(d=>d.p),sin=tarde||fp>queda+(hp?0:1)?"pesajes":fk>queda?"días con comida":"",falta=[fp&&cta(fp,"pesaje","pesajes"),fk&&cta(fk,"día con comida","días con comida")].filter(Boolean).join(" y ");
 $("e-e").textContent=`Día ${u.dia} de 14`;$("t-e").innerHTML=c&&c.ok?`<b>${n1(b.v)} kcal al día</b> · siguiente resultado el ${f2(u.sale)}`:`<b>Resultado el ${f2(u.sale)}</b>${sin?"":falta?` · ${fp+fk===1?"falta":"faltan"} ${falta}`:" · ya tienes lo mínimo"}`;
 $("r-e").innerHTML=`${b?`<div class="gr1"><small>Último resultado, ${rg(b)}</small>${c&&c.ok?`<div class="gran"><b class="num">${n1(b.v)}</b><span>kcal al día</span></div><small>Es lo que gastas y lo que comerías para mantener tu peso. Margen: ±${n1(b.m)}.${b.n===1?" En el primer periodo puede salir alto por el agua que pierdes.":""}</small><div class="cu2"><div><small>Comiste</small><b>${n1(Math.round(b.k))}</b><small>kcal al día</small></div><div><small>${PARA[c.obj]}</small><b>${n1(c.k)}</b><small>${Math.abs(c.sem)<.05?"kcal al día":`${c.sem>0?"+":"−"}${n1(r1(Math.abs(c.sem)))} kg por semana`}</small></div></div>${G.meta&&G.meta!==c.k?`<small style="display:block;margin-top:10px">Tu meta sigue en ${n1(G.meta)} kcal. No cambia sola.</small>`:""}`:`<p>Salió poco creíble. Suele faltar comida por anotar.</p>`}</div>`:""}
${z&&z.falta.length?`<p class="mut" style="margin-bottom:14px">El periodo del ${rg(z)} no dio resultado: ${z.falta.map(f=>f==="comida"?`hubo ${cta(z.nk,"día","días")} con comida de ${MINK}`:`faltaron pesajes`).join(" y ")}.</p>`:""}
<div class="gm">${tira("p","Pesajes",u.np)}${tira("k","Días con comida",u.nk)}</div>
<p class="mut" style="margin-top:12px">${sin?`A este periodo ya no le alcanzan los ${sin}. El siguiente empieza el ${f2(u.sale)}.`:`<b style="color:var(--ink)">${F.length?"Siguiente resultado":"Resultado"} el ${f2(u.sale)}.</b> ${falta?`${fp+fk===1?"Falta":"Faltan"} al menos ${falta}.`:"Ya tienes lo mínimo. Cada día que anotes lo hace más exacto."}`}</p>`;
 const H=u.dias.filter(d=>d.t==="ya"&&(!d.p||!d.k));
 $("s-e").innerHTML=`${H.length?`<b>Días incompletos</b><div class="fal">${H.map(d=>`<button data-falta="${d.f}" data-q="${d.p?"b":"a"}">${corta(d.f)}: ${[!d.p&&"peso",!d.k&&"comida"].filter(Boolean).join(" y ")}</button>`).join("")}</div><p class="mut" style="margin:8px 0 16px">Toca uno para completarlo. El atajo también trae los últimos 7 días.</p>`:""}${F.length?`<b>Tu registro</b><table class="gh" style="margin:4px 0 14px"><thead><tr><th>Periodo</th><th>Comiste</th><th>Peso</th><th>Gasto</th></tr></thead><tbody>${[...F].reverse().map(q=>`<tr><td>${rg(q)}</td><td>${q.k?n1(Math.round(q.k)):"–"}</td><td>${q.v?`${q.cierra-q.ini>=.05?"+":q.cierra-q.ini<=-.05?"−":""}${n1(r1(Math.abs(q.cierra-q.ini)))} kg`:"–"}</td><td>${q.v?n1(q.v):"Sin dato"}</td></tr>`).join("")}</tbody></table>`:""}<p class="mut">Cuenta tu peso de la mañana y la comida de cada día terminado; la de hoy se suma mañana. Cada 14 días sale un resultado y empieza otro periodo.</p><a class="btn ancho" href="../nutricion/#gasto" style="margin-top:12px">Ver cómo se calcula</a>`}
$("s-e").addEventListener("click",e=>{const b=e.target.closest("[data-falta]");if(!b)return;suelta();st.fecha=b.dataset.falta;st.dsel=0;st.ed=null;cierra();st.ver[b.dataset.q]=true;pinta();$("s-"+b.dataset.q).closest("section").scrollIntoView({block:"start"})});
// Entrenamiento: lo que toca o lo que ya hiciste, y tus récords
const TROFEO='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8 20h8"/></svg>',pcz=z=>z.w?`${n1(z.w)}\u00a0lb\u00a0×\u00a0${z.r}`:`${z.r}\u00a0reps`;
function verSes(){const d=dia(),es=st.fecha===hoy(),s=deSes(),r=d?RD(d):null,cu=es?"Hoy":"Ese día";let h;
 if(s&&s.ej.length){const R=records(s),se=s.ej.reduce((a,x)=>a+x.sets.length,0),n=r.ej.filter(e=>deEj(s,e)).length;h=`<div class="ent"><small>${cu}, hecho</small><b>✓ ${esc(r.n)}</b><small>${d===100?s.ej.length+(s.ej.length===1?" ejercicio":" ejercicios"):`${n} de ${r.ej.length} ejercicios`}, ${se} ${se===1?"serie":"series"}</small></div>${cajaRec(R)}`}
 else if(d)h=`<div class="ent"><small>${es?"Hoy toca":st.fecha>hoy()?"Toca":"Tocaba"}</small><b>${esc(r.n)}</b><small>${r.ej.length} ejercicios, ${r.ej.reduce((a,e)=>a+e.n,0)} series</small></div>`;
 else{const f=proxima(0,st.fecha);h=`<div class="ent"><small>${cu}</small><b>${st.fecha<ARRANQUE?"Sin rutina":"Descanso"}</b><small>Sigue ${esc(RUT[diaDe(f)-1].n)}, ${corta(f)}</small></div>`}
 $("t-c").innerHTML=s&&s.ej.length?`<b>✓ ${esc(r.n)}</b> · ${s.ej.length} ${s.ej.length===1?"ejercicio":"ejercicios"}, ${s.ej.reduce((a,x)=>a+x.sets.length,0)} series${(n=>n?` · ${n} ${n===1?"récord":"récords"}`:"")(records(s).length)}`:d?`<b>${esc(r.n)}</b> · ${r.ej.length} ejercicios, ${r.ej.reduce((a,e)=>a+e.n,0)} series`:`<b>${st.fecha<ARRANQUE?"Sin rutina":"Descanso"}</b> · sigue ${(f=>`${esc(RUT[diaDe(f)-1].n)}, ${corta(f)}`)(proxima(0,st.fecha))}`;
 $("r-c").innerHTML=h;const q=$("entrenar"),hecho=s&&s.ej.length;q.hidden=!es||!!hecho;q.textContent=!d?"Entrenar hoy":enMarcha()?"Continuar":"Entrenar";q.href=d?"../rutinas/#entrenar":"../rutinas/";q.classList.toggle("pri",!!d)}
const enMarcha=()=>{try{const T=JSON.parse(localStorage.getItem("rutinas-jesus")).T;return!!T&&T.f===hoy()&&Object.values(T.h||{}).some(a=>a.length)}catch{return false}};
// Récord: tu mejor serie de un ejercicio cuando supera a todas tus sesiones anteriores. Se comparan series con el mismo tipo de carga.
// No cuentan las máquinas asistidas, donde más peso es más ayuda, ni un salto mayor a 60%, que casi siempre es un dato mal escrito
const e1=z=>z.w?z.w*(1+Math.min(z.r,20)/30):z.r;
function records(s){const R=[];if(!s||!s.ej)return R;const A=ses().filter(o=>o.fecha<s.fecha&&o.ej.length);for(const x of s.ej){if(/assist|asistid/i.test(x.s+" "+nomE(x)))continue;const w=x.sets.some(z=>z.w>0),L=x.sets.filter(z=>z.r>0&&(z.w>0)===w);if(!L.length)continue;
  const mejor=L=>L.reduce((a,z)=>!a||e1(z)>e1(a)?z:a,null),z=mejor(L),a=mejor(A.flatMap(o=>o.ej.filter(y=>mismo(y,x)).flatMap(y=>y.sets.filter(z=>z.r>0&&(z.w>0)===w))));if(!a)continue;const p=e1(z)/e1(a)-1;if(p>.002&&p<=.6)R.push({n:nomE(x),z,a,p})}
 return R.sort((a,b)=>b.p-a.p)}
const cajaRec=R=>R.length?`<div class="rec">${TROFEO}<span><b>${R.length===1?"Récord personal":R.length+" récords personales"}</b>${R.slice(0,3).map(x=>`${esc(x.n)}: ${pcz(x.z)}`).join("<br>")}${R.length>3?`<br>y ${R.length-3} más`:""}</span></div>`:"";
function festeja(R){if(!R.length)return;abreH(R.length===1?"Récord personal":R.length+" récords personales",`${R.map(x=>`<div class="tj" style="margin:0 0 10px;background:var(--tin);border-color:transparent"><b>${esc(x.n)}</b><div class="gran" style="margin-top:4px"><span class="num" style="font-size:32px;color:var(--ac)">${pcz(x.z)}</span><em class="oro">+${n1(Math.max(1,Math.round(x.p*100)))}%</em></div><small>Antes: ${pcz(x.a)}</small></div>`).join("")}<p class="mut">Comparo tu mejor serie con todas tus sesiones anteriores, según la fuerza estimada para una repetición.</p>`)}
const abreH=(t,h)=>{$("dt").textContent=t;$("dc").innerHTML=h;if(!$("dlg").open)$("dlg").showModal()};$("dlg-ok").onclick=()=>$("dlg").close();$("dlg").onclick=e=>{if(e.target===$("dlg"))$("dlg").close()};
// Avisos de Hoy: solo lo que pide tu atención
const VISTA="semana-vista",SV={res:'<path d="M4 4v16h16M8 15l3.500-4 3 2.500L20 7.500"/>',sug:'<path d="M9 18h6M10 21h4M8.500 15A6 6 0 1 1 15.500 15c-.5.4-.5 1-.5 1h-6s0-.6-.5-1z"/>',ojo:'<path d="M12 4 3 20h18zM12 10v4M12 17h.01"/>'};
function pintaAvisos(){const h=hoy(),L=[];if(st.listo&&st.fecha===h){const u=add(lunes(h),-7),v=localStorage.getItem(VISTA)||"",w=mk(h).getDay();
  if(u>=lunes(ENLACE.inicio)&&v<u&&w>=1&&w<=3&&semana(u).some(f=>st.D[f]||entreno(f)))L.push(["res","Tu semana está lista",`Del ${rango(u)}. Mira cómo te fue.`,'data-ir="semana"']);
  const G=PLANPESO.gasto(h),gz=G&&G.L.filter(q=>q.fin).at(-1);if(gz&&gz.v&&G.u.dia<=3&&G.come(gz.v).ok)L.push(["res",`Tu gasto real: ${n1(gz.v)} kcal`,`Del ${rg(gz)}. Mira cuánto comer.`,'data-ir="gasto"']);
  const V=Object.values(st.D).some(d=>d.peso)?PLANPESO.veredicto(h):null;if(V)L.push([V.tipo==="mal"||V.tipo==="ojo"?"ojo":"sug",V.t,"Mira qué sugiero",'href="../nutricion/#sugiero"']);
  const c=window.NUBE&&NUBE.cfg(),t=window.RESPALDO&&RESPALDO.toca(st.D,st.S);if(c&&NUBE.falla())L.push(["ojo","La sincronización necesita revisión","Tus datos siguen en este aparato",'data-ir="sincro"']);else if(t)L.push(["ojo",t.replace(/\.$/,""),c?"Abrir sincronización":"Guardar una copia",`data-ir="${c?"sincro":"resp"}"`])}
 $("avisos").innerHTML=L.map(([k,t,x,a])=>{const e=a.startsWith("href")?"a":"button";return`<${e} class="avi ${k==="ojo"?"rojo":""}" ${a}><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${SV[k]}</svg><span><b>${esc(t)}</b><small>${esc(x)}</small></span></${e}>`}).join("")}
const rango=l=>{const a=mk(l),b=mk(add(l,6));return a.getDate()+(a.getMonth()===b.getMonth()?"":" "+MS[a.getMonth()])+" al "+b.getDate()+" "+MS[b.getMonth()]};
$("avisos").addEventListener("click",e=>{const b=e.target.closest("[data-ir]");if(!b)return;const k=b.dataset.ir;if(k==="gasto"){st.ver.e=true;pintaDia()}if(k==="gasto")return $("gasto").scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});if(k==="semana"){const l=add(lunes(hoy()),-7);navega("prog");st.sm=l;st.vp.sem=true;return pintaProg()}navega("mas",k)});

// Un dato que no se entiende o es imposible no se guarda ni borra el anterior
const NOMC={peso:"peso",pasos:"pasos",sueno:"sueño",c:"carbos",g:"grasa",p:"proteína"},malo=(c,k,t)=>{const[a,b]=LIMITE[k];aviso(`No guardé «${t.trim().slice(0,12)}» en ${c}. Escribe un número de ${n1(a)} a ${n1(b)}.`)};
function gDia(){const f=st.fecha,a=st.D[f]||{},v={...a,sync:false};for(const c of CAMPOS){const x=leeCampo(c,$("d-"+c).value);if(Number.isNaN(x))continue;if(x!=null)v[c]=x;else delete v[c]}
 if(CAMPOS.every(c=>(a[c]??null)===(v[c]??null)))return;if(MAC.some(c=>(a[c]??null)!==(v[c]??null)))delete v.kcal;guarda("dias/"+f,v);pintaDia()}

/* ---------- cardio ---------- */
const cardioDe=f=>(st.D[f]||{}).cardio||[],minC=L=>L.reduce((a,c)=>a+c.m,0),semC=()=>semana().flatMap(cardioDe),sesC=n=>n+(n===1?" sesión":" sesiones");
function pintaCardio(){const L=cardioDe(st.fecha),W=semC(),P=WEB&&REGISTRO_WEB.plan();$("e-d").textContent=L.length?`✓ ${minC(L)} min ${st.fecha===hoy()?"hoy":"ese día"}`:"";$("t-d").innerHTML=`<b>${P?`${W.length} de ${sesC(P.d)}`:W.length?sesC(W.length):"Todavía nada"}</b> esta semana${W.length?" · "+minC(W)+" min":""}`;$("r-d").innerHTML=`<b>${P?`${W.length} de ${sesC(P.d)}`:W.length?sesC(W.length):"Todavía nada"}</b> <span class="mut">esta semana${W.length?", "+minC(W)+" min":""}${P?`. Meta: ${P.m} min cada una`:""}</span>${P?`<i class="pb" style="--v:${pct(W.length,P.d)};margin-top:8px" aria-hidden="true"></i>`:""}`;
 $("k-l").innerHTML=L.map((c,i)=>`<div class="kc"><b>${esc(c.t)}</b><span class="num">${c.m} min</span><button data-kx="${i}" aria-label="Borrar ${esc(c.t)}, ${c.m} minutos"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13M10 11v5.500M14 11v5.500"/></svg></button>${c.de==="atajo"?"<small>Del Apple Watch</small>":""}</div>`).join("")}
$("k-l").addEventListener("click",e=>{const b=e.target.closest("[data-kx]");if(!b)return;const f=st.fecha,L=cardioDe(f).filter((_,i)=>i!==+b.dataset.kx),v={...st.D[f],sync:false};if(L.length)v.cardio=L;else delete v.cardio;guarda("dias/"+f,v);pintaDia()});
$("k-f").addEventListener("submit",e=>{e.preventDefault();const m=duraC($("k-m").value);if(!m){$("k-e").hidden=false;return}$("k-e").hidden=true;suelta();const f=st.fecha;guarda("dias/"+f,{...st.D[f],cardio:[...cardioDe(f),{t:$("k-t").value,m,de:"mano"}],sync:false});$("k-m").value="";$("k-m").blur();pintaDia()});

/* ---------- tabla de la semana, solo lectura ---------- */
function pintaSemana(){const F=semana(st.sm||hoy()),K=["c","g","p","kcal"],h=hoy(),V=valor,pr=c=>{const v=F.map(f=>V(f,c)).filter(x=>x!=null);return v.length?v.reduce((a,b)=>+a+ +b)/v.length:null},m=metas(),P=pr("peso"),Q=promPasos(F.map(f=>[f,V(f,"pasos")]),h),Z=pr("sueno"),R=quedan(F[6]<h?F[6]:h,F[6]<h?F[6]:h);
 // La resta usa el mismo cálculo que Comida y Cuerpo. Solo en la semana en curso, mientras falten días
 const X=F[0]<=h&&F[6]>=h?["pasos",...K].map(c=>{const x=R[c];return!x.t||!x.faltan?"":c==="pasos"?Math.max(0,x.dia):R.bajo?m[c]:x.r<0?"−"+-x.r:x.dia}):[],hay=X.some(x=>x!==""),men=X.some(x=>/^−/.test(x)),red=c=>{const v=pr(c);return v==null?"":Math.round(v)};
 const L=(t,a,k="")=>`<div class="${k}"><b>${t}</b>${a.map(x=>`<span>${x??""}</span>`).join("")}</div>`;
 $("tabla").innerHTML=L("",["Peso","Pasos","Sueño","Carb","Grasa","Prot","kcal"])+F.map(f=>L(DM[mk(f).getDay()]+" "+mk(f).getDate(),["peso","pasos","sueno",...K].map(c=>c==="sueno"&&V(f,c)!=null?V(f,c).toFixed(1):V(f,c)))).join("")+L("Prom.",[P&&r1(P).toFixed(1),Q?Math.round(Q.v):"",Z!=null?r1(Z).toFixed(1):"",...K.map(red)],"m")+L("Meta",["",st.M.pasos||"","",...K.map(c=>m[c]||"")])+(hay?L("Resta",["",X[0],"",...X.slice(1)]):"");
 $("nota").hidden=!hay;$("nota").textContent="Resta: lo que toca en cada día que falta para cerrar la semana en tu meta."+(R.sin.length||R.pasos.t&&R.pasos.sin.length?" Un día pasado sin datos cuenta como meta cumplida.":"")+(R.pasos.t&&X[0]!==""&&R.pasos.abierto?" En pasos, hoy también cuenta como día que falta.":"")+(Q&&Q.n&&F.includes(h)&&V(h,"pasos")!=null?" El promedio de pasos no incluye hoy, porque el día sigue en curso.":"")+(R.bajo?" En comida va tu meta de siempre, porque compensar pediría menos de 1,500 kcal.":"")+(men?" Con signo menos: lo que ya te pasaste.":"");}

/* ---------- Salud: los datos llegan en la dirección que abre el Atajo ---------- */
const PRE=(WEB?location.origin+location.pathname:"")+"#salud-";
// Desde Rutinas se llega directo a pegar el entrenamiento
function vaStrong(){if(!WEB||location.hash!=="#strong"||!st.listo)return false;history.replaceState(null,"",location.pathname);suelta();st.tab="hoy";st.fecha=hoy();st.dsel=0;pinta();abrePega(true);$("rutina").scrollIntoView({block:"start"});return true}
function salud(pegado){if(!st.db||!st.listo)return;if(typeof pegado!=="string"&&vaStrong())return;const pega=typeof pegado==="string",h=pega?pegado.trim():location.hash;if(/salud7-/i.test(h))return saludSemana(h,pega);const R=leeSalud(h,hoy());
 if(!R){if(/salud/i.test(h)||pega&&h)aviso("Llegó un texto de Salud, pero no lo pude leer: "+h.slice(-90));return}
 if(WEB){for(const f in R.otros)if(f<ENLACE.inicio)delete R.otros[f];if(R.f<ENLACE.inicio){if(!pega)limpiaLiga();return aviso("Ese día es anterior al inicio de tu registro. No lo guardé.")}}
 suelta();const a=st.D[R.f]||{};if(!pega&&Object.values(st.D).some(d=>d.auto&&d.auto.de===huella(h))){if(WEB){limpiaLiga();aviso("Esos datos ya estaban guardados.",4000)}return}llena(R.f,R.v,h,pega,R.cardio);for(const f in R.otros)llena(f,{},null,pega,R.otros[f]);if(!pega)limpiaLiga();st.fecha=R.f;st.dsel=0;st.ed=null;st.tab="hoy";cierra();pinta();const y=Object.keys(R.v),com=y.some(c=>MAC.includes(c)||c==="kcal"),si=[y.includes("peso")&&"peso",y.includes("pasos")&&"pasos",y.includes("sueno")&&"sueño",com&&"comida",(R.cardio&&R.cardio.length||Object.keys(R.otros).length)&&"cardio"].filter(Boolean),no=[!y.includes("pasos")&&"pasos",!y.includes("sueno")&&(R.n.x>0?"sueño (Salud tiene registros, pero ninguno de tiempo dormido)":"sueño"),!com&&(R.n.y==null?"comida":R.n.y>0?"comida de hoy (sí hay de otros días)":"comida (Salud no tiene proteína en 7 días)")].filter(Boolean);
 aviso("Salud: "+(si.length===1&&si[0]!=="pasos"?"llegó ":"llegaron ")+si.join(", ")+(no.length?". Sin datos: "+no.join(", "):""))}
// Una corrida actualiza los últimos 7 días. Lo que escribiste a mano no se toca
function saludSemana(h,pega){const D=leeSemana(h,hoy(),WEB?ENLACE.inicio:""),H=hoy();if(!D)return aviso("Llegó un texto de Salud, pero no lo pude leer. Corre el atajo otra vez.");
 suelta();if(!pega&&Object.values(st.D).some(d=>d.auto&&d.auto.de===huella(h))){limpiaLiga();return aviso("Esos datos ya estaban guardados.",4000)}
 const p0=(st.D[H]||{}).peso,p1=((D[H]||{}).v||{}).peso,cam=Object.keys(D).sort().filter(f=>llena(f,D[f].v,null,pega,D[f].cardio));llena(H,{},h,pega);if(!pega)limpiaLiga();st.fecha=H;st.dsel=0;st.ed=null;st.tab="hoy";cierra();pinta();
 const v=(D[H]||{v:{}}).v,no=[v.peso==null&&"peso",v.pasos==null&&"pasos",v.sueno==null&&"sueño",!MAC.some(c=>v[c]!=null)&&"comida"].filter(Boolean),n=cam.map(f=>f===H?"hoy":f===add(H,-1)?"ayer":DL[mk(f).getDay()].toLowerCase()+" "+mk(f).getDate()),y=n.length>1?n.slice(0,-1).join(", ")+" y "+n.at(-1):n[0];
 aviso((y?"Salud: actualicé "+y+".":"Salud: todo estaba al día.")+(no.length?" Hoy sin datos: "+no.join(", ")+".":"")+(p0!=null&&p1!=null&&p0!==p1?` Dejé tu primer peso de hoy, ${n1(p0)} kg.`:""))}
const limpiaLiga=()=>{if(WEB)history.replaceState(null,"",location.pathname)};
addEventListener("hashchange",()=>salud());
$("pega-s").addEventListener("input",e=>{clearTimeout(st.tp);st.tp=setTimeout(()=>{const t=e.target.value;if(!t.trim())return;e.target.value="";e.target.blur();salud(t)},250)});
// Solo llena lo vacío o lo que ya venía de Salud; nunca pisa lo que escribiste.
// El peso que vale es el de la mañana: el primero que llega en el día se queda, aunque después te peses otra vez
function llena(f,V,de,pega,K){const a=st.D[f]||{},v={...a,auto:{...a.auto},sync:false};let n=0;if(de){v.auto.de=huella(de);v.auto.via=pega?"pega":"liga"}
 for(const c in V)if((a[c]==null||(c!=="peso"&&a.auto&&a.auto[c]===a[c]))&&a[c]!==V[c]){v[c]=v.auto[c]=V[c];n++}
 if(K&&K.length){v.cardio=uneCardio(a.cardio,K);if(JSON.stringify(v.cardio)!==JSON.stringify(a.cardio))n++}
 if(n||de)guarda("dias/"+f,v);return n}

/* ---------- sesión del día ---------- */
const carga=w=>w===0?"peso corporal":w==null?"carga por encontrar":n1(w)+" lb";
const series=x=>x.sets.map(z=>(z.w?n1(z.w)+"×":"")+z.r).join(", ");
const idSes=()=>{const d=dia();return d===100?sidA():d?claveS(st.S,st.fecha,RD(d).n,d)||st.fecha+"_1":st.fecha+"_0"};
function proxima(d,desde){let f=desde<ARRANQUE?ARRANQUE:desde;for(let i=0;i<8;i++,f=add(f,1))if(d?diaDe(f)===d:diaDe(f))return f}
const deSes=()=>{const s=st.S[idSes()];return s&&!s.borrada?s:null},deEj=(s,e)=>s&&s.ej.find(y=>mismo(y,e));
const cabEj=(e,i,p,x)=>`<button class="ck" data-ok="${i}" aria-pressed="${!!x}" aria-label="${esc(e.s)}: ${x?"hecho, abrir":"marcar como hecho"}">✓</button><button class="nom" data-ed="${i}" aria-expanded="${st.ed===i}"><b>${esc(e.s)}</b>${x?series(x)+(x.rir!=null?" · RIR "+x.rir:""):p.n+" × "+p.r+" · "+carga(p.w)+" · RIR "+p.rir}</button>`;
function pintaSes(){const d=dia(),box=$("ses");const hz=hechas(st.fecha),op=(d?"":`<option value="0">${st.fecha<ARRANQUE?"Sin rutina":"Descanso"}</option>`)+RUT.map(r=>`<option value="${r.d}">${esc(r.n)}${hz.has(r.d)?" ✓ hecha":r.d===diaDe(st.fecha)&&r.d!==d?" (la de este día)":""}</option>`).join("")+(ajenas(st.fecha).length?`<option value="100">${esc(RD(100).n)} (otra rutina)</option>`:"");
 // La lista no se vuelve a armar si no cambió: hacerlo mientras está abierta la cerraba
 if(st.op!==op)$("cual").innerHTML=st.op=op;if($("cual").value!==String(d))$("cual").value=String(d);avisaRut(d,hz);
 if(!d){const f=proxima(0,st.fecha);$("n-ej").hidden=true;$("e-c").textContent=fuerzaTxt();verSes();$("pista").hidden=true;box.innerHTML=`<p class="mut" style="margin-top:8px">Sigue ${esc(RUT[diaDe(f)-1].n)}, ${corta(f)}. Si entrenas este día, elige la rutina aquí arriba.</p>`;return}
 const r=RD(d),s=deSes(),S=ses(),extra=s?s.ej.filter(x=>!r.ej.some(e=>mismo(e,x))):[];
 box.innerHTML=r.ej.map((e,i)=>{const p=plan(e,st.fecha,S),x=deEj(s,e);let ed="";
  if(st.ed===i){const u=ultima(S,e,st.fecha),n=Math.max(p.n,x?x.sets.length:0);
   ed=`<div class="ed"><small>${x&&d!==100?`Plan: ${p.n} × ${p.r} · ${carga(p.w)} · RIR ${p.rir}. `:""}Descanso ${e.desc>=120?n1(e.desc/60)+" min":e.desc+" s"}. ${st.fecha<NORMAL||d===100?"":esc(p.por)+". "}${u?"Última vez, "+corta(u.fecha)+": "+series(u)+".":""}</small><div class="set cabs"><span></span><span>Peso (lb)</span><span></span><span>Reps</span></div><div class="sets">${Array.from({length:n},(_,k)=>filaSet(i,k,p,x&&x.sets[k])).join("")}</div>
   <div class="acc"><label>RIR final<input inputmode="numeric" id="rir-${i}" value="${x&&x.rir!=null?x.rir:""}"></label><button data-mas="${i}"${n>=4?" hidden":""}>Otra serie</button>${x?`<button data-quita="${i}">Quitar</button>`:""}</div></div>`}
  return`<div class="ej" data-i="${i}">${cabEj(e,i,p,x)}${ed}</div>`}).join("")+(extra.length?`<p class="aviso">También guardado: ${extra.map(x=>esc(nomE(x))+" ("+series(x)+")").join("; ")}. ${WEB?"No está en la rutina de este día.":"No está en la rutina, así que no va al documento."}</p>`:"");cuenta()}
const cuenta=()=>{const r=RD(dia()),s=deSes();const n=r.ej.filter(e=>deEj(s,e)).length,t=r.ej.length;$("e-c").textContent=fuerzaTxt();verSes();$("n-ej").hidden=false;$("n-ej").textContent=`${r.n}: ${n} de ${t} ejercicios hechos`;$("pista").hidden=n>0};
// Rutinas ya hechas en la semana, con su fecha
const hechas=f=>new Map(ses().filter(s=>lunes(s.fecha)===lunes(f)&&s.ej.length).map(s=>[diaS(s),s.fecha]).filter(x=>x[0]!==100));
function avisaRut(d,hz){const q=$("otra-r"),c=diaDe(st.fecha),y=L=>L.length>1?L.slice(0,-1).join(", ")+" y "+L.at(-1):L[0],u=d&&hz.get(d),fal=RUT.filter(r=>!hz.has(r.d)).map(r=>r.n);let t="";if(d===100){q.hidden=false;q.textContent="Este entrenamiento es de otra rutina. Cuenta igual en tu progreso.";return}
 if(u&&u!==st.fecha)t=`Ya hiciste ${RUT[d-1].n} el ${corta(u)}.${fal.length?` Esta semana te ${fal.length>1?"faltan":"falta"} ${y(fal)}.`:""}`;else if(d&&c&&d!==c&&!hz.has(c))t=`Cambiaste ${RUT[c-1].n} por ${RUT[d-1].n}. ${RUT[c-1].n} queda pendiente esta semana.`;q.hidden=!t;q.textContent=t}
// Sesiones de fuerza de la semana elegida: cada día de la rutina cuenta una vez
const fuerzaS=f=>new Set(ses().filter(s=>lunes(s.fecha)===lunes(f)&&s.ej.length).map(s=>norm(nomS(s)))).size,fuerzaTxt=()=>`Semana: ${fuerzaS(st.fecha)} de ${RUT.length}`;
const filaSet=(i,k,p,z)=>`<div class="set${k>=p.n?" extra":""}"><span class="num">${k+1}</span><input inputmode="decimal" id="w-${i}-${k}" aria-label="Carga en lb, serie ${k+1}" placeholder="${p.w?p.w+" lb":p.w===0?"corporal":"lb"}" value="${z&&z.w?z.w:""}"><span class="por" aria-hidden="true">×</span><input inputmode="numeric" id="r-${i}-${k}" aria-label="Repeticiones, serie ${k+1}" placeholder="${p.r} reps" value="${z?z.r:""}"><button data-x="${i}-${k}" aria-label="Borrar serie ${k+1}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13M10 11v5.500M14 11v5.500"/></svg></button></div>`;
// Guarda un ejercicio de la sesión abierta. sets vacío = quitarlo.
function ponEj(i,sets,rir){const d=dia(),r=RD(d),e=r.ej[i],id=idSes(),v=st.S[id],s=deSes(),x=deEj(s,e);
 if(!sets.length&&!x)return;if(x&&JSON.stringify([x.sets,x.rir??null])===JSON.stringify([sets,rir??null]))return;
 const N=x=>norm(nomE(x)),ord=r.ej.map(N),ej=[...(s?s.ej:[]).filter(y=>!mismo(y,e)),...(sets.length?[{s:x?x.s:e.s,...(x&&typeof x.e==="string"?{e:x.e}:!x&&e.e?{e:e.e}:{}),sets,rir:rir??null}]:[])].sort((a,b)=>(ord.indexOf(N(a))+99)%99-(ord.indexOf(N(b))+99)%99);
 guarda("sesiones/"+id,{fecha:st.fecha,d:+id.split("_")[1],n:r.n,ej,...(ej.length?{}:{borrada:true}),sync:false});if(d===100&&!ej.length)return;cuenta();
 // Actualiza el renglón un poco después, para no quitarle el botón a un toque en curso.
 const n=$("ses").querySelector(`.ej[data-i="${i}"] .nom`),k=$("ses").querySelector(`.ej[data-i="${i}"] .ck`);
 setTimeout(()=>{if(!n||!n.isConnected||idSes()!==id)return;const y=deEj(deSes(),e),t=document.createElement("div");t.innerHTML=cabEj(e,i,plan(e,st.fecha,ses()),y);n.innerHTML=t.lastChild.innerHTML;k.setAttribute("aria-pressed",!!y)},350)}
function juntaEj(completa){const i=st.ed,d=dia();if(i==null||!d||!$("r-"+i+"-0"))return;const e=RD(d).ej[i],p=plan(e,st.fecha,ses()),sets=[];
 for(let k=0;$("r-"+i+"-"+k);k++){const R=num($("r-"+i+"-"+k).value);let w=num($("w-"+i+"-"+k).value);if(!(R>=1&&R<=200))continue;if(w<0||w>2000)w=null;if(w==null){w=p.w??0;if(completa&&w)$("w-"+i+"-"+k).value=w}sets.push({w,r:R})}
 const ri=num($("rir-"+i).value);ponEj(i,sets,ri>=0&&ri<=10?ri:null)}

/* ---------- Strong ---------- */
// Qué ejercicio de la rutina se parece más a un nombre de Strong. Lo que dice el aparato pesa menos que el movimiento
const APA=new Set(["machine","cable","dumbbell","barbell","smith","plate","loaded","single","arm","seated","standing","weighted","assisted","iso","lateral2"]),VAC=new Set(["with","the","and","for","from","style","grip"]);
const raiz=t=>new Set(norm(t).replace(/\bflye?s?\b/g,"fly").replace(/pull ?downs?/g,"pulldown").replace(/pull ?ups?/g,"pullup").replace(/push ?ups?/g,"pushup").replace(/triceps?/g,"tricep").replace(/biceps?/g,"bicep").split(" ").filter(w=>w.length>1&&!VAC.has(w)).map(w=>w.length>4?w.replace(/s$/,""):w));
function parecido(s,L){const a=raiz(s),p=w=>APA.has(w)?.35:1,R=L.map(n=>{const b=raiz(n);let c=0,t=0;for(const w of new Set([...a,...b])){t+=p(w);if(a.has(w)&&b.has(w))c+=p(w)}return[c/t,n]}).sort((x,y)=>y[0]-x[0]);return R[0]&&R[0][0]>=.3&&(!R[1]||R[0][0]>R[1][0]+.04)?R[0][1]:null}
const EXN=WEB?new Map([...EJN.values()].map(e=>[norm(e.n),e.n])):new Map();
// Resuelve cada nombre: lo que elegiste ahora, lo que ya habías enlazado o el nombre exacto. Lo dudoso se pregunta una sola vez
function enlaza(s){const D=s.d?RUT[s.d-1].ej.map(nomE):[],R=s.ej.map(x=>{const k=norm(x.s),v=st.en[k]!==undefined?st.en[k]:ENLACE.conocido(x.s)??EXN.get(k)??null;return{x,k,v,fijo:st.en[k]!==undefined}}),ya=new Set(R.filter(r=>r.v&&D.includes(r.v)).map(r=>r.v));
 for(const r of R)if(!r.fijo&&(r.v===null||r.v&&D.length&&!D.includes(r.v))){const q=parecido(r.x.s,D.filter(n=>!ya.has(n)));if(r.v===null){if(q){r.sug=q;r.v=q;ya.add(q)}else r.falta=true}else if(q)r.pide=q}
 return R}
const opEj=(d,v)=>{const D=d?[...new Set(RUT[d-1].ej.map(nomE))]:[],M=new Map();for(const e of EJN.values())if(!D.includes(e.n))(M.get(e.m)||M.set(e.m,[]).get(e.m)).push(e.n);const o=n=>`<option value="${esc(n)}"${n===v?" selected":""}>${esc(n)}</option>`;
 return`<option value="?"${v===null?" selected":""}>Elige uno</option>${D.length?`<optgroup label="${esc(RUT[d-1].n)}">${D.map(o).join("")}</optgroup>`:""}${[...M].sort((a,b)=>a[0].localeCompare(b[0],"es")).map(([m,L])=>`<optgroup label="${esc(m)}">${L.sort().map(o).join("")}</optgroup>`).join("")}<option value=""${v===""?" selected":""}>No está en la lista</option>`};
const filaEn=(r,d)=>{const q=r.sug||r.falta||r.fijo;return`<div class="enl"><b>${esc(r.x.s)}</b>${r.x.sets.length?`<small>${series(r.x)}${r.x.fix?" (corregido a lb)":""}</small>`:""}${q?`<label>${r.falta?"¿Cuál ejercicio es?":r.sug?"Creo que es este. Revísalo":"Lo guardo como"}<select data-en="${esc(r.k)}">${opEj(d,r.v)}</select></label>`:`<small>${r.v&&norm(r.v)!==r.k?`Lo guardo como ${esc(r.v)}. `:r.v===""?"Lo guardo con ese nombre. ":""}<button class="liga2" data-cam="${esc(r.k)}">Cambiar</button></small>`}${r.pide?`<small>Tu rutina pide ${esc(r.pide)}. <button class="liga2" data-es="${esc(r.k)}" data-n="${esc(r.pide)}">Es ese</button></small>`:""}</div>`};
function revisa(t){if(typeof t!=="string")t=$("txt").value;const b=$("prev-s");st.en={};st.imp=[];if(!t.trim()){b.innerHTML="";return}
 st.imp=leeStrong(t,{desde:$("desde").value,uni:$("uni").value,fix:$("fix").checked,fecha:st.fecha});
 if(!st.imp.length){b.innerHTML=`<p class="aviso">No encontré entrenamientos de Strong ahí. El texto debe traer líneas como «Serie 1: 260 lb × 8»; el archivo debe ser el CSV que exporta Strong.</p>`;return}
 previa()}
function previa(){const b=$("prev-s"),n=st.imp.length,uno=n<=2,ok=WEB?st.imp:st.imp.filter(s=>s.d);let caja;
 if(!WEB)caja=st.imp.map(s=>`<div class="aviso"><h3>${s.d?RUT[s.d-1].n:esc(s.nombre)} · ${corta(s.fecha)}</h3>${s.d?"":"<p>No coincide con tus cinco rutinas, así que no se guarda.</p>"}<p>${uno?s.ej.map(x=>`${esc(x.s)}: ${series(x)}${x.fix?" <b>(corregido a lb)</b>":""}`).join("<br>"):s.ej.reduce((a,e)=>a+e.sets.length,0)+" series en "+s.ej.length+" ejercicios"}</p></div>`).join("");
 else if(uno)caja=st.imp.map((s,i)=>`<div class="aviso"><h3>${corta(s.fecha)}</h3><label>Día de tu rutina<select data-dia="${i}">${RUT.map(r=>`<option value="${r.d}"${r.d===s.d?" selected":""}>${esc(r.n)}</option>`).join("")}<option value="0"${s.d?"":" selected"}>Otro: ${esc(s.nombre)}</option></select></label>${enlaza(s).map(r=>filaEn(r,s.d)).join("")}</div>`).join("");
 else{const M=new Map();for(const s of st.imp)for(const r of enlaza(s))if(r.sug||r.falta||r.fijo){const q=M.get(r.k);if(q)q.c++;else M.set(r.k,{...r,x:{s:r.x.s,sets:[]},c:1,d:s.d})}const L=[...M.values()].sort((a,b)=>b.c-a.c).slice(0,20),o=st.imp.filter(s=>!s.d).length;
  caja=(L.length?`<div class="aviso"><h3>Enlaza estos nombres una sola vez</h3>${L.map(r=>filaEn(r,r.d)).join("")}</div>`:"")+(o?`<p class="aviso">${o===1?"1 sesión no es":o+" sesiones no son"} de tu rutina en uso. ${o===1?"La guardo":"Las guardo"} con el nombre que ${o===1?"traía":"traían"}.</p>`:"")+st.imp.slice(0,40).map(s=>`<div class="aviso"><b>${esc(s.d?RUT[s.d-1].n:s.nombre)} · ${corta(s.fecha)}</b><br>${s.ej.reduce((a,e)=>a+e.sets.length,0)} series en ${s.ej.length} ejercicios</div>`).join("")}
 b.innerHTML=(ok.length?`<p style="margin-top:12px;font-weight:600">Encontré ${ok.length} ${ok.length===1?"sesión":"sesiones"}</p>${WEB?"":'<button class="pri ancho" id="g-env" style="margin-top:8px">Guardar y enviar</button><button class="ancho" id="g" style="margin-top:8px">Solo guardar</button>'}`:"")+caja+(WEB?'<button class="pri ancho" id="g" style="margin-top:10px">Guardar</button>':"")}
function importa(){const v=[];for(const s of st.imp){if(!WEB&&!s.d)continue;const n=s.d?RUT[s.d-1].n:String(s.nombre||"Entrenamiento").slice(0,40),id=claveS(st.S,s.fecha,n,s.d||1);if(!id)continue;const a=st.S[id],ant=a&&!a.borrada?a.ej:[],R=WEB?enlaza(s):null;
  const ej=s.ej.map((x,i)=>{const y={s:x.s,...(R&&R[i].v!==null?{e:R[i].v}:{}),sets:x.sets},q=ant.find(z=>mismo(y,z));y.rir=x.rir??(q||{}).rir??null;return y});
  // Strong manda en lo que trae; se conserva el RIR y los ejercicios que solo se anotaron aquí.
  guarda("sesiones/"+id,{fecha:s.fecha,d:+id.split("_")[1],n,ej:[...ej,...ant.filter(y=>!ej.some(x=>mismo(x,y)))],sync:false});v.push({id,fecha:s.fecha,d:s.d})}
 st.imp=[];st.en={};$("txt").value="";$("csv").value="";$("prev-s").innerHTML="";abrePega(false);if(!v.length)return;for(const x of v)if(x.d)fijaRut(x.fecha,x.d);st.fecha=v[0].fecha;st.dsel=v[0].d||100;st.sid=v[0].id;st.ed=null;pinta();aviso(v.length===1?"Sesión guardada":v.length+" sesiones guardadas",4000);if(v.length===1)festeja(records(st.S[v[0].id]))}
$("prev-s").addEventListener("change",e=>{const x=e.target.dataset;if(x.en!==undefined){if(e.target.value==="?")delete st.en[x.en];else st.en[x.en]=e.target.value;previa()}if(x.dia!==undefined){st.imp[+x.dia].d=+e.target.value;previa()}});
$("prev-s").addEventListener("click",e=>{const z=e.target.closest("[data-es]");if(z){st.en[z.dataset.es]=z.dataset.n;return previa()}const b=e.target.closest("[data-cam]");if(!b)return;const k=b.dataset.cam;let v="";for(const s of st.imp)for(const r of enlaza(s))if(r.k===k)v=r.v??"";st.en[k]=v;previa();const q=[...document.querySelectorAll("#prev-s [data-en]")].find(q=>q.dataset.en===k);q&&q.focus()});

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
// Detalles abiertos de Progreso y de Más. Al entrar, ninguno: lo importante ya está a la vista
const pl={};
function pliega(){for(const b of document.querySelectorAll("[data-pl]")){const v=!!pl[b.dataset.pl];b.setAttribute("aria-expanded",v);if(b.dataset.t)b.textContent=v?"Ocultar":b.dataset.t;$("g-"+b.dataset.pl).hidden=!v}}
function abreSec(k,v=true){pl[k]=v;pliega()}
$("pan").addEventListener("click",e=>{const b=e.target.closest("[data-pl]");if(b)abreSec(b.dataset.pl,!pl[b.dataset.pl])});
// El plan arranca en tu primer pesaje y se queda fijo; solo cambia si cambias tus calorías o tu meta en Nutrición
function rutaDe(f,w){let o=(REGISTRO_WEB.lee().ajustes||{}).ruta;if(!o||o.f!==f||o.w!==w){o=PLANPESO.parte(f,w);if(!o)return null;if(st.db)st.db.doc("ajustes/ruta").set(o).catch(()=>{})}return PLANPESO.ruta(o)}
// Plan contra tu promedio, semana por semana. Si ya hay pesajes, el plan se lee en esos mismos días; si no, a media semana
function tablaRuta(Q,P,A,C7,Vd){const h=hoy(),l0=lunes(P[0][0]),lh=lunes(h),M=new Map(A.map(x=>[x[0],x]));let L=[];for(let l=l0;l<=add(lh,28);l=add(l,7))L.push(l);L=L.slice(-7);
 const plan=l=>{const V=P.filter(x=>lunes(x[0])===l);return V.length?V.reduce((a,[f])=>a+Q.en(f),0)/V.length:Q.en(add(l,3))},d=r1(r1(C7.real)-r1(C7.plan)),listo=(mk(h)-mk(P[0][0]))/864e5>=7&&C7.n>=2,baja=Q.sem<0,x=Math.abs(d)<.5?"Vas sobre la línea de tu plan.":`Estás ${n1(Math.abs(d))} kg ${d>0?"arriba":"abajo"} de la línea de tu plan, que es una estimación.`;
 // La conclusión es la misma que da Nutrición. Aquí solo se agrega qué tan lejos vas de la línea del plan
 $("w-v").innerHTML+=`<p style="margin-top:12px">${Vd?`<b>${esc(Vd.t)}.</b> ${esc(Vd.x)} `:""}${listo?x:`Tu plan empieza en ${n1(P[0][1].peso)} kg y ${baja?"baja":"sube"} unos ${n1(Math.abs(Q.sem))} kg por semana. En una semana te digo si vas al día.`}${Q.meta&&Q.fin&&(!listo||Math.abs(d)<.5)?` Con él llegarías a ${n1(Q.meta)} kg hacia ${ML[mk(Q.fin).getMonth()]} de ${mk(Q.fin).getFullYear()}.`:""}</p>`+VERSUG;return`<table class="ruta"><thead><tr><th>Semana del</th><th>Plan</th><th>Real</th><th>Diferencia</th></tr></thead><tbody>${L.map(l=>{const m=M.get(l);return`<tr${l===lh?' class="hoy"':""}><td>${mk(l).getDate()} ${MS[mk(l).getMonth()]}${l===lh?" (esta)":""}</td><td>${plan(l).toFixed(1)} kg</td><td>${m?`${r1(m[1]).toFixed(1)} kg`:"–"}</td><td>${m?(x=>(x>0?"+":x<0?"−":"")+Math.abs(x).toFixed(1))(r1(r1(m[1])-Number(plan(l).toFixed(1)))):"–"}</td></tr>`}).join("")}</tbody></table><small>Es una estimación: tu gasto real puede ser distinto. Los primeros días cambia sobre todo el agua.</small>`}
const VERSUG='<a class="btn" href="../nutricion/#sugiero" style="margin-top:12px">Ver qué sugiero</a>';
function pintaProg(){for(const b of document.querySelectorAll("[data-vp]")){const v=!!st.vp[b.dataset.vp];b.setAttribute("aria-expanded",v);$("x-"+b.dataset.vp).hidden=!v}ponTodo();pliega();pintaSemana();pintaResumen();const P=Object.entries(st.D).filter(([f,d])=>d.peso&&f>=ENLACE.inicio).sort((a,b)=>a[0]<b[0]?-1:1),W=new Map();for(const[f,d]of P){const l=lunes(f);(W.get(l)||W.set(l,[]).get(l)).push(d.peso)}
 const A=[...W].map(([l,v])=>[l,v.reduce((a,b)=>a+b)/v.length,v.length]),h=hoy(),Vd=P.length?PLANPESO.veredicto(h):null,U7=(L=>L.length?L:P.slice(-1))(P.filter(x=>x[0]>add(h,-7))),
  // Tu peso es el promedio de tus últimos 7 días, el mismo número que en Comida
  pes=P.length?r1(U7.reduce((a,x)=>a+x[1].peso,0)/U7.length):null,d7=Object.entries(st.D).filter(([f])=>f>add(h,-7)&&f<=h&&f>=ENLACE.inicio).map(x=>x[1]);
 const z7=d7.map(d=>d.sueno).filter(x=>x!=null),zv=z7.length?z7.reduce((a,b)=>a+b)/z7.length:null,P7=prom7(h),q=promPasos(Object.entries(st.D).filter(([f])=>f>add(h,-8)&&f<=h&&f>=ENLACE.inicio).map(([f,d])=>[f,d.pasos]),h),nuevo=add(ENLACE.inicio,6)>h,mt=metas(),rit=Vd&&Vd.sem!=null?r1(Vd.sem):null;
 const cel=(k,t,v,x)=>`<div data-k="${k}"><small>${t}</small><span class="num">${v}</span>${x?`<small>${x}</small>`:""}</div>`,gr=L=>`<div class="gc" style="--n:${L.length}">${L.join("")}</div>`,mg=(v,u)=>v?"meta "+n1(v)+u:"";
 const D14=Array.from({length:14},(_,i)=>add(h,i-13)).filter(f=>f>=ENLACE.inicio);while(D14.length<7)D14.push(add(D14.at(-1)||h,1));
 // Comida
 $("p-com").textContent="Últimos 7 días";$("com").innerHTML=gr([cel("kcal","kcal",P7("kcal")==null?"–":n1(P7("kcal")),mg(mt.kcal,"")),...MAC.map(c=>cel(c,NM[c],P7(c)==null?"–":P7(c)+"<small style=\"display:inline\"> g</small>",mg(mt[c]," g")))])+barras("kcal",D14,f=>valor(f,"kcal"),mt.kcal,{t:"Calorías por día",u:" kcal",tope:1.05})+`<p class="mut pie-g">${nuevo?"Tu registro empezó el "+corta(ENLACE.inicio).slice(4)+". ":""}El promedio no cuenta hoy, porque el día sigue en curso.</p>`;
 $("t-com").innerHTML=P7("kcal")==null?"<b>Sin datos</b>":`<b>${n1(P7("kcal"))}</b>${mt.kcal?` de ${n1(mt.kcal)}`:""} kcal${P7("p")==null?"":` · proteína ${P7("p")}${mt.p?" de "+mt.p:""} g`}`;
 $("t-act").innerHTML=q||zv!=null?[q&&`<b>${n1(Math.round(q.v))} pasos</b>`,zv!=null&&`${horas(zv)} de sueño`].filter(Boolean).join(" · "):"<b>Sin datos</b>";
 $("t-peso").innerHTML=P.length?`<b>${n1(pes)} kg</b>${rit!==null?` · ${rit?(rit>0?"+":"−")+n1(Math.abs(rit))+" kg por semana":"estable"}`:P.length===1?" · tu primer pesaje":` · ${P.length} pesajes`}`:"<b>Sin pesajes</b>";
 // Pasos y sueño
 $("p-act").textContent="Últimos 7 días";$("act").innerHTML=gr([cel("pasos","Pasos",q?n1(Math.round(q.v)):"–",mg(st.M.pasos,"")),cel("sueno","Sueño",zv==null?"–":horas(zv),"por noche")])+barras("pasos",D14,f=>valor(f,"pasos"),st.M.pasos,{t:"Pasos por día",u:" pasos",min:1})+barras("sueno",D14,f=>valor(f,"sueno"),7,{t:"Sueño por noche",u:" h",min:1,fmt:horas,lin:"7 h"});
 const MP=WEB?REGISTRO_WEB.pesoMeta():null,Q=WEB&&P.length?rutaDe(P[0][0],P[0][1].peso):null;$("p-peso").textContent=MP?"Meta "+n1(MP)+" kg":"";
 {const p0=P.length?P[0][1].peso:null,cam=Vd&&Vd.cam,he=cam?cam.hecho:p0-pes,tot=cam?cam.hecho+cam.falta:p0-MP,va=MP&&p0&&tot?he/tot:null;$("w-g").innerHTML=P.length?`<b class="num">${n1(pes)}<small style="display:inline;font-size:17px;letter-spacing:0"> kg</small></b>${rit!==null?`<em class="oro">${rit?(rit>0?"+":"−")+n1(Math.abs(rit))+" kg por semana":"Estable"}</em>`:""}`:"";
 $("w-v").innerHTML=va!==null&&P.length>1?`<div style="height:14px"></div>${barra(Math.max(0,va),1)}<small style="margin-top:6px">${va>0?`Llevas ${n1(r1(Math.abs(he)))} de ${n1(r1(Math.abs(tot)))} kg hacia tu meta.`:`Te faltan ${n1(r1(Math.abs(pes-MP)))} kg para tu meta.`}</small>`:""}const sv=$("chart");sv.style.display=P.length>1||Q?"":"none";const dd=(a,b)=>Math.round((mk(b)-mk(a))/864e5),pf=P.length?P[0][0]:"",uf=P.length?P.at(-1)[0]:"",mdd=v=>v.reduce((a,b)=>a+b,0)/v.length;
 // Tendencia: promedio de 7 días centrado en cada pesaje, para que no se atrase cuando vas bajando. En las orillas la ventana se hace más chica
 const TR=P.map(([f])=>{const m=Math.min(3,dd(pf,f),dd(f,uf));return[f,mdd(P.filter(x=>Math.abs(dd(f,x[0]))<=m).map(x=>x[1].peso))]});
 // Real contra plan: tus últimos 7 días y el plan en esos mismos días
 const C7=P.length?{n:U7.length,real:mdd(U7.map(x=>x[1].peso)),plan:Q?mdd(U7.map(x=>Q.en(x[0]))):null}:null;
 $("leg").hidden=!P.length;$("leg").innerHTML=P.length?`<span><svg viewBox="0 0 34 14" aria-hidden="true"><path d="M1 7h32" stroke="var(--oro)" stroke-width="4"/><circle cx="17" cy="7" r="5" fill="var(--card)" stroke="var(--oro)" stroke-width="2.5"/></svg>Real <b>${n1(r1(C7.real))} kg</b></span>`+(Q?`<span><svg viewBox="0 0 34 14" aria-hidden="true"><path d="M3 7h28" stroke="var(--gr)" stroke-width="4" stroke-dasharray="8 7" stroke-linecap="round"/></svg>Plan <b>${n1(r1(C7.plan))} kg</b></span>`:"")+`<small>${C7.n>1?"Promedio de tus últimos 7 días, al "+corta(uf):"Tu pesaje del "+corta(uf)}</small>`:"";
 $("chn").textContent=P.length>1||Q?`Cada punto es un pesaje. La línea dorada es tu tendencia real: suaviza los pesajes de cada semana.${P.length<2?" Aparece desde tu segundo pesaje.":""}${Q?" La gris punteada es tu plan.":""} Decide con dos o tres semanas de tendencia, no con un solo día.`:P.length?"Escribe tus datos en Más para ver cuánto deberías pesar cada semana.":"La gráfica aparece con tu primer pesaje.";
 if((P.length>1||Q)&&sv.clientWidth){const w=sv.clientWidth,H=220,f0=P[0][0],f1=[Q?add(f0,28):add(f0,14),add(P.at(-1)[0],Q?14:0)].sort().at(-1),t0=+mk(f0),t1=+mk(f1),R=[];if(Q){for(let f=f0;f<f1;f=add(f,7))R.push([f,Q.en(f)]);R.push([f1,Q.en(f1)])}
  const arr=!Q||P.length<2?true:TR.at(-1)[1]<=Q.en(uf),v=[...P.map(x=>x[1].peso),...R.map(x=>x[1])],lo=Math.floor(Math.min(...v)-(arr?.3:(Math.max(...v)-Math.min(...v))*.16)),hi=Math.ceil(Math.max(...v)+.3),X=f=>44+(+mk(f)-t0)/(t1-t0)*(w-60),Y=q=>12+(hi-q)/(hi-lo)*(H-44),paso=Math.max(1,Math.ceil((hi-lo)/4));let g="";
  for(let q=lo;q<=hi;q+=paso)g+=`<line x1="44" x2="${w}" y1="${Y(q)}" y2="${Y(q)}" stroke="var(--line)"/><text x="0" y="${Y(q)+5}">${q} kg</text>`;
  if(Q){const u=R.at(-1)[1];g+=`<polyline id="l-plan" fill="none" stroke="var(--gr)" stroke-width="3.5" stroke-dasharray="8 7" stroke-linecap="round" points="${R.map(([f,q])=>X(f)+","+Y(q)).join(" ")}"/><text x="${w-4}" y="${arr?Math.min(Y(u),Y(Q.en(iso(new Date(t0+(w-104-44)/(w-60)*(t1-t0))))))-12:Math.max(Y(u),Y(Q.en(iso(new Date(t0+(w-104-44)/(w-60)*(t1-t0))))))+22}" text-anchor="end" style="fill:var(--ink);font-weight:600">Plan ${n1(u)} kg</text>`}
  const mu=P.length>14;
  g+=`<polyline id="l-real" fill="none" stroke="var(--oro)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" points="${TR.map(([f,m])=>X(f)+","+Y(m)).join(" ")}"/>`+P.map(([f,d])=>`<circle cx="${X(f)}" cy="${Y(d.peso)}" ${mu?`r="3" fill="var(--oro)" fill-opacity=".45"`:`r="5" fill="var(--card)" stroke="var(--oro)" stroke-width="2.5"`}/>`).join("")+`<text x="44" y="${H-4}">${corta(f0)}</text><text x="${w-4}" y="${H-4}" text-anchor="end">${corta(f1)}</text>`;sv.innerHTML=g}
 if($("ruta"))$("ruta").innerHTML=Q?tablaRuta(Q,P,A,C7,Vd):"";
 if(!P.length)$("w-v").innerHTML='<p class="mut">Anota tu peso en Hoy y aquí verás tu avance.</p>';else if(!Q)$("w-v").innerHTML+=(Vd?`<p style="margin-top:12px"><b>${esc(Vd.t)}.</b> ${esc(Vd.x)}</p>`:"")+VERSUG;
 pintaLista(h);pintaFza(h)}
// Las gráficas se dibujan al ancho real de la pantalla, así sus textos no se encogen
const anchoP=()=>Math.max(220,Math.min(646,$("v-prog").clientWidth-32-34));
// Barras por día con tu meta marcada. Al tocar un día se lee su dato
function barras(k,F,val,meta,o){const V=F.map(val),n=F.length,mx=Math.max(meta||0,...V.map(v=>v||0))*1.12||1,W=anchoP(),H=112,b=(W-(n-1)*4)/n,Y=v=>H-v/mx*(H-6),fm=o.fmt||(v=>n1(Math.round(v)));if(!V.some(v=>v!=null))return"";const mal=v=>o.tope&&meta&&v>meta*o.tope,L=F.map((f,i)=>`${corta(f)}: ${V[i]==null?"sin dato":fm(V[i])+(o.fmt?"":o.u)}`);
 return`<svg class="br" data-b="${k}" viewBox="0 -22 ${W} ${H+44}" role="img" aria-label="${o.t}. ${esc(L.filter((_,i)=>V[i]!=null).join("; "))}${meta?". Meta "+(o.lin||n1(meta)):""}"><text x="0" y="-9" style="fill:var(--ink);font-weight:600">${o.t}</text>${V.map((v,i)=>{const x=i*(b+4);return`<g data-x="${esc(L[i])}"><rect x="${r1(x)}" y="0" width="${r1(b)}" height="${H}" fill="transparent"/>${v==null?`<rect x="${r1(x)}" y="${H-3}" width="${r1(b)}" height="3" rx="1.500" fill="var(--pis)"/>`:`<path d="M${r1(x)} ${H}V${r1(Math.min(H-4,Y(v))+3)}a3 3 0 0 1 3-3h${r1(b-6)}a3 3 0 0 1 3 3V${H}z" fill="${mal(v)?"var(--av)":"var(--oro)"}"/>`}<text x="${r1(x+b/2)}" y="${H+15}" text-anchor="middle"${F[i]===hoy()?' style="fill:var(--ink);font-weight:600"':""}>${n>9&&i%2!==(n-1)%2?"":mk(F[i]).getDate()}</text></g>`}).join("")}${meta?`<path d="M0 ${r1(Y(meta))}H${W}" stroke="var(--ink)" stroke-width="1.500" stroke-dasharray="4 4"/><text x="${W}" y="${r1(Y(meta))-5}" text-anchor="end" style="fill:var(--ink);paint-order:stroke;stroke:var(--card);stroke-width:4px">Meta ${o.lin||n1(meta)}</text>`:""}</svg><p class="mut pie-g" data-pie="${k}">Toca un día para ver su dato.</p>`}
$("v-prog").addEventListener("click",e=>{const g=e.target.closest(".br g[data-x]");if(!g)return;const s=g.closest("svg");for(const x of s.querySelectorAll("g"))x.style.opacity=x===g?1:.45;$("v-prog").querySelector(`[data-pie="${s.dataset.b}"]`).textContent=g.dataset.x});
/* ---------- resumen de cada semana ---------- */
function datosS(l){const h=hoy(),F=Array.from({length:7},(_,i)=>add(l,i)),cur=F[6]>=h,ok=f=>f>=ENLACE.inicio&&f<=h,med=(c,G)=>{const v=G.filter(ok).map(f=>valor(f,c)).filter(x=>x!=null);return v.length?{v:v.reduce((a,b)=>+a+ +b)/v.length,n:v.length}:null},G=F.filter(f=>f<h),S=ses().filter(s=>s.fecha>=l&&s.fecha<=F[6]&&s.ej.length),Pl=REGISTRO_WEB.plan(),K=F.flatMap(cardioDe),m=metas();
 return{l,F,cur,m,peso:med("peso",F),antes:med("peso",F.map(f=>add(f,-7))),com:med("kcal",G),pr:med("p",G),pasos:promPasos(F.filter(ok).map(f=>[f,valor(f,"pasos")]),h),sueno:med("sueno",F),S,fz:fuerzaS(l),se:S.reduce((a,s)=>a+s.ej.reduce((b,x)=>b+x.sets.length,0),0),R:S.flatMap(records).sort((a,b)=>b.p-a.p),K,Pl,dias:G.filter(ok).length}}
// Qué ajustar sale de tus propios números contra tus metas; no inventa causas
function ajustes(x){const L=[],{m}=x;if(x.com&&m.kcal){const d=Math.round(x.com.v-m.kcal);if(d>m.kcal*.05)L.push(`Comiste ${n1(d)} kcal al día arriba de tu meta.`);else if(d<-m.kcal*.12)L.push(`Comiste ${n1(-d)} kcal al día abajo de tu meta.`)}
 if(x.pr&&m.p&&x.pr.v<m.p*.9)L.push(`Te faltaron ${n1(Math.round(m.p-x.pr.v))} g de proteína al día.`);if(x.sueno&&x.sueno.n>=3&&x.sueno.v<7)L.push(`Dormiste ${horas(x.sueno.v)} por noche. Busca 7 h o más.`);if(x.pasos&&st.M.pasos&&x.pasos.v<st.M.pasos*.9)L.push(`Caminaste ${n1(Math.round(st.M.pasos-x.pasos.v))} pasos al día menos que tu meta.`);
 if(!x.cur){const f=RUT.length-x.fz;if(f>0)L.push(`Faltaron ${f} de ${RUT.length} entrenamientos.`.replace("Faltaron 1","Faltó 1"));const q=x.dias-(x.com?x.com.n:0);if(q>1)L.push(`No anotaste la comida ${q} días.`)}return L}
function pintaResumen(){const h=hoy(),lh=lunes(h),l0=lunes(ENLACE.inicio);if(!st.sm||st.sm>lh)st.sm=lh;if(st.sm<l0)st.sm=l0;const x=datosS(st.sm),GE={Peso:"ama",Comida:"esm",Entrenamientos:"zaf",Cardio:"tur",Pasos:"tur",Sueño:"tur"},li=(t,v,s,b="")=>`<li data-g="${GE[t]||"oro"}"><span><i class="pt"></i>${t}</span><span>${v}</span>${s?`<small>${s}</small>`:""}${b}</li>`,B=document.querySelectorAll("[data-sm]");B[0].disabled=st.sm<=l0;B[1].disabled=st.sm>=lh;
 if(!x.cur){try{if((localStorage.getItem(VISTA)||"")<st.sm)localStorage.setItem(VISTA,st.sm)}catch{}}
 $("p-sem").textContent=x.cur?"En curso":"Completa";$("sm-t").innerHTML=`<b>${rango(st.sm)}</b><small>${st.sm===lh?"Esta semana":st.sm===add(lh,-7)?"Semana pasada":""}</small>`;
 const dp=x.peso&&x.antes?r1(r1(x.peso.v)-r1(x.antes.v)):null,A=ajustes(x),hay=x.peso||x.com||x.S.length||x.pasos||x.sueno||x.K.length;
 $("t-sem").innerHTML=!hay?"<b>Sin datos todavía</b>":[`<b>${x.fz} de ${RUT.length} entrenamientos</b>`,x.com&&n1(Math.round(x.com.v))+" kcal al día",x.pasos&&n1(Math.round(x.pasos.v))+" pasos"].filter(Boolean).join(" · ");
 $("sm-c").innerHTML=!hay?'<p class="mut">Todavía no hay datos de esta semana.</p>':`<ul class="rs">${li("Peso",x.peso?n1(r1(x.peso.v))+" kg":"–",x.peso?(dp===null?`${x.peso.n} ${x.peso.n===1?"pesaje":"pesajes"}`:dp?`${dp>0?"+":"−"}${n1(Math.abs(dp))} kg contra la semana anterior`:"Igual que la semana anterior"):"Sin pesajes")}${li("Comida",x.com?n1(Math.round(x.com.v))+" kcal al día":"–",x.com?`${x.m.kcal?`Meta ${n1(x.m.kcal)}. `:""}${x.pr?`Proteína ${n1(Math.round(x.pr.v))}${x.m.p?" de "+x.m.p:""} g. `:""}${x.com.n} ${x.com.n===1?"día":"días"} con datos`:x.cur?"Se cuenta por días completos":"Sin comida anotada")}${li("Entrenamientos",`${x.fz} de ${RUT.length}`,x.se?`${x.se} series`:"",barra(x.fz,RUT.length))}${li("Cardio",x.Pl?`${x.K.length} de ${x.Pl.d}`:sesC(x.K.length),x.K.length?minC(x.K)+" min":"",x.Pl?barra(x.K.length,x.Pl.d):"")}${li("Pasos",x.pasos?n1(Math.round(x.pasos.v))+" al día":"–",st.M.pasos?"Meta "+n1(st.M.pasos):"")}${li("Sueño",x.sueno?horas(x.sueno.v)+" por noche":"–","")}</ul>${cajaRec(x.R)}<div class="aviso" style="margin-top:12px"><b>${x.cur?"Hasta hoy":"Qué ajustar"}</b>${A.length?`<ul style="margin:6px 0 0;padding-left:18px">${A.map(a=>`<li>${a}</li>`).join("")}</ul>`:(B=>`<p style="margin-top:4px">${!B.length?"Faltan datos para comparar con tus metas.":(x.cur?"Vas bien en ":"Nada. Cumpliste en ")+(B.length>1?B.slice(0,-1).join(", ")+" y "+B.at(-1):B[0])+"."}</p>`)([x.com&&x.m.kcal&&"calorías",x.pr&&x.m.p&&"proteína",x.pasos&&st.M.pasos&&"pasos",x.sueno&&x.sueno.n>=3&&"sueño",!x.cur&&"entrenamientos"].filter(Boolean))}</div>`}
$("resumen").addEventListener("click",e=>{const b=e.target.closest("[data-sm]");if(!b||b.disabled)return;st.sm=add(st.sm,7*+b.dataset.sm);pintaResumen();pintaSemana()});
// Fuerza por ejercicio: tu mejor serie de cada sesión. Compara la primera y la última de los últimos 28 días, igual que Nutrición
const abF={};function pintaFza(h){const M=new Map(),pc=x=>x.z.w?`${n1(x.z.w)} lb × ${x.z.r}`:`${x.z.r} reps`;
 for(const s of ses().filter(s=>s.fecha<=h&&s.fecha>=ENLACE.inicio).sort((a,b)=>a.fecha<b.fecha?-1:1))for(const x of s.ej){const L=x.sets.filter(z=>z.r>0);if(!L.length)continue;const n=nomE(x),[e,z]=L.map(z=>[z.w?z.w*(1+Math.min(z.r,20)/30):z.r,z]).sort((a,b)=>b[0]-a[0])[0],Q=M.get(n)||M.set(n,[]).get(n),u=Q.at(-1);if(u&&u.f===s.fecha){if(e>u.e)Object.assign(u,{e,z});u.t+="; "+series({sets:L})}else Q.push({f:s.fecha,e,z,t:series({sets:L})})}
 const G={baja:[],igual:[],sube:[],una:[]};for(const[n,L]of M){const V=L.filter(x=>x.f>add(h,-29)),c=V.length>1?V.at(-1).e/V[0].e-1:null;G[c===null?"una":c>=.01?"sube":c<=-.03?"baja":"igual"].push({n,L,c})}
 const F=PLANPESO.fuerza(ENLACE.entrenos(h),h);$("p-fza").textContent=!M.size?"Sin datos":"Últimos 28 días";
 $("t-fza").innerHTML=!M.size?"<b>Sin entrenamientos</b>":F.n?((A,b)=>`<b>${A[0]}</b>${[...A.slice(1),!b&&"ninguno baja"].filter(Boolean).map(x=>" · "+x).join("")}`)([G.sube.length&&`${G.sube.length} ${G.sube.length===1?"sube":"suben"}`,G.igual.length&&`${G.igual.length} ${G.igual.length===1?"sigue":"siguen"} igual`,G.baja.length&&`${G.baja.length} ${G.baja.length===1?"baja":"bajan"}`].filter(Boolean),G.baja.length):`<b>${M.size} ${M.size===1?"ejercicio":"ejercicios"}</b> · falta repetirlos otra semana`;
 const linea=(L,w,a,m)=>{const t0=+mk(L[0].f),t1=+mk(L.at(-1).f)||t0,V=L.map(x=>x.e),lo=Math.min(...V),hi=Math.max(...V),X=x=>m+(t1>t0?(+mk(x.f)-t0)/(t1-t0):.5)*(w-2*m),Y=x=>m+(hi>lo?(hi-x.e)/(hi-lo):.5)*(a-2*m);return L.map(x=>[X(x),Y(x)])};
 const mini=L=>{const P=linea(L,64,26,4);return`<svg class="fz" viewBox="0 0 64 26" aria-hidden="true"><polyline points="${P.map(p=>p.map(r1).join(",")).join(" ")}" fill="none" stroke="var(--oro)" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${r1(P.at(-1)[0])}" cy="${r1(P.at(-1)[1])}" r="3.500" fill="var(--oro)"/></svg>`};
 const graf=(n,L)=>{const AW=anchoP(),P=linea(L,AW,96,12),u=L[0].z.w?" lb":" reps",v=x=>n1(Math.round(x.e))+u;return`<svg class="fg" viewBox="0 0 ${AW} 132" role="img" aria-label="${esc(n)}: de ${v(L[0])} a ${v(L.at(-1))}"><path d="M12 100H${AW-12}" stroke="var(--line)"/><polyline points="${P.map(p=>p.map(r1).join(",")).join(" ")}" fill="none" stroke="var(--oro)" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"/>${P.map(p=>`<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="4.500" fill="var(--card)" stroke="var(--oro)" stroke-width="2.500"/>`).join("")}<text x="12" y="122">${corta(L[0].f)}: ${v(L[0])}</text><text x="${AW-12}" y="122" text-anchor="end">${corta(L.at(-1).f)}: ${v(L.at(-1))}</text></svg>`};
 const fila=({n,L,c})=>`<details class="se fe" data-g="${esc(n)}" ${abF[n]?"open":""}><summary><b>${esc(n)}</b>${L.length>1?mini(L):""}<span class="${c>=.01?"sube":c!==null&&c<=-.03?"baja":""}">${c===null?pc(L.at(-1)):c>=.01||c<=-.01?(c>0?"+":"−")+Math.round(Math.abs(c)*100)+"%":"igual"}</span></summary>${L.length>1?`<small>${L[0].z.w?"Fuerza estimada para una repetición":"Repeticiones"}</small>`+graf(n,L):""}${L.slice(-6).reverse().map(x=>`<p><b>${corta(x.f)}</b> ${x.t}</p>`).join("")}</details>`;
 const bl=(t,L)=>L.length?`<h3 class="fh">${t} <span>${L.length}</span></h3>${L.sort((a,b)=>a.n.localeCompare(b.n,"es")).map(fila).join("")}`:"";
 {const PC=REGISTRO_WEB.plan(),kS=Array.from({length:7},(_,i)=>add(lunes(h),i)).flatMap(cardioDe),tl=(k,t,v,x)=>`<div data-k="${k}"><small>${t}</small><span class="num">${v}</span>${x?`<small>${x}</small>`:""}</div>`,top=[...G.sube.sort((a,b)=>b.c-a.c).slice(0,3),...G.baja.sort((a,b)=>a.c-b.c).slice(0,2)];
 $("fza-r").innerHTML=`<div class="gc" style="--n:2">${tl("fuerza","Entrenamientos",fuerzaS(h)+" de "+RUT.length,"esta semana")}${tl("cardio","Cardio",PC?kS.length+" de "+PC.d:String(kS.length),"esta semana, "+minC(kS)+" min")}</div>${F.n?`<div class="gc" style="--n:3;margin-top:14px;border-top:1px solid var(--line);padding-top:12px">${tl("sube","Suben",G.sube.length,"")}${tl("igual","Siguen igual",G.igual.length,"")}${tl("baja","Bajan",G.baja.length,"")}</div>${top.map(({n,L,c})=>`<div class="kc" style="grid-template-columns:minmax(0,1fr) 64px 56px;min-height:46px;border-bottom:0"><b style="font-weight:500">${esc(n)}</b>${mini(L)}<span class="${c>0?"oro":"rojo2"}" style="text-align:right">${c>0?"+":"−"}${Math.round(Math.abs(c)*100)}%</span></div>`).join("")}`:`<p class="mut" style="margin-top:12px">${M.size?"Cuando repitas un ejercicio otra semana, aquí verás si sube, sigue igual o baja.":"Trae tus entrenamientos de Strong en Hoy y aquí verás si cada ejercicio sube."}</p>`}`}
 $("fza").innerHTML=!M.size?'<p class="aviso">Cuando registres entrenamientos, aquí verás si cada ejercicio sube, sigue igual o baja.</p>':bl("Bajan",G.baja)+bl("Siguen igual",G.igual)+bl("Suben",G.sube)+(G.una.length?`<details class="gd" data-g="una" ${abF.una??!(G.baja.length+G.igual.length+G.sube.length)?"open":""}><summary><b>Con una sola sesión</b><span>${G.una.length}</span></summary>${G.una.sort((a,b)=>a.n.localeCompare(b.n,"es")).map(fila).join("")}</details>`:"")+`<p class="mut" style="margin-top:12px">Comparo tu primera y tu última sesión de los últimos 28 días, con tu mejor serie de cada una. La fuerza estimada convierte peso y repeticiones a una sola repetición (fórmula de Epley). Sirve para comparar, no para intentarla.</p>`}
$("fza").addEventListener("click",e=>{const x=e.target.closest("summary");if(x)abF[x.parentNode.dataset.g]=!x.parentNode.open});
// Sesiones por semana. Solo la más reciente llega abierta y los botones viven dentro de cada sesión
const abS={};function pintaLista(h){const G=new Map();for(const[id,s]of Object.entries(st.S).filter(([,s])=>!s.borrada&&s.ej.length).sort((a,b)=>a[1].fecha<b[1].fecha?1:-1)){const l=lunes(s.fecha);(G.get(l)||G.set(l,[]).get(l)).push([id,s])}
 {const n=[...G.values()].flat().length;$("p-ses").textContent=n?`${n} ${n===1?"guardada":"guardadas"}`:"Ninguna";$("t-ses").innerHTML=n?(([,s])=>`<b>${esc(nomS(s))}</b> · la última, ${corta(s.fecha)}`)([...G.values()].flat()[0]):"<b>Tráelas de Strong en Hoy</b>";$("ses-r").innerHTML=n?`<ul class="rs">${[...G.values()].flat().slice(0,3).map(([,s])=>{const q=s.ej.reduce((a,e)=>a+e.sets.length,0);return`<li><span><b>${esc(nomS(s))}</b></span><span style="font-weight:400" class="mut">${corta(s.fecha)}, ${q} ${q===1?"serie":"series"}</span></li>`}).join("")}</ul>`:'<p class="mut">Tráelas de Strong en Hoy.</p>'}
 const lh=lunes(h),nd=f=>mk(f).getDate()+" "+MS[mk(f).getMonth()],tot=s=>s.ej.reduce((a,e)=>a+e.sets.length,0);
 $("lista").innerHTML=[...G].slice(0,60).map(([l,L],i)=>`<details class="gd" data-g="${l}" ${abS[l]??i===0?"open":""}><summary><b>${l===lh?"Esta semana":l===add(lh,-7)?"Semana pasada":`${nd(l)} a ${nd(add(l,6))}`}</b><span>${L.length} ${L.length===1?"sesión":"sesiones"}</span></summary>${L.map(([id,s])=>`<details class="se" data-g="${id}" ${abS[id]?"open":""}><summary><b>${esc(nomS(s))}</b><span>${corta(s.fecha)} · ${tot(s)} ${tot(s)===1?"serie":"series"}</span></summary>${s.ej.map(x=>`<p><b>${esc(nomE(x))}</b> ${series(x)}</p>`).join("")}<div class="acc"><button data-abre="${id}">Abrir y corregir</button><button data-borra="${id}">${st.arm===id?"Toca otra vez para borrar":"Borrar"}</button></div></details>`).join("")}</details>`).join("")||`<p class="aviso">Todavía no hay sesiones. Tráelas de Strong o anótalas en Hoy.</p>`}
$("lista").addEventListener("click",e=>{const x=e.target.closest("summary");if(x)abS[x.parentNode.dataset.g]=!x.parentNode.open});

/* ---------- navegación ---------- */
function pinta(){suelta();ponRutina();const act=document.activeElement,sel=act&&act.dataset&&Object.entries(act.dataset).map(([k,v])=>`[data-${k}="${v}"]`).join("");cab();for(const t of["hoy","prog","mas"])$("v-"+t).hidden=st.tab!==t;MENU.marca({hoy:"hoy",prog:"progreso",mas:"mas"}[st.tab]);
 if(st.tab==="hoy"){pintaMetas();pintaDia();pintaSes()}else if(st.tab==="prog")pintaProg();else{pliega();ponTodo();$("acerca").textContent=NUBE.cfg()?"Tus datos viven en tus aparatos y en tu Google Drive.":"Tus datos viven solo en este aparato."}
 if(sel&&!act.isConnected){const n=document.querySelector(sel);n&&n.focus({preventScroll:true})}}
// Cambia de sección sin salir de la página. La dirección cambia, así el botón Atrás del teléfono funciona
const DIRE={hoy:"",prog:"#progreso",mas:"#mas"};
function navega(t,sec,atras){suelta();const igual=st.tab===t;if(!atras&&(!igual||location.hash!==DIRE[t]))history.pushState(null,"",location.pathname+DIRE[t]);st.tab=t;if(t==="hoy"&&igual&&st.fecha!==hoy()){st.fecha=hoy();st.dsel=0}cierra();if(t!=="prog")st.sm=null;pinta();$("pan").scrollTop=0;if(!igual){const v=$("v-"+t);v.classList.remove("entra");void v.offsetWidth;v.classList.add("entra")}
 if(sec){abreSec(sec);const b=document.querySelector(`[data-pl="${sec}"]`);b.scrollIntoView({block:"start"})}}
$("menu").addEventListener("click",e=>{const a=e.target.closest("a"),t=a&&{hoy:"hoy",progreso:"prog",mas:"mas"}[a.dataset.m];if(!t||e.metaKey||e.ctrlKey)return;e.preventDefault();navega(t)});
const porDir=()=>{const h=location.hash;if(h==="#sincro"||h==="#respaldo"){history.replaceState(null,"",location.pathname+"#mas");navega("mas",h==="#sincro"?"sincro":"resp",1);return true}const t={"":"hoy","#progreso":"prog","#mas":"mas"}[h];if(t&&t!==st.tab){navega(t,null,1);return true}return false};
addEventListener("popstate",porDir);$("a-hoy").onclick=()=>ve(hoy());
// Al entrar, los detalles aparecen contraídos. Se abre solo lo que tocas
const cierra=()=>{st.ver={};st.vp={};for(const k in pl)delete pl[k];for(const o of[abS,abF])for(const k in o)delete o[k]};
const completa=()=>{const d=dia(),s=d&&deSes();return!!s&&RD(d).ej.every(e=>deEj(s,e))};
const ve=(f,d=0,sid=null)=>{suelta();st.fecha=f;st.dsel=d;st.sid=sid;st.ed=null;pinta()};
function suelta(){if(td){clearTimeout(td);td=0;gDia()}if(ts){clearTimeout(ts);ts=0;juntaEj(true)}}
const abrePega=v=>{$("pega").hidden=!v;$("pegar").setAttribute("aria-expanded",v)};
$("prev").onclick=()=>ve(add(st.fecha,-7));$("next").onclick=()=>ve(add(st.fecha,7));$("fecha").onchange=e=>e.target.value&&ve(e.target.value);
for(const q of["a","b","c","d","e"])$("h-"+q).onclick=()=>{suelta();st.ver[q]=!st.ver[q];pintaDia()};
$("v-prog").addEventListener("click",e=>{const b=e.target.closest("[data-vp]");if(!b)return;st.vp[b.dataset.vp]=!st.vp[b.dataset.vp];pintaProg()});
// Abrir o contraer todas las secciones de la pantalla
const llaves=()=>st.tab==="prog"?[st.vp,["sem","peso","com","fza","act","ses"]]:[st.ver,["a","b","c","d","e"].filter(q=>!$("h-"+q).closest("section").hidden)];
function ponTodo(){const b=$("todo");b.hidden=st.tab==="mas";if(b.hidden)return;const[o,K]=llaves(),v=K.every(k=>o[k]);b.setAttribute("aria-pressed",v);b.setAttribute("aria-label",v?"Contraer todas las secciones":"Abrir todas las secciones")}
$("todo").onclick=()=>{suelta();const[o,K]=llaves(),v=!K.every(k=>o[k]);for(const k of K)o[k]=v;st.tab==="prog"?pintaProg():pintaDia()};
$("dias").onclick=e=>{const b=e.target.closest("[data-dia]");if(b)ve(b.dataset.dia)};
for(const c of CAMPOS){const q=$("d-"+c);q.addEventListener("input",()=>{clearTimeout(td);td=setTimeout(()=>{td=0;gDia()},700)});q.addEventListener("change",()=>{clearTimeout(td);td=0;const t=q.value,mal=Number.isNaN(leeCampo(c,t));if(mal)q.value=(st.D[st.fecha]||{})[c]??"";gDia();q.value=(st.D[st.fecha]||{})[c]??"";if(mal)malo(NOMC[c],c,t)});
 q.addEventListener("focus",()=>q.select());q.addEventListener("keydown",e=>{if(e.key!=="Enter")return;const n=CAMPOS[CAMPOS.indexOf(c)+1];if(n)$("d-"+n).focus();else q.blur()})}
$("pegar").onclick=()=>{const v=$("pega").hidden;abrePega(v);if(v&&$("pega-ya").hidden)$("txt").focus()};
// Un toque para leer lo copiado. El navegador puede pedir permiso; si no se puede, queda el cuadro de siempre
$("pega-ya").hidden=!(WEB&&navigator.clipboard&&navigator.clipboard.readText);
$("pega-ya").onclick=async()=>{let t="";try{t=await navigator.clipboard.readText()}catch{$("pega-no").hidden=false;$("pega-no").textContent="No pude leer lo que copiaste. Deja el dedo en el cuadro y elige Pegar.";return $("txt").focus()}$("pega-no").hidden=!!t.trim();if(!t.trim()){$("pega-no").textContent="No hay nada copiado. En Strong, comparte tu entrenamiento y cópialo.";return}$("txt").value=t;revisa();$("prev-s").scrollIntoView({block:"start",behavior:"smooth"})};
$("cual").onchange=e=>{suelta();st.dsel=+e.target.value;fijaRut(st.fecha,st.dsel);if(WEB&&st.dsel!==100)st.dsel=0;st.ed=null;pinta()};
const PLAN="https://docs.google.com/spreadsheets/d/"+SHEET+"/edit#gid=9004";
const pintaMetas=()=>{if($("mt-p").hidden)$("mt-e").textContent=st.M.pasos?"Cambiar mi meta de pasos":"Poner una meta de pasos";if(document.activeElement!==$("m-pasos"))$("m-pasos").value=st.M.pasos||"";
 $("m-de").innerHTML=WEB?'Tus metas de comida se cambian en <a href="../nutricion/">Comida</a>.':(st.mm===false?"No pude leer tu documento; estas son las últimas metas guardadas. ":"")+`Los macros se cambian en la <a href="${PLAN}" target="_blank" rel="noopener">hoja Plan</a>.`};
const gMeta=fin=>{const q=$("m-pasos"),t=q.value,x=leeCampo("meta",t);if(Number.isNaN(x)){if(fin){q.value=st.M.pasos||"";malo("tu meta de pasos","meta",t)}return}if((x||0)!==(st.M.pasos||0)){guarda("ajustes/metas",{...st.M,pasos:x||0});pintaMetas();pintaDia()}if(fin)q.value=st.M.pasos||""};let tq;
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
 if(x.ok){const i=+x.ok,ej=RD(dia()).ej[i],p=plan(ej,st.fecha,ses());if(deEj(deSes(),ej))return abre(st.ed===i?null:i);
  if(p.w===null)return abre(i,"w-"+i+"-0");ponEj(i,Array.from({length:p.n},()=>({w:p.w,r:p.r})),null);pintaSes()}
 if(x.ed){const i=+x.ed;abre(st.ed===i?null:i)}
 if(x.quita){ponEj(+x.quita,[]);abre(null)}
 if(x.mas){const i=+x.mas,c=b.closest(".ej").querySelector(".sets"),k=c.children.length;c.insertAdjacentHTML("beforeend",filaSet(i,k,plan(RD(dia()).ej[i],st.fecha,ses())));b.hidden=k>=3;$("w-"+i+"-"+k).focus()}
 if(x.x){ // quita la serie y recorre las demás; nunca quedan menos renglones que los del plan
  const[i,k]=x.x.split("-").map(Number),ej=b.closest(".ej"),c=ej.querySelector(".sets"),p=plan(RD(dia()).ej[i],st.fecha,ses()),V=[...c.children].map((_,j)=>({w:$("w-"+i+"-"+j).value,r:$("r-"+i+"-"+j).value}));
  V.splice(k,1);while(V.length<p.n)V.push(null);c.innerHTML=V.map((z,j)=>filaSet(i,j,p,z)).join("");ej.querySelector("[data-mas]").hidden=V.length>=4;juntaEj()}});
$("salud").onclick=()=>{const v=$("atajo").hidden;$("atajo").hidden=!v;$("salud").setAttribute("aria-expanded",v)};
$("liga").value=PRE+"FECHA-pasos-PASOS-s-SUENO-p-PROTE-g-GRASA-c-CARBO";$("copialiga").onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText($("liga").value)}catch{ok=false;$("liga").select()}$("copialiga").textContent=ok?"Texto copiado":"Cópiala a mano"};
let tt;$("txt").addEventListener("input",()=>{clearTimeout(tt);tt=setTimeout(revisa,300)});
$("csv").onchange=async e=>{const f=e.target.files[0];if(f){const t=await f.text();revisa(t);e.target.value="";$("prev-s").scrollIntoView({block:"center"})}};
$("desde").value="2026-12-01";
$("prev-s").onclick=e=>{if(e.target.id==="g")importa();if(e.target.id==="g-env"){importa();envia()}};
$("enviar").onclick=()=>{suelta();envia()};
$("lista").onclick=e=>{const b=e.target.closest("button");if(!b)return;const id=b.dataset.abre||b.dataset.borra,z=st.S[id];if(!z)return;
 if(b.dataset.abre){navega("hoy");st.ver.c=true;ve(z.fecha,diaS(z),id);return $("rutina").scrollIntoView({block:"start"})}
 if(st.arm===id){st.arm="";guarda("sesiones/"+id,{...st.S[id],ej:[],borrada:true,sync:false});pintaProg()}else{st.arm=id;pintaProg();setTimeout(()=>{if(st.arm===id){st.arm="";if(st.tab==="prog")pintaProg()}},5000)}};
// Una liga de conexión abre directo su sección
const vaSin=()=>navega("mas","sincro",1);addEventListener("hashchange",()=>{if(window.CONECTA&&CONECTA.mira())vaSin()});setTimeout(()=>{if(window.CONECTA&&CONECTA.va)vaSin()},400);addEventListener("conectado",()=>{RESPALDO.pinta();pinta();if(st.tab==="hoy")aviso("Listo. Este aparato ya se sincroniza.",5000)});addEventListener("ver-sincro",vaSin);NUBE.oye(()=>{if(st.tab==="hoy"&&st.listo)pintaAvisos()});
addEventListener("respaldo",()=>aviso("Respaldo guardado.",4000));addEventListener("storage",e=>{if(e.key==="jesus-metas")metasWeb();if(e.key==="nutricion-jesus"&&st.tab==="prog"&&!tecleando())pintaProg()});
const ro=new ResizeObserver(()=>{if(st.tab==="prog")pintaProg()});ro.observe(document.body);
if(WEB)addEventListener("storage",e=>{if(e.key==="rutinas-jesus"&&!tecleando())pinta()});
addEventListener("pagehide",suelta);addEventListener("pageshow",e=>{if(e.persisted&&!tecleando()){cierra();pinta()}});
addEventListener("visibilitychange",()=>{if(document.hidden)return;leeMetas();if(pend().flat().length)programa(2000)});
const inicio=x=>{if(x&&x.fecha){Object.assign(st,{fecha:x.fecha,dsel:x.dsel,tab:x.tab==="prog"?"prog":"hoy",ed:x.ed??null});$("txt").value=x.txt||"";abrePega(!!x.txt)}pinta()};
const hot=window.claude&&window.claude.hot;hot&&hot.snapshot&&hot.snapshot(()=>{suelta();return{fecha:st.fecha,dsel:st.dsel,tab:st.tab,ed:st.ed,txt:$("txt").value}});
pinta();if(hot&&hot.ready)hot.ready(inicio);else if(hot&&hot.data)inicio(hot.data);

/* ---------- datos ---------- */
(async()=>{const C=window.claude,usa=n=>C&&C.use?C.use(n).catch(()=>null):null;
 Promise.resolve(usa("mcp")).then(m=>{st.mcp=m;cab();programa(5000);leeMetas()});
 const db=await usa("db");if(!db){st.listo=true;pinta();return}st.db=db;
 let faltan=3;const t=setTimeout(()=>{if(!st.listo){st.falla="No se alcanzan tus datos todavía. Revisa tu conexión.";cab()}},10000);
 const oye=(q,fn)=>{let v=false;q.onSnapshot(s=>{fn(s);if(!v){v=true;if(!--faltan){st.listo=true;st.falla="";clearTimeout(t);for(const p in cola)vacia(p);cierra();const m=RESPALDO.mensaje();if(m)aviso(m);salud();porDir();leeMetas()}}if(tecleando()){cab();if(st.tab==="hoy")pintaDia()}else pinta()},()=>{clearTimeout(t);st.falla="Se perdió la conexión con tus datos. Vuelve a abrir la página.";cab()})};
 for(const[c,O]of[["dias",st.D],["sesiones",st.S]])oye(db.collection(c),s=>{const hay=new Set(s.docs.map(x=>x.id));for(const x of s.docs)if(!ocupado(c+"/"+x.id))O[x.id]=x.data();for(const k in O)if(!hay.has(k)&&!ocupado(c+"/"+k))delete O[k]});
 oye(db.doc("ajustes/metas"),s=>{if(s.exists&&!ocupado("ajustes/metas"))st.M={...METAS,...s.data()}});
 for(const p in cola)vacia(p)})();
}
