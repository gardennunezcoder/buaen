// Cálculo de horarios. Se usa en la página y en las pruebas.
function crearLogica(D){
const CAMBIO=300; // el día de servicio cambia a las 05:00: el último Búho acaba a las 4:15
const FESTIVOS=D.festivos||{};
const min=s=>{const[h,m]=s.split(':').map(Number),t=h*60+m;return t<CAMBIO?t+1440:t};
const hhmm=t=>`${Math.floor(t/60)%24}:${String(t%60).padStart(2,'0')}`;
const slug=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-');
const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const suma=(f,n)=>new Date(Date.parse(f+'T12:00Z')+n*864e5).toISOString().slice(0,10);
const tipoDe=f=>{const d=new Date(f+'T12:00Z').getUTCDay();return FESTIVOS[f]||d===0?'festivo':d===6?'sabado':'laborable'};
// Un viernes laborable vale para "laborable" y para "viernes"; en festivo solo vale "festivo"
const diasDe=f=>{const t=tipoDe(f);return t==='laborable'?[t,['','lunes','martes','miercoles','jueves','viernes'][new Date(f+'T12:00Z').getUTCDay()]]:[t]};
// El Búho va por noches: jueves, viernes, sábado y vísperas de festivo, una sola vez si coinciden
const diasLinea=(l,f)=>{const hay=l.sentidos.flatMap(s=>s.horarios.map(h=>h.dias));if(!hay.includes('vispera_festivo'))return diasDe(f);
 const n=['domingo','lunes','martes','miercoles','jueves','viernes','sabado'][new Date(f+'T12:00Z').getUTCDay()];return hay.includes(n)?[n]:FESTIVOS[suma(f,1)]?['vispera_festivo']:[]};
const vigente=(h,f)=>(!h.desde||f>=h.desde)&&(!h.hasta||f<=h.hasta);
function servicio(now){const p=Object.fromEntries(fmt.formatToParts(now).map(x=>[x.type,x.value]));let f=`${p.year}-${p.month}-${p.day}`,m=+p.hour*60+ +p.minute;if(m<CAMBIO){f=suma(f,-1);m+=1440}return{fecha:f,min:m,tipo:tipoDe(f),dias:diasDe(f),fiesta:FESTIVOS[f]||''}}
// Coloca cada columna del horario en su posición del recorrido, en orden
function posiciones(s,h){let j=0;return h.columnas.map(c=>{const k=s.paradas.indexOf(c.parada,j);if(k>=0)j=k+1;return k})}
function pasos(id,f){const r=[];
 for(const linea of D.lineas){const dias=diasLinea(linea,f);for(const sentido of linea.sentidos){
  const fin=sentido.paradas.length-1;
  for(const h of sentido.horarios.filter(h=>dias.includes(h.dias)&&vigente(h,f))){const pos=posiciones(sentido,h),n=Math.max(0,...h.columnas.map(c=>c.horas.length));
   sentido.paradas.forEach((p,i)=>{if(p!==id||i===fin)return;
    const ex=pos.indexOf(i);
    for(let v=0;v<n;v++){const base={linea,sentido,periodo:h.periodo};
     if(ex>=0){const x=h.columnas[ex].horas[v];if(x){const c=h.columnas.find((c,k)=>k>ex&&c.horas[v]);r.push({...base,exacta:true,t:min(x),sig:c?c.parada:null})}continue}
     let a=-1,b=-1;pos.forEach((q,k)=>{if(q<0||!h.columnas[k].horas[v])return;if(q<i)a=k;if(q>i&&b<0)b=k});
     if(a>=0)r.push({...base,exacta:false,t:min(h.columnas[a].horas[v]),hasta:b>=0?min(h.columnas[b].horas[v]):null,ref:h.columnas[a].parada,sig:b>=0?h.columnas[b].parada:null})}})}}}
 return r}
// Admite varias paradas a la vez, para las que comparten punto en el mapa
const pasosDe=(ids,f)=>{const v=new Set;return[ids].flat().flatMap(i=>pasos(i,f)).filter(x=>{const k=x.linea.id+'|'+x.t+'|'+x.sig;return!v.has(k)&&v.add(k)})};
function proximos(id,now,n){const s=servicio(now);
 const orden=(a,b)=>a.t-b.t;
 let r=pasosDe(id,s.fecha).filter(x=>(x.hasta??x.t)>=s.min).sort(orden).map(x=>({...x,falta:x.t-s.min}));
 if(!r.length)r=pasosDe(id,suma(s.fecha,1)).sort(orden).slice(0,3).map(x=>({...x,falta:x.t+1440-s.min,manana:true}));
 return r.slice(0,n)}
function cercanas(p,n){const R=6371e3,g=Math.PI/180,j={};for(const[id,q]of Object.entries(D.paradas))if(q.lat!=null&&q.lon!=null)(j[q.lat+','+q.lon]??={ids:[],q}).ids.push(id);return Object.values(j).map(({ids,q})=>{const x=(q.lon-p.lon)*g*Math.cos(p.lat*g),y=(q.lat-p.lat)*g;return{ids,m:Math.hypot(x,y)*R}}).sort((a,b)=>a.m-b.m).slice(0,n)}
return{diasLinea,vigente,diasDe,min,hhmm,slug,servicio,tipoDe,pasos,proximos,cercanas,posiciones}}
if(typeof module!=='undefined')module.exports=crearLogica;
