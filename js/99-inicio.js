/* Todo lo que se EJECUTA al abrir la página. Va al final porque usa funciones de los demás archivos. */

/* ---------- de 01-datos.js ---------- */
try{S=Object.assign(DEF(),JSON.parse(localStorage.getItem(K)));S.cfg=Object.assign(DEF().cfg,S.cfg);S.prev=S.prev||{};S.prevSch=S.prevSch||{};S.weeks=S.weeks||{}}catch(e){S=DEF()}
addEventListener('pagehide',()=>{if(lsT)lsNow()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&lsT)lsNow()});
/* migración: aplica turnos 7-15, 15-22, 22-7 una sola vez a datos ya guardados */
if(!S.v4){const f={M:[420,900],T:[900,1320],N:[1320,1860]};S.pre.forEach(p=>{if(f[p.k]){p.s=f[p.k][0];p.f=f[p.k][1]}});S.sch={};S.msg='';S.v4=1;save()}
/* migración v5: se eliminan los turnos Refuerzo domingo (RD) y CEDIS (C); el Intermedio (R) los sustituye */
if(!S.v5){S.pre=S.pre.filter(p=>p.k!='RD'&&p.k!='C');const r=S.pre.find(p=>p.k=='R');if(r&&/^Refuerzo$/i.test(r.n))r.n='Intermedio';
 ['sch','prevSch'].forEach(t=>Object.values(S[t]||{}).forEach(a=>(a||[]).forEach(c=>{if(c&&(c.k=='RD'||c.k=='C'))c.k='R'})));S.prev=calcPrev(S.prevSch||{});S.v5=1;save()}
/* migración v7 (solo 4x3): se elimina el turno de día de 12 h (FD); lo que lo usaba pasa a Mañana */
if(MODE=='43'&&!S.v7){S.pre=S.pre.filter(p=>p.k!='FD');const m=S.pre.find(p=>p.k=='M'),fx=c=>{if(c&&c.k=='FD'&&m){c.k='M';c.s=m.s;c.f=m.f}};
 [S.sch,S.prevSch,...Object.values(S.weeks||{}).flatMap(w=>[w.sch,w.prevSch])].forEach(t=>Object.values(t||{}).forEach(a=>(a||[]).forEach(fx)));S.v7=1;save()}
/* migración v8 (solo 4x3): el equipo debe tener al menos 6 personas */
if(MODE=='43'&&!S.v8){const c=['#0d9488','#db2777','#65a30d','#9333ea'];let n=S.emp.filter(e=>e.r=='Ayudante').length;while(S.emp.length<6){n++;S.emp.push({id:uid(),n:S.emp.length==5?'Auxiliar':'Ayudante '+n,r:S.emp.length==5?'Auxiliar':'Ayudante',c:c[S.emp.length%c.length]})}S.v8=1;save()}
/* migración v9 (solo 4x3): 6ª persona se llama Auxiliar, horas 40–45 y ajuste de horas activado */
if(MODE=='43'&&!S.v9){S.emp.forEach(e=>{if((e.n=='Ayudante 4'||e.n=='Auxiliar')&&e.r=='Ayudante'){e.n='Auxiliar';e.r='Auxiliar'}});S.cfg=S.cfg||{};S.cfg.min=40;S.cfg.max=45;S.cfg.flex=true;S.cfg.var={M:{f:[-1,2]},T:{s:[-2,1]},R:{s:[-1,1],f:[0,2]}};S.v9=1;save()}
/* migración v10 (solo 4x3): la mañana pasa a 8:00–18:00 (si seguía en 8–16) y el ajuste de horas vuelve a ±1 h */
if(MODE=='43'&&!S.v10){const m=S.pre.find(p=>p.k=='M');if(m&&m.s==480&&m.f==960)m.f=1080;S.cfg.var={M:{f:[-1,1]},T:{s:[-1,1]},R:{s:[-1,1],f:[0,2]}};S.v10=1;save()}
/* migración v11 (solo 4x3): sin ajuste de horas del generador */
if(MODE=='43'&&!S.v11){S.cfg.flex=false;S.v11=1;save()}
/* migración v12 (solo 4x3): se elimina el turno Sáb/Dom noche (FN); lo que lo usaba pasa a Noche */
if(MODE=='43'&&!S.v12){S.pre=S.pre.filter(p=>p.k!='FN');const m=S.pre.find(p=>p.k=='N'),fx=c=>{if(c&&c.k=='FN'&&m){c.k='N';c.s=m.s;c.f=m.f}};
 [S.sch,S.prevSch,...Object.values(S.weeks||{}).flatMap(w=>[w.sch,w.prevSch])].forEach(t=>Object.values(t||{}).forEach(a=>(a||[]).forEach(fx)));S.prev=calcPrev(S.prevSch||{});S.v12=1;save()}

/* ---------- de 03-visitas.js ---------- */
visInit();
init();
save();
ensureAus();

/* ---------- de 04-edicion.js ---------- */
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&FS&&!$('#md').innerHTML.trim()&&!document.getElementById('viz'))hwFsTog()});

/* ---------- de 05-hoy.js ---------- */
/* desplazamiento en días respecto a hoy (0 = hoy) */
if(/[?&]hoy\b/.test(location.search))S.tab='t';
setInterval(tdTick,1000);
['visibilitychange','focus','pageshow'].forEach(ev=>(ev=='visibilitychange'?document:window).addEventListener(ev,()=>tdTick(true)));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.tab=='t'&&TDO==0&&!$('#md').innerHTML.trim())$('#m').innerHTML=viewT()});

/* ---------- de 08-calendario.js ---------- */
/* si la página se queda abierta y cambia el día, la marca se mueve sola */
setInterval(()=>{if(S.tab=='h'&&HOY!=iso(new Date())&&!$('#md').innerHTML.trim())render()},60000);

/* ---------- de 11-reglas.js ---------- */
(()=>{const c=document.createElement('style');c.textContent='.mc.bib{width:min(560px,96vw);height:86vh;display:flex;flex-direction:column;gap:10px}.bib h3{margin:0}#bibq{width:100%;box-sizing:border-box;font-size:16px;padding:12px;border-radius:10px;border:1px solid var(--bd);background:var(--bg);color:var(--tx)}#bibr{flex:1;overflow:auto;min-height:0}.bib-i{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:10px 2px;border-bottom:1px solid var(--bd)}.bib-i small{display:block;color:var(--mu)}.bib-i button{flex:none}';document.head.appendChild(c)})();

/* ---------- de 12-configuracion.js ---------- */
try{CFT=+localStorage.getItem('oxxo_cft')||0}catch(e){}
vistaApply(vista());

/* ---------- de 13-celdas.js ---------- */
document.addEventListener('pointerdown',ev=>{if(!CP||ev.button>0)return;const td=ev.target.closest&&ev.target.closest('td.c[data-e]');if(td&&td.dataset.e==CP.e&&+td.dataset.d==CP.d)DR={x:ev.clientX,y:ev.clientY,on:false,t:null}});
document.addEventListener('pointermove',ev=>{if(!DR)return;if(!DR.on){if(Math.hypot(ev.clientX-DR.x,ev.clientY-DR.y)<6)return;DR.on=true;clearTimeout(CKT);CKT=null;const src=document.querySelector('td.cp'),g=document.createElement('div');g.id='dg';g.textContent=src?src.innerText.replace(/\s*\n\s*/g,' · '):'';document.body.appendChild(g)}
 const g=$('#dg');if(g){g.style.left=ev.clientX+'px';g.style.top=ev.clientY+'px'}const t=tdAt(ev);if(DR.t!==t){if(DR.t)DR.t.classList.remove('dp');DR.t=t;if(t)t.classList.add('dp')}});
document.addEventListener('pointerup',ev=>drEnd(ev,true));
document.addEventListener('pointercancel',ev=>drEnd(ev,false));

/* ---------- de 16-firebase.js ---------- */
try{AU=JSON.parse(localStorage.getItem(AUK)||'null')}catch(e){}
/* toda petición a tu base de datos lleva el token */
window.fetch=async function(u,o){try{const c=cfgGet(),b=c&&c.url&&c.url.replace(/\/+$/,'');if(b&&typeof u==='string'&&u.indexOf(b)===0){const t=await auToken();if(t)u+=(u.indexOf('?')<0?'?':'&')+'auth='+encodeURIComponent(t)}}catch(e){}return RF(u,o)};
(function(){const RE=window.EventSource;if(!RE)return;
 window.EventSource=function(url){const L=[];let es=null,closed=false,tries=0;const self=this;
  const open=()=>{if(closed)return;es=new RE(url+(url.indexOf('?')<0?'?':'&')+'auth='+encodeURIComponent(AU?AU.it:''));L.forEach(([t,f])=>es.addEventListener(t,f));
   es.addEventListener('auth_revoked',()=>{es.close();auToken(true).then(open)});
   es.onerror=()=>{if(es.readyState===2&&!closed&&tries++<20)setTimeout(()=>auToken(true).then(open),5000)};es.onopen=()=>{tries=0}};
  self.addEventListener=(t,f)=>{L.push([t,f]);if(es)es.addEventListener(t,f)};self.close=()=>{closed=true;if(es)es.close()};open()}})();
/* enlace de configuración para abrir en otro dispositivo: #sync=... (se guarda y se borra de la barra) */
(function(){if(location.hash.startsWith('#sync=')){try{const c=JSON.parse(atob(location.hash.slice(6)));if(c.url&&c.key){const o=cfgGet(),same=o&&o.url==c.url&&o.key==c.key;if(!(same&&(o.inv||'')==(c.inv||'')))cfgSet(c.inv?{url:c.url,key:c.key,inv:c.inv,store:c.store}:{url:c.url,key:c.key})}}catch(e){}history.replaceState(null,'',location.pathname+location.search)}})();

/* ---------- de 17-dispositivos.js ---------- */
setInterval(()=>{const c=cfgGet();if(c&&c.inv&&c.x&&Date.now()>c.x)kickOut('Tu tiempo de acceso terminó. Los horarios se quitaron de este dispositivo.',true)},20000);
try{ATB=localStorage.getItem('oxxo_atb')||'d'}catch(e){}
setInterval(()=>{if(S.tab=='a'&&!document.hidden&&!$('#md').innerHTML.trim()){accRefresh();logRefresh();usageRefresh()}},60000);

/* ---------- de 18-historial.js ---------- */
try{const o=JSON.parse(localStorage.getItem(DLK)||'null');if(o&&o.d==DLD)DLB=+o.b||0}catch(e){}
(function(){const f0=window.fetch.bind(window);window.fetch=async function(u,o){const r=await f0(u,o);try{if(String(u).indexOf('/horarios/')>-1&&(!o||!o.method||o.method=='GET'))r.clone().arrayBuffer().then(b=>dlAdd(b.byteLength+300)).catch(()=>{})}catch(e){}return r}})();

/* ---------- de 19-en-vivo.js ---------- */
document.addEventListener('keydown',ev=>{if(ev.key=='Escape'&&CP&&!$('#md').innerHTML.trim()){CP=null;render();return}
 if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()=='z'&&!/INPUT|SELECT|TEXTAREA/.test((document.activeElement||{}).tagName||'')&&!$('#md').innerHTML.trim()){ev.preventDefault();ev.shiftKey?redo():undo()}});

/* ---------- de 20-acceso.js ---------- */
setTimeout(reqPoll,3000);
setInterval(reqPoll,6e4);
setInterval(rqWatch,8000);
setTimeout(rqWatch,1500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)reqPoll()});

/* ---------- de 21-pantalla.js ---------- */
/* ----- Privacidad del invitado: cubierta al salir de la página y marca de agua. No impide las capturas (el navegador no lo permite), solo las dificulta ----- */
(function(){const css=document.createElement('style');css.textContent=`#priv{position:fixed;inset:0;z-index:400;display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:#15171e;color:#fff;font:700 22px system-ui,sans-serif;text-align:center;padding:20px}
 #priv small{font-weight:400;font-size:14px;opacity:.75}#priv.on{display:flex}#wm{position:fixed;inset:0;z-index:250;pointer-events:none;display:none}`;document.head.appendChild(css);
 const pv=document.createElement('div');pv.id='priv';pv.innerHTML='<div>🔒 Contenido oculto</div><small>Toca para volver a ver los horarios</small>';
 const wm=document.createElement('div');wm.id='wm';wm.setAttribute('aria-hidden','true');document.body.append(wm,pv);
 const hide=()=>{if(isGuest())pv.classList.add('on')},show=()=>pv.classList.remove('on');
 addEventListener('blur',hide);addEventListener('pagehide',hide);addEventListener('focus',show);addEventListener('pageshow',show);
 document.addEventListener('visibilitychange',()=>document.hidden?hide():show());pv.addEventListener('click',show);
 let last='';const paint=()=>{if(!isGuest()){wm.style.display='none';return}
  const who=MYN||(gEmp()&&gEmp()!='__'?empName(gEmp()):'Invitado'),when=new Date().toLocaleString('es-MX',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}),key=who+when;
  wm.style.display='block';if(key==last)return;last=key;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="260" height="170"><g transform="rotate(-24 130 85)" fill="#808080" fill-opacity=".22" font-family="sans-serif" font-size="14" font-weight="700" text-anchor="middle"><text x="130" y="80">${esc(who)}</text><text x="130" y="100">${esc(when)}</text></g></svg>`;
  wm.style.backgroundImage='url("data:image/svg+xml,'+encodeURIComponent(svg)+'")'};
 paint();setInterval(paint,2000)})();
if(!cfgGet()){gateShow('🔒 Pide un enlace o inicia sesión.','Iniciar sesión',auRecover,true);try{if(localStorage.getItem('oxxo_rqs'))reqOpen()}catch(e){}}else{SEENOK=true;render();{const fin=splash();cloudInit().finally(()=>{if(!fin)return;if(kicked){const o=$('#splash');if(o)o.remove()}else fin(!!CLOUD)})}}
(function(){const e=document.documentElement,b=document.getElementById('fsb');if(b&&(e.requestFullscreen||e.webkitRequestFullscreen)&&document.fullscreenEnabled!==false)b.style.display='';
 const up=()=>{if(b)b.textContent=(document.fullscreenElement||document.webkitFullscreenElement)?'🗗':'⛶'};document.addEventListener('fullscreenchange',up);document.addEventListener('webkitfullscreenchange',up)})();

/* Ventanas emergentes: botón ✕ arriba a la derecha, clic fuera o Escape para cerrar (no en «Generando…») */
(function(){const md=document.getElementById('md');let dn=null;
 const add=()=>{md.querySelectorAll('.mc').forEach(c=>{if(c.querySelector('.mx')||c.querySelector('.spin'))return;const b=document.createElement('button');b.className='mx';b.type='button';b.title='Cerrar';b.setAttribute('aria-label','Cerrar');b.textContent='✕';b.onclick=()=>cl();c.insertBefore(b,c.firstChild)})};
 new MutationObserver(add).observe(md,{childList:true,subtree:true});
 md.addEventListener('mousedown',e=>{dn=e.target});
 md.addEventListener('click',e=>{if(e.target.classList.contains('mb')&&dn===e.target&&!md.querySelector('.spin'))cl()});
 document.addEventListener('keydown',e=>{if(e.key=='Escape'&&md.innerHTML.trim()&&!md.querySelector('.spin')){e.stopPropagation();cl()}},true);
})();
window.addEventListener('resize',vizFit);
window.addEventListener('orientationchange',()=>setTimeout(vizFit,250));
['fullscreenchange','webkitfullscreenchange'].forEach(n=>document.addEventListener(n,()=>{
 if(document.getElementById('viz')){if(!(document.fullscreenElement||document.webkitFullscreenElement))vizClose();else vizFit()}}));
document.addEventListener('keydown',e=>{if(!document.getElementById('viz'))return;
  if(e.key=='Escape'){e.stopPropagation();vizClose()}
  else if(e.key=='ArrowLeft'||e.key=='ArrowRight'){e.preventDefault();e.stopPropagation();vizWeek(e.key=='ArrowLeft'?-1:1)}},true);
