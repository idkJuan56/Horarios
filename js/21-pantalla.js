/* Pantalla completa: oculta la barra del navegador (PC y Android; en iPhone el navegador no lo permite, ahí se usa «Agregar a pantalla de inicio») */
function fsTog(){const d=document,e=d.documentElement;try{if(d.fullscreenElement||d.webkitFullscreenElement){(d.exitFullscreen||d.webkitExitFullscreen).call(d)}else{(e.requestFullscreen||e.webkitRequestFullscreen).call(e)}}catch(er){}}

/* ----- Visualizador: el horario como una «captura» a pantalla completa, con botón para salir ----- */
function vizOpen(){
 const src=document.querySelector('#hw table');if(!src)return;
 vizClose();
 const t=src.cloneNode(true);
 t.querySelectorAll('.np').forEach(x=>x.remove());
 t.querySelectorAll('tr').forEach(r=>{const n=r.querySelector('td.nm');if(!n)return;const x=n.textContent.trim();
  if(/^Cobertura/.test(x)||(/^📌\s*Eventos$/.test(x)&&!r.querySelector('.evb')))r.remove()});
 t.querySelectorAll('*').forEach(x=>{['onclick','title','data-e','data-d'].forEach(a=>x.removeAttribute(a));x.classList.remove('cp','dp')});
 const v=document.createElement('div');v.id='viz';
 v.innerHTML='<div class="vb"><b>'+esc(S.store||'')+'</b><div class="vw"><button class="b g vprev" type="button" title="Semana anterior" aria-label="Semana anterior">◀</button><span></span><button class="b g vnext" type="button" title="Semana siguiente" aria-label="Semana siguiente">▶</button><button class="b g vnow" type="button">Semana actual</button></div><button class="b pri vx" type="button" aria-label="Salir del visualizador">✕ Salir</button></div><div class="vs"><div class="vp"></div></div>';
 v.querySelector('.vp').appendChild(t);
 v.querySelector('.vx').onclick=vizClose;
  v.querySelector('.vprev').onclick=()=>vizWeek(-1);
  v.querySelector('.vnext').onclick=()=>vizWeek(1);
  v.querySelector('.vnow').onclick=()=>wkSet(monday(iso(new Date())));
  /* deslizar con un dedo: izquierda = semana siguiente, derecha = anterior */
  let tx=null,ty=0;const vs=v.querySelector('.vs');
  vs.addEventListener('touchstart',e=>{tx=e.touches.length==1?e.touches[0].clientX:null;ty=e.touches[0].clientY},{passive:true});
  vs.addEventListener('touchend',e=>{if(tx===null)return;const c=e.changedTouches[0],dx=c.clientX-tx,dy=c.clientY-ty;tx=null;if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy))vizWeek(dx<0?1:-1)});
 v.classList.toggle('dr',isDraft());document.body.appendChild(v);document.body.classList.add('vzo');
  vizBar();
 vizFit();
 try{const e=document.documentElement,f=e.requestFullscreen||e.webkitRequestFullscreen;if(f){const p=f.call(e);if(p&&p.catch)p.catch(()=>{})}}catch(er){}
 try{const o=screen.orientation;if(o&&o.lock)o.lock('landscape').catch(()=>{})}catch(er){}
}
/* cambiar de semana sin salir; no usa alert() porque sacaría de la pantalla completa */
function vizWeek(n){if(wkOk(addDays(S.week,7*n)))wkGo(n)}
function vizBar(){const v=document.getElementById('viz');if(!v)return;
  v.querySelector('.vw span').textContent=weekLabel();
  v.querySelector('.vprev').disabled=!wkOk(addDays(S.week,-7));
  v.querySelector('.vnow').disabled=S.week==monday(iso(new Date()))}
function vizClone(){const src=document.querySelector('#hw table');if(!src)return null;
 const t=src.cloneNode(true);
 t.querySelectorAll('.np').forEach(x=>x.remove());
 t.querySelectorAll('tr').forEach(r=>{const n=r.querySelector('td.nm');if(!n)return;const x=n.textContent.trim();
  if(/^Cobertura/.test(x)||(/^📌\s*Eventos$/.test(x)&&!r.querySelector('.evb')))r.remove()});
 t.querySelectorAll('*').forEach(x=>{['onclick','title','data-e','data-d'].forEach(a=>x.removeAttribute(a));x.classList.remove('cp','dp')});
 return t}
/* el visualizador se actualiza solo cuando el horario cambia (por ejemplo, el administrador hace cambios) */
function vizRefresh(){const v=document.getElementById('viz');if(!v)return;const t=vizClone();if(!t)return;
 const p=v.querySelector('.vp');p.innerHTML='';p.appendChild(t);
 const b=v.querySelector('.vb b');if(b)b.textContent=S.store||'';vizBar();
 v.classList.toggle('dr',isDraft());vizFit()}
function vizFit(){
 const v=document.getElementById('viz');if(!v)return;
 const s=v.querySelector('.vs'),p=v.querySelector('.vp');p.style.transform='none';
 const w=p.offsetWidth,h=p.offsetHeight,W=s.clientWidth,H=s.clientHeight;if(!w||!h)return;
 const k=Math.min(W/w,H/h,2.5);
 p.style.transform='translate('+Math.round((W-w*k)/2)+'px,'+Math.round((H-h*k)/2)+'px) scale('+k+')';
}
function vizClose(){
 const v=document.getElementById('viz');if(!v)return;
 v.remove();document.body.classList.remove('vzo');
 try{const d=document;if(d.fullscreenElement||d.webkitFullscreenElement){const p=(d.exitFullscreen||d.webkitExitFullscreen).call(d);if(p&&p.catch)p.catch(()=>{})}}catch(er){}
 try{const o=screen.orientation;if(o&&o.unlock)o.unlock()}catch(er){}
}
