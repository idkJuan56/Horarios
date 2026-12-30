/* ===== Tareas del turno de la mañana (pestaña Hoy y Configuración → General) =====
   S.tar = lista editable. Cada marca se guarda suelta (S['tk_fecha_id']) para que dos personas
   que marcan a la vez no se pisen al combinarse los cambios en la nube. */
let TAROPEN=null;/* null = automático: abierta en el turno de la mañana si hay pendientes */
const TAR_DEF=()=>[
 ['Validar la hoja de efectivo (fichas de valores)',0],
 ['Seguimiento a OXXO Top y checklist de Propuesta de Valor (pedir calificación al correo)',0],
 ['Verificar calendario de Preinventarios Inteligentes (evidencia al grupo de evaluación)',0],
 ['Seguimiento a la merma semanal',0],
 ['Realizar el enfoque mensual',0],
 ['Enviar resumen operativo y seguimiento a la venta',1],
 ['Revisar venta por hora (mínimo $200 por hora)',1],
 ['Compartir reporte de OXXO Premia',1],
 ['Enviar reporte de visibilidad de Inventarios Inteligentes',1],
 ['Cargar disponibilidad y plan de horarios',2],
 ['Seguimiento al avance de SPIN y OXXO Premia',3],
 ['Seguimiento a la venta e indicadores de la ruta',4],
 ['Pendientes en Drive: OXXO CEL',5],
 ['Pendientes en Drive: SPIN',5],
 ['Pendientes en Drive: OPEN',5],
 ['Pendientes en Drive: Efectivo',5]
].map(([t,d],i)=>({id:'d'+i,t,d:[0,1,2,3,4,5,6].map(x=>x==d?1:0),a:'2026-12-29'}));
const tarList=()=>Array.isArray(S.tar)?S.tar:TAR_DEF();
const tarDia=s=>(new Date(s+'T12:00').getDay()+6)%7;
const tarHecha=(s,id)=>!!S['tk_'+s+'_'+id];
function tarMarca(s,id,v){if(!canWrite())return;
 const lim=addDays(iso(new Date()),-21);Object.keys(S).forEach(k=>{if(k.startsWith('tk_')&&k.slice(3,13)<lim)delete S[k]});
 S['tk_'+s+'_'+id]=v?1:0;save();render()}
/* tarjeta de la pestaña Hoy: cerrada es una sola línea */
function tarHoy(I,L,enHorario){
 const g=gEmp(),hoy=iso(new Date()),manana=x=>tdEmps(x).filter(e=>((x.sch[e.id]||[])[I.d]||{}).k=='M').map(e=>e.n);
 const quien=[...new Set(L.flatMap(manana))];
 if(g&&!quien.length)return'';/* «solo mi fila»: únicamente si ese día le toca la mañana */
 const tareas=tarList().filter(t=>t.d[I.d]),atr=[];
 if(I.s==hoy)for(let s=monday(hoy);s<hoy;s=addDays(s,1))tarList().forEach(t=>{if(t.d[tarDia(s)]&&s>=(t.a||'')&&!tarHecha(s,t.id))atr.push([s,t])});
 if(!tareas.length&&!atr.length)return'';
 if(enHorario&&!atr.length&&tareas.every(t=>tarHecha(I.s,t.id)))return'';/* en Horario solo sale si falta algo */
 const puede=canWrite()&&I.s<=hoy,n=tareas.filter(t=>tarHecha(I.s,t.id)).length;
 const fila=(s,t,extra)=>`<label class="tar${tarHecha(s,t.id)?' ok':''}"><input type="checkbox" ${tarHecha(s,t.id)?'checked':''} ${puede?'':'disabled'} onchange="tarMarca('${s}','${esc(t.id)}',this.checked)"><span>${esc(t.t)}${extra||''}</span></label>`;
  const pend=tareas.filter(t=>!tarHecha(I.s,t.id)),ahora=new Date(),min=ahora.getHours()*60+ahora.getMinutes(),M=P('M')||{s:420,f:900};
 const abierta=enHorario?TARH:TAROPEN??(I.s==hoy&&min>=M.s&&min<M.f&&(pend.length+atr.length)>0),listo=!pend.length&&!atr.length;
 const sigue=pend[0]?'Sigue: '+pend[0].t:atr.length?'Falta: '+atr[0][1].t:'¡Todo listo!';
 return `<details class="tar-c np${listo?' listo':''}"${abierta?' open':''}><summary onclick="${enHorario?'TARH':'TAROPEN'}=!this.parentNode.open"><span class="tar-h"><span>📋 ${enHorario?'Tareas pendientes de hoy':'Tareas de la mañana'}</span><b>${enHorario?(pend.length+atr.length)+(pend.length+atr.length==1?' falta':' faltan'):n+' de '+tareas.length}</b></span><span class="tar-b"><i style="width:${tareas.length?n/tareas.length*100:100}%"></i></span><span class="tar-s">${esc(sigue)}</span>${atr.length?`<em>⚠ ${atr.length} atrasada${atr.length>1?'s':''}</em>`:''}</summary><div class="tar-l">
 ${quien.length?`<small>De mañana: ${esc(quien.join(', '))}</small>`:''}
 ${tareas.map(t=>fila(I.s,t)).join('')||'<small>No hay tareas para este día.</small>'}
 ${atr.length?`<h4>Atrasadas de esta semana</h4>${atr.map(([s,t])=>fila(s,t,` <small>(${DAYS[tarDia(s)]})</small>`)).join('')}`:''}</div></details>`}
/* en la pestaña Horario: recordatorio de lo de hoy, cerrado hasta que se toque */
let TARH=false;
function tarHorario(){const I=tdInfo(0);return tarHoy(I,tdSrc(I.w),true)}
/* edición en Configuración */
function tarEdit(f){const l=tarList().map(t=>({...t,d:t.d.slice()}));f(l);S.tar=l;save();render()}
function tarTexto(id,v){v=v.trim();if(v)tarEdit(l=>{const t=l.find(x=>x.id==id);if(t)t.t=v});else render()}
function tarTogDia(id,d){tarEdit(l=>{const t=l.find(x=>x.id==id);if(t)t.d[d]=t.d[d]?0:1})}
function tarQuitar(id){tarEdit(l=>l.splice(l.findIndex(x=>x.id==id),1))}
function tarNueva(){const i=$('#tarn'),v=i.value.trim();if(!v){i.focus();return}
 const d=+$('#tard').value;tarEdit(l=>l.push({id:uid(),t:v,d:[0,1,2,3,4,5,6].map(x=>x==d?1:0),a:iso(new Date())}))}
function tarCard(){return `<div class="card"><h3>Tareas de la mañana</h3><small>Salen en la pestaña Hoy. Toca los días en que se hace cada una.</small>
 ${tarList().map(t=>`<div class="tar-e"><input value="${esc(t.t)}" aria-label="Tarea" onchange="tarTexto('${esc(t.id)}',this.value)"><div>${DAYS.map((n,d)=>`<button class="b${t.d[d]?' pri':' out'}" aria-pressed="${!!t.d[d]}" onclick="tarTogDia('${esc(t.id)}',${d})">${n}</button>`).join('')}<button class="x" title="Quitar tarea" onclick="tarQuitar('${esc(t.id)}')">✕</button></div></div>`).join('')}
 <div class="row"><input id="tarn" placeholder="Nueva tarea" style="flex:1;min-width:180px"><select id="tard">${DAYS.map((n,d)=>`<option value="${d}">${n}</option>`).join('')}</select><button class="b pri" onclick="tarNueva()">Añadir</button></div></div>`}
