/* ===== Tareas del turno de la mañana: UNA sola lista para 5x2 y 4x3 =====
   Se guardan aparte del horario: en este navegador (oxxo_tareas_v1) y en la nube en horarios/<clave>/app/tareas
   (siempre la misma ruta, sin «_43»). Cada marca se escribe suelta, así dos personas no se pisan. */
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
const TARK='oxxo_tareas_v1';
let TD=null;
function tarSt(){if(!TD){try{TD=JSON.parse(localStorage.getItem(TARK)||'null')}catch(e){}TD=Object.assign({list:null,at:0,m:{},p:{}},TD)}
 /* lo que se había guardado dentro del horario (versión anterior) se pasa aquí una vez */
 let ch=false;if(!TD.list&&Array.isArray(S.tar)){TD.list=S.tar;TD.at=1;ch=true}
 Object.keys(S).forEach(k=>{if(!k.startsWith('tk_'))return;const m=k.slice(3);if(!(m in TD.m)&&m.slice(0,10)>=tarLim()){TD.m[m]=S[k];if(canWrite())TD.p['m/'+m]=S[k];ch=true}});
 if(ch)tarKeep();return TD}
const tarKeep=()=>{try{localStorage.setItem(TARK,JSON.stringify(TD))}catch(e){}};
const tarLim=()=>addDays(iso(new Date()),-21);
const tarList=()=>tarSt().list||TAR_DEF();
const tarDia=s=>(new Date(s+'T12:00').getDay()+6)%7;
const tarHecha=(s,id)=>!!tarSt().m[s+'_'+id];
function tarMarca(s,id,v){if(!canWrite())return;const T=tarSt(),k=s+'_'+id;T.m[k]=T.p['m/'+k]=v?1:0;tarKeep();render();tarPush()}
/* ----- Nube ----- */
const tarUrl=sub=>{const c=cfgGet();return c.url.replace(/\/+$/,'')+'/horarios/'+encodeURIComponent(c.key)+'/app/tareas'+(sub?'/'+sub:'')+'.json'};
let TARBUSY=false;
async function tarPush(){if(!CLOUD||!cfgGet()||!canWrite()||TARBUSY)return;TARBUSY=true;const T=tarSt();
 try{for(const k of Object.keys(T.p)){const v=T.p[k],body=k=='l'?{at:T.at,json:JSON.stringify(T.list)}:v;
   const r=await fetch(tarUrl(k),{method:body===null?'DELETE':'PUT',body:body===null?undefined:JSON.stringify(body)});if(!r.ok)throw new Error(r.status);
   if(T.p[k]===v){delete T.p[k];tarKeep()}}}catch(e){}/* sin conexión: se reintenta en la siguiente revisión */
 TARBUSY=false}
async function tarPull(){if(!CLOUD||!cfgGet())return;
 try{const r=await fetch(tarUrl(),{cache:'no-store'});if(!r.ok)return;const x=(await r.json())||{},T=tarSt(),antes=JSON.stringify([T.list,T.m]),lim=tarLim();
  if(x.l&&x.l.at>=T.at){T.list=JSON.parse(x.l.json);T.at=x.l.at;delete T.p.l}else if(T.list&&canWrite())T.p.l=1;
  Object.entries(x.m||{}).forEach(([k,v])=>{if(k.slice(0,10)<lim){if(canWrite())T.p['m/'+k]=null}else if(!(('m/'+k) in T.p))T.m[k]=v});
  Object.keys(T.m).forEach(k=>{if(k.slice(0,10)<lim)delete T.m[k]});
  tarKeep();if(JSON.stringify([T.list,T.m])!=antes)tarRedibuja();tarPush()}catch(e){}}
function tarRedibuja(){const a=document.activeElement;if(!$('#md').innerHTML.trim()&&!(a&&/INPUT|SELECT|TEXTAREA/.test(a.tagName)&&a.type!='checkbox')&&/^[thc]$/.test(S.tab))render();else tarBurbuja()}
setInterval(()=>{if(!document.hidden&&/^[thc]$/.test(S.tab))tarPull()},15000);setTimeout(tarPull,4000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tarPull()});
/* ----- Qué toca un día ----- */
function tarDatos(I,L){
 const g=gEmp(),hoy=iso(new Date()),quien=[...new Set(L.flatMap(x=>tdEmps(x).filter(e=>((x.sch[e.id]||[])[I.d]||{}).k=='M').map(e=>e.n)))];
 if(g&&!quien.length)return null;/* «solo mi fila»: únicamente si ese día le toca la mañana */
 const tareas=tarList().filter(t=>t.d[I.d]),atr=[];
 if(I.s==hoy)for(let s=monday(hoy);s<hoy;s=addDays(s,1))tarList().forEach(t=>{if(t.d[tarDia(s)]&&s>=(t.a||'')&&!tarHecha(s,t.id))atr.push([s,t])});
 if(!tareas.length&&!atr.length)return null;
 const pend=tareas.filter(t=>!tarHecha(I.s,t.id));
 return{I,hoy,quien,tareas,atr,pend,n:tareas.length-pend.length,puede:canWrite()&&I.s<=hoy}}
function tarLista(D){const fila=(s,t,extra)=>`<label class="tar${tarHecha(s,t.id)?' ok':''}"><input type="checkbox" ${tarHecha(s,t.id)?'checked':''} ${D.puede?'':'disabled'} onchange="tarMarca('${s}','${esc(t.id)}',this.checked)"><span>${esc(t.t)}${extra||''}</span></label>`;
 return `${D.quien.length?`<small>De mañana: ${esc(D.quien.join(', '))}</small>`:''}
 ${D.tareas.map(t=>fila(D.I.s,t)).join('')||'<small>No hay tareas para este día.</small>'}
 ${D.atr.length?`<h4>Atrasadas de esta semana</h4>${D.atr.map(([s,t])=>fila(s,t,` <small>(${DAYS[tarDia(s)]})</small>`)).join('')}`:''}`}
/* tarjeta de la pestaña Hoy */
function tarHoy(I,L){const D=tarDatos(I,L);if(!D)return'';const{tareas,atr,pend,n,hoy}=D;
 const ahora=new Date(),min=ahora.getHours()*60+ahora.getMinutes(),M=P('M')||{s:420,f:900};
 const abierta=TAROPEN??(I.s==hoy&&min>=M.s&&min<M.f&&(pend.length+atr.length)>0),listo=!pend.length&&!atr.length;
 const sigue=pend[0]?'Sigue: '+pend[0].t:atr.length?'Falta: '+atr[0][1].t:'¡Todo listo!';
 return `<details class="tar-c np${listo?' listo':''}"${abierta?' open':''}><summary onclick="TAROPEN=!this.parentNode.open"><span class="tar-h"><span>📋 Tareas de la mañana</span><b>${n} de ${tareas.length}</b></span><span class="tar-b"><i style="width:${tareas.length?n/tareas.length*100:100}%"></i></span><span class="tar-s">${esc(sigue)}</span>${atr.length?`<em>⚠ ${atr.length} atrasada${atr.length>1?'s':''}</em>`:''}</summary><div class="tar-l">${tarLista(D)}</div></details>`}
/* ----- Burbuja movible en la pestaña Horario ----- */
const TARPK='oxxo_tarea_burbuja';
let TARP=false;/* menú abierto */
function tarPos(){let p={x:1,y:.7};try{p=JSON.parse(localStorage.getItem(TARPK))||p}catch(e){}
 return{x:8+p.x*Math.max(0,innerWidth-74),y:8+p.y*Math.max(0,innerHeight-74)}}
function tarBurbuja(){let b=document.getElementById('tarb'),m=document.getElementById('tarp');
 const I=S.tab=='h'?tdInfo(0):null,D=I&&tarDatos(I,tdSrc(I.w)),falta=D?D.pend.length+D.atr.length:0;
 if(!D||(!falta&&!TARP)){TARP=false;if(b)b.remove();if(m)m.remove();return}
 if(!b){b=document.createElement('button');b.id='tarb';b.type='button';b.className='np';tarArrastre(b);document.body.appendChild(b)}
 b.innerHTML='📋'+(falta?`<b>${falta}</b>`:'<b class="ok">✓</b>');b.setAttribute('aria-label',falta?`Tareas pendientes: ${falta}`:'Tareas al día');b.setAttribute('aria-expanded',TARP);
 const q=tarPos();b.style.left=q.x+'px';b.style.top=q.y+'px';
 if(!TARP){if(m)m.remove();return}
 if(!m){m=document.createElement('div');m.id='tarp';m.className='np';document.body.appendChild(m)}
 const sc=m.scrollTop,w=Math.min(380,innerWidth-16),abajo=q.y<innerHeight/2;
 m.innerHTML=`<div class="tar-h"><span>Tareas pendientes</span><b>${falta?falta+(falta==1?' falta':' faltan'):'¡Todo listo!'}</b><button type="button" aria-label="Cerrar" onclick="tarMenu(false)">✕</button></div><div class="tar-l">${tarLista(D)}</div>`;
 Object.assign(m.style,{width:w+'px',left:Math.min(Math.max(8,q.x+29-w/2),innerWidth-w-8)+'px',top:abajo?q.y+66+'px':'auto',bottom:abajo?'auto':innerHeight-q.y+8+'px',maxHeight:(abajo?innerHeight-q.y-76:q.y-16)+'px'});m.scrollTop=sc}
function tarMenu(v){TARP=v;tarBurbuja();if(v)tarPull()}
function tarArrastre(b){let a=null;
 b.addEventListener('pointerdown',e=>{a={x:e.clientX,y:e.clientY,l:b.offsetLeft,t:b.offsetTop,mov:false};b.setPointerCapture(e.pointerId)});
 b.addEventListener('pointermove',e=>{if(!a)return;const dx=e.clientX-a.x,dy=e.clientY-a.y;if(!a.mov&&Math.hypot(dx,dy)<6)return;a.mov=true;if(TARP)tarMenu(false);
  b.style.left=Math.min(Math.max(8,a.l+dx),innerWidth-66)+'px';b.style.top=Math.min(Math.max(8,a.t+dy),innerHeight-66)+'px'});
 b.addEventListener('pointerup',()=>{if(!a)return;const mov=a.mov;a=null;
  if(mov){try{localStorage.setItem(TARPK,JSON.stringify({x:b.offsetLeft+29<innerWidth/2?0:1,y:(b.offsetTop-8)/Math.max(1,innerHeight-74)}))}catch(e){}b.style.transition='left .2s ease';b.style.left=tarPos().x+'px';setTimeout(()=>{b.style.transition=''},220)}else tarMenu(!TARP)});
 b.addEventListener('pointercancel',()=>{a=null});
 b.addEventListener('click',e=>{if(!e.detail)tarMenu(!TARP)});/* teclado */}
addEventListener('resize',()=>{if(document.getElementById('tarb'))tarBurbuja()});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&TARP)tarMenu(false)});
document.addEventListener('pointerdown',e=>{if(TARP&&!e.target.closest('#tarp,#tarb'))tarMenu(false)},true);
/* edición en Configuración */
function tarEdit(f){const l=tarList().map(t=>({...t,d:t.d.slice()}));f(l);const T=tarSt();T.list=l;T.at=Date.now();T.p.l=1;tarKeep();render();tarPush()}
function tarTexto(id,v){v=v.trim();if(v)tarEdit(l=>{const t=l.find(x=>x.id==id);if(t)t.t=v});else render()}
function tarTogDia(id,d){tarEdit(l=>{const t=l.find(x=>x.id==id);if(t)t.d[d]=t.d[d]?0:1})}
function tarQuitar(id){tarEdit(l=>l.splice(l.findIndex(x=>x.id==id),1))}
function tarNueva(){const i=$('#tarn'),v=i.value.trim();if(!v){i.focus();return}
 const d=+$('#tard').value;tarEdit(l=>l.push({id:uid(),t:v,d:[0,1,2,3,4,5,6].map(x=>x==d?1:0),a:iso(new Date())}))}
function tarCard(){return `<div class="card"><h3>Tareas de la mañana</h3><small>Son las mismas para 5x2 y 4x3. Toca los días en que se hace cada una.</small>
 ${tarList().map(t=>`<div class="tar-e"><input value="${esc(t.t)}" aria-label="Tarea" onchange="tarTexto('${esc(t.id)}',this.value)"><div>${DAYS.map((n,d)=>`<button class="b${t.d[d]?' pri':' out'}" aria-pressed="${!!t.d[d]}" onclick="tarTogDia('${esc(t.id)}',${d})">${n}</button>`).join('')}<button class="x" title="Quitar tarea" onclick="tarQuitar('${esc(t.id)}')">✕</button></div></div>`).join('')}
 <div class="row"><input id="tarn" placeholder="Nueva tarea" style="flex:1;min-width:180px"><select id="tard">${DAYS.map((n,d)=>`<option value="${d}">${n}</option>`).join('')}</select><button class="b pri" onclick="tarNueva()">Añadir</button></div></div>`}
