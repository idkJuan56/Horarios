/* ----- Días festivos oficiales de México (Ley Federal del Trabajo, art. 74): descanso obligatorio; quien trabaje cobra pago doble extra (art. 75) ----- */
function nthMon(y,m,n){const d=new Date(y,m,1);return new Date(y,m,1+(1-d.getDay()+7)%7+(n-1)*7)}
/* Fechas importantes: solo para identificarlas, NO cambian el pago */
function impOf(s){const d=new Date(s+'T12:00'),y=d.getFullYear(),m=d.getMonth()+1,n=d.getDate(),out=[];
 const F={'1-6':'Día de Reyes','2-2':'Candelaria','2-14':'Amor y Amistad','2-24':'Día de la Bandera','3-8':'Día de la Mujer','3-21':'Natalicio de Juárez','4-30':'Día del Niño','5-5':'Batalla de Puebla','5-10':'Día de las Madres','5-15':'Día del Maestro','9-15':'Noche del Grito','10-12':'Día de la Raza','10-31':'Halloween','11-1':'Todos Santos','11-2':'Día de Muertos','11-20':'Día de la Revolución','12-12':'Virgen de Guadalupe','12-16':'Inician posadas','12-24':'Nochebuena','12-28':'Santos Inocentes','12-31':'Fin de año'};
 if(F[m+'-'+n])out.push(F[m+'-'+n]);
 if(m==6&&d.getDay()==0&&n>=15&&n<=21)out.push('Día del Padre');
 const a=y%19,b=y/100|0,c=y%100,h=(19*a+b-(b/4|0)-((b-((b+8)/25|0)+1)/3|0)+15)%30,l=(32+2*(b%4)+2*(c/4|0)-h-c%4)%7,q=(a+11*h+22*l)/451|0,t=h+l-7*q+114,P=iso(new Date(y,(t/31|0)-1,t%31+1,12));
 [[-7,'Domingo de Ramos'],[-3,'Jueves Santo'],[-2,'Viernes Santo'],[0,'Pascua']].forEach(([k,x])=>{if(addDays(P,k)==s)out.push(x)});
 return out.join(' · ')}
/* Cumpleaños: e.cum = AAAA-MM-DD; el 29 de febrero se festeja el 1 de marzo en años no bisiestos */
function cumEn(c,y){return c?iso(new Date(y,+c.slice(5,7)-1,+c.slice(8,10),12)):''}
const cumDe=s=>S.emp.filter(e=>cumEn(e.cum,+s.slice(0,4))==s).map(e=>e.n);
function cumAviso(){const h=iso(new Date()),y=+h.slice(0,4),L=S.emp.filter(e=>e.cum).map(e=>{let f=cumEn(e.cum,y);if(f<h)f=cumEn(e.cum,y+1);return{n:e.n,f,d:Math.round((new Date(f+'T12:00')-new Date(h+'T12:00'))/864e5)}}).filter(x=>x.d<=30).sort((a,b)=>a.d-b.d);
 return L.length?`<div class="cum np">${L.map(x=>`<div>🎂 <b>${esc(x.n)}</b> ${x.d==0?'cumple años hoy':x.d==1?'cumple años mañana':'cumple años en '+x.d+' días'} <small>(${new Date(x.f+'T12:00').toLocaleDateString('es-MX',{day:'numeric',month:'long'})})</small></div>`).join('')}</div>`:''}
function ferOf(s){const x=(S.cfg.ferExtra||[]).find(f=>f.f==s||(f.anual&&f.f.slice(5)==s.slice(5)));if(x)return x.n;const b=ferBase(s);return (S.cfg.ferOff||[]).includes(b)?'':b}
function ferBase(s){const y=+s.slice(0,4),md=s.slice(5);
 if(md=='01-01')return'Año Nuevo';
 if(md=='05-01')return'Día del Trabajo';
 if(md=='09-16')return'Independencia';
 if(md=='12-25')return'Navidad';
 if(md=='10-01'&&y>=2024&&(y-2024)%6==0)return'Cambio de gobierno';
 if(s==iso(nthMon(y,1,1)))return'Día de la Constitución';
 if(s==iso(nthMon(y,2,3)))return'Natalicio de Benito Juárez';
 if(s==iso(nthMon(y,10,3)))return'Revolución Mexicana';
 return''}
const feriado=i=>S.week?ferOf(addDays(S.week,i)):'';
function ferMark(){DAYS.forEach((_,i)=>{if(!feriado(i))return;document.querySelectorAll('#hw table tr').forEach(r=>{const c=r.children[i+1];if(c)c.classList.add('fc')})})}
/* ----- Eventos del día (solo informativos: no afectan al generador ni a las revisiones) ----- */
/* marca la columna de hoy (solo si la semana abierta es la actual) */
let HOY=iso(new Date());
function hoyMark(){const b=DAYS.findIndex((_,k)=>S.week&&addDays(S.week,k)==BUS);
 if(b>=0)document.querySelectorAll('#hw table tr').forEach(r=>{const c=r.children[b+1];if(c)c.classList.add('col-bus')});
 HOY=iso(new Date());const i=DAYS.findIndex((_,k)=>S.week&&addDays(S.week,k)==HOY);if(i<0)return;
 document.querySelectorAll('#hw table tr').forEach(r=>{const c=r.children[i+1];if(c)c.classList.add('col-hoy')})}
const evs=d=>(S.ev&&S.ev[d])||[];
const evT=x=>[x.t,x.h,x.n].filter(Boolean).join(' · ');
function evEdit(d){if(!can('ev'))return;$('#md').innerHTML=`<div class="mb" onclick="if(event.target===this)cl()"><div class="mc"><h3>📌 Eventos · ${DAYS[d]} <small>${dateStr(d)}</small></h3>
 <p><small>Escribe un evento por línea, por ejemplo «10:00 Junta en oficinas».</small></p>
 <textarea id="evt" rows="4" style="width:100%" placeholder="Junta, posada, capacitación…">${esc(evs(d).map(evT).join('\n'))}</textarea>
 <div class="row"><button class="b" onclick="evSave(${d})">Guardar</button><button class="b g" onclick="cl()">Cancelar</button></div></div></div>`;setTimeout(()=>{const t=$('#evt');if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length)}},30)}
function evSave(d){if(!can('ev'))return;const L=$('#evt').value.split('\n').map(x=>x.trim()).filter(Boolean);if(L.join('\n')!=evs(d).map(evT).join('\n')){snap();S.ev=S.ev||[[],[],[],[],[],[],[]];S.ev[d]=L.map(t=>({t}));save()}cl();render()}
