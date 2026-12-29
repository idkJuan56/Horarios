/* ----- Rotación detallada: historial por empleado, fila de prioridad y «¿Por qué?» para responder dudas del equipo ----- */
const rotWk=k=>k?S.weeks[addDays(S.week,-7*k)]:{sch:S.sch,aus:S.aus,rest:S.rest};
function rotData(e){const rows=[];
 for(let k=0;k<FAIRN;k++){const w=rotWk(k);if(!w||!hasSch(w.sch))continue;
  const a=(w.sch||{})[e.id]||[],u=(w.aus||{})[e.id]||[],f=(w.rest||{})[e.id]||[];
  rows.push({k,iso:addDays(S.week,-7*k),a,u,f,n:a.filter(c=>c&&isN(c.k)).length,sat:!!a[5],sun:!!a[6],free:!a[5]&&!a[6]&&!u[5]&&!u[6],d12:!!(a[6]&&a[6].k=='D')})}
 const run=d=>{let n=0;for(const r of rows){if(!r.a[d]&&!r.u[d])break;n++}return n},ult=d=>(rows.find(r=>!r.a[d]&&!r.u[d])||{}).k;
 const st=i0=>{let s=0;for(let i=i0;i<rows.length;i++){if(rows[i].free)break;s++}return s};
 return{e,rows,sats:rows.filter(r=>r.sat).length,suns:rows.filter(r=>r.sun).length,rs:run(5),rd:run(6),us:ult(5),ud:ult(6),N:rows.reduce((t,r)=>t+r.n,0),free:rows.filter(r=>r.free).length,wd:rows.reduce((t,r)=>t+r.sat+r.sun,0),d12:rows.filter(r=>r.d12).length,streak:st(0),prevStreak:st(1)}}
const rotAll=()=>S.emp.filter(e=>e.r!='Auxiliar').map(rotData);
const rotQueue=D=>D.slice().sort((a,b)=>(b.rs+b.rd)-(a.rs+a.rd)||b.streak-a.streak||a.free-b.free||b.wd-a.wd);
function fairCard(){if(!can('pv'))return '';const D=rotAll(),wk=Math.max(0,...D.map(x=>x.rows.length));if(!wk)return '';
 const x43=MODE=='43',Q=rotQueue(D),noEnc=D.filter(x=>x.e.r!='Encargado'),
  rng=(L,k)=>L.length?Math.max(...L.map(x=>x[k]))-Math.min(...L.map(x=>x[k])):0,
  warn=[rng(noEnc,'N')>=2&&'las noches',(rng(D,'free')>=2||rng(D,'wd')>=2)&&'los fines de semana'].filter(Boolean),
  last=x=>(x.rows.find(r=>r.d12)||{}).k,
  nn=noEnc.slice().sort((a,b)=>a.N-b.N)[0],
  nd=x43?null:D.filter(x=>!x.rows.some(r=>r.k==0&&r.d12)).sort((a,b)=>(last(b)??99)-(last(a)??99)||a.d12-b.d12)[0];
 const ks=[...new Set(D.flatMap(x=>x.rows.map(r=>r.k)))].sort((a,b)=>b-a);
 const sig=d=>{const k=d==5?'rs':'rd',t=d==5?'sats':'suns',x=D.slice().sort((a,b)=>b[k]-a[k]||b[t]-a[t])[0];return x&&x[k]?x:null};
 const box=(t,x)=>x?`<div><span>${t}</span><b>${esc(x.e.n)}</b></div>`:'';
 const toca=x=>x.rs&&x.rd?['bad','Le toca sábado y domingo']:x.rs?['wn','Le toca sábado']:x.rd?['wn','Le toca domingo']:['ok','Al día'];
 const sq=(r,d,l)=>{const t=r.a[d]?'w':r.u[d]?'a':'l';return `<i class="rq ${t}" title="${d==5?'Sábado':'Domingo'}: ${t=='w'?'trabajó':t=='a'?'ausente':'libre'}">${l}</i>`};
 const tira=x=>ks.map(k=>{const r=x.rows.find(q=>q.k==k),t=esc(rangeLabel(addDays(S.week,-7*k)));return `<span class="rw${k?'':' hoyw'}" title="${t}">${r?sq(r,5,'S')+sq(r,6,'D'):'<i class="rq">·</i><i class="rq">·</i>'}</span>`}).join('');
 const rows=Q.map(x=>{const t=toca(x);
  return `<div class="rf"><div class="rn"><b>${esc(x.e.n)}</b><span class="pill ${t[0]}">${t[1]}</span></div><div class="rh">${tira(x)}</div><button class="b out sm" onclick="rotWhy('${x.e.id}')">¿Por qué?</button></div>`}).join('');
 return `<details class="card np rot" ${S.fOpen?'open':''} ontoggle="S.fOpen=this.open"><summary><b>⚖️ Rotación del equipo</b> <span class="pill ${warn.length?'wn':'ok'}">${warn.length?'Revisar '+warn.join(' y '):'Pareja'}</span></summary>
  <div class="rx"><strong>Lo que sigue</strong>${box('Descansa sábado',sig(5))}${box('Descansa domingo',sig(6))}${box('Noche extra',nn)}${box('Domingo 12 h',nd)}</div>
  <p class="rl"><i class="rq w">S</i> trabajó <i class="rq l">S</i> descansó <i class="rq a">S</i> ausente. La columna marcada es la semana abierta.</p>
  ${rows}
  ${can('ed')?'<p><button class="b pri" onclick="balAsk()">✨ Emparejar fines de semana</button></p>':''}
  <details><summary><small>¿Cómo se decide?</small></summary><p><small>Primero se respeta lo fijo (📌, ausencias y reglas). Después se reparten las noches parejo, sin contar encargados. ${x43?'Quien más fines de semana ha trabajado recibe menos.':'Descansa antes quien más fines ha trabajado, y el domingo de 12 h va a quien lleva más tiempo sin hacerlo.'} Se revisan las últimas ${FAIRN} semanas (${wk} con horario).</small></p></details></details>`}
/* ----- Ajuste para equilibrar: propone intercambios en la semana abierta sin crear avisos nuevos ----- */
const balScore=()=>{const D=rotAll(),dev=(L,k)=>{if(!L.length)return 0;const m=L.reduce((t,x)=>t+x[k],0)/L.length;return L.reduce((t,x)=>t+(x[k]-m)**2,0)};
 return dev(D.filter(x=>x.e.r!='Encargado'),'N')+dev(D,'sats')+dev(D,'suns')+2*dev(D,'free')+D.reduce((t,x)=>t+x.streak**2,0)*.5};
function balPlan(){const orig=S.sch,L=S.emp.filter(e=>e.r!='Auxiliar'),moves=[];
 S.sch=JSON.parse(JSON.stringify(orig));L.forEach(e=>S.sch[e.id]=S.sch[e.id]||Array(7).fill(null));
 const free=(id,d)=>!ausOf(id,d)&&!((S.rest||{})[id]||[])[d];
 try{for(let n=0;n<4;n++){const base=new Set(checkList()),sc=balScore();let best=null;
  const test=ch=>{const old=ch.map(([id,d])=>S.sch[id][d]);ch.forEach(([id,d,c])=>S.sch[id][d]=c);
   const v=balScore();if(v<sc-.01&&(!best||v<best.v)&&checkList().every(m=>base.has(m)))best={v,ch};
   ch.forEach(([id,d],i)=>S.sch[id][d]=old[i])};
  for(const a of L)for(const b of L){if(a===b||a.r!=b.r)continue;const A=S.sch[a.id],B=S.sch[b.id];
   for(let d=0;d<7;d++){const x=A[d],y=B[d];if(!x||x.fx)continue;
    if(y){if(!y.fx&&x.k!=y.k)test([[a.id,d,y],[b.id,d,x]])}
    else if(d>=5&&free(b.id,d))for(let w=0;w<5;w++){const z=B[w];if(z&&!z.fx&&!A[w]&&free(a.id,w))test([[a.id,d,null],[b.id,d,x],[b.id,w,null],[a.id,w,z]])}}}
  if(!best)break;
  const nm=c=>c?((P(c.k)||{}).n||c.n||c.k):'Descanso';
  moves.push({ch:best.ch,txt:best.ch.map(([id,d,c])=>`${E(id).n} · ${DAYS[d]}: ${nm(S.sch[id][d])} → ${nm(c)}`)});
  best.ch.forEach(([id,d,c])=>S.sch[id][d]=c)}
  return{moves,sch:S.sch,after:rotAll()}
 }finally{S.sch=orig}}
function balAsk(){if(!can('ed'))return;const before=rotAll(),r=balPlan(),base=JSON.stringify(S.sch);
 const cmp=before.map((x,i)=>{const y=r.after[i],f=(k)=>x[k]==y[k]?x[k]:`${x[k]} → <b>${y[k]}</b>`;return `<tr><td class="nm">${esc(x.e.n)}</td><td>${f('free')}</td><td>${f('sats')}</td><td>${f('suns')}</td><td>${x.e.r=='Encargado'?'—':f('N')}</td></tr>`}).join('');
 $('#md').innerHTML=`<div class="mb"><div class="mc" style="width:min(560px,96vw)"><h3>⚖️ Sugerencia para equilibrar</h3>${r.moves.length?`<p><small>Semana ${rangeLabel(S.week)}. No crea avisos nuevos y respeta turnos y descansos fijos y ausencias.</small></p>
 <ol>${r.moves.map(m=>`<li>${m.txt.map(esc).join('<br>')}</li>`).join('')}</ol>
 <div class="ov"><table><tr><th class="nm">Empleado</th><th>Fines libres</th><th>Sábados</th><th>Domingos</th><th>Noches</th></tr>${cmp}</table></div>
 <button class="b pri" id="balok">Aplicar cambios</button>`:'<p>No encontré un cambio seguro que mejore el equilibrio de esta semana. Prueba en la semana siguiente o revisa los turnos fijos 📌.</p>'}<button class="b g" onclick="cl()">Cerrar</button></div></div>`;
 const ok=$('#balok');if(ok)ok.onclick=()=>{if(JSON.stringify(S.sch)!=base){cl();return alert('El horario cambió; vuelve a pedir la sugerencia.')}snap();S.sch=r.sch;S.msg='';save();cl();render();toast('Cambios aplicados. Puedes usar «Deshacer».')}}
function rotWhy(id){const D=rotAll(),m=D.find(x=>x.e.id==id);if(!m)return;const e=m.e,wk=m.rows.length,cur=m.rows[0]&&m.rows[0].k==0?m.rows[0]:null,
  avgF=D.reduce((t,x)=>t+x.free,0)/D.length,f1=x=>String(Math.round(x*10)/10),pl=(n,s,p)=>n+' '+(n==1?s:p);
 let li='',ans=[],ver='';
 if(!cur)li='<li>Esta semana todavía no tiene horario.</li>';
 else{const a=cur.a,off=[];
  for(let d=0;d<7;d++){if(a[d])continue;const au=cur.u[d];off.push(DAYS[d]);
   li+=au?`<li>🏖️ <b>${DAYS[d]}</b>: ausencia registrada (${esc(ausT(au).n)}); no cuenta como descanso de rotación.</li>`:cur.f[d]?`<li>📌 <b>${DAYS[d]}</b>: descanso fijo puesto por el administrador.</li>`:`<li>😴 <b>${DAYS[d]}</b>: descanso asignado por la rotación.</li>`}
  const wkd=[a[5]?'sábado':'',a[6]?'domingo':''].filter(Boolean).join(' y '),fxW=(a[5]&&a[5].fx)||(a[6]&&a[6].fx),
   offW=D.filter(x=>x.e.id!=id&&x.rows[0]&&x.rows[0].k==0&&x.rows[0].free).map(x=>`${x.e.n} (${pl(x.prevStreak,'semana','semanas')} sin fin libre antes)`),
   hist=`En las últimas ${wk} semanas tiene ${pl(m.free,'fin de semana libre','fines de semana libres')} (promedio del equipo: ${f1(avgF)})`;
  if(cur.free){ans.push(`Esta semana descansas sábado y domingo. ${hist}, y antes de esta semana llevabas ${pl(m.prevStreak,'semana seguida','semanas seguidas')} trabajando fin de semana.`);
   ver=m.free>avgF+1?'💡 Ya lleva más fines libres que el equipo: en la siguiente rotación debería cederle el turno a otro.':'✅ Le corresponde por rotación.'}
  else if(wkd){ans.push(fxW?`Esta semana trabajas ${wkd} porque tienes un turno fijo que se acordó así.`:`Esta semana trabajas ${wkd} porque los fines de semana se reparten por rotación entre todo el equipo. ${hist}.`);
   if(offW.length)ans.push(`Este fin de semana descansan: ${offW.join(', ')}, que son quienes más lo necesitaban.`);
   ver=fxW?'📌 Turno fijo: si quieres cambiarlo, desfíjalo y vuelve a generar.':m.free<avgF-.99?'⚠️ Tiene razón en preguntar: va por debajo del equipo en fines libres. Dale prioridad la próxima semana (puedes fijarle descanso sábado y domingo con 📌).':'✅ Está al corriente o por encima del promedio, es justo que le toque trabajar este fin.'}
  else ans.push('Esta semana trabajas de lunes a viernes.');
  if(off.length)ans.push(`Tus descansos son ${off.join(', ')}. Cada día debe quedar cubierto (${MODE=='43'?'mañana, tarde y noche':'mañana, tarde, noche, intermedio y domingo 12 h'}), por eso los descansos se reparten y no pueden coincidir todos el mismo día.`);
  if(e.r!='Encargado'&&cur.n)ans.push(`Tienes ${pl(cur.n,'noche','noches')} esta semana (${m.N} en ${wk} semanas; las noches se reparten parejo).`)}
 const trail=m.rows.slice().map(r=>`<tr><td class="nm"><b>${r.k?'Hace '+r.k+' sem.':'Esta semana'}</b><br><small>${rangeLabel(r.iso)}</small></td>${DAYS.map((_,d)=>{const c=r.a[d],au=r.u[d],we=d>=5;
   return au?`<td class="rt" title="Ausencia">🏖️</td>`:c?`<td class="rt" style="background:${((P(c.k)||{}).c||'#888')}33"><b>${esc(c.k)}</b></td>`:`<td class="rt" style="${we?'background:#16a34a33':''}"><span class="rest">${we?'🛋️':'·'}</span></td>`}).join('')}</tr>`).join('');
 const txt=ans.join(' ');
 $('#md').innerHTML=`<div class="mb"><div class="mc" style="width:min(680px,96vw)"><h3>❓ ¿Por qué le toca así a ${esc(e.n)}?</h3>
  <ul class="al">${li}</ul>${ver?`<div class="note"><span>${ver}</span></div>`:''}
  <div class="kp"><div><b>#${rotQueue(D).findIndex(x=>x.e.id==id)+1} de ${D.length}</b><small>lugar en la fila de fin libre</small></div><div><b>${m.free}/${wk}</b><small>fines libres</small></div><div><b>${m.streak}</b><small>sem. seguidas sin fin libre</small></div><div><b>${m.N}</b><small>noches (${wk} sem.)</small></div><div><b>${f1(avgF)}</b><small>fines libres, prom. equipo</small></div></div>
  <b>Historial</b> <small>(letra = turno · 🛋️ fin de semana libre · · descanso · 🏖️ ausencia)</small>
  <div class="ov"><table><tr><th class="nm"></th>${DAYS.map(d=>`<th>${d}</th>`).join('')}</tr>${trail}</table></div>
  ${txt?`<div class="rp"><b>💬 Respuesta sugerida para ${esc(e.n)}</b><p>${esc(txt)}</p><button class="b pri" data-t="${esc(txt)}" onclick="navigator.clipboard&&navigator.clipboard.writeText(this.dataset.t);this.textContent='✔ Copiado'">📋 Copiar respuesta</button></div>`:''}</div></div>`}
function summary(){
 const main=S.emp.filter(e=>e.r!='Auxiliar'),any=S.emp.some(e=>(S.sch[e.id]||[]).some(Boolean));
 let gw=[];if(S.msg&&S.msg[0]=='\u0001'){try{gw=JSON.parse(S.msg.slice(1))}catch(e){}}
 const note=S.msg&&!gw.length&&S.msg[0]!='\u0001'?`<div class="note"><span>${S.msg}</span><button class="x" title="Ocultar aviso" onclick="S.msg='';save();render()">✕</button></div>`:'';
 if(!any)return `<div class="card np"><div class="sh"><b>📊 Resumen</b><span class="pill mu">Sin horario</span></div>${note}<small>Genera una propuesta o toca una celda para empezar a capturar.</small></div>`;
 const items=[];
 main.forEach(e=>{const t=stat(e),l=lim(e);
  const ab=nAus(e);if(!ab&&t.d!=l.d)items.push({c:'wn',t:`${e.n}: trabaja ${t.d} día${t.d==1?'':'s'} (su esquema es de ${l.d}).`});
  if((!ab&&t.h<l.min)||t.h>l.max)items.push({c:'wn',t:`${e.n}: ${t.h.toFixed(1)} h (el rango es ${l.min}–${l.max} h).`})});
 checkList().forEach(t=>items.push({c:/sin cobertura|falta|debe |exactamente|no puede|no le toca|menos de \d+ h/i.test(t)?'bad':'wn',t}));
 gw.forEach(g=>{if(!items.some(x=>x.t==g.t))items.push(g)});
 const okN=main.filter(e=>{const t=stat(e),l=lim(e);return nAus(e)?(t.d<=l.d&&t.h<=l.max):(t.d==l.d&&t.h>=l.min&&t.h<=l.max)}).length,
  tot=S.emp.reduce((a,e)=>a+stat(e).h,0),cv=DAYS.filter((_,d)=>{const i=covInfo(d);return i.caja.c=='ok'&&(!INT()||i.inter.c=='ok')}).length,
  nFx=S.emp.reduce((a,e)=>a+(S.sch[e.id]||[]).filter(c=>c&&c.fx).length,0)+Object.values(S.rest||{}).reduce((a,r)=>a+r.filter(Boolean).length,0),
  nAu=Object.values(S.aus||{}).reduce((a,r)=>a+r.filter(Boolean).length,0),nb=items.filter(x=>x.c=='bad').length,
  pill=!items.length?['ok','✔ Todo en orden']:nb?['bad','✘ '+nb+' por corregir'+(items.length>nb?' · '+(items.length-nb)+' por revisar':'')]:['wn','⚠ '+items.length+' por revisar'];
 return `<div class="card np"><div class="sh"><b>📊 Resumen</b><span class="pill ${pill[0]}">${pill[1]}</span></div>${note}
  <div class="kp"><div><b class="${okN==main.length?'ok':'wn'}">${okN}/${main.length}</b><small>cumplen días y horas</small></div>
  <div><b class="${cv==7?'ok':'wn'}">${cv}/7</b><small>días con cobertura completa</small></div>
  <div><b>${fh(+tot.toFixed(1))} h</b><small>horas totales del equipo</small></div>
  ${nAu?`<div><b>🏖️ ${nAu}</b><small>día${nAu>1?'s':''} de ausencia</small></div>`:''}
  ${nFx?`<div><b>📌 ${nFx}</b><small>fijo${nFx>1?'s':''} (turnos y descansos)</small></div>`:''}</div>
  ${Object.keys(S.prev).length?'<small>🔗 Se toma en cuenta cómo terminó la semana anterior.</small>':''}
  ${items.length?`<details ${S.sOpen?'open':''} ontoggle="S.sOpen=this.open"><summary><b>Qué revisar (${items.length})</b></summary><ul class="al">${items.map(x=>`<li class="${x.c}">${esc(x.t)}</li>`).join('')}</ul></details>`:''}</div>`}
let VOPEN={},VADD=false;
function viewV(){visEnsure();const nb=VIS_BASE.length,newId=S.visNew;S.visNew=null;if(newId)VOPEN[newId]=true;
 const L=S.vis||[],hoy=(new Date().getDay()+6)%7,sin=L.filter(v=>!v.d.some(Boolean)).length;
 const dia=d=>L.filter(v=>v.d[d]);
 const agenda=DAYS.map((n,d)=>`<div class="vday${d==hoy?' hy':''}"><b>${d==hoy?'Hoy':n}</b>${dia(d).map(v=>`<span style="border-color:${esc(v.c)}" title="${esc(v.n)}${v.t?' · '+esc(v.t):''}">${esc(v.e||'📦')}<small>${esc(v.n)}</small></span>`).join('')||'<i>—</i>'}</div>`).join('');
 const card=v=>`<div id="vr_${v.id}" class="vcard${v.id==newId?' vflash':''}" style="--vc:${esc(v.c)}">
  <div class="vtop"><span class="vico">${esc(v.e||'📦')}</span><div class="vnm"><b>${esc(v.n)}</b><small>${v.t?'🕒 '+esc(v.t):'Sin hora'}${v.w=='noche'?' · 🌙 pasa de noche':''}</small></div><em>${v.d.filter(Boolean).length} por semana</em></div>
  <div class="vdays">${DAYS.map((d,i)=>`<button class="${v.d[i]?'on':''}" aria-pressed="${!!v.d[i]}" onclick="visTog('${v.id}',${i})">${d}</button>`).join('')}</div>
  ${v.d.some(Boolean)?'':'<div class="vwarn">Elige los días para que salga en el horario.</div>'}
  <details ${VOPEN[v.id]?'open':''} ontoggle="VOPEN['${v.id}']=this.open"><summary>Editar detalles</summary>
   <div class="vf"><label>Nombre<input data-n value="${esc(v.n)}" onchange="visSet('${v.id}','n',this.value);render()"></label><label>Hora (opcional)<input value="${esc(v.t||'')}" onchange="visSet('${v.id}','t',this.value);render()"></label><label>Emoji<input value="${esc(v.e)}" onchange="visSet('${v.id}','e',this.value);render()"></label><label>Color<input type="color" value="${esc(v.c)}" onchange="visSet('${v.id}','c',this.value);render()"></label></div>
   <label class="vck"><input type="checkbox" ${v.w=='noche'?'checked':''} onchange="visSet('${v.id}','w',this.checked?'noche':'');render()"> Pasa de noche (marca además el turno de noche)</label>
   <div class="vact"><button class="b" onclick="visDays('${v.id}','lv')">Lunes a viernes</button><button class="b" onclick="visDays('${v.id}','all')">Todos</button><button class="b" onclick="visDays('${v.id}','none')">Ninguno</button><button class="b" onclick="visDup('${v.id}')">Duplicar</button><button class="b vdel" onclick="ask('¿Quitar esta visita?',()=>visDel('${v.id}'),'Quitar',true)">Quitar</button></div>
  </details></div>`;
 return `<div class="vis" id="visc">
 <div class="vhero"><h2>Visitas y entregas</h2><p>Se repiten cada semana, en 5x2 y 4x3</p><div class="vk"><div><b>${dia(hoy).length}</b><small>Hoy</small></div><div><b>${L.reduce((t,v)=>t+v.d.filter(Boolean).length,0)}</b><small>En la semana</small></div><div><b>${sin}</b><small>Sin días</small></div></div></div>
 <h3>Tu semana</h3><div class="vweek">${agenda}</div>
 <details class="vadd" ${VADD||!L.length?'open':''} ontoggle="VADD=this.open"><summary>➕ Agregar visita</summary>
  <div class="vpre">${visPre().map((p,i)=>`<span><button style="--vc:${esc(p[2])}" onclick="visAdd(${i})"><span>${esc(p[1])}</span>${esc(p[0])}</button>${i>=nb?`<button class="x" title="Quitar de mis proveedores" onclick="visCatDel(${i-nb})">✕</button>`:''}</span>`).join('')}</div>
  <div class="vnew"><select id="vise" title="Emoji">${VIS_EMO.map(e=>`<option>${e}</option>`).join('')}</select><input id="visn" placeholder="Otro proveedor o visita" onkeydown="if(event.key=='Enter')visNew()"><button class="b pri" onclick="visNew()">Agregar</button></div>
 </details>
 <h3>Tus visitas (${L.length})</h3>${L.length?L.map(card).join(''):'<p class="vempty">Aún no hay visitas. Toca un proveedor para agregar la primera.</p>'}
 <p class="vnote">Se ven en el horario y en la impresión, pero no en la imagen de «Capturar».</p></div>`}
