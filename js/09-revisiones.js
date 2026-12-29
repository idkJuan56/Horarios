/* descanso insuficiente: devuelve el aviso si el turno de (e,d) empieza antes de que pasen las horas mínimas desde el turno anterior
   (tras noche: S.cfg.restN, normal: S.cfg.rest). El lunes usa cómo terminó la semana anterior. */
function restWarn(e,d){const a=S.sch[e.id]||[],c=a[d];if(!c)return'';let g=null,nn=false,tm=false;
 if(d>0&&a[d-1]){g=c.s+1440-a[d-1].f;nn=NK.includes(a[d-1].k);tm=a[d-1].k=='T'}else if(d==0&&S.prev[e.id]){g=c.s-S.prev[e.id].e;nn=!!S.prev[e.id].n;tm=S.prev[e.id].sun=='T'}
 if(AVT()&&tm&&c.k=='M')return'Salió de tarde: entra de mañana al día siguiente (pesado)';
 if(g===null)return'';const need=nn?(isN(c.k)?0:S.cfg.restN):S.cfg.rest;
 return g<need*60?(nn?'Salió de noche: menos de '+need+' h de descanso':'Menos de '+need+' h de descanso'):''}
function dateStr(i){if(!S.week)return'';const d=new Date(S.week+'T12:00');d.setDate(d.getDate()+i);return d.toLocaleDateString('es-MX',{day:'2-digit',month:'short'})}
/* cobertura 24 h: cada día va del inicio del turno de mañana hasta 24 h después; devuelve, por día, los huecos [ini,fin] en minutos (solo cuentan los turnos de caja) */
const CAJA=MODE=='43'?['M','T','N']:['M','T','N','NS','D','DV'];/* solo estos turnos están en caja; el Intermedio (R) y turnos agregados no cuentan */
const fh=h=>Number.isInteger(h)?h:+h.toFixed(1);
function covGaps(){const iv=[];S.emp.forEach(e=>(S.sch[e.id]||[]).forEach((c,d)=>{if(c&&CAJA.includes(c.k))iv.push([d*1440+c.s,d*1440+c.f])}));iv.sort((x,y)=>x[0]-y[0]);
 const st=(P('M')||{s:420}).s;return DAYS.map((_,d)=>{const w0=d*1440+st,w1=w0+1440;let cur=w0;const gp=[];
  for(const[s0,f0]of iv){if(f0<=cur)continue;if(s0>=w1)break;if(s0>cur)gp.push([cur,s0]);cur=Math.max(cur,f0);if(cur>=w1)break}
  if(cur<w1)gp.push([cur,w1]);return gp})}
/* turnos repetidos el mismo día (dos noches, dos tardes…): mañana=M, tarde=T/DV, noche=N/NS, 12 h=D */
const DUPG=MODE=='43'?[['mañanas',['M']],['tardes',['T']],['noches',['N']]]:[['mañanas',['M']],['tardes',['T','DV']],['noches',['N','NS']],['turnos de 12 h',['D']]];
function dupDay(d){const out=[];DUPG.forEach(([n,ks])=>{const w=S.emp.filter(e=>{const c=(S.sch[e.id]||[])[d];return c&&ks.includes(c.k)});if(w.length>1)out.push({n:w.length+' '+n,g:n,x:w.length-1,w:w.map(e=>e.n).join(', ')})});return out}
/* fusiona segmentos [a,b] que se tocan o se encimen */
function segMerge(a){a=a.map(s=>[s[0],s[1]]).sort((x,y)=>x[0]-y[0]);const o=[];a.forEach(s=>{const l=o[o.length-1];if(l&&s[0]<=l[1])l[1]=Math.max(l[1],s[1]);else o.push(s)});return o}
const grpK=k=>k=='T'||k=='DV'?'T':k=='N'||k=='NS'||k=='FN'?'N':k;
/* SOBRECOBERTURA en caja: horas en que coinciden dos turnos DISTINTOS (p. ej. mañana hasta 15:00 y tarde desde 14:00). Los turnos repetidos del mismo tipo ya se avisan aparte. Es solo un aviso: a veces se requiere */
function covOver(){if(MODE=='43')return DAYS.map(()=>[]);/* en 4x3 mañana y tarde se encimen a propósito */const it=[];S.emp.forEach(e=>(S.sch[e.id]||[]).forEach((c,d)=>{if(c&&CAJA.includes(c.k))it.push({g:grpK(c.k),a:d*1440+c.s,b:d*1440+c.f})}));
 const seg=[];for(let i=0;i<it.length;i++)for(let j=i+1;j<it.length;j++){if(it[i].g==it[j].g)continue;const a=Math.max(it[i].a,it[j].a),b=Math.min(it[i].b,it[j].b);if(b>a)seg.push([a,b])}
 const st=(P('M')||{s:420}).s,m=segMerge(seg);return DAYS.map((_,d)=>{const w0=d*1440+st,w1=w0+1440;return m.map(s=>[Math.max(s[0],w0),Math.min(s[1],w1)]).filter(s=>s[1]>s[0])})}
/* INTERMEDIOS por separado: ventana = horario base del intermedio en Configuración. Huecos de esa ventana y horas en que coinciden dos intermedios */
function covR(){const p=P('R')||{s:600,f:1080},rs=[];S.emp.forEach(e=>(S.sch[e.id]||[]).forEach((c,d)=>{if(c&&c.k=='R')rs.push({d,a:c.s,b:c.f,n:e.n})}));
 return DAYS.map((_,d)=>{const x=rs.filter(r=>r.d==d),m=segMerge(x.map(r=>[r.a,r.b])),gaps=[];let cur=p.s;
  m.forEach(([a,b])=>{if(b<=cur||a>=p.f)return;if(a>cur)gaps.push([cur,a]);cur=Math.max(cur,b)});if(cur<p.f)gaps.push([cur,p.f]);
  const seg=[];for(let i=0;i<x.length;i++)for(let j=i+1;j<x.length;j++){const a=Math.max(x[i].a,x[j].a),b=Math.min(x[i].b,x[j].b);if(b>a)seg.push([a,b])}
  return{x,gaps,over:segMerge(seg),p}})}
const hrsOf=g=>g.reduce((t,s)=>t+(s[1]-s[0])/60,0),rng=g=>g.map(s=>m2t(s[0])+'–'+m2t(s[1])).join(', ');
/* COBERTURA compacta: una sola fila, dos chips por día (Caja 24 h / Intermedio). Verde = bien, naranja = aviso, rojo = falta. El detalle sale al tocar el día. */
function covInfo(d){const G=covGaps()[d],O=covOver()[d],R=covR()[d],du=dupDay(d),hg=hrsOf(G),ho=hrsOf(O);
 const caja=hg?{c:'bad',t:'Caja −'+fh(hg)+' h'}:ho?{c:'wn',t:'Caja +'+fh(ho)+' h'}:du.length?{c:du.some(x=>x.g=='noches')?'wn':'ok',t:'Caja ✔ +'+du.reduce((t,x)=>t+x.x,0)}:{c:'ok',t:'Caja ✔'};
 const rg=hrsOf(R.gaps),ro=hrsOf(R.over);
 const inter=!R.x.length?{c:'bad',t:'Interm. ✘'}:(rg||ro)?{c:'wn',t:'Interm. '+(rg?'−'+fh(rg):'+'+fh(ro))+' h'}:{c:'ok',t:'Interm. ✔'};
 return{G,O,R,du,caja,inter}}
function totRow(){return `<tr class="tot"><td class="nm"><b>Total del día</b></td>${DAYS.map((_,d)=>{const a=S.emp.map(e=>cell(e.id,d)).filter(Boolean);return `<td><b>${a.length}</b> ${a.length==1?'persona':'personas'}<br><small>${fh(+a.reduce((t,c)=>t+hrs(c),0).toFixed(1))} h</small></td>`}).join('')}<td></td><td><b>${fh(+S.emp.reduce((t,e)=>t+stat(e).h,0).toFixed(1))}</b></td>${hasPrevH()?'<td></td><td></td>':''}</tr>`}
function covRow(){const any=S.emp.some(e=>(S.sch[e.id]||[]).some(Boolean));
 return `<tr><td class="nm"><b>Cobertura</b><br><small>toca un día para ver el detalle</small></td>${DAYS.map((_,d)=>{if(!any)return'<td>—</td>';const i=covInfo(d);
  return `<td class="cv" onclick="covDetail(${d})"><span class="chip ${i.caja.c}">${i.caja.t}</span>${INT()?`<span class="chip ${i.inter.c}">${i.inter.t}</span>`:''}</td>`}).join('')}<td></td><td></td>${hasPrevH()?'<td></td><td></td>':''}</tr>`}
function covDetail(d){const i=covInfo(d),p=i.R.p,li=[];
 i.G.forEach(g=>li.push(['bad','Caja sin cubrir de '+m2t(g[0])+' a '+m2t(g[1])+' ('+fh((g[1]-g[0])/60)+' h)']));
 i.O.forEach(g=>li.push(['wn','Caja sobrecubierta de '+m2t(g[0])+' a '+m2t(g[1])+' (coinciden dos turnos)']));
 i.du.forEach(x=>li.push([x.g=='noches'?'bad':'wn',x.n+(x.g=='noches'?'':' (refuerzo)')+': '+x.w]));
 if(!INT()){}else if(!i.R.x.length)li.push(['bad','Sin intermedio (ventana '+m2t(p.s)+'–'+m2t(p.f)+')']);
 else{i.R.gaps.forEach(g=>li.push(['wn','Ventana del intermedio sin cubrir de '+m2t(g[0])+' a '+m2t(g[1])]));i.R.over.forEach(g=>li.push(['wn','Dos intermedios de '+m2t(g[0])+' a '+m2t(g[1])]))}
 $('#md').innerHTML=`<div class="mb" onclick="if(event.target===this)cl()"><div class="mc"><h3>Cobertura · ${DAYS[d]} <small>${dateStr(d)}</small></h3>
  ${li.length?'<ul style="padding-left:18px">'+li.map(x=>`<li class="${x[0]}">${esc(x[1])}</li>`).join('')+'</ul>':'<p class="ok">✔ Todo cubierto, sin encimados.</p>'}
  ${INT()||i.R.x.length?`<small>Intermedios: ${i.R.x.length?i.R.x.map(z=>esc(z.n)+' '+m2t(z.a)+'–'+m2t(z.b)).join(' · '):'ninguno'}</small>`:''}
  <div class="row" style="margin-top:10px"><button class="b g" onclick="cl()">Cerrar</button></div></div></div>`}
function checkList(){const out=[],all=S.emp.flatMap(e=>(S.sch[e.id]||[]).map((c,d)=>c&&{...c,d,e}).filter(Boolean));
 if(!all.length)return[];
 for(let d=0;d<7;d++){const x=all.filter(a=>a.d==d),enc=S.emp.filter(e=>e.r=='Encargado');
  if(x.filter(a=>isN(a.k)).length!=1)out.push(`${DAYS[d]}: debe haber exactamente 1 persona de noche (hay ${x.filter(a=>isN(a.k)).length}).`);
  if(MODE=='43'){if(d<5&&!x.some(a=>a.k=='M'&&a.e.r=='Encargado'))out.push(`${DAYS[d]}: falta encargado en la mañana.`)}
  else if(d<6){if(!x.some(a=>a.k=='M'&&a.e.r=='Encargado'))out.push(`${DAYS[d]}: falta encargado en la mañana.`)}
  else if(x.length!=3)out.push(`Domingo: deben trabajar exactamente 3 personas: turno de 12 h, intermedio y noche (hay ${x.length}).`);
  if(INT()&&(S.cfg.cedis||[2,5]).includes(d)&&!x.some(a=>a.k=='R'))out.push(`${DAYS[d]}: falta el intermedio (CEDIS).`);
  if(d<6&&enc.length>1&&!x.some(a=>a.e.r=='Encargado'))out.push(`${DAYS[d]}: ningún encargado trabaja.`);
  x.forEach(a=>{if(a.e.r=='Auxiliar'&&((d>=5&&!S.cfg.auxFinde)||(isN(a.k)&&!S.cfg.auxNoche)))out.push(`${DAYS[d]}: el auxiliar no puede trabajar ${d>=5&&!S.cfg.auxFinde?'en fin de semana':'de noche'}.`)})}
 covGaps().forEach((gp,d)=>gp.forEach(g=>{const h=(g[1]-g[0])/60;out.push(`${DAYS[d]}: sin cobertura de ${m2t(g[0])} a ${m2t(g[1])} (${fh(h)} h). Nadie en caja en ese horario.`)}));
 covOver().forEach((os,d)=>os.forEach(g=>out.push(`${DAYS[d]}: ${fh((g[1]-g[0])/60)} h sobrecubiertas en caja de ${m2t(g[0])} a ${m2t(g[1])} (coinciden dos turnos distintos; revisa si hace falta).`)));
 covR().forEach((r,d)=>{if(INT()&&r.x.length){r.gaps.forEach(g=>out.push(`${DAYS[d]}: la ventana del intermedio queda sin cubrir de ${m2t(g[0])} a ${m2t(g[1])}.`));r.over.forEach(g=>out.push(`${DAYS[d]}: dos intermedios coinciden de ${m2t(g[0])} a ${m2t(g[1])}.`))}});
 S.emp.forEach(e=>{const a=(S.sch[e.id]||[]),pv=S.prev[e.id];for(let d=0;d<7;d++){if(!a[d])continue;let g=null,nn=false;
  if(d>0&&a[d-1]){g=a[d].s+1440-a[d-1].f;nn=NK.includes(a[d-1].k)}else if(d==0&&pv){g=a[0].s-pv.e;nn=!!pv.n}
  const need=(nn?(isN(a[d].k)?0:S.cfg.restN):S.cfg.rest);if(g!==null&&g<need*60)out.push(`${e.n}: ${d==0?'semana anterior → Lun':DAYS[d-1]+' → '+DAYS[d]}: menos de ${need} h de descanso${nn?' (tras turno de noche)':''}.`)}});
if(AVT())S.emp.forEach(e=>{const a=S.sch[e.id]||[],pv=S.prev[e.id];for(let d=0;d<7;d++){if(!a[d]||a[d].k!='M')continue;if(d>0&&a[d-1]&&a[d-1].k=='T')out.push(`${e.n}: sale de tarde el ${DAYS[d-1]} y entra de mañana el ${DAYS[d]} (pesado; evítalo si puedes).`);else if(d==0&&pv&&pv.sun=='T')out.push(`${e.n}: salió de tarde el domingo y entra de mañana el lunes (pesado; evítalo si puedes).`)}});
S.emp.forEach(e=>{const a=S.sch[e.id]||[],pv=S.prev[e.id];
  if(a[5]&&a[5].k=='NS'&&a[6]&&a[6].k=='N')out.push(`${e.n}: salió de noche el sábado, no debe ir de noche el domingo.`);
  if(pv&&pv.sun=='D'&&a[6]&&a[6].k=='D')out.push(`${e.n}: hizo el turno de domingo de 12 h la semana anterior, no le toca de nuevo.`)});
 if(MODE=='43')S.emp.forEach(e=>{if(e.r!='Encargado')return;const k=(S.sch[e.id]||[]).filter(c=>c&&isN(c.k)).length;if(k>1)out.push(`${e.n}: ${k} noches como encargado (lo ideal es ninguna, y 1 como máximo).`)});
 return out}
/* ----- Resumen en vivo: se recalcula con lo que hay en la tabla (editado a mano o generado) ----- */
/* ----- Recordatorio de respaldo semanal (por navegador y por sección) ----- */
const bkKey=()=>'oxxo_bk_'+(MODE=='43'?'43':'52');
function bkGet(k){try{return +localStorage.getItem(k)||0}catch(e){return 0}}
function bkSet(k,v){try{localStorage.setItem(k,String(v))}catch(e){}}
/* la fecha del último respaldo vive en S.bkAt (viaja a la nube con lo demás) y también en este navegador; se toma la más reciente de las dos */
function bkLast(){const l=bkGet(bkKey());if(l>(S.bkAt||0))S.bkAt=l;return Math.max(l,S.bkAt||0)}
function bkNow(){if(!can('sh'))return;const t=Date.now();S.bkAt=t;bkSet(bkKey(),t);dl('respaldo'+(MODE=='43'?'-4x3':'')+'.json',ser(),'application/json');save();render()}
function bkLater(){bkSet(bkKey()+'_s',Date.now()+864e5);render()}
function bkBanner(){if(!(hasSch(S.sch)||Object.keys(S.weeks||{}).length))return '';const now=Date.now(),last=bkLast();
 if(now-last<7*864e5||now<bkGet(bkKey()+'_s'))return '';
 const dd=Math.floor((now-last)/864e5);
 return `<div class="note np"><span>💾 ${last?'Hace '+dd+' días que no descargas un respaldo.':'Aún no has descargado un respaldo.'} Hazlo una vez por semana, por si algo falla.</span><span class="ub"><button class="b sm" onclick="bkNow()">Descargar ahora</button><button class="x" title="Recordar mañana" onclick="bkLater()">✕</button></span></div>`}
