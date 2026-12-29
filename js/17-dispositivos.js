/* ===== Control de dispositivos: quién está conectado, tiempo de acceso y expulsión ===== */
let DDB=null,DEVL={},kicked=false,MYN='';
const DURS=[['1 hora',36e5],['8 horas',288e5],['1 día',864e5],['3 días',2592e5],['7 días',6048e5],['30 días',2592e6],['Sin límite',0]];
const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),x=>(x%36).toString(36)).join('');
const devBase=c=>c.url.replace(/\/+$/,'')+'/horarios/'+encodeURIComponent(c.key)+'_dev';
const fmtDur=ms=>{const m=Math.max(1,Math.round(ms/6e4));if(m<60)return m+' min';const h=Math.floor(m/60);if(h<48)return h+' h'+(m%60?' '+(m%60)+' min':'');return Math.round(h/24)+' días'};
const myUA=()=>{const u=navigator.userAgent,os=/Android/.test(u)?'Android':/iPhone|iPad|iPod/.test(u)?'iPhone/iPad':/Windows/.test(u)?'Windows':/Mac/.test(u)?'Mac':/Linux/.test(u)?'Linux':'Dispositivo',br=/Edg\//.test(u)?'Edge':/OPR\//.test(u)?'Opera':/Firefox/.test(u)?'Firefox':/Chrome|CriOS/.test(u)?'Chrome':/Safari/.test(u)?'Safari':'Navegador';return os+' · '+br};
function kickOut(msg,wipe){if(kicked)return;kicked=true;CLOUD=null;clearTimeout(cSaveT);cSaveT=null;clearTimeout(lsT);lsT=null;cfgSet(null);
 if(wipe){try{Object.keys(localStorage).filter(k=>k.indexOf('oxxo_')==0).forEach(k=>localStorage.removeItem(k))}catch(e){}}
 alert(msg).then(()=>location.replace(location.pathname+location.search))}
/* el administrador cambió el rol de este dispositivo desde «Editar acceso»: se ajusta la configuración local y se recarga */
function roleSwap(c,d,id){kicked=true;CLOUD=null;clearTimeout(cSaveT);cSaveT=null;const n={...c};
 if(d.inv){delete n.id;delete n.reg;n.inv=id;n.did=d.j||'';n.x=d.x||0;n.m=d.m||'r';n.emp=d.emp||'';n.pm=d.pm||''}else{delete n.inv;delete n.did;delete n.x;delete n.m;delete n.emp;delete n.pm;n.id=id;n.reg=1}
 cfgSet(n);alert(d.inv?'El administrador cambió este dispositivo a acceso de invitado'+(d.x?' con tiempo limitado.':'.'):'Este dispositivo ahora es administrador.').then(()=>location.reload())}
async function devJoin(cfg){const now=Date.now();
 if(cfg.inv){let r;try{r=await DDB.doc(cfg.inv).get()}catch(e){if(/^40[13]$/.test(e.message))r={exists:false,data:()=>null};else throw e}const d=r.data();
  if(!r.exists||(d.x&&now>d.x)){if(r.exists)DDB.doc(cfg.inv).delete().catch(()=>{});kickOut(cfg.did?'Tu acceso fue cancelado o venció. Los horarios se quitaron de este dispositivo.':'Este enlace ya no es válido (fue cancelado o venció). Pide uno nuevo.',!!cfg.did);return false}
  if(!d.inv){roleSwap(cfg,d,cfg.inv);return false}
  if(d.j&&d.j!==cfg.did){kickOut('Este enlace ya fue usado en otro dispositivo. Pide uno nuevo.',false);return false}
  if(d.sec&&d.sec!==MODE){try{localStorage.setItem(MK,d.sec)}catch(e){}kicked=true;location.reload();return false}
  MYN=d.n||'';if(!d.j){const nd={...d};delete nd.p;nd.j=rid();nd.u=myUA();nd.s=now;nd.x=d.dur?now+d.dur:0;try{await auClaim(cfg,nd)}catch(e){kickOut('No se pudo activar este enlace (código '+e.message+'). 401 = reglas sin publicar o enlace ya usado/vencido; otro código = problema de conexión. Pide uno nuevo.',false);return false}cfg.did=nd.j;cfg.x=nd.x;cfg.m=d.m||'r';cfg.emp=d.emp||'';cfg.pm=d.pm||'';cfgSet(cfg)}
  else{cfg.x=d.x||0;cfg.m=d.m||'r';cfg.emp=d.emp||'';cfg.pm=d.pm||'';cfgSet(cfg)}
 }else{
  if(!cfg.id){cfg.id='a'+rid();cfgSet(cfg)}
  const r=await DDB.doc(cfg.id).get();if(r.exists&&r.data().inv){roleSwap(cfg,r.data(),cfg.id);return false}MYN=(r.data()||{}).n||myUA();
  if(!r.exists){if(cfg.reg){kickOut('Este dispositivo fue desconectado desde otro dispositivo.',false);return false}
   await DDB.doc(cfg.id).set({n:myUA(),u:myUA(),c:now,s:now,a:1});cfg.reg=1;cfgSet(cfg)}
 }return true}
async function devPing(){if(!DDB||kicked)return;const c=cfgGet(),id=c&&(c.inv||c.id);if(!id)return;
 try{const r=await DDB.doc(id).get(),d=r.data(),now=Date.now();
  if(!r.exists){kickOut(c.inv?'Tu acceso fue cancelado. Los horarios se quitaron de este dispositivo.':'Este dispositivo fue desconectado desde otro dispositivo.',!!c.inv);return}
  if(!!c.inv!==!!d.inv){roleSwap(c,d,id);return}
  if(c.inv&&d.sec&&d.sec!==MODE){kicked=true;try{localStorage.setItem(MK,d.sec)}catch(e){}location.reload();return}
  if(c.inv&&((c.m||'r')!==(d.m||'r')||(c.emp||'')!==(d.emp||'')||(c.pm||'')!==(d.pm||''))){kicked=true;cfgSet({...cfgGet(),m:d.m||'r',emp:d.emp||'',pm:d.pm||''});location.reload();return}
  if(c.inv&&d.x&&now>d.x){DDB.doc(id).delete().catch(()=>{});kickOut('Tu tiempo de acceso terminó. Los horarios se quitaron de este dispositivo.',true);return}
  if(c.inv&&(d.x||0)!=(c.x||0))cfgSet({...cfgGet(),x:d.x||0});
  MYN=d.n||MYN;if(now-(d.s||0)>60000)DDB.doc(id+'/s').set(now).catch(()=>{});
  if(now-DLSENT>3e5){DLSENT=now;DDB.doc(id+'/dl').set({d:DLD,b:Math.round(DLB)}).catch(()=>{})}
 }catch(e){if(c&&c.inv&&/^40[13]$/.test(e.message)&&!DPR){DPR=1;await auToken(true);try{await DDB.doc(id).get()}catch(e2){if(/^40[13]$/.test(e2.message))kickOut('Tu acceso fue cancelado. Los horarios se quitaron de este dispositivo.',true)}DPR=0}}}
const devBox=h=>$('#md').innerHTML=`<div class="mb" onclick="if(event.target===this)cl()"><div class="mc">${h}</div></div>`;
const durOpts=sel=>DURS.map((d,i)=>`<option value="${i}"${i==sel?' selected':''}>${d[0]}</option>`).join('');
let ACC={list:null,t:0,link:'',ln:''};
let AQ='',ATB='d';
function accTab(t){ATB=t;try{localStorage.setItem('oxxo_atb',t)}catch(e){}if(t=='h'&&!LOGL)logRefresh();document.querySelectorAll('[data-at]').forEach(x=>x.hidden=x.dataset.at!=t);document.querySelectorAll('.at .b').forEach(x=>x.className='b'+(x.dataset.t==t?' pri':' out'))}
function accFind(v){AQ=v.toLowerCase();document.querySelectorAll('.dv').forEach(x=>x.hidden=!x.dataset.n.includes(AQ))}
function accRows(){const c=cfgGet()||{},a=ACC.list;if(!a)return '<p><small>'+(DDB?'Cargando…':'Conectando…')+'</small></p>';const now=Date.now();
 const isOn=d=>d.s&&now-d.s<150000,grp=d=>!d.inv?0:d.x&&d.x<=now?3:d.p?2:1;
 const card=([id,d])=>{const g=!!d.inv,self=id===c.id,on=isOn(d),soon=g&&d.x>now&&d.x-now<864e5;
  const st=!d.s?'Aún no se conecta':on?'🟢 En línea':'Visto hace '+fmtDur(now-d.s);
  const ex=g?(d.p?(d.x>now?'El enlace vence en '+fmtDur(d.x-now):'Enlace vencido sin usar'):d.x?(d.x>now?'Termina en '+fmtDur(d.x-now):'Acceso vencido'):'Sin límite de tiempo'):'Sin límite de tiempo';
  const rol=g?(d.m=='e'?'🧑 Solo lectura de '+esc(empName(d.emp)):d.m=='w'?'✏️ Editor · puede: '+esc(permLabels(d.pm)):'👁 Solo lectura'):'🛡 Administrador';
  const bt=`<button class="b g" onclick="devRen('${id}')">✏ Nombre</button>`+(self?'':`${g?`<button class="b g" onclick="devAcc('${id}')">🔧 Acceso</button>`:''}<button class="b r" onclick="devDel('${id}')">⛔ Quitar</button>`);
  const n=String(d.n||'Sin nombre');
  return `<div class="dv${on?' on':soon?' warn':''}" data-n="${esc(n.toLowerCase())}"${n.toLowerCase().includes(AQ)?'':' hidden'}><div class="dh"><b>${esc(n)}${self?' <small>(este dispositivo)</small>':''}</b><small>${st}</small></div><small>${rol}${d.u?' · '+esc(d.u):''}<br>${soon?'⚠️ ':''}${ex}</small><div class="row" style="margin-top:6px">${bt}</div></div>`};
 const kpi=(v,l)=>`<div><b>${v}</b><small>${l}</small></div>`,np=a.filter(([i,d])=>d&&d.p).length;
 const sorted=[...a].sort((x,y)=>(y[0]==c.id)-(x[0]==c.id)||(y[1].s||0)-(x[1].s||0));
 return `<div class="ak">${kpi(a.length,'Dispositivos')}${kpi(a.filter(x=>isOn(x[1])).length,'En línea')}${kpi(np,'Sin abrir')}${kpi(a.filter(([i,d])=>d.inv&&d.x>now&&d.x-now<864e5).length,'Vencen en 24 h')}</div>`+(np?`<button class="b g" onclick="accClean()">🧹 Limpiar enlaces sin abrir (${np})</button>`:'')+['Administradores','Invitados activos','Enlaces pendientes','Vencidos'].map((t,i)=>{const l=sorted.filter(x=>grp(x[1])==i);return l.length?`<h4 style="margin:14px 0 4px">${t} (${l.length})</h4>${l.map(card).join('')}`:''}).join('')||'<p><small>No hay dispositivos registrados.</small></p>'}

async function accRefresh(){const c=cfgGet();if(!c||c.inv||!DDB)return;ACC.t=Date.now();
 try{const r=await DDB.collection('').get();let a=[];r.forEach(d=>a.push([d.id,d.data()]));
  const now=Date.now(),old=a.filter(([i,d])=>d&&d.p&&d.x&&d.x<now);if(old.length){await Promise.all(old.map(([i])=>DDB.doc(i).delete().catch(()=>{})));a=a.filter(x=>!old.includes(x))}
  a.filter(([i,d])=>d&&d.inv&&!d.sec).forEach(([i,d])=>{d.sec=MODE;DDB.doc(i+'/sec').set(MODE).catch(()=>{})});
  ACC.list=a;DEVL=Object.fromEntries(a);const el=$('#acl');if(el)el.innerHTML=accRows();const u=$('#aus');if(u)u.innerHTML=usageHtml()}
 catch(e){const el=$('#acl');if(el&&!ACC.list)el.innerHTML='<p>No se pudo leer la lista. Revisa tu conexión.</p>'}}
const connForm=c=>`<label>URL de la base de datos<br><input id="sy1" style="width:100%" placeholder="https://tu-proyecto-default-rtdb.firebaseio.com" value="${esc(c.url||'')}"></label>
 <p><label>Clave de sincronización (funciona como contraseña)<br><input id="sy2" style="width:100%" value="${esc(c.key||'')}"></label></p>
 <div class="row"><button class="b" onclick="syncSave()">Guardar y conectar</button><button class="b g" onclick="$('#sy2').value=genKey()">Generar clave</button></div>`;
function viewA(){const c=cfgGet();
 if(!c)return `<div class="card"><h3>🔐 Accesos</h3><p><small>Este dispositivo no está conectado. Pide un enlace para ver los horarios.</small></p></div>`;
 if(c.inv)return `<div class="card"><h3>🔐 Tu acceso</h3><p>🔗 Estás conectado con un <b>${c.m=='w'?'acceso de editor con permisos limitados':'acceso de invitado de solo lectura'}</b>${c.m=='e'?' (solo tu horario)':''}${c.x?' que termina el '+esc(new Date(c.x).toLocaleString('es-MX',{dateStyle:'medium',timeStyle:'short'})):' sin límite de tiempo'}.</p><small>Quien te invitó puede quitarte el acceso o cambiar el tiempo cuando quiera.</small><div class="row" style="margin-top:8px"><button class="b g" onclick="syncOff()">Desconectar este dispositivo</button><button class="b g" onclick="adminSwitch()">🔐 Soy administrador</button></div></div>`;
 reqPoll();if(Date.now()-ACC.t>5000)setTimeout(accRefresh,0);if(Date.now()-LOGT>5000)setTimeout(logRefresh,0);if(Date.now()-UG.t>30000)setTimeout(usageRefresh,0);
 return `<div id="rql">${reqRows()}</div><div class="card"><h3 style="margin:0">🔐 Centro de accesos</h3><small>Controla quién ve tus horarios, por cuánto tiempo y qué puede hacer.</small></div>
 <div class="at">${[['d','Dispositivos'],['i','Invitar'],['h','Historial'],['s','Sistema']].map(([k,n])=>`<button class="b${ATB==k?' pri':' out'}" data-t="${k}" onclick="accTab('${k}')">${n}</button>`).join('')}</div>
 <div data-at="d"${ATB=='d'?'':' hidden'}><div class="card"><h3>📱 Dispositivos con acceso <button class="b g" onclick="accRefresh()" style="float:right">↻ Actualizar</button></h3>
 <small>«En línea» = abierto en los últimos minutos. Los dispositivos con una versión anterior de la página aparecerán cuando la abran de nuevo.</small>
 <input type="search" placeholder="Buscar dispositivo…" aria-label="Buscar dispositivo" style="width:100%;margin-top:8px" value="${esc(AQ)}" oninput="accFind(this.value)">
 <div id="acl">${accRows()}</div></div></div><div data-at="i"${ATB=='i'?'':' hidden'}><div class="card"><h3>➕ Invitar un dispositivo</h3>
 <small>Crea un enlace de un solo uso. El tiempo de acceso empieza a contar cuando lo abren por primera vez; si nadie lo abre en 24 h, se cancela.</small>
 <div class="row">Nombre <input id="iv1" placeholder="Ej. Celular de Ana" maxlength="40"></div>
 <div class="row">Qué puede ver <select id="iv4" onchange="modeUi(this.value,'iv5','iv7')"><option value="r">👁 Todo el horario (solo lectura)</option><option value="e">🧑 Solo la fila de un empleado (solo lectura)</option><option value="w">✏️ Editor con permisos (tú eliges qué puede hacer)</option></select></div>
 <div id="iv7" style="display:none">${permBoxes('ivp','ed,fx,au,ev')}</div>
 <div class="row" id="iv5" style="display:none">Empleado <select id="iv6">${S.emp.map(e=>`<option value="${esc(e.id)}">${esc(e.n)}</option>`).join('')}</select></div>
 <div class="row">Acceso por <select id="iv2">${durOpts(4)}</select> <button class="b" id="ivb" onclick="accMake()" ${MAKING?'disabled':''}>Crear enlace</button></div>
 ${ACC.link?`<div style="margin-top:8px"><small>✅ Enlace para «${esc(ACC.ln)}» (funciona en un solo dispositivo; mándalo por un medio privado):</small><input id="iv3" readonly style="width:100%;margin-top:4px" value="${esc(ACC.link)}" onclick="this.select()"><div class="row" style="margin-top:6px"><button class="b" onclick="devCopy()">📋 Copiar enlace</button><button class="b g" onclick="ACC.link='';render()">Ocultar</button></div></div>`:''}</div></div><div data-at="h"${ATB=='h'?'':' hidden'}><div class="card"><h3>📝 Historial de cambios <span style="float:right"><button class="b g" onclick="purgeDlg()">🧹 Purgar</button> <button class="b g" onclick="logRefresh()">↻ Actualizar</button></span></h3>
 <small>Quién movió qué y en qué semana. Se guardan los últimos cambios de todos los dispositivos (se conservan hasta que tú los purgues).</small>
 <div id="alog">${logRows()}</div></div></div><div data-at="s"${ATB=='s'?'':' hidden'}><div class="card"><h3>📊 Uso de la base de datos <button class="b g" onclick="usageRefresh(true)" style="float:right">↻ Actualizar</button></h3><div id="aus">${usageHtml()}</div></div><div class="card"><h3>🛠 Conexión y seguridad</h3>
 <div class="row" style="margin-top:8px"><button class="b g" onclick="syncLink()">📋 Enlace de administrador</button><button class="b g" onclick="syncOff()">Desconectar este dispositivo</button></div>
 <small>El enlace de administrador da acceso total y no vence: úsalo solo para tus propios dispositivos.</small>
 <div class="row" style="margin-top:10px"><button class="b r" onclick="rotAsk()">🔑 Quitar a todos los invitados</button></div>
 <small>Quitar a un invitado le corta el acceso a la base de datos de inmediato.</small></div></div>`}
function accClean(){const l=(ACC.list||[]).filter(([i,d])=>d&&d.p);if(!l.length)return;
 ask('Se cancelan '+l.length+' enlace'+(l.length>1?'s':'')+' de invitado que nadie ha abierto todavía. Los dispositivos que ya están conectados no se tocan.',async()=>{try{await Promise.all(l.map(([i])=>DDB.doc(i).delete()))}catch(e){alert('No se pudieron borrar todos. Intenta de nuevo.')}accRefresh()},'Sí, limpiar')}
const PERMS=[['ed','✏️ Editar turnos (cambiar, añadir, quitar, descansos y copiar celdas)','turnos'],['fx','📌 Fijar y desfijar turnos y descansos','fijar'],['au','🏖️ Ausencias (vacaciones, incapacidad, permiso, falta)','ausencias'],['gn','✨ Generar horario y «Generar horario»','generar'],['vc','🗑 Vaciar la semana','vaciar'],['ev','📌 Eventos del día','eventos'],['vs','📍 Visitas y entregas','visitas'],['cf','⚙️ Configuración (empleados, reglas, turnos)','configuración'],['mv','📤 Mover / copiar la semana','mover/copiar'],['sh','📷 Capturar y respaldo','capturar/respaldo'],['pv','📋 Ver semana anterior, rotación y semanas pasadas','semana anterior']];
const permBoxes=(p,sel)=>`<div style="margin-top:6px"><small>Permisos (lo que sí puede hacer)</small>${PERMS.map(([k,l])=>`<label class="row" style="cursor:pointer;margin:3px 0"><input type="checkbox" id="${p}_${k}" ${(','+sel+',').indexOf(','+k+',')>=0?'checked':''}> <span>${l}</span></label>`).join('')}<div class="row"><button class="b g" type="button" onclick="permAll('${p}',1)">Marcar todo</button><button class="b g" type="button" onclick="permAll('${p}',0)">Quitar todo</button></div></div>`;
const permGet=p=>PERMS.filter(([k])=>{const x=$('#'+p+'_'+k);return x&&x.checked}).map(x=>x[0]).join(',');
function permAll(p,v){PERMS.forEach(([k])=>{const x=$('#'+p+'_'+k);if(x)x.checked=!!v})}
const permLabels=pm=>String(pm||'').split(',').filter(Boolean).map(k=>(PERMS.find(x=>x[0]==k)||[])[2]).filter(Boolean).join(', ')||'sin permisos';
function modeUi(v,a,b){const x=$('#'+a),y=$('#'+b);if(x)x.style.display=v=='e'?'':'none';if(y)y.style.display=v=='w'?'':'none'}
let MAKING=false;
async function accMake(){const c=cfgGet();if(MAKING)return;if(!c||c.inv||!DDB)return alert('Aún se está conectando a la nube. Intenta en unos segundos.');
 const m=$('#iv4').value,emp=m=='e'?$('#iv6').value:'',pm=m=='w'?permGet('ivp'):'';if(m=='w'&&!pm)return alert('Marca al menos un permiso para el editor.');if(m=='e'&&!emp)return alert('Primero agrega empleados en Configuración para elegir uno.');
 const en=emp?empName(emp):'',n=($('#iv1').value.trim()||(en?'Celular de '+en:'Invitado')).slice(0,40),du=DURS[+$('#iv2').value][1],now=Date.now();
 MAKING=true;const b0=$('#ivb');if(b0)b0.disabled=true;
 const dup=(ACC.list||[]).find(([i,d])=>d&&d.p&&d.x>now&&d.n===n&&(d.dur||0)===du&&(d.m||'r')===m&&(d.emp||'')===emp&&(d.pm||'')===pm&&now-(d.c||0)<18e4);
 let id=dup?dup[0]:rid();
 try{if(!dup)await DDB.doc(id).set({n,c:now,dur:du,x:now+864e5,p:1,inv:1,m,emp,pm,sec:MODE})}
 catch(e){MAKING=false;if(b0)b0.disabled=false;return alert('No se pudo crear el acceso. Revisa tu conexión.')}
 ACC.link=location.origin+location.pathname+'#sync='+btoa(JSON.stringify({url:c.url,key:c.key,inv:id,store:S.store}));ACC.ln=n;render();accRefresh();
 setTimeout(()=>{MAKING=false;const b=$('#ivb');if(b)b.disabled=false},3000)}
function devCopy(){const i=$('#iv3');i.select();(navigator.clipboard?navigator.clipboard.writeText(i.value):Promise.reject()).then(()=>alert('Enlace copiado.'),()=>{try{document.execCommand('copy');alert('Enlace copiado.')}catch(e){}})}
async function devRen(id){const d=DEVL[id]||{},n=prompt('Nombre del dispositivo:',d.n||'');if(n==null)return;const t=n.trim().slice(0,40);if(!t)return;try{await DDB.doc(id+'/n').set(t);if(id===(cfgGet()||{}).id)MYN=t}catch(e){alert('No se pudo guardar el nombre.')}accRefresh()}
function devAcc(id){const d=DEVL[id]||{},g=!!d.inv;let di=DURS.findIndex(x=>x[1]==(d.dur||0));if(di<0||!d.dur)di=g?DURS.length-1:4;
 const rol='';
 const em=d.m=='e',ew=d.m=='w';
 devBox(`<h3>🔧 Editar acceso</h3><p><small>${esc(d.n||'')} · ahora: ${g?'invitado':'administrador'}. ${d.p?'Aún no abre el enlace; el tiempo empezará a contar cuando lo abra.':'Los cambios se aplican en cuanto ese dispositivo se conecte (normalmente en segundos). Si cambias el tiempo, cuenta desde ahora.'}</small></p>${rol}<div id="ac2w" style="margin-top:8px;${g||d.p?'':'display:none'}"><small>Qué puede ver</small><select id="ac3" style="width:100%" onchange="modeUi(this.value,'ac4w','ac5w')"><option value="r"${em||ew?'':' selected'}>👁 Todo el horario (solo lectura)</option><option value="e"${em?' selected':''}>🧑 Solo la fila de un empleado (solo lectura)</option><option value="w"${ew?' selected':''}>✏️ Editor con permisos</option></select><div id="ac4w" style="margin-top:6px;${em?'':'display:none'}"><small>Empleado</small><select id="ac4" style="width:100%">${S.emp.map(e=>`<option value="${esc(e.id)}"${e.id===d.emp?' selected':''}>${esc(e.n)}</option>`).join('')}</select></div><div id="ac5w" style="${ew?'':'display:none'}">${permBoxes('acp',d.pm||'ed,fx,au,ev')}</div><div style="margin-top:6px"><small>Tiempo de acceso</small><select id="ac2" style="width:100%">${durOpts(di)}</select></div></div><div class="row" style="margin-top:8px"><button class="b" onclick="devAccSet('${id}')">Aplicar</button><button class="b g" onclick="cl()">Volver</button></div>`)}
async function devAccSet(id){const d=DEVL[id];if(!d)return;const role=$('#ac1')?$('#ac1').value:'g',now=Date.now();
 try{if(role=='a'){if(d.inv){const n={...d};['inv','dur','x','p','j','m','emp','pm'].forEach(k=>delete n[k]);n.a=1;await DDB.doc(id).set(n)}}
  else{const du=DURS[+$('#ac2').value][1],m=$('#ac3').value,emp=m=='e'?$('#ac4').value:'',pm=m=='w'?permGet('acp'):'';if(m=='w'&&!pm)return alert('Marca al menos un permiso para el editor.');if(m=='e'&&!emp)return alert('No hay empleados para elegir.');
   if(d.inv){await DDB.doc(id+'/m').set(m);await DDB.doc(id+'/emp').set(emp);await DDB.doc(id+'/pm').set(pm);await grantPatch(d,{m});if(du!==(d.dur||0)){await DDB.doc(id+'/dur').set(du);if(!d.p){await DDB.doc(id+'/x').set(du?now+du:0);await grantPatch(d,{x:du?now+du:0})}}}
   else{const n={...d};delete n.a;n.inv=1;n.dur=du;n.x=du?now+du:0;n.j=rid();n.m=m;n.emp=emp;n.pm=pm;n.sec=MODE;await DDB.doc(id).set(n)}}
 }catch(e){alert('No se pudo guardar. Intenta de nuevo.');return}cl();accRefresh()}
function devTime(id){const d=DEVL[id]||{};devBox(`<h3>⏱ Tiempo de acceso</h3><p><small>${esc(d.n||'')}. ${d.p?'Aún no abre el enlace; el tiempo empezará a contar cuando lo abra.':'El nuevo tiempo cuenta desde ahora.'}</small></p><select id="tm1" style="width:100%">${durOpts(4)}</select><div class="row" style="margin-top:8px"><button class="b" onclick="devTimeSet('${id}')">Aplicar</button><button class="b g" onclick="cl()">Volver</button></div>`)}
async function devTimeSet(id){const d=DEVL[id];if(!d)return;const du=DURS[+$('#tm1').value][1],now=Date.now();
 try{await DDB.doc(id+'/dur').set(du);if(!d.p){await DDB.doc(id+'/x').set(du?now+du:0);await grantPatch(d,{x:du?now+du:0})}}catch(e){alert('No se pudo guardar. Intenta de nuevo.');return}cl();accRefresh()}
function devDel(id){const d=DEVL[id]||{};ask('¿Quitar «'+(d.n||'este dispositivo')+'»?\n\n'+(d.inv?'Se desconectará y se borrarán los horarios guardados en ese dispositivo en cuanto se conecte (normalmente en segundos).':'Se desconectará de la sincronización en cuanto se conecte (normalmente en segundos).')+'\n\nSi necesitas cortar el acceso por completo, usa «Cambiar clave».',()=>grantDel(d).catch(()=>{}).then(()=>DDB.doc(id).delete()).then(accRefresh,()=>alert('No se pudo quitar. Intenta de nuevo.')),'Sí, quitar',true)}
function rotAsk(){ask('Se quitan TODOS los invitados: pierden el acceso de inmediato y se borran los horarios guardados en sus dispositivos en cuanto se conecten. Tus dispositivos de administrador no se tocan.\n\n¿Continuar?',rotateKey,'Sí, quitar a todos',true)}
async function rotateKey(){const cfg=cfgGet();if(!cfg||cfg.inv)return;const b=cfg.url.replace(/\/+$/,''),dp=b+'/horarios/'+encodeURIComponent(cfg.key)+'_dev';
 try{const dv=(await (await fetch(dp+'.json')).json())||{};
  for(const id of Object.keys(dv))if(dv[id]&&dv[id].inv){const w=await fetch(dp+'/'+id+'.json',{method:'DELETE'});if(!w.ok)throw 0}
  const g=await fetch(b+'/grants.json',{method:'DELETE'});if(!g.ok)throw 0;
  alert('Listo: se quitaron todos los invitados.');accRefresh()
 }catch(e){alert('No se pudo completar. Revisa tu conexión e intenta de nuevo.')}}
