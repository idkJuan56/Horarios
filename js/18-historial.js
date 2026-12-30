/* ===== Historial de cambios: cada guardado se compara con lo que había en la nube y se anota quién (dispositivo), cuándo, qué semana y qué se movió ===== */
let LOGQ=[],LOGL=null,LOGT=0,LOGF={d:'',w:''},LASTLOG=null;
const logBase=c=>c.url.replace(/\/+$/,'')+'/horarios/'+encodeURIComponent(c.key)+'_log';
const WKL=w=>w?'Semana del '+new Date(w+'T12:00').toLocaleDateString('es-MX',{day:'numeric',month:'short'}):'Ajustes generales';
const fmtT=t=>{const d=new Date(t),n=new Date(),h=d.toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'});return d.toDateString()==n.toDateString()?'hoy '+h:d.toDateString()==new Date(n-864e5).toDateString()?'ayer '+h:d.toLocaleDateString('es-MX',{day:'numeric',month:'short'})+' '+h};
function diffWeek(o,n){const L=[],emp=id=>(S.emp.find(e=>e.id==id)||{}).n||'Empleado borrado',sh=k=>(S.pre.find(p=>p.k==k)||{}).n||'Turno',
 ds=c=>c?(sh(c.k)+' '+m2t(c.s)+'–'+m2t(c.f)):'Descanso',sig=c=>c?[c.k,c.s,c.f].join('|'):'',
 au=k=>{const p=S.pre.find(x=>x.aus&&x.k==k);return p?p.n:String(k)};
 o=o||{};n=n||{};
 const so=o.sch||{},sn=n.sch||{};new Set([...Object.keys(so),...Object.keys(sn)]).forEach(id=>{for(let d=0;d<7;d++){const a=(so[id]||[])[d]||null,b=(sn[id]||[])[d]||null;
  if(sig(a)!=sig(b))L.push(emp(id)+' · '+DAYS[d]+': '+ds(a)+' → '+ds(b));else if(a&&b&&(a.n||'')!=(b.n||''))L.push(emp(id)+' · '+DAYS[d]+': nota «'+(b.n||'—')+'»')}});
 const ao=o.aus||{},an=n.aus||{};new Set([...Object.keys(ao),...Object.keys(an)]).forEach(id=>{for(let d=0;d<7;d++){const a=(ao[id]||[])[d]||'',b=(an[id]||[])[d]||'';if(a!=b)L.push(emp(id)+' · '+DAYS[d]+': '+(b?'ausencia ('+au(b)+')':'quitó la ausencia'))}});
 const ro=o.rest||{},rn=n.rest||{};new Set([...Object.keys(ro),...Object.keys(rn)]).forEach(id=>{for(let d=0;d<7;d++){const a=!!(ro[id]||[])[d],b=!!(rn[id]||[])[d];if(a!=b)L.push(emp(id)+' · '+DAYS[d]+': '+(b?'descanso fijo 📌':'quitó el descanso fijo'))}});
 for(let d=0;d<7;d++){const a=((o.ev||[])[d]||[]).map(x=>x.t),b=((n.ev||[])[d]||[]).map(x=>x.t);if(a.join('\n')!=b.join('\n')){b.filter(t=>!a.includes(t)).forEach(t=>L.push('Evento '+DAYS[d]+': + '+t));a.filter(t=>!b.includes(t)).forEach(t=>L.push('Evento '+DAYS[d]+': quitó '+t))}}
 return L}
function logWeek(k,prev,j){try{const o=prev?JSON.parse(prev):null,n=j?JSON.parse(j):null;let x=diffWeek(o,n);if(!n&&!x.length)x=[];if(!n)x=['Se borró el horario de esta semana'].concat(x.slice(0,0));if(x.length)LOGQ.push({w:k,x,b:logCopia(prev),a:logCopia(j)})}catch(e){}}
function logMain(prev,cur){try{if(!prev)return;const o=JSON.parse(prev),n=JSON.parse(cur),L=[];
 if(o.store!=n.store)L.push('Nombre de la tienda: «'+o.store+'» → «'+n.store+'»');
 const eo=o.emp||[],en=n.emp||[];en.filter(e=>!eo.some(x=>x.id==e.id)).forEach(e=>L.push('➕ Empleado: '+e.n+' ('+e.r+')'));eo.filter(e=>!en.some(x=>x.id==e.id)).forEach(e=>L.push('➖ Empleado quitado: '+e.n));
 en.forEach(e=>{const x=eo.find(q=>q.id==e.id);if(!x)return;if(x.n!=e.n)L.push('Empleado «'+x.n+'» → «'+e.n+'»');else if(JSON.stringify(x)!=JSON.stringify(e))L.push('Ajustes de '+e.n+(x.r!=e.r?' (puesto: '+x.r+' → '+e.r+')':''))});
 const po=o.pre||[],pn=n.pre||[];pn.forEach(p=>{const x=po.find(q=>q.k==p.k);if(!x)L.push('➕ Turno: '+p.n);else if(x.s!=p.s||x.f!=p.f)L.push('Turno '+p.n+': '+m2t(x.s)+'–'+m2t(x.f)+' → '+m2t(p.s)+'–'+m2t(p.f));else if(x.n!=p.n)L.push('Turno «'+x.n+'» → «'+p.n+'»')});po.filter(p=>!pn.some(q=>q.k==p.k)).forEach(p=>L.push('➖ Turno quitado: '+p.n));
 const co=o.cfg||{},cn=n.cfg||{};Object.keys(cn).forEach(k=>{if(JSON.stringify(co[k])!=JSON.stringify(cn[k]))L.push('Configuración · '+k+(typeof cn[k]!='object'?': '+co[k]+' → '+cn[k]:' modificada'))});
 if(JSON.stringify(o.vis)!=JSON.stringify(n.vis)||JSON.stringify(o.visCat)!=JSON.stringify(n.visCat))L.push('Visitas y entregas editadas');
 if(JSON.stringify(o.tar)!=JSON.stringify(n.tar))L.push('Tareas de la mañana editadas');
 if(L.length)LOGQ.push({w:'',x:L})}catch(e){}}
/* ===== Consumo: bytes descargados hoy por este dispositivo (el día de Firebase corta a medianoche del Pacífico) ===== */
const DLK='oxxo_dl',dlDay=()=>new Date().toLocaleDateString('en-CA',{timeZone:'America/Los_Angeles'});
let DLD=dlDay(),DLB=0,DLSENT=0,DLSV=0;
function dlAdd(n){const d=dlDay();if(d!=DLD){DLD=d;DLB=0}DLB+=n;if(Date.now()-DLSV>3000){DLSV=Date.now();try{localStorage.setItem(DLK,JSON.stringify({d:DLD,b:Math.round(DLB)}))}catch(e){}}}
const sseCount=es=>['put','patch'].forEach(t=>es.addEventListener(t,ev=>dlAdd(((ev.data||'').length)+60)));
const logCutUrl=c=>c.url.replace(/\/+$/,'')+'/horarios/'+encodeURIComponent(c.key)+'_logcut.json';
const NC={cache:'no-store'};
/* marca de purga: hora hasta la cual el historial se considera borrado. Aunque un dispositivo con datos viejos reescriba entradas antiguas, nunca se muestran ni se vuelven a guardar */
async function logCut(c){try{const r=await fetch(logCutUrl(c)+'?t='+Date.now(),NC);if(!r.ok)return 0;const v=await r.json();return +v||0}catch(e){return 0}}
async function logSend(){if(!LOGQ.length)return;const q=LOGQ.splice(0),c=cfgGet();if(!c)return;const id=c.inv||c.id||'?',cut=await logCut(c);
 for(const e of q){const now=Date.now();let k,rec;
  if(LASTLOG&&LASTLOG.rec.t<=cut)LASTLOG=null;/* ese registro ya fue purgado: no se reescribe */
  if(LASTLOG&&LASTLOG.w===e.w&&now-LASTLOG.at<600000){LASTLOG.rec.x=LASTLOG.rec.x.concat(e.x).slice(0,150);LASTLOG.rec.c+=e.x.length;LASTLOG.rec.t=now;if(e.a)LASTLOG.rec.a=e.a;LASTLOG.at=now;k=LASTLOG.k;rec=LASTLOG.rec}
  else{k=now.toString(36).padStart(9,'0')+rid().slice(0,3);rec={t:now,d:id,n:MYN||myUA(),w:e.w,m:MODE,x:e.x.slice(0,150),c:e.x.length};if(e.b){rec.b=e.b;rec.a=e.a}LASTLOG={k,rec,w:e.w,at:now}}
  try{await fetch(logBase(c)+'/'+k+'.json',{method:'PUT',body:JSON.stringify(rec)})}catch(_){}}}
async function logRefresh(){const c=cfgGet();if(!c||c.inv)return;LOGT=Date.now();
 try{const cut=await logCut(c);let r=await fetch(logBase(c)+'.json?orderBy='+encodeURIComponent('"$key"')+'&limitToLast='+LOGN+'&t='+Date.now(),NC);if(!r.ok)r=await fetch(logBase(c)+'.json?t='+Date.now(),NC);if(!r.ok)throw 0;const v=(await r.json())||{};
  LOGL=Object.keys(v).sort().reverse().map(k=>v[k]).filter(e=>e&&typeof e=='object'&&(e.t||0)>cut)}catch(e){if(!LOGL)LOGL=[]}
 const el=$('#alog');if(el)el.innerHTML=logRows();logTrim()}
let LTRIM=0,LOGN=80;
function logMas(){LOGN+=80;logRefresh()}
/* el historial no se borra solo: únicamente con «Purgar» */
async function logTrim(){if(Date.now()-LTRIM<36e5)return;LTRIM=Date.now();}
async function logCap(max){const c=cfgGet();if(!c||c.inv)return;try{const r=await fetch(logBase(c)+'.json?shallow=true&t='+Date.now(),NC);if(!r.ok)return;const ks=Object.keys((await r.json())||{}).sort(),ex=ks.slice(0,Math.max(0,ks.length-max));
 for(let i=0;i<ex.length;i+=300)await fetch(logBase(c)+'.json',{method:'PATCH',body:JSON.stringify(Object.fromEntries(ex.slice(i,i+300).map(k=>[k,null])))})}catch(e){}}
/* borra entradas del historial más viejas que N días (0 = todo). mark=true deja la marca de purga para que nada viejo reaparezca */
async function logDel(days,mark=true){const c=cfgGet();if(!c||c.inv)return false;
 try{const cutMs=days?Date.now()-days*864e5:Date.now();
  if(mark){const old=await logCut(c);const w=await fetch(logCutUrl(c),{method:'PUT',body:JSON.stringify(Math.max(old,cutMs))});if(!w.ok)return false}
  if(!days){const r=await fetch(logBase(c)+'.json',{method:'DELETE'});if(!r.ok)return false;return true}
  const cut=cutMs.toString(36).padStart(9,'0');
  const r=await fetch(logBase(c)+'.json?shallow=true&t='+Date.now(),NC);if(!r.ok)return false;
  const ks=Object.keys((await r.json())||{}).filter(k=>k.slice(0,9)<=cut);
  for(let i=0;i<ks.length;i+=300){const w=await fetch(logBase(c)+'.json',{method:'PATCH',body:JSON.stringify(Object.fromEntries(ks.slice(i,i+300).map(k=>[k,null])))});if(!w.ok)return false}
  return true}catch(e){return false}}
/* ===== Uso de la base de datos (gratis: 1 GB guardados y 360 MB de descarga al día) ===== */
let UG={t:0,logN:null};
const encL=x=>new TextEncoder().encode(typeof x=='string'?x:JSON.stringify(x)).length;
const fmtB=b=>b<1024?Math.round(b)+' B':b<1048576?(b/1024).toFixed(1)+' KB':b<1073741824?(b/1048576).toFixed(1)+' MB':(b/1073741824).toFixed(2)+' GB';
async function usageRefresh(force){const c=cfgGet();if(!c||c.inv||(!force&&Date.now()-UG.t<30000))return;UG.t=Date.now();
 try{const r=await fetch(logBase(c)+'.json?shallow=true&t='+Date.now(),NC);if(r.ok)UG.logN=Object.keys((await r.json())||{}).length}catch(e){}
 const el=$('#aus');if(el)el.innerHTML=usageHtml()}
function usageHtml(){const c=cfgGet();if(!c||c.inv)return '';
 const MAXD=360*1048576,MAXS=1073741824,day=dlDay();
 const avg=LOGL&&LOGL.length?LOGL.reduce((t,e)=>t+encL(e),0)/LOGL.length+60:450,logB=(UG.logN==null?(LOGL||[]).length:UG.logN)*avg,
  cfgB=encL(lastMain||'')+30,wkB=Object.values(lastWk).reduce((t,j)=>t+encL(j)+30,0),devB=encL(ACC.list||[]),tot=cfgB+wkB+devB+logB;
 const devs=[[(MYN||'Este dispositivo')+' (este)',DLB]];(ACC.list||[]).forEach(([id,d])=>{if(id!=c.id&&d.dl&&d.dl.d==day&&+d.dl.b)devs.push([d.n||'Dispositivo',+d.dl.b])});
 devs.sort((x,y)=>y[1]-x[1]);
 const dl=devs.reduce((t,x)=>t+x[1],0),dp=dl/MAXD*100,sp=tot/MAXS*100,worst=Math.max(dp,sp);
 /* reinicio del contador y proyección del día (hora del Pacífico) */
 const [h,m]=new Date().toLocaleTimeString('en-GB',{timeZone:'America/Los_Angeles'}).split(':').map(Number),min=h%24*60+m,left=1440-min,
  proj=min>=120?dl/min*1440:null;
 const col=p=>p>=90?'#dc2626':p>=70?'#d97706':'#16a34a',pct=p=>p<=0?'0':p<0.1?'<0.1':p<10?p.toFixed(1):Math.round(p);
 const est=worst>=90?'Límite casi alcanzado':worst>=70?'Atención':'Todo en orden';
 const gauge=(t,used,max,p,foot)=>`<div class="ug-box"><div class="ug-ring" style="--p:${Math.min(100,p>0?Math.max(1,p):0)};--c:${col(p)}" role="img" aria-label="${t}: ${pct(p)}% usado"><b>${pct(p)}%</b></div>
  <div><div class="ug-t">${t}</div><div class="ug-v">${fmtB(used)} <small>de ${max}</small></div><small>${foot}</small></div></div>`;
 const parts=[['Horarios',wkB,'#2563eb'],['Historial',logB,'#9333ea'],['Configuración',cfgB,'#0d9488'],['Dispositivos',devB,'#db2777']];
 return `<div class="ug-st" style="--c:${col(worst)}"><i></i>${est}</div>
 <div class="ug-grid">${gauge('Descargas de hoy',dl,'360 MB',dp,`Quedan ${fmtB(Math.max(0,MAXD-dl))}. Se reinicia en ${Math.floor(left/60)} h ${left%60} min`)}
 ${gauge('Espacio guardado',tot,'1 GB',sp,`Libres ${fmtB(Math.max(0,MAXS-tot))}`)}</div>
 ${proj==null?'':`<p class="ug-note">A este ritmo, hoy cerrarías en ≈ <b>${fmtB(proj)}</b> (${pct(proj/MAXD*100)}% del límite diario).</p>`}
 ${worst>=70?`<p class="wn">⚠ ${dp>=70?'Cierra la página en los dispositivos que no uses y evita tener varias pestañas abiertas.':'Purga el historial de cambios para liberar espacio.'}</p>`:''}
 <h4 class="ug-h">En qué se usa el espacio</h4>
 <div class="ug-stack">${parts.map(([n,v,k])=>`<span style="flex:${v} 1 0;background:${k}" title="${n}: ${fmtB(v)}"></span>`).join('')}</div>
 <div class="ug-leg">${parts.map(([n,v,k])=>`<div><i style="background:${k}"></i>${n}${n=='Historial'&&UG.logN!=null?' ('+UG.logN+')':''}<b>${fmtB(v)}</b></div>`).join('')}</div>
 <details class="ug-d" ${UG.open?'open':''} ontoggle="UG.open=this.open"><summary>Descargas por dispositivo (${devs.length})</summary>
 ${devs.map(([n,v])=>`<div class="ug-dev"><span>${esc(n)}</span><b>${fmtB(v)}</b><div><i style="width:${dl?v/dl*100:0}%"></i></div></div>`).join('')}</details>
 <p class="ug-fine">Cifras aproximadas: no incluyen el cifrado de la conexión ni los dispositivos con una versión anterior de la página.</p>`}
function purgeDlg(){devBox(`<h3>🧹 Purgar historial</h3><p><small>Borra entradas del historial de cambios de la nube para liberar espacio. No toca tus horarios, empleados ni accesos. El historial ya no se borra solo. Lo que purgues ya no se podrá deshacer.</small></p>
 <select id="pg1" style="width:100%"><option value="14">Más de 14 días</option><option value="7">Más de 7 días</option><option value="1">Más de 1 día</option><option value="0">Todo el historial</option></select>
 <div class="row" style="margin-top:8px"><button class="b r" onclick="logPurge(+$('#pg1').value)">Purgar</button><button class="b g" onclick="cl()">Cancelar</button></div>`)}
async function logPurge(days){const ok=await logDel(days);if(!ok){alert('No se pudo purgar. Revisa tu conexión e intenta de nuevo.');return}LASTLOG=null;LOGL=null;cl();logRefresh();alert(days?'Listo: se borró el historial de más de '+days+(days==1?' día.':' días.'):'Listo: se borró todo el historial.')}
let LOGOPEN={};
function logTog(t){LOGOPEN[t]=!LOGOPEN[t];$('#alog').innerHTML=logRows()}
function logLine(t){const m=t.match(/^(.*?) · ([^:·]+): (.*)$/);if(!m)return `<li>${esc(t)}</li>`;const [,q,d,c]=m,v=c.split(' → ');
 return `<li><b>${esc(q)}</b> <span class="hd">${esc(d)}</span><div>${v.length==2?`<s>${esc(v[0])}</s> <span aria-label="cambió a">→</span> <strong>${esc(v[1])}</strong>`:esc(c)}</div></li>`}
function logLines(e){const x=e.x||[],tot=Math.max(e.c||0,x.length),open=!!LOGOPEN[e.t],N=3,vis=open?x:x.slice(0,N);
 return `<ul class="hl">${vis.map(logLine).join('')}</ul>${open&&tot>x.length?`<small>… y ${tot-x.length} más (ya no se guardaron)</small>`:''}${tot>N?`<button class="hm" onclick="logTog(${+e.t||0})">${open?'Ver menos':`Ver los ${tot} cambios`}</button>`:''}`}
const logDia=t=>{const d=new Date(t),n=new Date();return d.toDateString()==n.toDateString()?'Hoy':d.toDateString()==new Date(n-864e5).toDateString()?'Ayer':d.toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long'})};
function logCards(f,nm){let dia='';return f.map(e=>{const n=nm(e.d)||e.n||'Dispositivo',D=logDia(e.t),h=D!=dia?`<h4 class="hdia">${esc(D)}</h4>`:'',c=Math.max(e.c||0,(e.x||[]).length);dia=D;
 return `${h}<div class="hc"><div class="hch"><span class="hav">${esc([...n][0].toUpperCase())}</span><div><b>${esc(n)}</b><small>${new Date(e.t).toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'})}, ${c} cambio${c==1?'':'s'}</small></div><span class="hw">${esc(WKL(e.w))}${e.m=='43'?' (4x3)':''}</span></div>${logLines(e)}${e.w&&e.b&&(e.m||'')==MODE?`<button class="b hr" onclick="logVer(${+e.t})">👁 Ver antes y después</button>`:''}${e.w&&(e.m||'')==MODE&&can('ed')?(e.b?`<button class="b hr" onclick="logBack(${+e.t})">↩ Deshacer desde aquí</button>`:(e.x||[]).some(logTurno)?`<button class="b hr" onclick="logRev(${+e.t})">↩ Deshacer estos turnos</button>`:''):''}</div>`}).join('')}
/* Restaurar una semana a como estaba antes de un cambio del historial */
function logBack(t){const e=(LOGL||[]).find(x=>x.t==t);if(!e||!e.b||!can('ed'))return;if(!wkOk(e.w))return alert('Tu acceso no incluye semanas anteriores.');
 ask('¿Regresar la '+WKL(e.w).toLowerCase()+' a como estaba antes de este cambio?\n\nTambién se quitan los cambios posteriores de esa semana. Puedes revertirlo con «Deshacer».',()=>{
  const o=JSON.parse(e.b);S.auto=false;loadWeek(e.w);snap();S.sch=o.sch||{};S.rest=o.rest||{};S.aus=o.aus||{};S.ev=Array.from({length:7},(_,k)=>(o.ev&&o.ev[k])||[]);S.msg='';LASTLOG=null;S.tab='h';save();render()},'Sí, restaurar')}
/* Registros sin copia de la semana: se deshacen los turnos leyendo el texto del cambio */
function logTurno(t){const m=t.match(/^(.*) · ([^:·]+): (.*) → (.*)$/);if(!m)return null;const e=S.emp.find(x=>x.n==m[1]),d=DAYS.indexOf(m[2]);if(!e||d<0)return null;
 const val=v=>{if(v=='Descanso')return null;const r=v.match(/^(.*) (\d\d?):(\d\d)–(\d\d?):(\d\d)$/),p=r&&S.pre.find(x=>!x.aus&&x.n==r[1]);if(!p)return;const a=r[2]*60+ +r[3];let b=r[4]*60+ +r[5];if(b<=a)b+=1440;return{k:p.k,s:a,f:b}},o=val(m[3]),n=val(m[4]);
 return o===undefined||n===undefined?null:{id:e.id,d,o,n}}
function logRev(t){const e=(LOGL||[]).find(x=>x.t==t);if(!e||!can('ed'))return;if(!wkOk(e.w))return alert('Tu acceso no incluye semanas anteriores.');
 ask('¿Deshacer los turnos de este registro en la '+WKL(e.w).toLowerCase()+'?\n\nSolo se tocan los que sigan igual que como quedaron.',()=>{
  S.auto=false;loadWeek(e.w);snap();let n=0;const sig=c=>c?[c.k,c.s,c.f].join('|'):'';
  e.x.map(logTurno).filter(Boolean).reverse().forEach(c=>{const L=S.sch[c.id]||(S.sch[c.id]=Array(7).fill(null));if(sig(L[c.d])==sig(c.n)){L[c.d]=c.o;n++}});
  S.msg='';LASTLOG=null;S.tab='h';save();render();if(!n)alert('No se cambió nada: esos turnos ya se modificaron después.')},'Sí, deshacer')}
/* Copia ligera de una semana (sin la semana anterior) y vista antes / después */
function logCopia(j){const o=j?JSON.parse(j):{};delete o.prevSch;return JSON.stringify(o)}
function logVer(t){const e=(LOGL||[]).find(x=>x.t==t);if(!e||!e.b)return;const A=JSON.parse(e.b),D=JSON.parse(e.a||'{}');
 const info=(w,id,d)=>{const au=((w.aus||{})[id]||[])[d];if(au){const p=S.pre.find(x=>x.aus&&x.k==au)||{};return{n:p.n||'Ausencia',h:'',c:p.c}}const c=((w.sch||{})[id]||[])[d];if(c){const p=S.pre.find(x=>x.k==c.k)||{};return{n:p.n||'Turno',h:m2t(c.s)+'–'+m2t(c.f),c:p.c}}return{n:((w.rest||{})[id]||[])[d]?'Descanso fijo':'Descanso',h:'',c:''}};
 const chip=(x,cls)=>`<span class="vp2 ${cls||''} ${x.c?'':'off'}" style="--t:${esc(x.c||'#94a3b8')}"><b>${esc(x.n)}</b>${x.h?`<small>${x.h}</small>`:''}</span>`;
 const hs=(w,id)=>((w.sch||{})[id]||[]).reduce((t,c)=>t+hrs(c),0);
 const P=S.emp.map(m=>({m,c:DAYS.map((_,d)=>{const x=info(A,m.id,d),y=info(D,m.id,d);return{d,x,y,ch:x.n!=y.n||x.h!=y.h}}),h0:hs(A,m.id),h1:hs(D,m.id)}));
 const mod=P.filter(p=>p.c.some(c=>c.ch)),n=mod.reduce((t,p)=>t+p.c.filter(c=>c.ch).length,0);
 const lista=mod.map(p=>{const df=p.h1-p.h0;return `<section class="vper"><header><i style="background:${esc(p.m.c)}"></i><b>${esc(p.m.n)}</b><span>${p.h0} h → <b>${p.h1} h</b>${df?` <em class="${df>0?'mas':'men'}">${df>0?'+':''}${+df.toFixed(1)}</em>`:''}</span></header>${p.c.filter(c=>c.ch).map(c=>`<div class="vfila"><span class="vd">${DAYS[c.d]}</span>${chip(c.x,'ant')}<span class="vfl" aria-label="cambió a">→</span>${chip(c.y)}</div>`).join('')}</section>`}).join('')||'<p class="vnada">Los turnos quedaron igual. Este cambio fue en eventos o notas.</p>';
 const tabla=k=>`<div class="vt" data-vv="${k}" hidden><table><tr><th>Equipo</th>${DAYS.map(d=>`<th>${d}</th>`).join('')}</tr>${P.map(p=>`<tr><th>${esc(p.m.n)}</th>${p.c.map(c=>`<td class="${c.ch?'vc':''}">${chip(c[k])}</td>`).join('')}</tr>`).join('')}</table></div>`;
 $('#md').innerHTML=`<div class="mb vmb"><div class="vm" role="dialog" aria-label="Antes y después"><div class="vhd"><div><h3>${esc(WKL(e.w))}</h3><small>${esc(e.n||'Dispositivo')}, ${esc(fmtT(e.t))}</small></div><button class="vx2" onclick="cl()" aria-label="Cerrar">✕</button></div>
 <div class="vres">${n} cambio${n==1?'':'s'} en ${mod.length} persona${mod.length==1?'':'s'}</div>
 <div class="vseg">${[['l','Cambios'],['x','Antes'],['y','Después']].map(([k,l])=>`<button data-k="${k}" class="${k=='l'?'on':''}" onclick="logVista('${k}')">${l}</button>`).join('')}</div>
 <div class="vbody"><div data-vv="l">${lista}</div>${tabla('x')}${tabla('y')}</div></div></div>`}
function logVista(k){document.querySelectorAll('[data-vv]').forEach(x=>x.hidden=x.dataset.vv!=k);document.querySelectorAll('.vseg button').forEach(b=>b.classList.toggle('on',b.dataset.k==k))}
function logRows(){const a=LOGL;if(!a)return '<p><small>Cargando…</small></p>';
 const nm=id=>{const f=(ACC.list||[]).find(x=>x[0]==id);return f?f[1].n:null};
 const devs=[...new Map(a.map(e=>[e.d,nm(e.d)||e.n||'Dispositivo'])).entries()],wks=[...new Set(a.map(e=>e.w).filter(Boolean))].sort().reverse();
 const f=a.filter(e=>(!LOGF.d||e.d==LOGF.d)&&(!LOGF.w||e.w==LOGF.w));
 const sel=`<div class="row"><select onchange="LOGF.d=this.value;$('#alog').innerHTML=logRows()"><option value="">Todos los dispositivos</option>${devs.map(([id,n])=>`<option value="${esc(id)}"${LOGF.d==id?' selected':''}>${esc(n)}</option>`).join('')}</select><select onchange="LOGF.w=this.value;$('#alog').innerHTML=logRows()"><option value="">Todas las semanas</option>${wks.map(w=>`<option value="${esc(w)}"${LOGF.w==w?' selected':''}>${esc(WKL(w))}</option>`).join('')}</select></div>`;
 return sel+(logCards(f,nm)||'<p><small>Aún no hay cambios registrados (solo se anotan los que se hagan desde ahora).</small></p>')+(a.length>=LOGN?'<button class="b" style="order:9" onclick="logMas()">Cargar registros más antiguos</button>':'')}
/* Aviso de cambios ajenos: texto al centro, estilo chat de videojuego (el más nuevo abajo y más claro; los anteriores suben y se apagan) */
function logToast(t){let f=document.getElementById('lfeed');if(!f){f=document.createElement('div');f.id='lfeed';document.body.appendChild(f)}
 const l=document.createElement('div');l.className='ll';l.textContent=t;f.appendChild(l);
 while(f.children.length>4)f.firstChild.remove();
 setTimeout(()=>{l.classList.add('out');setTimeout(()=>l.remove(),600)},7000)}
