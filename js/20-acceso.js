/* ----- Pantalla de bienvenida: solo en dispositivos conectados a la nube; se quita cuando terminan de cargar los horarios ----- */
/* ----- Pantalla de bloqueo: sin enlace o sin sesión no se muestra nada más ----- */
function gateCss(){
 if(document.getElementById('gate-css'))return;const st=document.createElement('style');st.id='gate-css';st.textContent=`
.gt{position:fixed;inset:0;z-index:2000;display:flex;align-items:center;justify-content:center;padding:24px;overflow:auto;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#eceef4;
background:radial-gradient(900px 500px at 50% -10%,#e3061330,transparent 60%),radial-gradient(700px 420px at 100% 110%,#ffc20e14,transparent 60%),#0d0f14}
.gt:before{content:"";position:absolute;inset:0;background-image:linear-gradient(#ffffff08 1px,transparent 1px),linear-gradient(90deg,#ffffff08 1px,transparent 1px);background-size:44px 44px;-webkit-mask-image:radial-gradient(circle at 50% 40%,#000 0,transparent 70%);mask-image:radial-gradient(circle at 50% 40%,#000 0,transparent 70%);pointer-events:none}
.gt .gc{position:relative;width:min(400px,100%);text-align:center;padding:38px 28px 26px;border-radius:20px;background:linear-gradient(180deg,#1b1e28,#14161d);border:1px solid #2c3140;
box-shadow:0 30px 70px -20px #000,0 0 0 1px #ffffff06 inset,0 1px 0 #ffffff12 inset;animation:gin .45s cubic-bezier(.2,.8,.2,1) both}
.gt .gc:before{content:"";position:absolute;left:28px;right:28px;top:0;height:3px;border-radius:0 0 4px 4px;background:linear-gradient(90deg,#e30613,#ffc20e)}
.gt .gi{width:78px;height:78px;margin:0 auto 20px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 30% 25%,#2a2e3b,#171a22);border:1px solid #363c4e;
box-shadow:0 10px 30px -8px #e3061388,0 0 0 8px #e3061310,0 0 0 1px #ffffff0a inset}
.gt .gi svg{width:34px;height:34px;stroke:#ffc20e;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 2px 6px #ffc20e55)}
.gt h2{margin:0 0 8px;font-size:22px;font-weight:700;letter-spacing:-.01em;color:#fff}
.gt p{margin:0;font-size:14.5px;line-height:1.55;color:#9aa2b5}
.gt .gb{margin-top:26px;width:100%;border:0;border-radius:12px;padding:14px 18px;font:700 15px system-ui,sans-serif;color:#fff;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:9px;
background:linear-gradient(180deg,#f0121f,#c40511);box-shadow:0 10px 24px -8px #e30613cc,0 1px 0 #ffffff40 inset;transition:transform .08s,filter .15s,box-shadow .15s}
.gt .gb:hover{filter:brightness(1.08);box-shadow:0 14px 28px -8px #e30613,0 1px 0 #ffffff40 inset}
.gt .gb:active{transform:translateY(1px)}.gt .gb:focus-visible{outline:3px solid #ffc20e;outline-offset:3px}
.gt .gb svg{width:18px;height:18px;stroke:#fff;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.gt .gf{margin-top:20px;padding-top:16px;border-top:1px solid #2c3140;font-size:11.5px;letter-spacing:.08em;text-transform:uppercase;color:#6b7387;font-weight:600}
.gt .gf i{display:inline-block;width:6px;height:6px;border-radius:50%;background:#e30613;margin-right:7px;box-shadow:0 0 8px #e30613}
@keyframes gin{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){.gt .gc{animation:none}}
.gt form{margin-top:24px;text-align:left}
.gt .fl{position:relative;margin-top:12px}
.gt .fl>svg{position:absolute;left:14px;top:50%;margin-top:-9px;width:18px;height:18px;stroke:#6b7387;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;pointer-events:none;transition:stroke .15s}
.gt .fl:focus-within>svg{stroke:#ffc20e}
.gt .fl input{width:100%;padding:14px 46px 14px 44px;border-radius:12px;border:1px solid #2c3140;background:#0f1117;color:#eceef4;font:16px system-ui,-apple-system,sans-serif;outline:0;transition:border-color .15s,box-shadow .15s}
.gt .fl input::placeholder{color:#6b7387}
.gt .fl input:focus{border-color:#e30613;box-shadow:0 0 0 4px #e3061326}
.gt .fl input:-webkit-autofill{-webkit-text-fill-color:#eceef4;-webkit-box-shadow:0 0 0 40px #0f1117 inset;caret-color:#eceef4}
.gt .eye{position:absolute;right:6px;top:50%;margin-top:-18px;width:36px;height:36px;border:0;background:transparent;border-radius:8px;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}
.gt .eye svg{width:18px;height:18px;stroke:#6b7387;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.gt .eye:hover svg{stroke:#eceef4}.gt .eye:focus-visible{outline:2px solid #ffc20e}
.gt .em{min-height:20px;margin-top:12px;font-size:13.5px;line-height:1.4;color:#ff6b73;text-align:center}
.gt form .gb{margin-top:6px}
.gt .gb:disabled{opacity:.65;cursor:default;filter:none}
.gt .gsp{width:16px;height:16px;border:2px solid #ffffff55;border-top-color:#fff;border-radius:50%;animation:gsp .7s linear infinite}
@keyframes gsp{to{transform:rotate(360deg)}}
.gt .gb.g2{margin-top:10px;background:transparent;box-shadow:none;border:1px solid #363c4e;color:#eceef4}.gt .gb.g2:hover{background:#ffffff0d;box-shadow:none}
.gt .fl textarea{width:100%;padding:14px;border-radius:12px;border:1px solid #2c3140;background:#0f1117;color:#eceef4;font:16px system-ui,-apple-system,sans-serif;outline:0;resize:none}.gt .fl textarea:focus{border-color:#e30613;box-shadow:0 0 0 4px #e3061326}.gt .fl textarea::placeholder{color:#6b7387}.gt .ok{color:#16a34a}
.gt .gc.wt2{width:min(340px,100%);padding:30px 24px 20px}.gt .gc.wt2 .gf{margin-top:20px}
.gt .pbar{height:4px;border-radius:99px;background:#ffffff1f;overflow:hidden;margin-top:22px}.gt .pbar i{display:block;height:100%;width:38%;border-radius:99px;background:linear-gradient(90deg,transparent,#ffc20e,#e30613);animation:ubar 1.2s ease-in-out infinite}
@keyframes ubar{from{transform:translateX(-110%)}to{transform:translateX(280%)}}
.gt .gc.wt{width:min(620px,100%);padding:26px 28px 20px}.gt .gc.wt .gi{width:52px;height:52px;margin-bottom:12px}.gt .gc.wt h2{font-size:19px}.gt .gc.wt .gb{margin-top:10px;padding:11px 14px;font-size:14px}.gt .gc.wt canvas{cursor:pointer}
.gt .shake{animation:gsh .35s}
@keyframes gsh{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
@media(prefers-reduced-motion:reduce){.gt .shake,.gt .gsp{animation:none}}`;document.head.appendChild(st)}
function gateShow(msg,btn,fn,req){
 gateCss();
 const g=document.getElementById('gate')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'gate',className:'gt'}));
 g.removeAttribute('style');g.textContent='';
 const clean=String(msg).replace(/^[^\p{L}\p{N}]+/u,'').trim();
 const subs={'Pide un enlace o inicia sesión.':['Acceso restringido','Necesitas un enlace de invitación o una cuenta para ver los horarios.'],
  'No se pudo abrir el enlace. Pide uno nuevo.':['Enlace no válido','Este enlace ya no funciona. Pide uno nuevo a tu encargado.'],
  'Inicia sesión para ver los horarios.':['Sesión requerida','Inicia sesión para ver los horarios de tu tienda.']};
 const [t,s]=subs[clean]||[clean,''];
 const c=document.createElement('div');c.className='gc';
 c.innerHTML='<div class="gi"><svg viewBox="0 0 24 24"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1" fill="#ffc20e"/></svg></div><h2></h2>'+(s?'<p></p>':'');
 c.querySelector('h2').textContent=t;if(s)c.querySelector('p').textContent=s;
 if(btn){const b=document.createElement('button');b.className='gb';b.type='button';b.innerHTML='<svg viewBox="0 0 24 24"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l5-5-5-5"/><path d="M15 12H4"/></svg><span></span>';b.querySelector('span').textContent=btn;b.onclick=fn||(()=>location.reload());c.appendChild(b)}
 if(req){const r=document.createElement('button');r.className='gb g2';r.type='button';r.innerHTML='<svg viewBox="0 0 24 24"><circle cx="10" cy="8" r="4"/><path d="M3 20c0-4 3.1-6 7-6s7 2 7 6"/><path d="M19 8v6M16 11h6"/></svg><span>Solicitar acceso</span>';r.onclick=reqOpen;c.appendChild(r)}
 const f=document.createElement('div');f.className='gf';f.innerHTML='<i></i>OXXO · Horarios';c.appendChild(f);
 g.appendChild(c);
 Array.from(document.body.children).forEach(e=>{if(e!==g&&e.tagName!='SCRIPT')e.style.display='none'})}

/* ----- Solicitar acceso: el invitado deja su nombre y al administrador le llega el aviso (nube: /solicitudes/<uid>) ----- */
const IC=p=>`<svg viewBox="0 0 24 24">${p}</svg>`,DONE=`<div class="gi"><div class="gsp" style="width:34px;height:34px;border-width:3px;border-color:#ffc20e55;border-top-color:#ffc20e"></div></div><h2>Esperando aprobación</h2><p>Tu encargado ya recibió el aviso. En cuanto te apruebe, este dispositivo entrará solo; puedes dejar esta pantalla abierta.</p><canvas id="rqg" aria-label="Juego: toca para saltar" style="display:block;margin:16px auto 0;border-radius:12px;background:#0f1117;border:1px solid #2c3140;touch-action:manipulation"></canvas><small style="display:block;margin-top:6px;color:#6b7387">Toca en cualquier parte o pulsa espacio para saltar</small><button class="gb g2" id="rqc" type="button"><span>Cancelar solicitud</span></button>`,SENDI='<path d="M4 12l16-8-6 16-3-7z"/>';
async function reqSend(d){const j=await auId('accounts:signUp',{returnSecureToken:true});
 const aud=JSON.parse(atob(j.idToken.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).aud;
 const url='https://'+aud+'-default-rtdb.firebaseio.com',r=await RF(url+'/solicitudes/'+j.localId+'.json?auth='+encodeURIComponent(j.idToken),{method:'PUT',body:JSON.stringify(d)});
 if(!r.ok)throw new Error(r.status);try{localStorage.setItem('oxxo_rqs',JSON.stringify({uid:j.localId,rt:j.refreshToken,url}))}catch(e){}}
/* el dispositivo solicitante revisa solo si ya lo aprobaron; al aprobarlo recibe su acceso y entra sin enlace */
async function rqWatch(){let w=null;try{w=JSON.parse(localStorage.getItem('oxxo_rqs')||'null')}catch(e){}if(!w||cfgGet())return;
 try{const j=await auPost('https://securetoken.googleapis.com/v1/token?key='+FB_KEY,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(w.rt)});
  const u=w.url+'/solicitudes/'+w.uid+'.json?auth='+encodeURIComponent(j.id_token),r=await RF(u);if(!r.ok)return;const d=await r.json();
  if(d&&d.g&&d.g.inv){try{localStorage.removeItem('oxxo_rqs')}catch(e){}cfgSet({url:d.g.url,key:d.g.key,inv:d.g.inv,store:d.g.store});RF(u,{method:'DELETE'}).catch(()=>{}).finally(()=>location.reload())}
  else if(!d){try{localStorage.removeItem('oxxo_rqs')}catch(e){}const g=document.getElementById('gate-req');if(g)g.remove()}}catch(e){}}
function rqGame(){const c=document.getElementById('rqg');if(!c)return;
 const o=document.getElementById('gate-req'),cd=c.parentNode;cd.classList.add('wt');
 const k=document.getElementById('rqc');if(k)k.onclick=()=>{try{localStorage.removeItem('oxxo_rqs');localStorage.removeItem('oxxo_rq')}catch(e){}if(o)o.remove()};
 const W=320,H=140,G=118,cw=Math.max(240,Math.min(cd.clientWidth-56,560)),r=cw/W,dp=window.devicePixelRatio||1;
 c.width=Math.round(cw*dp);c.height=Math.round(H*r*dp);c.style.width=cw+'px';c.style.height=H*r+'px';
 const x=c.getContext('2d');x.setTransform(r*dp,0,0,r*dp,0,0);
 let y=0,v=0,ob=[],sp=3.2,t=0,sc=0,dead=false,hi=0;
 const jump=()=>{if(dead){y=0;v=0;ob=[];sp=3.2;t=0;sc=0;dead=false}else if(y==0)v=7.5};
 if(o){o.style.touchAction='manipulation';o.style.userSelect='none';o.style.webkitUserSelect='none';o.onpointerdown=e=>{if(e.target.closest('button'))return;e.preventDefault();jump()}}
 const kd=e=>{if(!c.isConnected){removeEventListener('keydown',kd);return}if(e.code=='Space'||e.key=='ArrowUp'){e.preventDefault();const a=document.activeElement;if(a&&a.tagName=='BUTTON')a.blur();jump()}};addEventListener('keydown',kd);
 (function f(){if(!c.isConnected)return;
  if(!dead){t++;sc+=.1;sp=3.2+sc/40;v-=.5;y=Math.max(0,y+v);if(y==0)v=0;
   if(t%Math.max(45,95-(sc/3|0))==0)ob.push({x:W,w:12+(Math.random()*10|0),h:18+(Math.random()*14|0)});
   ob.forEach(q=>q.x-=sp);ob=ob.filter(q=>q.x>-30);
   if(ob.some(q=>q.x<52&&q.x+q.w>30&&y<q.h-2)){dead=true;hi=Math.max(hi,sc|0)}}
  x.clearRect(0,0,W,H);x.fillStyle='#363c4e';x.fillRect(0,G,W,2);
  x.fillStyle='#9aa2b5';ob.forEach(q=>x.fillRect(q.x,G-q.h,q.w,q.h));
  const py=G-22-y;x.fillStyle='#e30613';x.fillRect(30,py,22,22);x.fillStyle='#ffc20e';x.fillRect(30,py+9,22,5);
  x.fillStyle='#9aa2b5';x.font='12px system-ui,sans-serif';x.textAlign='right';x.fillText((dead?'Mejor '+hi+' · ':'')+(sc|0),W-10,18);
  if(dead){x.textAlign='center';x.fillStyle='#fff';x.font='700 14px system-ui,sans-serif';x.fillText('Toca para reintentar',W/2,64)}
  requestAnimationFrame(f)})()}
function reqOpen(){gateCss();const o=document.createElement('div');o.className='gt';o.id='gate-req';o.style.zIndex=3000;
 const btn=IC(SENDI)+'<span>Enviar solicitud</span>';
 o.innerHTML=`<div class="gc"><div class="gi">${IC('<circle cx="10" cy="8" r="4"/><path d="M3 20c0-4 3.1-6 7-6s7 2 7 6"/><path d="M19 8v6M16 11h6"/>')}</div><h2>Solicitar acceso</h2><p>Déjale tus datos a tu encargado: le llegará un aviso y te enviará tu enlace.</p>
<form novalidate><div class="fl">${IC('<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6"/>')}<input id="rqn" maxlength="40" placeholder="Tu nombre" aria-label="Tu nombre" autocomplete="name"></div>
<div class="fl">${IC('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>')}<input id="rqt" type="tel" maxlength="20" placeholder="Teléfono o WhatsApp (opcional)" aria-label="Teléfono" autocomplete="tel"></div>
<div class="fl"><textarea id="rqm" maxlength="120" rows="2" placeholder="Mensaje (opcional): ¿de qué tienda eres?" aria-label="Mensaje"></textarea></div>
<div class="em" id="rqe" role="alert"></div><button class="gb" id="rqs" type="submit">${btn}</button><button class="gb g2" id="rqb" type="button"><span>Volver</span></button></form>
<div class="gf"><i></i>OXXO · Horarios</div></div>`;
 document.body.appendChild(o);const q=s=>o.querySelector(s),e=t=>{q('#rqe').textContent=t||''};
 q('#rqb').onclick=()=>o.remove();
 if(localStorage.getItem('oxxo_rqs')){q('.gc').innerHTML=DONE+'<button class="gb g2" id="rqd" type="button"><span>Cerrar</span></button><div class="gf"><i></i>OXXO · Horarios</div>';q('#rqd').onclick=()=>o.remove();rqGame();return}
 q('form').onsubmit=async ev=>{ev.preventDefault();const n=q('#rqn').value.trim();if(!n){e('Escribe tu nombre.');return}
  let last=0;try{last=+localStorage.getItem('oxxo_rq')||0}catch(x){}
  if(Date.now()-last<6e5){e('Ya enviaste una solicitud hace poco. Espera a que tu encargado la revise.');const em=q('#rqe'),x2=document.createElement('button');x2.type='button';x2.className='gb g2';x2.style.cssText='margin-top:8px;padding:9px 14px;font-size:13px';x2.textContent='Borrar espera';x2.onclick=()=>{try{localStorage.removeItem('oxxo_rq');localStorage.removeItem('oxxo_rqs')}catch(z){}em.textContent='Listo: ya puedes enviar otra solicitud.'};em.appendChild(x2);return}
  const b=q('#rqs');b.disabled=true;b.innerHTML='<span class="gsp"></span><span>Enviando…</span>';e('');
  try{await reqSend({n,t:q('#rqt').value.trim(),m:q('#rqm').value.trim(),c:Date.now(),ua:myUA()});try{localStorage.setItem('oxxo_rq',Date.now())}catch(x){}
   q('.gc').innerHTML=DONE+`<button class="gb g2" id="rqd" type="button"><span>Cerrar</span></button><div class="gf"><i></i>OXXO · Horarios</div>`;q('#rqd').onclick=()=>o.remove();rqGame()}
  catch(x){b.disabled=false;b.innerHTML=btn;e('No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.')}};
 setTimeout(()=>{try{q('#rqn').focus()}catch(x){}},60)}
/* administrador: revisa las solicitudes, avisa (insignia, aviso en pantalla y notificación del navegador) y crea el enlace */
let REQ=[],RQT=0;const RQN='oxxo_rqnot',rqAgo=t=>{const m=Math.round((Date.now()-t)/6e4);return m<1?'ahora':m<60?'hace '+m+' min':m<1440?'hace '+Math.round(m/60)+' h':'hace '+Math.round(m/1440)+' d'};
const rqUrl=c=>c.url.replace(/\/+$/,'')+'/solicitudes';
function reqBadge(){const b=$('#t4');if(b)b.classList.toggle('nb',REQ.length>0);const l=$('#rql');if(l)l.innerHTML=reqRows()}
async function reqPoll(){const c=cfgGet();if(!c||c.inv||!AU||AU.kind!=='admin'||kicked||Date.now()-RQT<5000)return;RQT=Date.now();
 try{const t=await auToken();if(!t)return;const r=await RF(rqUrl(c)+'.json?auth='+encodeURIComponent(t));if(!r.ok)return;const o=(await r.json())||{};
  REQ=Object.entries(o).filter(([i,d])=>d&&d.n&&!d.g).sort((a,b)=>(a[1].c||0)-(b[1].c||0));
  let ns=[];try{ns=JSON.parse(localStorage.getItem(RQN)||'[]')}catch(x){}
  const nw=REQ.filter(([i])=>!ns.includes(i));
  if(nw.length){try{localStorage.setItem(RQN,JSON.stringify(REQ.map(x=>x[0])))}catch(x){}
   const m=nw.length==1?nw[0][1].n+' solicita acceso':nw.length+' personas solicitan acceso';toast('📩 '+m);
   try{if('Notification' in window&&Notification.permission=='granted')new Notification('OXXO · Horarios',{body:m,icon:'logo.png'})}catch(x){}}
  reqBadge()}catch(e){}}
function reqRows(){if(!REQ.length)return '';
 return `<div class="card" style="border-left:4px solid #e30613"><h3>📩 Solicitudes de acceso (${REQ.length})</h3>`+(('Notification' in window&&Notification.permission=='default')?'<div class="row"><button class="b g" onclick="reqNotif()">🔔 Activar avisos en este dispositivo</button></div>':'')
 +REQ.map(([i,d])=>`<div style="border:1px solid rgba(128,128,128,.35);border-radius:10px;padding:8px 10px;margin:6px 0"><b>${esc(d.n)}</b> <small>· ${rqAgo(d.c||0)}</small><br>${d.ua?'<small>📱 '+esc(d.ua)+'</small><br>':''}${d.t?'<small>📞 '+esc(d.t)+'</small><br>':''}${d.m?'<small>'+esc(d.m)+'</small><br>':''}<div class="row"><button class="b" onclick="reqOk('${esc(i)}')">✅ Aprobar</button><button class="b out r" onclick="reqDel('${esc(i)}')">Descartar</button></div></div>`).join('')
 +'<small>Al aprobar eliges permisos y duración; el dispositivo recibe el acceso solo, sin enviar enlace.</small></div>'}
function reqNotif(){try{Notification.requestPermission().then(()=>reqBadge())}catch(e){}}
function reqOk(i){const d=REQ.find(x=>x[0]==i);if(!d)return;const q=d[1];
 devBox(`<h3>✅ Aprobar acceso</h3><p><b>${esc(q.n)}</b>${q.ua?'<br><small>📱 '+esc(q.ua)+'</small>':''}${q.t?'<br><small>📞 '+esc(q.t)+'</small>':''}${q.m?'<br><small>'+esc(q.m)+'</small>':''}</p>
 <small>El dispositivo recibirá el acceso solo, sin enlace. El tiempo de acceso empieza a contar cuando entre.</small>
 <div class="row">Nombre <input id="rq1" maxlength="40" value="${esc(q.n)}"></div>
 <div class="row">Qué puede ver <select id="rq4" onchange="modeUi(this.value,'rq5','rq7')"><option value="r">👁 Todo el horario (solo lectura)</option><option value="e">🧑 Solo la fila de un empleado (solo lectura)</option><option value="w">✏️ Editor con permisos (tú eliges qué puede hacer)</option></select></div>
 <div id="rq7" style="display:none">${permBoxes('rqp','ed,fx,au,ev')}</div>
 <div class="row" id="rq5" style="display:none">Empleado <select id="rq6">${S.emp.map(e=>`<option value="${esc(e.id)}">${esc(e.n)}</option>`).join('')}</select></div>
 <div class="row">Acceso por <select id="rq2">${durOpts(4)}</select></div>
 <div class="row"><button class="b" id="rqok" onclick="reqApprove('${esc(i)}')">✅ Aprobar y dar acceso</button><button class="b g" onclick="cl()">Cancelar</button></div>`)}
async function reqApprove(i){const c=cfgGet();if(!c||c.inv||!DDB)return alert('Aún se está conectando a la nube. Intenta en unos segundos.');
 const m=$('#rq4').value,emp=m=='e'?$('#rq6').value:'',pm=m=='w'?permGet('rqp'):'';
 if(m=='w'&&!pm)return alert('Marca al menos un permiso para el editor.');if(m=='e'&&!emp)return alert('Primero agrega empleados en Configuración para elegir uno.');
 const n=($('#rq1').value.trim()||'Invitado').slice(0,40),du=DURS[+$('#rq2').value][1],now=Date.now(),id=rid(),b=$('#rqok');if(b)b.disabled=true;
 try{await DDB.doc(id).set({n,c:now,dur:du,x:now+864e5,p:1,inv:1,m,emp,pm,sec:MODE})}catch(e){if(b)b.disabled=false;return alert('No se pudo crear el acceso. Revisa tu conexión.')}
 const g={url:c.url,key:c.key,inv:id,store:S.store};cl();
 if(!await reqGrant(i,g)){ACC.link=location.origin+location.pathname+'#sync='+btoa(JSON.stringify(g));ACC.ln=n;render()}
 accRefresh()}
async function reqGrant(i,g){let ok=false;const c=cfgGet();if(!c||c.inv)return false;try{const t=await auToken();const r=await RF(rqUrl(c)+'/'+encodeURIComponent(i)+'/g.json?auth='+encodeURIComponent(t),{method:'PUT',body:JSON.stringify(g)});if(!r.ok)throw 0;toast('✅ Acceso entregado al dispositivo');ok=true}catch(e){alert('No se pudo entregar el acceso. Te dejé un enlace de respaldo en «Invitar un dispositivo».')}
 REQ=REQ.filter(x=>x[0]!=i);reqBadge();return ok}
async function reqDel(i){const c=cfgGet();if(!c||c.inv)return;try{const t=await auToken();await RF(rqUrl(c)+'/'+encodeURIComponent(i)+'.json?auth='+encodeURIComponent(t),{method:'DELETE'})}catch(e){}
 REQ=REQ.filter(x=>x[0]!=i);reqBadge()}
/* recuperación: el administrador entra solo con correo y contraseña; la URL y la clave se encuentran solas */
async function auRecover(){if(!await auLogin())return;
 try{const aud=JSON.parse(atob(AU.it.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).aud;let url='https://'+aud+'-default-rtdb.firebaseio.com',ks=null;
  while(!ks){try{const r=await RF(url+'/horarios.json?shallow=true&auth='+encodeURIComponent(AU.it));if(r.ok)ks=Object.keys((await r.json())||{})}catch(e){}
   if(!ks){const u=prompt('No encontré tu base de datos. Pega su URL (empieza con https://):');if(!u)return location.reload();url=u.trim().replace(/\/+$/,'')}}
  const k=ks.filter(x=>!/_(43|dev|log|logcut)$/.test(x))[0];if(!k){await alert('No encontré tus horarios en esa base de datos.');return location.reload()}
  cfgSet({url,key:k});AU.kind='admin';auSave();location.reload()
 }catch(e){await alert('No se pudo recuperar el acceso. Intenta de nuevo.');location.reload()}}
function adminSwitch(){dialogo('Este dispositivo dejará de ser invitado y te pedirá correo y contraseña de administrador.\n\nSi no eres el administrador, perderás el acceso y tendrás que pedir un enlace nuevo. ¿Continuar?','Continuar','Cancelar').then(ok=>{if(ok){const c=cfgGet();cfgSet({url:c.url,key:c.key});location.reload()}})}
function splash(){if(!cfgGet())return null;
 const ac=MODE=='43'?'#7c3aed':'#e30613',acl=MODE=='43'?'#a78bfa':'#ff5a5f';
 const css=document.createElement('style');css.textContent=`#splash{--sa:${ac};--sl:${acl};position:fixed;inset:0;z-index:300;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;color:#fff;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:radial-gradient(ellipse 70% 50% at 50% 38%,color-mix(in srgb,var(--sa) 22%,transparent),transparent 70%),linear-gradient(180deg,#14161d,#0d0f14);transition:opacity .5s ease,transform .5s ease}
 #splash.out{opacity:0;transform:scale(1.03);pointer-events:none}
 #splash .lg{width:92px;height:92px;border-radius:26px;display:flex;align-items:center;justify-content:center;background:linear-gradient(145deg,var(--sl),var(--sa));box-shadow:0 14px 40px color-mix(in srgb,var(--sa) 45%,transparent),inset 0 1px 0 #fff4;animation:spin .6s cubic-bezier(.2,.8,.2,1) both,spfl 3.2s ease-in-out .6s infinite}
 #splash .lg svg{width:48px;height:48px;fill:none;stroke:#fff;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
 #splash .nm{margin:26px 0 0;font-size:28px;font-weight:700;letter-spacing:-.01em;animation:spup .6s .12s both}
 #splash .sb{margin-top:6px;font-size:13px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#ffffff99;animation:spup .6s .2s both}
 #splash .gr{margin-top:4px;font-size:15px;color:#ffffffb3;animation:spup .6s .28s both}
 #splash .br{width:min(240px,66vw);height:4px;border-radius:99px;background:#ffffff1f;overflow:hidden;margin-top:34px;animation:spup .6s .36s both}
 #splash .br i{display:block;height:100%;width:38%;border-radius:99px;background:linear-gradient(90deg,transparent,var(--sl),var(--sa));animation:spbar 1.2s ease-in-out infinite}
 #splash.ok .br i,#splash.er .br i{width:100%;animation:none;transition:width .35s ease}#splash.er .br i{background:#f59e0b}
 #splash .tx{margin-top:14px;font-size:14px;min-height:20px;color:#ffffffa6;animation:spup .6s .44s both;transition:color .3s}
 #splash.ok .tx{color:#4ade80}#splash.er .tx{color:#fbbf24;max-width:320px;line-height:1.4}
 #splash .ft{position:absolute;left:0;right:0;bottom:calc(20px + env(safe-area-inset-bottom,0px));font-size:12px;color:#ffffff59;letter-spacing:.04em}
 @keyframes spbar{from{transform:translateX(-110%)}to{transform:translateX(280%)}}
 @keyframes spup{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
 @keyframes spin{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:none}}
 @keyframes spfl{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
 @media (prefers-reduced-motion:reduce){#splash *{animation:none!important}#splash .br i{width:100%;opacity:.6}}`;document.head.appendChild(css);
 const h=new Date().getHours(),o=document.createElement('div');o.id='splash';o.setAttribute('role','status');o.setAttribute('aria-live','polite');
 o.innerHTML='<div class="lg"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8.5 15.2l2.3 2.3 4.7-4.7"/></svg></div>'
  +'<h2 class="nm">'+esc((isGuest()&&cfgGet().store)||S.store)+'</h2><div class="sb">Horarios'+(MODE=='43'?' · 4x3':'')+'</div>'
  +'<div class="gr">'+(h>=5&&h<12?'Buenos días':h>=12&&h<19?'Buenas tardes':'Buenas noches')+'</div>'
  +'<div class="br"><i></i></div><div class="tx">Sincronizando horarios…</div><div class="ft">Gestión de turnos</div>';
 document.body.appendChild(o);const t0=Date.now();let done=false;
 const end=ok=>{if(done)return;done=true;setTimeout(()=>{const nm=o.querySelector('.nm');if(nm&&S.store)nm.textContent=S.store;try{const c=cfgGet();if(c&&S.store&&c.store!==S.store)cfgSet({...c,store:S.store})}catch(e){}o.classList.add(ok?'ok':'er');o.querySelector('.tx').textContent=ok?'✓ Horarios actualizados':'Sin conexión · mostrando la última copia guardada';
  setTimeout(()=>{o.classList.add('out');setTimeout(()=>o.remove(),550)},ok?550:1800)},Math.max(0,1400-(Date.now()-t0)))};
 setTimeout(()=>end(false),12000);return end}
