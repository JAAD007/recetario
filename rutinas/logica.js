// Reglas de la app: volumen, tiempo, creación de rutinas y formato del constructor. No toca la página: se prueba aparte.
const SEM=["","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"];
const EJ=new Map(BASE.map(x=>[x[0],{id:x[0],n:x[1],t:x[2],m:x[3],p:x[4],lo:x[5],hi:x[6],sec:x[7],nota:x[8],manc:x[9]}]));
const MUS=[...new Set(BASE.map(x=>x[3]))];

// Patrones del creador: clave → [músculo, patrón, compuesto, descanso en segundos]
const PAT={PH:["Pecho","Empuje horizontal / declinado",1,180],PI:["Pecho","Empuje inclinado (clavicular)",1,180],PA:["Pecho","Aducción (aperturas)",0,120],
VP:["Hombro frontal","Empuje vertical",1,150],HL:["Hombro lateral","Abducción",0,90],HP:["Hombro posterior","Abducción horizontal / face pull",0,90],
TV:["Espalda (dorsal ancho)","Tracción vertical",1,180],TC:["Espalda (dorsal ancho)","Tracción baja hacia cadera",1,120],PO:["Espalda (dorsal ancho)","Aislamiento (extensión de hombro)",0,120],TH:["Espalda media (grosor)","Tracción horizontal",1,180],
BE:["Bíceps","Flexión con hombro extendido (estirado)",0,120],BP:["Bíceps","Flexión en predicador",0,120],BM:["Bíceps","Martillo / neutro (braquial)",0,90],
TA:["Tríceps","Extensión con brazo arriba o acostado",0,90],TP:["Tríceps","Extensión con brazo abajo (pressdown)",0,90],
CS:["Cuádriceps","Sentadilla / Prensa",1,180],CE:["Cuádriceps","Extensión de rodilla",0,120],IB:["Isquiosurales","Bisagra de cadera",1,210],IF:["Isquiosurales","Flexión de rodilla",0,120],
GP:["Glúteo mayor","Extensión de cadera (contracción pico)",0,150],GM:["Glúteo medio / abductores","Abducción de cadera",0,90],AD:["Aductores","Aducción de cadera",0,90],PE:["Pantorrillas","Rodilla extendida (gastrocnemio)",0,120],
AC:["Recto abdominal","Flexión de columna (cargada)",0,90],AE:["Recto abdominal","Anti-extensión dinámica",0,120],AP:["Recto abdominal","Flexión pélvica (abdomen inferior)",0,90],OB:["Oblicuos","Anti-rotación",0,90]};
const descansoDe=e=>{const k=Object.values(PAT).find(x=>x[0]===e.m&&x[1]===e.p);return k?k[3]:e.sec.length?150:90};

// Número tras la clave: 1 esencial, 2 importante, 3 se quita primero si falta tiempo
const PLANT={
2:[[1,"Cuerpo A","CS1 PH1 TV1 IF2 HL2 TA3 AC3"],[4,"Cuerpo B","IB1 PI1 TH1 CE2 HP3 BE3 PE3"]],
3:[[1,"Cuerpo A","CS1 PH1 TV1 IF2 HL2 TA3 AC3"],[3,"Cuerpo B","IB1 VP2 TH1 PI1 CE2 BE3 PE3"],[5,"Cuerpo C","CS1 PH1 TC1 IF2 HP3 HL3 BM3 AP3"]],
4:[[1,"Upper A","TH1 PI1 TV1 PH2 HL2 TA2 BE3"],[2,"Lower A","CS1 IF1 CE2 AD3 PE2 AC2"],[4,"Upper B","TV1 PH1 TC2 VP2 HP2 HL3 BP2 TP3"],[5,"Lower B","IB1 CS1 IF2 GP2 PE3 AP2"]],
5:[[1,"Pull","TH1 TV1 TC2 HP2 BE2 AC2"],[2,"Cuads","CS1 CE1 IF2 AD3 PE2"],[3,"Push","PH1 PI1 PA2 HL2 TA2 AP3"],[5,"Isquios","IB1 IF1 CE2 GP2 PE3"],[6,"Upper","TV1 PI1 TH2 VP2 HL2 BM3 TP3 AE3"]],
6:[[1,"Push A","PH1 PI1 VP2 HL2 TA2 AC3"],[2,"Pull A","TV1 TH1 TC2 HP2 BE2"],[3,"Pierna A","CS1 IF1 CE2 AD3 PE2"],[4,"Push B","PI1 PA2 VP3 HL2 TP2 AP3"],[5,"Pull B","TH1 TV1 PO3 HP2 BM2 OB3"],[6,"Pierna B","IB1 CS1 IF2 GP2 PE3"]]};
const OBJ={ganar:"Ganar músculo",grasa:"Bajar grasa",mantener:"Mantener",fuerza:"Fuerza"};
const NIV={nuevo:"Principiante",medio:"Intermedio",alto:"Avanzado"};
const PRI={Pecho:["PA","Pecho"],Espalda:["TV","Espalda (dorsal ancho)","Espalda media (grosor)"],Hombros:["HL","Hombro lateral","Hombro posterior","Hombro frontal"],"Bíceps":["BE","Bíceps"],"Tríceps":["TA","Tríceps"],"Cuádriceps":["CE","Cuádriceps"],Isquios:["IF","Isquiosurales"],"Glúteos":["GP","Glúteo mayor"],Pantorrillas:["PE","Pantorrillas"],Abdomen:["AC","Recto abdominal","Oblicuos"]};

// Mismo cálculo del constructor: 40 s por serie, descanso y 1 min para cambiar de ejercicio
const minutos=d=>Math.round(d.e.reduce((a,x)=>a+x.s*(40+x.d)+60,0)/60);
const series=r=>r.dias.reduce((a,d)=>a+d.e.reduce((b,x)=>b+x.s,0),0);

// Límites por músculo, en series por semana: [mínimo, máximo efectivo, tolerable, tipo de respaldo, explicación].
// Tipo 2: estudios que compararon volúmenes en ese músculo. 1: un estudio midió crecimiento, sin comparar máximos. 0: solo experiencia de entrenadores (RP).
// Mínimo = extremo alto del MEV de RP; máximo = donde termina el rango productivo; tolerable = extremo alto del MRV. Si dos páginas de RP se contradicen, va la cifra menor.
const LIM={
"Cuádriceps":[6,20,24,2,"En hombres entrenados, pasar de 20 series no dio una ventaja clara. Con 24 crecieron igual que con 12. Hay estudios con 32 a 52 series, pero duran pocas semanas."],
"Bíceps":[8,20,25,2,"Con 9 series ya hubo crecimiento en gente entrenada. Pasar de 20 no dio una ventaja clara, y 27 no superó a 18."],
"Tríceps":[6,20,26,2,"Es el músculo donde más de 20 series sí ayudó, pero contando completas las de press. Aquí el press cuenta la mitad."],
Pantorrillas:[6,16,24,2,"En mujeres sin experiencia, 12 series dieron más crecimiento que 6. No se probaron más de 12, así que el máximo es de entrenadores."],
Isquiosurales:[4,8,14,1,"El curl nórdico hizo crecer el músculo con unas 4 a 9 series, y no con dosis menores. Recuperan lento, por eso su máximo es bajo."],
Pecho:[6,16,24,1,"Hay pocos estudios. En principiantes, 1 y 3 series por sesión de pec deck dieron lo mismo. El máximo es de entrenadores."],
"Hombro lateral":[8,24,30,1,"Con 10 series de elevaciones creció de 3 a 5% en gente entrenada. Nadie ha medido el máximo; los entrenadores lo ponen alto porque recupera rápido."],
"Glúteo mayor":[6,12,18,1,"Creció 15% con 10 series de prensa en principiantes. Para el máximo, RP publica cifras distintas (de 12 a 30); usé la menor."],
"Espalda (dorsal ancho)":[7,15,19,0,"Sin estudios que comparen volúmenes. RP da 10, 20 y 25 series para toda la espalda; aquí están repartidas entre jalones y remos."],
"Espalda media (grosor)":[7,15,19,0,"Sin estudios que comparen volúmenes. RP da 10, 20 y 25 series para toda la espalda; aquí están repartidas entre jalones y remos."],
"Hombro posterior":[4,12,20,0,"Sin estudios que comparen volúmenes. Los remos ya lo trabajan, por eso el mínimo es bajo."],
"Hombro frontal":[2,8,12,0,"Sin estudios que comparen volúmenes. El press ya lo trabaja mucho, por eso necesita poco."],
Trapecio:[4,12,20,0,"Sin estudios que comparen volúmenes. Remos, hombro y peso muerto ya lo trabajan."],
"Recto abdominal":[4,12,20,0,"Sin estudios que comparen volúmenes. Cifras de entrenadores para el abdomen."],
Antebrazo:[8,15,20,0,"Sin estudios que comparen volúmenes. Si nunca lo has entrenado directo, 2 series bastan para empezar. El agarre ya lo fatiga."]};
const SINREF={Cuello:"Sin mínimo ni máximo publicados. En un estudio creció con 9 series directas por semana y no con sentadilla, peso muerto y remo solos.",Aductores:"Sin mínimo ni máximo publicados. En un estudio crecieron 6% con 10 series semanales de prensa."};
const respaldo=m=>LIM[m]?LIM[m][4]:SINREF[m]||"No encontré estudios ni guías que fijen un mínimo o un máximo para este músculo.";
const TIPO=["Solo experiencia de entrenadores","Evidencia parcial","Estudios en este músculo"];
const vmin=m=>LIM[m]?LIM[m][0]:"–",vmax=m=>LIM[m]?LIM[m][1]:"–";
const nivelVol=(m,t)=>{const l=LIM[m];return!l?"nada":t<l[0]?"bajo":t<=l[1]?"bien":t<=l[2]?"pasa":"alto"};
const lectura=(t,m)=>t===0?"Sin asignar":{nada:"Sin referencia",bajo:"Bajo el mínimo",bien:"En rango",pasa:"Más de lo efectivo",alto:"Más de lo tolerable"}[nivelVol(m,t)];
// Meta de un músculo prioritario: de la mitad de su rango (12 como mucho, donde empieza el rango óptimo de Baz-Valle 2022) a su máximo efectivo. Criterio práctico.
const metaDe=m=>[Math.min(12,Math.ceil((LIM[m][0]+LIM[m][1])/2)),LIM[m][1]];
// El hombro frontal no lleva meta porque el press ya lo trabaja; los oblicuos, porque no hay cifras.
const musPri=p=>PRI[p].slice(1).filter(m=>LIM[m]&&m!=="Hombro frontal");
const guiaPri=r=>{const V=new Map(volumen(r).map(v=>[v.m,v.t]));return(r.pri||[]).filter(p=>PRI[p]).flatMap(musPri).map(m=>{const t=V.get(m)||0,[lo,hi]=metaDe(m);return{m,t,lo,hi,falta:Math.max(0,Math.ceil(lo-t)),sobra:Math.max(0,t-hi)}})};
// Series directas + 0.5 por cada serie en que el músculo trabaja como secundario
function volumen(r){const V={};const v=m=>V[m]||(V[m]={dir:0,ind:0,dias:new Set()});
 r.dias.forEach((d,i)=>d.e.forEach(x=>{const e=EJ.get(x.id);if(!e)return;v(e.m).dir+=x.s;v(e.m).dias.add(i);e.sec.forEach(s=>v(s).ind+=x.s/2)}));
 return Object.entries(V).map(([m,o])=>({m,dir:o.dir,ind:o.ind,t:o.dir+o.ind,dias:o.dias.size})).sort((a,b)=>b.t-a.t)}

function avisos(r,lim){const A=[],V=volumen(r),t=m=>(V.find(x=>x.m===m)||{t:0}).t;
 const b=["Pecho","Espalda (dorsal ancho)","Espalda media (grosor)","Cuádriceps","Isquiosurales","Hombro lateral","Bíceps","Tríceps"].filter(m=>t(m)<LIM[m][0]).map(m=>`${m} (${t(m)} de ${LIM[m][0]})`);
 if(r.dias.length&&b.length)A.push(`Bajo su mínimo semanal: ${b.join(", ")}.`);
 V.filter(x=>nivelVol(x.m,x.t)==="alto").forEach(x=>A.push(`${x.m}: ${x.t} series por semana, más de las ${LIM[x.m][2]} que se consideran tolerables.`));
 r.dias.forEach(d=>{const m=minutos(d);if(m>(lim||75))A.push(`${d.n}: ${m} min, más de los ${lim||75} que buscas.`);
  const v=new Set();d.e.forEach(x=>{if(v.has(x.id))A.push(`${d.n}: ${EJ.get(x.id).n} está repetido.`);v.add(x.id)})});
 return A}

function elige(k,o,usados){const[m,p]=PAT[k];let C=[...EJ.values()].filter(e=>e.m===m&&e.p===p),ok=C;
 if(o.lugar==="manc"){ok=C.filter(e=>e.manc);if(!ok.length)ok=[...EJ.values()].filter(e=>e.m===m&&e.manc);if(!ok.length&&k[0]==="T"&&k!=="TA"&&k!=="TP")ok=[...EJ.values()].filter(e=>e.m==="Espalda media (grosor)"&&e.manc)}
 const pts=e=>({S:3,A:2,B:0})[e.t]+(o.mios&&o.mios.has(e.id)?3:0)-(usados.get(e.id)||0)*3-(/Single-|Assisted|\(Meters\)|\(Seconds\)|Cyclist|Lu Raise|Nordic|Sissy|Spanish|Step-Up|45° Hip/.test(e.n)?1.6:0)+(o.obj==="fuerza"&&PAT[k][2]&&/Barbell|High-Bar|Front Squat|Romanian Deadlift$|Pull-Up \(Body/.test(e.n)?4:0);
 ok=ok.map((e,i)=>[pts(e),-i,e]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
 return ok.length?ok[0][2]:null}

// Lleva cada prioridad a su meta sin pasar del tiempo. Si no cabe, recorta músculos que quedan en su mínimo o arriba. Al final baja lo que pase del máximo efectivo.
function ajusta(r,o,usados){const P=(o.pri||[]).flatMap(musPri),todos=new Set((o.pri||[]).flatMap(p=>PRI[p].slice(1))),mus=x=>EJ.get(x.id).m,vol=m=>(volumen(r).find(v=>v.m===m)||{t:0}).t,tope=o.nivel==="nuevo"?3:4,cabe=d=>minutos(d)<=o.min;
 const enDia=(d,m)=>d.e.reduce((a,x)=>a+(mus(x)===m?x.s:0),0);
 let duro=false;const recorta=d=>{for(let g=0;g<30&&!cabe(d);g++){const C=[...d.e].reverse().filter(x=>!todos.has(mus(x))),sobra=(x,n)=>duro||!LIM[mus(x)]||vol(mus(x))-n>=LIM[mus(x)][0];
   const a=C.find(x=>x.s>2&&sobra(x,1));if(a){a.s--;continue}
   const z=C.find(x=>x._r!==1&&sobra(x,x.s));if(!z||d.e.length<5)return false;d.e.splice(d.e.indexOf(z),1)}return cabe(d)};
 const intenta=(d,f)=>{const antes=d.e.map(x=>({...x}));if(f(d)&&recorta(d))return true;d.e=antes;return false};
 const sube=m=>{const D=[...r.dias].sort((a,b)=>enDia(a,m)-enDia(b,m)).filter(d=>enDia(d,m)<8);
  for(const d of D)if(intenta(d,d=>{const x=d.e.find(x=>mus(x)===m&&x.s<tope);return x&&++x.s}))return true;
  for(const d of D)if(d.e.length<7&&intenta(d,d=>{for(const k of Object.keys(PAT).filter(k=>PAT[k][0]===m).sort((a,b)=>PAT[a][2]-PAT[b][2])){const x=elige(k,o,usados);if(!x||mus({id:x.id})!==m||d.e.some(y=>y.id===x.id||EJ.get(y.id).p===x.p))continue;
    usados.set(x.id,(usados.get(x.id)||0)+1);d.e.push({id:x.id,s:2,r:[x.lo,x.hi],rir:o.nivel==="nuevo"?"2-3":"1-2",d:PAT[k][3],c:"",_r:1});return true}return false}))return true;
  return false};
 const listo=new Set();for(let g=0;g<80;g++){const f=P.filter(m=>!listo.has(m)).map(m=>[metaDe(m)[0]-vol(m),m]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0])[0];if(!f)break;if(!sube(f[1]))listo.add(f[1])}
 // Con muy poco tiempo: la prioridad llega al menos a su mínimo, aunque los demás bajen del suyo
 duro=true;for(const m of P)for(let g=0;g<20&&vol(m)<LIM[m][0]&&sube(m);g++);
 // Hasta 8 ejercicios por día: sale primero lo menos importante
 for(const d of r.dias)while(d.e.length>8){const z=[3,2,1].map(k=>[...d.e].reverse().find(x=>x._r===k&&!todos.has(mus(x)))).find(Boolean)||d.e.at(-1);d.e.splice(d.e.indexOf(z),1)}
 for(const m in LIM)for(let g=0;g<30&&vol(m)>LIM[m][1];g++){const C=r.dias.flatMap(d=>d.e.filter(x=>mus(x)===m).map(x=>[d,x])),a=C.filter(c=>c[1].s>2).sort((a,b)=>b[1].s-a[1].s||b[1]._r-a[1]._r)[0];if(a){a[1].s--;continue}
  const z=C.filter(c=>c[0].e.length>4&&vol(m)-c[1].s>=LIM[m][0]).sort((a,b)=>b[1]._r-a[1]._r)[0];if(!z)break;z[0].e.splice(z[0].e.indexOf(z[1]),1)}}

// o: {dias,obj,nivel,min,pri:[],lugar:"gym"|"manc",mios:Set}
function crea(o){const usados=new Map(),nuevo=o.nivel==="nuevo",pm=new Set((o.pri||[]).flatMap(p=>PRI[p].slice(1)));
 const D=PLANT[o.dias].map(([w,n,s])=>({w,n,k:s.split(" ").map(x=>[x.slice(0,2),+x[2]])}));
 // En fuerza, el día abre con press, sentadilla o peso muerto
 if(o.obj==="fuerza")D.forEach(d=>{const i=d.k.findIndex(x=>["CS","PH","IB"].includes(x[0]));if(i>0)d.k.unshift([d.k.splice(i,1)[0][0],1])});
 for(const p of o.pri||[]){const ms=PRI[p].slice(1),tiene=d=>d.k.some(([k])=>ms.includes(PAT[k][0]));
  while(D.filter(tiene).length<Math.min(2,D.length)){const d=D.filter(x=>!tiene(x)).sort((a,b)=>a.k.length-b.k.length)[0];d.k.push([PRI[p][0],1])}}
 const dias=D.map(d=>{const en=new Set(),e=[];d.k.forEach(([k,r])=>{const x=elige(k,o,usados);if(!x||en.has(x.id))return;en.add(x.id);usados.set(x.id,(usados.get(x.id)||0)+1);
   const c=PAT[k][2],pr=pm.has(x.m),primero=c&&!e.length;
   let s={ganar:3,grasa:c?3:2,mantener:2,fuerza:primero?4:c?3:2}[o.obj];if(nuevo)s=Math.min(s,o.obj==="fuerza"&&primero?3:2);if(pr)s=Math.min(4,s+1);
   const f=o.obj==="fuerza"&&primero&&!nuevo&&["CS","PH","IB"].includes(k),cuida=k==="IB"||/Bulgarian|Ab Wheel/.test(x.n);
   e.push({id:x.id,s,r:f?[4,6]:[x.lo,x.hi],rir:nuevo||cuida||f?"2-3":"1-2",d:f?210:PAT[k][3],c:"",_r:pr?1:r})});
  // Si no cabe en el tiempo: primero baja a 2 series lo menos importante y después lo quita
  const dia={w:d.w,n:d.n,e};
  for(let g=0;g<60&&minutos(dia)>o.min;g++){const q=[3,2,1].map(r=>[...e].reverse().find(x=>x._r===r&&x.s>2)),z=[3,2].map(r=>[...e].reverse().find(x=>x._r===r));
   const x=q[0]||z[0]&&[z[0]]||q[1]||z[1]&&[z[1]]||q[2]||e.length>4&&[e.at(-1)];if(!x)break;if(Array.isArray(x))e.splice(e.indexOf(x[0]),1);else x.s--}
  return dia});
 const R={dias};ajusta(R,o,usados);
 // Lo prioritario va al inicio; abdomen y pantorrillas no, para no cansar el tronco antes de lo pesado
 ["Recto abdominal","Oblicuos","Pantorrillas"].forEach(m=>pm.delete(m));
 dias.forEach(d=>{if(pm.size&&o.obj!=="fuerza")d.e=[...d.e.filter(x=>pm.has(EJ.get(x.id).m)),...d.e.filter(x=>!pm.has(EJ.get(x.id).m))];d.e.forEach(x=>delete x._r)});
 return{nombre:o.nombre||`${OBJ[o.obj]} · ${o.dias} días`,obj:o.obj,min:o.min,nota:"",pri:[...(o.pri||[])],dias}}

const cargaTxt=c=>!c?"busca la carga":c==="Por encontrar"?"busca la carga":"empieza con "+(c==="Peso corporal"?"peso corporal":c);
const repsTxt=x=>x.r[0]===x.r[1]?String(x.r[0]):x.r[0]+"-"+x.r[1];
const descTxt=s=>s<120?s+" s":s%60?(Math.floor(s/60)+" min "+s%60+" s"):s/60+" min";

function texto(r){return r.nombre+"\n"+r.dias.map(d=>`\n${SEM[d.w]} · ${d.n}\n`+d.e.map((x,i)=>`${i+1}. ${EJ.get(x.id).n}: ${x.s} × ${repsTxt(x)}, RIR ${x.rir}, descanso ${descTxt(x.d)}${x.c&&x.c!=="Por encontrar"?", "+x.c:""}`).join("\n")).join("\n")}

// 42 filas (6 días × 7 lugares) de las columnas E a L de S1 RUTINAS. Un 8.º ejercicio pasa a un día libre como misma visita.
function bloque(r){const B=[];for(const d of r.dias){const n=`${SEM[d.w].toUpperCase()} · ${d.n.toUpperCase()}`;for(let i=0;i<Math.max(1,d.e.length);i+=7)B.push([i?n+" (continúa: misma visita)":n,d.e.slice(i,i+7)])}
 if(B.length>6)return null;const F=[];
 for(let i=0;i<6;i++)for(let j=0;j<7;j++){const b=B[i],x=b&&b[1][j];if(!x){F.push(["","","","","","","",""]);continue}const e=EJ.get(x.id);F.push([b[0],e.m,e.p,`[${e.t}] ${e.n}`,String(x.s),"'"+x.rir,x.d+" s",`${repsTxt(x)} reps · ${cargaTxt(x.c)}`])}
 return F}
if(typeof module!=="undefined")module.exports={guiaPri,metaDe,musPri,LIM,respaldo,nivelVol,BASE,EJ,PLANT,PAT,OBJ,PRI,crea,volumen,minutos,series,avisos,bloque,texto,lectura};
