const c=require('./logica.js'),a=require('assert'),h=require('fs').readFileSync(process.argv[2]||__dirname+'/../index.html','utf8');
const D=JSON.parse(h.match(/id="datos">([\s\S]*?)<\/script>/)[1]),L=c(D);
const at=(p,s,l)=>L.proximos(p,new Date(s+'+01:00'),999).filter(x=>x.linea.id===l).map(x=>L.hhmm(x.t)+(x.manana?'m':''));
const PL='plaza-de-la-libertad',eq=a.deepEqual;
eq(at(PL,'2027-01-01T08:20:00','30'),['10:00','11:30','13:00','14:30']);
eq(at(PL,'2027-01-08T08:20:00','30'),['16:00','17:30','19:00']);
eq(at(PL,'2027-01-02T08:20:00','30'),['10:00','11:30','13:00','14:30','16:00','17:30','19:00'].filter(x=>at(PL,'2027-01-02T08:20:00','30').includes(x)));
eq(at(PL,'2026-12-28T08:20:00','LANZ'),[]);a(at(PL,'2026-12-31T08:20:00','LANZ').length);
const R='ramon-y-cajal';
eq(at(R,'2026-12-26T22:00:00','BUHO'),['22:30','23:30','0:30','1:30','2:30','3:30']);
eq(at(R,'2026-12-27T01:00:00','BUHO'),['1:30','2:30','3:30']); // madrugada del domingo: noche del sábado
eq(at('kharma','2026-12-27T03:55:00','BUHO'),['4:00']);
eq(at(R,'2026-12-28T01:00:00','BUHO'),[]);
eq(at(R,'2027-01-05T23:00:00','BUHO'),['23:30','0:30','1:30','2:30','3:30']); // martes, víspera de Reyes
eq(at(R,'2026-12-31T23:00:00','BUHO').length,5); // jueves y víspera: sin duplicar
eq(at(R,'2027-01-01T23:00:00','BUHO').length,5); // viernes festivo
eq(at('caja-rural','2026-12-28T08:00:00','JAB'),[]);
eq(at('caja-rural','2026-12-28T08:00:00','PS').length,3);
eq(at(PL,'2026-12-28T06:00:00','7PT').length,D.lineas.find(l=>l.id==='7PT').sentidos[0].horarios[0].columnas[0].horas.filter(Boolean).length);
for(const d of ['2026-12-26','2026-12-27'])eq(at(PL,d+'T06:00:00','7PT'),['7:40','8:40','9:40','10:40','12:40','14:40','17:40','19:40','20:40','21:40']);
eq(at(PL,'2026-12-28T19:30:00','19').slice(0,8),['19:40','20:00','20:20','20:40','21:00','21:20','21:40','22:00']);
eq(at(PL,'2026-12-28T02:00:00','1')[0],'7:00m');
for(const l of Object.values(D.renombradas))a(D.paradas[l],l);
for(const p in D.paradas)for(const d of ['2026-12-26','2026-12-28','2027-01-01'])L.proximos(p,new Date(d+'T08:00:00+01:00'),5);
const cj=L.cercanas({lat:37.7693324,lon:-3.7883047},2);eq(cj[0].ids.sort(),['caja-rural','paseo-de-la-estacion-caja-rural']);a(cj[0].m<1);a(cj[1].m>50);
const T=new Date('2026-12-28T08:00:00+01:00'),jl=L.proximos(cj[0].ids,T,999);
for(const i of cj[0].ids)for(const x of L.proximos(i,T,999))a(jl.some(y=>y.linea.id===x.linea.id&&y.t===x.t));
eq(L.cercanas({lat:37.7706063,lon:-3.787342},1)[0].ids,[PL]);
console.log('ok')
