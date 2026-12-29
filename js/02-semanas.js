/* ----- Semanas: cada semana se guarda aparte (S.weeks[lunes]); S.sch/S.ev/S.msg/S.prevSch son la copia de trabajo de la semana abierta ----- */
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function addDays(s,n){const d=new Date(s+'T12:00');d.setDate(d.getDate()+n);return iso(d)}
function monday(s){const d=new Date(s+'T12:00');d.setDate(d.getDate()-(d.getDay()+6)%7);return iso(d)}
/* semana que toca planear: de martes a domingo la siguiente; el lunes, la que acaba de empezar */
function autoWeek(){const t=new Date();t.setHours(12,0,0,0);const m=monday(iso(t));return (t.getDay()+6)%7>=((S.cfg&&S.cfg.wkDay)??1)?addDays(m,7):m}
const hasRest=r=>Object.values(r||{}).some(a=>a&&a.some(Boolean));
function hasSch(sch){return Object.values(sch||{}).some(a=>a&&a.some(Boolean))}
function commit(){if(!S.v6||!S.week)return;const w={sch:S.sch,ev:S.ev,msg:S.msg,rest:S.rest||{},aus:S.aus||{}};if(!S.prevAuto&&hasSch(S.prevSch))w.prevSch=S.prevSch;
 if(hasSch(S.sch)||S.ev.some(a=>a.length)||hasRest(w.rest)||hasRest(w.aus)||w.prevSch)S.weeks[S.week]=w;else delete S.weeks[S.week]}
function loadWeek(i){commit();S.week=i;const w=S.weeks[i]||{};S.sch=w.sch||{};S.ev=Array.from({length:7},(_,k)=>(w.ev&&w.ev[k])||[]);S.msg=w.msg||'';S.rest=w.rest||{};S.aus=w.aus||{};UNDO=[];REDO=[];CP=null;
 const pw=S.weeks[addDays(i,-7)];S.prevFrom=null;
 if(pw&&hasSch(pw.sch)){S.prevSch=JSON.parse(JSON.stringify(pw.sch));S.prevAuto=true}
 else{const op=hasSch(w.prevSch)?null:otherPrev(i);if(op){S.prevSch=op.sch;S.prevAuto=true;S.prevFrom=op.sec}else{S.prevSch=w.prevSch||{};S.prevAuto=false}}
 S.prev=calcPrev(S.prevSch)}
/* si la semana anterior se hizo en la otra sección (5x2 ↔ 4x3), se toma de ahí; los empleados se emparejan por nombre (o por posición y puesto) */
function otherPrev(i){const sec=MODE=='43'?'52':'43';
 try{const o=JSON.parse(localStorage.getItem('oxxo_simple_v3'+(sec=='43'?'_43':''))||'null'),pw=o&&o.weeks&&o.weeks[addDays(i,-7)];if(!pw||!hasSch(pw.sch))return null;
  const oe=o.emp||[],used=new Set(),out={},nm=x=>String(x||'').trim().toLowerCase();
  S.emp.forEach((e,ix)=>{let m=oe.find(x=>!used.has(x.id)&&nm(x.n)==nm(e.n));if(!m){const c=oe[ix];if(c&&!used.has(c.id)&&c.r==e.r)m=c}
   if(m){used.add(m.id);if(pw.sch[m.id])out[e.id]=JSON.parse(JSON.stringify(pw.sch[m.id]))}});
  return hasSch(out)?{sch:out,sec}:null}catch(e){return null}}
function ser(){commit();const o={...S};['sch','ev','msg','prevSch','prev','prevAuto','prevFrom','rest','aus'].forEach(k=>delete o[k]);return JSON.stringify(o)}
function init(){if(!S.v6){/* migración v6: lo que había (una sola semana) pasa a S.weeks */
  const lw=S.week?monday(S.week):autoWeek();if(hasSch(S.sch)||(S.ev||[]).some(a=>a&&a.length))S.weeks[lw]={sch:S.sch||{},ev:S.ev||[],msg:S.msg||'',prevSch:S.prevSch||{}};
  S.week=S.week?lw:'';S.auto=!S.week;delete S.hol;delete S.dLast;delete S.wk;S.v6=1}
 /* al cambiar 5x2 ↔ 4x3 se abre la misma semana que se estaba viendo */
 try{const w=localStorage.getItem('oxxo_week_sw');if(w!==null){localStorage.removeItem('oxxo_week_sw');S.auto=!w;if(w)S.week=w}}catch(e){}
 try{const t=localStorage.getItem('oxxo_tab_sw');if(t){localStorage.removeItem('oxxo_tab_sw');S.tab=t}}catch(e){}
 const tw=S.auto?autoWeek():(S.week||autoWeek());S.week='';S.weeks=S.weeks||{};loadWeek(tw)}
const wkOk=w=>can('pv')||w>=monday(iso(new Date()));
function wkGo(n){const w=addDays(S.week,7*n);if(!wkOk(w))return alert('Tu acceso no incluye semanas anteriores.');S.auto=false;loadWeek(w);save();render()}
function wkSet(v){if(!v)return;if(!wkOk(monday(v))){alert('Tu acceso no incluye semanas anteriores.');return render()}S.auto=false;loadWeek(monday(v));save();render()}
function mvOpen(){if(!can('mv'))return;const t=addDays(S.week,7);
 $('#md').innerHTML=`<div class="mb"><div class="mc"><h3>📤 Mover o copiar este horario</h3><p><small>Pasa todo el horario (y los eventos) de la <b>${weekLabel()}</b> a otra semana, tal cual, sin editar celda por celda.</small></p>
 <div class="row">A la semana de <input type="date" id="mvd" value="${t}" oninput="$('#mvl').textContent=this.value?weekRange(this.value):''"></div>
 <p id="mvl"><b>${rangeLabel(t)}</b></p>
 <button class="b" onclick="mvGo('move')">Mover</button><button class="b g" onclick="mvGo('copy')">Copiar</button><button class="b g" onclick="cl()">Cancelar</button>
 <p><small>Mover: esta semana queda vacía. Copiar: queda igual en las dos.</small></p></div></div>`}
const weekRange=v=>'Semana del '+rangeLabel(monday(v));
function mvGo(mode){const v=$('#mvd').value;if(!v)return;const tg=monday(v);if(tg==S.week){cl();return}
 const tw=S.weeks[tg];commit();
 if(tw&&(hasSch(tw.sch)||hasRest(tw.rest)||(tw.ev||[]).some(a=>a&&a.length)))ask('La semana del '+rangeLabel(tg)+' ya tiene un horario. ¿Reemplazarlo?',()=>mvDo(mode,tg));else{cl();mvDo(mode,tg)}}
function mvDo(mode,tg){const from=S.week,cp=o=>JSON.parse(JSON.stringify(o));
 S.weeks[tg]={sch:cp(S.sch),ev:cp(S.ev),msg:'',rest:cp(S.rest||{}),aus:cp(S.aus||{})};
 if(mode=='move'){S.sch={};S.rest={};S.aus={};S.ev=[[],[],[],[],[],[],[]];S.msg=''}
 S.auto=false;loadWeek(tg);S.msg=(mode=='move'?'Horario movido':'Horario copiado')+' desde la '+'semana del '+rangeLabel(from)+'.';save();render()}
function wkAuto(){S.auto=true;loadWeek(autoWeek());save();render()}
const rangeLabel=i=>{const a=new Date(i+'T12:00'),b=new Date(addDays(i,6)+'T12:00');return a.toLocaleDateString('es-MX',{day:'numeric',month:'short'})+' – '+b.toLocaleDateString('es-MX',{day:'numeric',month:'short',year:'numeric'})};
const isDraft=()=>!!(S.draft&&S.draft[S.week]);
const weekLabel=()=>'Semana del '+rangeLabel(S.week)+(isDraft()?' · 🧪 PRUEBA':'');
function draftTog(){if(!can('ed'))return;S.draft=S.draft||{};if(S.draft[S.week])delete S.draft[S.week];else S.draft[S.week]=1;save();render()}
function weekBar(){const n=Math.round((new Date(S.week+'T12:00')-new Date(monday(iso(new Date()))+'T12:00'))/6048e5),
  rel=n==0?'Semana en curso':n==1?'Próxima semana':n==-1?'Semana pasada':n>1?'Dentro de '+n+' semanas':'Hace '+(-n)+' semanas';
 return `${can('ed')&&otherHas(S.week)?`<div class="note np" style="border-left-color:#d97706;background:#fef3c7;color:#78350f"><span><b>⚠️ Esta semana ya tiene horario en ${otherName()}.</b></span> <button class="b" onclick="modeSet('${MODE=='43'?'52':'43'}')">Ver el de ${otherName()}</button></div>`:''}${isDraft()?'<div class="note" style="border-left-color:#d97706;background:#fef3c7;color:#78350f;font-size:16px"><span><b>🧪 HORARIO DE PRUEBA</b> · Todavía no es el oficial, no lo tomes en cuenta.</span></div>':''}<div class="wkb"><button class="b" onclick="wkGo(-1)" title="Semana anterior">◀</button><div class="wkt"><small>${rel}</small><b>${weekLabel()}</b></div><button class="b" onclick="wkGo(1)" title="Semana siguiente">▶</button><input type="date" value="${S.week}" onchange="wkSet(this.value)" title="Ir a una fecha">${can('gn')?`<button class="b pri wkg" onclick="genAsk()" aria-label="Generar horario" title="Generar horario">⚡<small>Generar</small></button>`:''}${can('ed')&&(UNDO.length||REDO.length)?`<span class="wku"><button class="b" onclick="undo()" ${UNDO.length?'':'disabled'}>↩ Deshacer</button>${REDO.length?`<button class="b" onclick="redo()">↪ Rehacer</button>`:''}</span>`:''}</div>
 ${S.auto?'':`<div class="row"><button class="b" onclick="wkAuto()">Volver a la semana que toca</button></div>`}`}
