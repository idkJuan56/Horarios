/* ----- Configuración por pestañas: reparte las tarjetas según su título ----- */
let CFT=0;
const CF_TABS=[['Reglas','Qué debe respetar el generador'],['Jornada','Horas, descansos y ajustes'],['Turnos','Nombres, horas y colores'],['Equipo','Empleados y puestos'],['General','Tienda y otras opciones']];
const cfIdx=h=>/Reglas del generador/.test(h)?0:/Jornada|Ajuste de horas/.test(h)?1:/^Turnos/.test(h)?2:/^Empleados/.test(h)?3:4;
function cfTab(n){CFT=n;try{localStorage.setItem('oxxo_cft',n)}catch(e){}document.querySelectorAll('.cf-nav button').forEach((b,k)=>{b.classList.toggle('on',k==n);b.setAttribute('aria-selected',k==n)});document.querySelectorAll('.cf-p').forEach((p,k)=>p.hidden=k!=n)}
function viewC(){const t=document.createElement('template');t.innerHTML=viewCards();const g=CF_TABS.map(()=>'');
 [...t.content.children].forEach(el=>{const h=el.querySelector('h3');g[cfIdx(h?h.textContent.replace(/^[^A-Za-zÁ-ú]+/,''):'')]+=el.outerHTML});
 const n=[RL().list.filter(r=>r.on).length,'',S.pre.filter(p=>!p.aus).length,S.emp.length,''];
 return `<div class="cf"><div class="cf-head"><h2>Configuración</h2><small>${esc(S.store)} · modo ${MODE=='43'?'4x3':'5x2'} · los cambios se guardan solos</small></div>
 <div class="cf-body"><nav class="cf-nav" role="tablist">${CF_TABS.map(([a,b],k)=>`<button role="tab" aria-selected="${k==CFT}" class="${k==CFT?'on':''}" onclick="cfTab(${k})"><span>${a}${n[k]!==''?`<em>${n[k]}</em>`:''}</span><small>${b}</small></button>`).join('')}</nav>
 <div class="cf-main">${g.map((x,k)=>`<div class="cf-p" ${k==CFT?'':'hidden'}>${x}</div>`).join('')}</div></div></div>`}
/* ----- Personalizar ----- */
const BASES=['Encargado','Ayudante','Auxiliar'];
const puNames=()=>S.cfg.puNom||{},puExtra=()=>S.cfg.puExtra||[];
function puName(e){const x=puExtra().find(p=>p.id==e.pu&&p.base==e.r);return x?x.n:(puNames()[e.r]||e.r)}
function puOpts(e){const cur=puExtra().some(p=>p.id==e.pu&&p.base==e.r)?e.pu:e.r;return BASES.map(r=>[r,puNames()[r]||r]).concat(puExtra().map(p=>[p.id,p.n])).map(([v,n])=>`<option value="${v}" ${v==cur?'selected':''}>${esc(n)}</option>`).join('')}
function puSet(i,v){const x=puExtra().find(p=>p.id==v),e=S.emp[i];e.r=x?x.base:v;if(x)e.pu=x.id;else delete e.pu;save();render()}
function puRen(r,v){S.cfg.puNom={...puNames(),[r]:v.trim()||r};save();render()}
function puAdd(){S.cfg.puExtra=[...puExtra(),{id:'p'+uid(),n:'Nuevo puesto',base:'Ayudante'}];save();render()}
function puEdit(i,k,v){const L=puExtra(),p=L[i];p[k]=v;if(k=='base')S.emp.forEach(e=>{if(e.pu==p.id)e.r=v});save();render()}
function puDel(i){const p=puExtra()[i];S.emp.forEach(e=>{if(e.pu==p.id)delete e.pu});S.cfg.puExtra.splice(i,1);save();render()}
const VK='oxxo_vista';
function vista(){try{return JSON.parse(localStorage.getItem(VK))||{}}catch(e){return{}}}
function vistaApply(v){const d=document.documentElement.dataset;d.bar=v.bar||'abajo';d.tam=v.tam||'normal'}
function vistaSet(k,val){const v=vista();v[k]=val;try{localStorage.setItem(VK,JSON.stringify(v))}catch(e){}vistaApply(v);render()}
function perCard(){const c=S.cfg,v=vista(),sel=(cur,o)=>o.map(([a,b])=>`<option value="${a}" ${String(a)==String(cur)?'selected':''}>${b}</option>`).join('');
 return `<div class="card"><h3>Vista de este dispositivo</h3><div class="row">Tamaño del horario <select onchange="vistaSet('tam',this.value)">${sel(v.tam||'normal',[['chico','Chico'],['normal','Normal'],['grande','Grande']])}</select></div>
 <div class="row">Barra de semanas en el teléfono <select onchange="vistaSet('bar',this.value)">${sel(v.bar||'abajo',[['abajo','Fija abajo'],['arriba','Fija arriba'],['normal','En su lugar (sin fijar)']])}</select></div></div>
 <div class="card"><h3>Semana y secciones</h3><div class="row">Mostrar la semana siguiente a partir del <select onchange="S.cfg.wkDay=+this.value;save();if(S.auto){loadWeek(autoWeek());save()}render()">${sel(c.wkDay??1,[[0,'lunes'],[1,'martes'],[2,'miércoles'],[3,'jueves'],[4,'viernes'],[5,'sábado'],[6,'domingo'],[7,'nunca (siempre la actual)']])}</select></div>
 <label class="row"><input type="checkbox" ${c.hideSum?'':'checked'} onchange="S.cfg.hideSum=!this.checked;save();render()"> Mostrar resumen</label>
 <label class="row"><input type="checkbox" ${c.hideFair?'':'checked'} onchange="S.cfg.hideFair=!this.checked;save();render()"> Mostrar equidad</label></div>
 <div class="card"><h3>Puestos</h3><small>Cambia los nombres o agrega puestos. Cada puesto nuevo sigue las reglas de horario de uno de los tres básicos.</small>
 ${BASES.map(r=>`<div class="row">${r}: <input value="${esc(puNames()[r]||r)}" onchange="puRen('${r}',this.value)"></div>`).join('')}
 ${puExtra().map((p,i)=>`<div class="row"><input value="${esc(p.n)}" onchange="puEdit(${i},'n',this.value)"> funciona como <select onchange="puEdit(${i},'base',this.value)">${sel(p.base,BASES.map(r=>[r,esc(puNames()[r]||r)]))}</select><button class="b r" onclick="puDel(${i})">✕</button></div>`).join('')}
 <button class="b" onclick="puAdd()">➕ Agregar puesto</button></div>`}
/* ----- Reglas editables: 6x1, auxiliar, intermedio y festivos ----- */
function cedisTog(d,on){const L=new Set(S.cfg.cedis||[2,5]);on?L.add(d):L.delete(d);S.cfg.cedis=[...L];save();render()}
function ferTog(i,on){const n=ferNames()[i],L=new Set(S.cfg.ferOff||[]);on?L.delete(n):L.add(n);S.cfg.ferOff=[...L];save();render()}
function ferNames(){const y=new Date().getFullYear(),L=new Set();for(let i=0;i<366;i++){const b=ferBase(iso(new Date(y,0,1+i,12)));if(b)L.add(b)}return [...L]}
function ferAdd(){const f=$('#ferf').value,n=$('#fern').value.trim();if(!f||!n)return alert('Escribe la fecha y el nombre.');S.cfg.ferExtra=[...(S.cfg.ferExtra||[]),{f,n,anual:$('#fera').checked}];save();render()}
function ferDel(i){S.cfg.ferExtra.splice(i,1);save();render()}
function regCard(){const c=S.cfg;return `<div class="card"><h3>Jornada: topes y excepciones</h3>
 <div class="row" ${MODE=='43'?'hidden':''}>Máximo de horas semanales en 6x1 <input type="number" style="width:70px" value="${c.max6??46}" onchange="S.cfg.max6=+this.value||46;save();render()"></div>
 <div class="row" ${MODE=='43'?'hidden':''}>Avisar si el auxiliar trabaja más de <input type="number" min="1" max="7" style="width:60px" value="${c.auxDays+1}" onchange="S.cfg.auxDays=Math.max(0,this.value-1);save();render()"> días</div>
 <label class="row"><input type="checkbox" ${c.auxNoche?'checked':''} onchange="S.cfg.auxNoche=this.checked;save();render()"> El auxiliar puede trabajar de noche</label>
 <label class="row"><input type="checkbox" ${c.auxFinde?'checked':''} onchange="S.cfg.auxFinde=this.checked;save();render()"> El auxiliar puede trabajar en fin de semana</label>
 <div class="row" ${MODE=='43'?'hidden':''}>Avisar si falta el intermedio (CEDIS) en: ${DAYS.map((n,d)=>`<label class="ck"><input type="checkbox" ${(c.cedis||[2,5]).includes(d)?'checked':''} onchange="cedisTog(${d},this.checked)"> ${n}</label>`).join('')}</div></div>
 <div class="card"><h3>Días festivos</h3><small>Desmarca los que no quieras que se muestren, o agrega los de tu tienda.</small>
 <div>${ferNames().map((n,i)=>`<label class="ck"><input type="checkbox" ${(c.ferOff||[]).includes(n)?'':'checked'} onchange="ferTog(${i},this.checked)"> ${esc(n)}</label>`).join('')}</div>
 ${(c.ferExtra||[]).map((f,i)=>`<div class="row">${esc(f.n)} <small>${esc(f.f)}${f.anual?' (cada año)':''}</small><button class="b r" onclick="ferDel(${i})">✕</button></div>`).join('')}
 <div class="row"><input type="date" id="ferf"> <input id="fern" placeholder="Nombre"> <label><input type="checkbox" id="fera"> cada año</label> <button class="b" onclick="ferAdd()">➕ Agregar</button></div></div>`}
function viewCards(){const c=S.cfg;return `${tarCard()}${perCard()}${regCard()}${rlCard()}<div class="card"><h3>Tienda</h3><div class="row">Nombre <input value="${esc(S.store)}" onchange="S.store=this.value;save();render()"></div></div>
 <div class="card"><h3>Jornada y reglas</h3><div class="row">${MODE=='43'?'Sección 4x3: todo el equipo trabaja 4 días y descansa 3. Cada día hay mañana (8–18), tarde (12–22) y noche (22–08). Sin turnos de 12 h, intermedio ni CEDIS.':'Jornada por defecto: 5 días de trabajo y 2 de descanso (5x2). A quien quieras en 6x1 (6 días de trabajo y 1 de descanso, hasta ${c.max6??46} h) cámbialo en «Empleados».'}</div>
 <div class="row">Horas semanales: mínimo <input type="number" style="width:70px" value="${c.min}" onchange="S.cfg.min=+this.value;save()"> máximo <input type="number" style="width:70px" value="${c.max}" onchange="S.cfg.max=+this.value;save()"></div>
 <div class="row">Descanso mínimo entre jornadas (h) <input type="number" style="width:70px" value="${c.rest}" onchange="S.cfg.rest=+this.value;save()"></div>
 <div class="row">Descanso mínimo después de un turno de noche (h) <small>(no aplica si el siguiente turno también es de noche)</small> <input type="number" style="width:70px" value="${c.restN}" onchange="S.cfg.restN=+this.value;save()"></div>
 <label class="row" style="cursor:pointer"><input type="checkbox" ${AVT()?'checked':''} onchange="S.cfg.avTM=this.checked;save()"> Evitar que quien sale de tarde entre de mañana al día siguiente <small>(el generador lo evita siempre que puede; solo lo permite si no hay otra forma de armar la semana, y lo marca en «Qué revisar»)</small></label>
 ${MODE=='43'?`<div class="row">Descansos de la semana: <select onchange="S.cfg.restPat=this.value;save()"><option value="j21" ${RPAT()=='j21'?'selected':''}>2 juntos + 1 aparte (3 juntos si tiene 3 noches)</option><option value="j3" ${RPAT()=='j3'?'selected':''}>Los 3 juntos siempre que se pueda</option></select></div>`:''}
</div>
 <div class="card" ${MODE=='43'?'hidden':''}><h3>Ajuste de horas del generador</h3>
 <label class="row" style="cursor:pointer"><input type="checkbox" ${c.flex===false?'':'checked'} onchange="S.cfg.flex=this.checked;save();render()"> Permitir que el generador mueva un poco las horas de algunos turnos para cuadrar las horas semanales y la cobertura (solo mueve lo necesario; la noche no se mueve)</label>
 ${c.flex===false?'':[['M','f','Mañana · hora de salida'],['T','s','Tarde · hora de entrada (sale fija)'],['R','s','Intermedio · hora de entrada'],['R','f','Intermedio · hora de salida']].map(([k,e,l])=>{const a=vv(k,e),b=P(k);if(!b||(k=='R'&&!INT()))return'';const bs=e=='s'?b.s:b.f;return `<div class="row">${l}: de <input type="number" step="1" style="width:60px" value="${a[0]}" onchange="setVar('${k}','${e}',0,this.value)"> a <input type="number" step="1" style="width:60px" value="${a[1]}" onchange="setVar('${k}','${e}',1,this.value)"> h respecto a la hora del turno <small>(${m2t(bs+a[0]*60)} a ${m2t(bs+a[1]*60)})</small></div>`}).join('')}
 </div>
 <div class="card"><h3>Turnos (editables)</h3>${MODE=='43'?'<small>M, T y N son para todos los días, sábado y domingo incluidos. Puedes cambiar horas, nombre y color, y agregar turnos para uso manual.</small>':''}<small ${MODE=='43'?'hidden':''}>M, T, N, NS (noche del sábado), N (también domingo en la noche), D (domingo 12 h, rota entre todo el equipo), R (intermedio: CEDIS miércoles y sábado, y domingo), DV (devoluciones + caja tarde del martes) el generador ya no lo pone solo: se respeta si tú lo asignas y lo fijas 📌 (cuenta como tarde); los demás los usa el generador; puedes cambiar horas, nombre y color, y agregar más para uso manual.</small>
 ${S.pre.map((p,i)=>p.aus?`<div class="row"><span>${p.i||'•'}</span><input style="width:120px" value="${esc(p.n)}" onchange="S.pre[${i}].n=this.value;save()"><small>ausencia (sin horario)</small><input type="color" value="${p.c}" onchange="S.pre[${i}].c=this.value;save()"></div>`:`<div class="row"><input style="width:120px" value="${esc(p.n)}" onchange="S.pre[${i}].n=this.value;save()"><input type="time" value="${m2t(p.s)}" onchange="pt(${i},'s',this.value)"> a <input type="time" value="${m2t(p.f)}" onchange="pt(${i},'f',this.value)"><input type="color" value="${p.c}" onchange="S.pre[${i}].c=this.value;save()">${(MODE=='43'?['M','T','N']:['M','T','N','NS','D','R','DV']).includes(p.k)?'':`<button class="b r" onclick="S.pre.splice(${i},1);save();render()">✕</button>`}</div>`).join('')}
 <button class="b" onclick="S.pre.push({k:'X'+uid(),n:'Nuevo turno',s:480,f:960,c:'#64748b'});save();render()">➕ Agregar turno</button></div>
 <div class="card"><h3>Empleados</h3>${S.emp.map((e,i)=>`<div class="row"><input value="${esc(e.n)}" onchange="S.emp[${i}].n=this.value;save()"><label title="Cumpleaños">🎂 <input type="date" value="${esc(e.cum||'')}" onchange="S.emp[${i}].cum=this.value;save()"></label><select onchange="puSet(${i},this.value)">${puOpts(e)}</select>${e.r=='Auxiliar'||MODE=='43'?'':`<select title="Esquema de trabajo" onchange="S.emp[${i}].dias=+this.value;save()"><option value="5" ${e.dias==6?'':'selected'}>5x2</option><option value="6" ${e.dias==6?'selected':''}>6x1</option></select>`}<input type="color" value="${e.c}" onchange="S.emp[${i}].c=this.value;save()"><button class="b r" onclick="ask('¿Eliminar?',()=>{delete S.sch[S.emp[${i}].id];S.emp.splice(${i},1);save();render()})">✕</button></div>`).join('')}
 <button class="b" onclick="S.emp.push({id:uid(),n:'Nuevo empleado',r:'Ayudante',c:'#64748b'});save();render()">➕ Agregar empleado</button></div>`}
function ask(m,f,lab,danger){window._f=f;$('#md').innerHTML=`<div class="mb"><div class="mc"><p style="white-space:pre-line">${esc(m)}</p><button class="b${danger?' r':''}" onclick="cl();_f()">${esc(lab||'Aceptar')}</button><button class="b g" onclick="cl()">Cancelar</button></div></div>`}
function vaciar(){if(!can('vc'))return;const n=S.emp.reduce((t,e)=>t+(S.sch[e.id]||[]).filter(Boolean).length,0);
 ask(`¿Vaciar el horario de esta semana?\n\nSe borrarán ${n} turno${n==1?'':'s'} y los turnos y descansos fijos 📌. Las ausencias y los eventos se conservan. Podrás recuperarlo con «Deshacer».`,()=>{snap();S.sch={};S.rest={};S.msg='';save();render()},'Sí, vaciar',true)}
/* ¿esta misma semana ya tiene horario en la otra sección (5x2 ↔ 4x3)? */
function otherHas(w){try{const o=JSON.parse(localStorage.getItem('oxxo_simple_v3'+(MODE=='43'?'':'_43'))||'null'),x=o&&o.weeks&&o.weeks[w];return !!(x&&hasSch(x.sch))}catch(e){return false}}
const otherName=()=>MODE=='43'?'5x2':'4x3';
function genAsk(){if(!can('gn'))return;
 if(otherHas(S.week))return ask(`⚠️ Esta semana ya tiene un horario en ${otherName()}.\n\nSi generas aquí, tendrás dos horarios distintos para la misma semana.`,genHere,'Generar de todos modos',true);
 genHere()}
function genHere(){const has=S.emp.some(e=>(S.sch[e.id]||[]).some(c=>c&&!c.fx));
 if(has)ask('Ya hay turnos en esta semana. Al generar se reemplazan los que no estén fijados con 📌 (lo fijado y las ausencias se respetan).\n\nPodrás recuperar el horario anterior con «Deshacer».',genGo,'Sí, generar');else genGo()}
function genGo(){if(!can('gn'))return;$('#md').innerHTML='<div class="mb"><div class="mc" style="text-align:center"><div class="spin"></div><p><b>Generando horario…</b></p><p><small>Probando distribuciones; como máximo unos 10 segundos. No cierres la página.</small></p></div></div>';
 requestAnimationFrame(()=>setTimeout(()=>{try{gen()}catch(er){S.msg='<span class="bad">Ocurrió un error al generar: '+esc(er.message)+'</span>';render()}finally{cl()}},40))}
function impAsk(i){if(isGuest())return;const f=i.files[0];i.value='';if(!f)return;ask('Importar reemplaza TODOS los horarios y la configuración de este dispositivo por los del archivo «'+f.name+'».\n\nEsto no se puede deshacer. ¿Continuar?',()=>imp({files:[f]}),'Sí, importar',true)}
function setVar(k,e,i,v){S.cfg.var=S.cfg.var||{};const o=S.cfg.var[k]=S.cfg.var[k]||{};const a=(o[e]||DEFV[k][e]).slice();a[i]=Math.max(-3,Math.min(3,Math.round(+v||0)));if(a[0]>a[1])a[1-i]=a[i];o[e]=a;save();render()}
function pt(i,k,v){S.pre[i][k]=t2m(v);if(S.pre[i].f<=S.pre[i].s)S.pre[i].f+=1440;save()}
