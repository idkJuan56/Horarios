/* ===== Firebase Realtime Database por REST (sirve en GitHub Pages: sin servidor propio ni librerías) ===== */
function fbDb(base){const rq=async(p,m,b)=>{const r=await fetch(base+'/'+p+'.json',{method:m,body:b==null?undefined:JSON.stringify(b)});if(!r.ok)throw new Error(r.status);return m=='GET'?r.json():null};
 return{doc:p=>({get:async()=>{const v=await rq(p,'GET');return{exists:v!=null,data:()=>v}},set:d=>rq(p,'PUT',d),delete:()=>rq(p,'DELETE')}),
  collection:c=>({get:async()=>{const v=(await rq(c,'GET'))||{};const docs=Object.keys(v).map(k=>({id:k,data:()=>v[k]}));return{forEach:f=>docs.forEach(f)}}})}}
/* ===== Autenticación Firebase (REST): administrador con correo/contraseña, invitados con sesión anónima ===== */
const FB_KEY='AIzaSyCi2TT_zj00L7Y4p_1qXZaQfBeBVBRTECU',AUK='oxxo_auth';
let AU=null,DPR=0;
const RF=window.fetch.bind(window),auSave=()=>{try{AU?localStorage.setItem(AUK,JSON.stringify(AU)):localStorage.removeItem(AUK)}catch(e){}};
function auSet(r,kind){AU={kind:kind||(AU&&AU.kind),uid:r.localId||r.user_id,rt:r.refreshToken||r.refresh_token,it:r.idToken||r.id_token,exp:Date.now()+(+(r.expiresIn||r.expires_in)||3600)*1000};auSave();return AU}
async function auPost(u,o){const r=await RF(u,o),j=await r.json().catch(()=>({}));if(!r.ok)throw new Error((j.error&&j.error.message)||String(r.status));return j}
const auId=(p,b)=>auPost('https://identitytoolkit.googleapis.com/v1/'+p+'?key='+FB_KEY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
let auP=null;
function auToken(force){if(!AU)return Promise.resolve(null);if(!force&&AU.exp-Date.now()>12e4)return Promise.resolve(AU.it);
 if(!auP)auP=auPost('https://securetoken.googleapis.com/v1/token?key='+FB_KEY,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(AU.rt)}).then(j=>{auSet(j);return AU.it}).catch(e=>{if(/INVALID_REFRESH_TOKEN|TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND/.test(e.message)){AU=null;auSave()}return AU?AU.it:null}).finally(()=>{auP=null});return auP}
function auLogin(msg){return new Promise(res=>{gateCss();const o=document.createElement('div');o.className='gt';o.id='gate-login';o.style.zIndex=3000;
 const EYE='<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',EYE0=EYE+'<path d="M4 4l16 16"/>';
 o.innerHTML=`<div class="gc"><div class="gi"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6"/></svg></div>
<h2>Iniciar sesión</h2><p>Entra como administrador para sincronizar tus horarios.</p>
<form id="auf" novalidate>
<div class="fl"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/></svg><input id="aue" type="email" autocomplete="username" placeholder="Correo" aria-label="Correo" autocapitalize="off" spellcheck="false"></div>
<div class="fl"><svg viewBox="0 0 24 24"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg><input id="aup" type="password" autocomplete="current-password" placeholder="Contraseña" aria-label="Contraseña"><button type="button" class="eye" id="aueye" aria-label="Mostrar contraseña"><svg viewBox="0 0 24 24">${EYE}</svg></button></div>
<div class="em" id="aum" role="alert"></div>
<button class="gb" id="auok" type="submit"><svg viewBox="0 0 24 24"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l5-5-5-5"/><path d="M15 12H4"/></svg><span>Entrar</span></button>
</form><div class="gf"><i></i>OXXO · Horarios</div></div>`;
 document.body.appendChild(o);const q=s=>o.querySelector(s),btn=q('#auok'),card=q('.gc');
 const err=t=>{q('#aum').textContent=t||'';if(t){card.classList.remove('shake');void card.offsetWidth;card.classList.add('shake')}};
 const idle=()=>{btn.disabled=false;btn.innerHTML='<svg viewBox="0 0 24 24"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l5-5-5-5"/><path d="M15 12H4"/></svg><span>Entrar</span>'};
 if(msg)err(msg);
 q('#aueye').onclick=()=>{const p=q('#aup'),h=p.type=='password';p.type=h?'text':'password';q('#aueye').setAttribute('aria-label',h?'Ocultar contraseña':'Mostrar contraseña');q('#aueye svg').innerHTML=h?EYE0:EYE;p.focus()};
 const go=async()=>{const e=q('#aue').value.trim(),p=q('#aup').value;
  if(!e||!p){err('Escribe tu correo y contraseña.');return}
  err('');btn.disabled=true;btn.innerHTML='<span class="gsp"></span><span>Entrando…</span>';
  try{auSet(await auId('accounts:signInWithPassword',{email:e,password:p,returnSecureToken:true}),'admin');o.remove();res(true)}
  catch(x){idle();err(/TOO_MANY/.test(x.message)?'Demasiados intentos. Espera un momento e inténtalo de nuevo.':/INVALID|EMAIL|PASSWORD|CREDENTIAL/.test(x.message)?'Correo o contraseña incorrectos.':'No se pudo entrar: '+x.message)}};
 q('#auf').onsubmit=ev=>{ev.preventDefault();go()};
 setTimeout(()=>{try{q('#aue').focus()}catch(x){}},60)})}
async function auEnsure(cfg){const want=cfg.inv?'anon':'admin';if(AU&&AU.kind!==want){AU=null;auSave()}
 if(AU){const t=await auToken();if(AU&&t)return true}
 if(cfg.inv){try{auSet(await auId('accounts:signUp',{returnSecureToken:true}),'anon');return true}catch(e){return false}}
 return auLogin()}
/* el invitado reclama su enlace de un solo golpe (atómico): su sesión, su permiso y la marca de «enlace usado» */
async function auClaim(cfg,nd){const b=cfg.url.replace(/\/+$/,''),p='horarios/'+cfg.key+'_dev/'+cfg.inv+'/',u={};
 u['grants/'+AU.uid]={k:cfg.key,inv:cfg.inv,m:nd.m||'r',x:nd.x};u[p+'uid']=AU.uid;u[p+'j']=nd.j;u[p+'u']=nd.u;u[p+'s']=nd.s;u[p+'x']=nd.x;u[p+'p']=null;
 const r=await fetch(b+'/.json',{method:'PATCH',body:JSON.stringify(u)});if(!r.ok)throw new Error(r.status)}
const grantUrl=d=>{const c=cfgGet();return c.url.replace(/\/+$/,'')+'/grants/'+d.uid+'.json'};
async function grantPatch(d,f){if(!d||!d.uid)return;const r=await fetch(grantUrl(d),{method:'PATCH',body:JSON.stringify(f)});if(!r.ok)throw new Error(r.status)}
async function grantDel(d){if(!d||!d.uid)return;const r=await fetch(grantUrl(d),{method:'DELETE'});if(!r.ok)throw new Error(r.status)}
const SYK='oxxo_sync';
const cfgGet=()=>{try{return JSON.parse(localStorage.getItem(SYK)||'null')}catch(e){return null}};
/* invitado = acceso limitado: sin generar, copiar semana, compartir, rotación, semana pasada ni configuración */
function isGuest(){const c=cfgGet();return !!(c&&c.inv)}
/* invitado «solo su fila»: devuelve el id del empleado (o '__' si no hay) */
/* invitado editor: m=='w' y pm = permisos separados por coma (ed fx au gn vc ev vs cf mv sh pv). Administrador: todo. Invitado de solo lectura: nada. */
function isEditor(){const c=cfgGet();return !!(c&&c.inv&&c.m=='w')}
function can(p){const c=cfgGet();if(!c||!c.inv)return true;return c.m=='w'&&(','+(c.pm||'')+',').indexOf(','+p+',')>=0}
const canCell=()=>can('ed')||can('fx')||can('au');
const canWrite=()=>{const c=cfgGet();return !c||!c.inv||c.m=='w'};
function gEmp(){const c=cfgGet();return c&&c.inv&&c.m=='e'?(c.emp||'__'):''}
const empName=id=>(S.emp.find(e=>e.id===id)||{}).n||'empleado eliminado';
const cfgSet=c=>{try{c?localStorage.setItem(SYK,JSON.stringify(c)):(localStorage.removeItem(SYK),localStorage.removeItem(AUK),AU=null)}catch(e){}};
const genKey=()=>Array.from(crypto.getRandomValues(new Uint8Array(18)),x=>(x%36).toString(36)).join('');
let LASTPOLL=0;async function cloudPoll(force){if(!force&&(document.hidden||Date.now()-LASTPOLL<15000))return;LASTPOLL=Date.now();devPing();if(!CLOUD||cBusy||cSaveT)return;const t0=Date.now();
 try{const[ms,qs]=await Promise.all([CLOUD.doc('app/main').get(),CLOUD.collection('weeks').get()]);
  if(cBusy||cSaveT||lastWrite>t0||LV>t0)return;rMS=ms;rQS=qs;PT=t0;remoteSched()}catch(e){}}
/* ----- Base = última versión sincronizada. Con ella, al recargar se distinguen los cambios pendientes de este dispositivo ----- */
const baseKey=c=>'oxxo_base_'+MODE+'_'+c.key;
const baseGet=c=>{try{return JSON.parse(localStorage.getItem(baseKey(c))||'null')}catch(e){return null}};
function baseSave(){const c=cfgGet();if(!c||!CLOUD||!canWrite()||!lastMain)return;
 try{localStorage.setItem(K,ser());localStorage.setItem(baseKey(c),JSON.stringify({m:lastMain,wk:lastWk}))}catch(e){try{localStorage.removeItem(baseKey(c))}catch(_){}}}
/* combina base, lo local y la nube; devuelve el mismo formato que la nube */
function joinPending(base,m,wk){const p=cloudParts(),cf={n:0},weeks={};
 const main=J(mergeMain(JSON.parse(base.m),JSON.parse(p.m),JSON.parse(m),cf));
 new Set([...Object.keys(base.wk),...Object.keys(p.wk),...Object.keys(wk)]).forEach(k=>{const b=base.wk[k],l=k in p.wk?J(p.wk[k]):undefined,t=wk[k];
  const v=l===b?t:t===b||t===undefined?l:l===undefined?t:J(mergeWeek(b?JSON.parse(b):null,JSON.parse(l),JSON.parse(t),cf));
  if(v!==undefined)weeks[k]=v});
 return{m:main,wk:weeks}}
/* si la conexión falla, se reintenta sola */
let initBusy=false,initT=null,initWait=5000;
async function cloudInit(){if(CLOUD||initBusy||kicked)return;initBusy=true;clearTimeout(initT);
 try{await cloudConnect()}finally{initBusy=false}}
const cloudRetry=()=>{if(!CLOUD&&initT)cloudInit()};
addEventListener('online',cloudRetry);document.addEventListener('visibilitychange',()=>{if(!document.hidden)cloudRetry()});
async function cloudConnect(){const cfg=cfgGet();if(!cfg){cStatus('off');return}
 if(cfg.inv&&cfg.x&&Date.now()>cfg.x){kickOut('Tu tiempo de acceso terminó. Los horarios se quitaron de este dispositivo.',true);return}
 try{cStatus('cn');if(!await auEnsure(cfg)){cStatus('off');gateShow(cfg.inv?'🔒 No se pudo abrir el enlace. Pide uno nuevo.':'🔒 Inicia sesión para ver los horarios.',cfg.inv?'':'Iniciar sesión');return}DDB=fbDb(devBase(cfg));if(!await devJoin(cfg))return;if(cfg.inv)render();const base=cfg.url.replace(/\/+$/,'')+'/horarios/'+encodeURIComponent(cfg.key)+(MODE=='43'?'_43':''),db=fbDb(base);
  const ms=await db.doc('app/main').get(),qs=await db.collection('weeks').get();
  let useCloud=ms.exists;
  if(ms.exists&&!cfg.ok&&Object.keys(S.weeks||{}).length)useCloud=await dialogo('La nube ya tiene horarios guardados. ¿Cuáles quieres conservar? Los otros se reemplazan.','Usar los de la nube','Usar los de este dispositivo',true);
  const prevBase=ms.exists&&cfg.ok&&canWrite()?baseGet(cfg):null;
  if(useCloud){let j=ms.data().json,weeks={};const keep={};qs.forEach(d=>{weeks[d.id]=d.data().json});
   const cloud={m:j,wk:{...weeks}};if(prevBase){const r=joinPending(prevBase,j,weeks);j=r.m;weeks=r.wk}LOCAL.forEach(k=>keep[k]=S[k]);
   S=Object.assign(DEF(),JSON.parse(j),keep);S.cfg=Object.assign(DEF().cfg,S.cfg);S.prev={};S.prevSch={};S.weeks={};lastWk={};
   Object.keys(weeks).forEach(k=>{S.weeks[k]=JSON.parse(weeks[k])});lastMain=cloud.m;lastWk=cloud.wk;
   const w=S.week;S.week='';loadWeek(w||autoWeek());render()}
  else{lastMain='';lastWk={};qs.forEach(d=>{lastWk[d.id]=d.data().json})}
  CLOUD=db;if(!cfg.ok)cfgSet({...cfg,ok:1});
  setInterval(cloudPoll,90000);liveStart(base,cfg);document.addEventListener('visibilitychange',()=>{if(!document.hidden)cloudPoll()});
  initT=null;initWait=5000;
  if(useCloud&&!prevBase){cStatus('ok');baseSave()}else cloudFlush()
 }catch(e){cStatus('err');clearTimeout(initT);initT=setTimeout(cloudInit,initWait);initWait=Math.min(initWait*2,60000)}}
function syncDlg(){cl();tab('a')}
function syncSave(){let u=$('#sy1').value.trim(),k=$('#sy2').value.trim();if(!/^https:\/\/.+/.test(u))return alert('Pega la URL completa de la base de datos (empieza con https://)');if(k.length<12)return alert('La clave debe tener al menos 12 caracteres. Usa «Generar clave».');cfgSet({url:u,key:k});location.reload()}
function syncOff(){const c=cfgGet()||{},id=c.inv||c.id;dialogo('¿Desconectar la nube en este dispositivo? Tus datos se quedan guardados aquí y en la nube.','Desconectar','Cancelar').then(ok=>{if(ok){(id&&DDB?DDB.doc(id).delete().catch(()=>{}).then(()=>c.inv&&AU?fetch(c.url.replace(/\/+$/,'')+'/grants/'+AU.uid+'.json',{method:'DELETE'}).catch(()=>{}):0):Promise.resolve()).then(()=>{cfgSet(null);location.reload()})}})}
function syncLink(){const c=cfgGet();if(!c||c.inv)return;const l=location.origin+location.pathname+'#sync='+btoa(JSON.stringify({url:c.url,key:c.key}));
 (navigator.clipboard?navigator.clipboard.writeText(l):Promise.reject()).then(()=>alert('Enlace de ADMINISTRADOR copiado. Al abrirlo pedirá tu correo y contraseña; da acceso total (puede invitar y quitar dispositivos) y no vence. Úsalo solo para tus propios dispositivos; para otra persona usa «Invitar dispositivo».'),()=>prompt('Copia este enlace (acceso total, solo para tus dispositivos):',l))}

