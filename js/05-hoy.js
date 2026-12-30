/* ----- Vista «Hoy»: quién trabaja hoy, quién entra y quién sale (se actualiza sola cada medio minuto) ----- */
let TDO=0;/* atajo: index.html?hoy abre directo esta vista */
const tdInfo=off=>{const t=new Date();t.setHours(12,0,0,0);t.setDate(t.getDate()+off);return{s:iso(t),w:monday(iso(t)),d:(t.getDay()+6)%7,t}};
function tdWeek(w){if(S.week==w)return{sch:S.sch||{},aus:S.aus||{},ev:S.ev||[],draft:!!(S.draft&&S.draft[w])};const x=S.weeks&&S.weeks[w];return x?{sch:x.sch||{},aus:x.aus||{},ev:x.ev||[],draft:!!(S.draft&&S.draft[w])}:null}
const tdDur=m=>{m=Math.max(0,Math.round(m));const h=m/60|0,r=m%60;return h?h+' h'+(r?' '+r+' min':''):r+' min'};
function tdGo(n){TDO=n==0?0:TDO+n;render()}
/* ----- HOY junta las dos secciones (5x2 y 4x3): la abierta sale de S; la otra, de la nube o de este dispositivo (solo lectura) ----- */
const OTM=MODE=='43'?'52':'43',OTK='oxxo_simple_v3'+(OTM=='43'?'_43':''),OTC={};
const secN=m=>m=='43'?'4x3':'5x2',nmK=x=>String(x||'').trim().toLowerCase();
/* copia en la nube de la otra sección: se pide solo lo necesario y se renueva cada 5 minutos */
function otGet(path){const c=cfgGet();if(!CLOUD||!c)return;const h=OTC[path]||(OTC[path]={t:0});
 if(Date.now()-h.t>3e5){h.t=Date.now();const base=c.url.replace(/\/+$/,'')+'/horarios/'+encodeURIComponent(c.key)+(OTM=='43'?'_43':'');
  fbDb(base).doc(path).get().then(r=>{const v=r.exists?JSON.parse(r.data().json):null,j=JSON.stringify(v);if(j!==h.j){h.j=j;h.v=v;tdTick(true);if(S.tab=='n')render()}}).catch(()=>{})}
 return h.v}
function otData(w){let loc=null;if(!isGuest())try{loc=JSON.parse(localStorage.getItem(OTK)||'null')}catch(e){}
 const cm=otGet('app/main'),cw=otGet('weeks/'+w),main=cm||loc;if(!main||!main.emp)return null;
 const W=cw!==undefined?cw:loc&&loc.weeks&&loc.weeks[w];return W?{main,W}:null}
/* secciones que tienen algo cargado en la semana w */
function tdSrc(w){const out=[],add=(m,W,emp,pre,cfg,draft)=>{if(W&&(hasSch(W.sch)||hasSch(W.aus)))out.push({m,sch:W.sch||{},aus:W.aus||{},ev:W.ev||[],emp:emp||[],pre:pre||[],cfg:cfg||{},draft})};
 add(MODE,tdWeek(w),S.emp,S.pre,S.cfg,!!(S.draft&&S.draft[w]));
 const o=otData(w);if(o)add(OTM,o.W,o.main.emp,o.main.pre,o.main.cfg,!!(o.main.draft&&o.main.draft[w]));
 return out}
/* invitado que solo ve su propio horario: en la otra sección se le reconoce por nombre */
function tdEmps(src){const g=gEmp();if(!g)return src.emp;const me=nmK((E(g)||{}).n);return src.emp.filter(e=>e.id==g||(me&&nmK(e.n)==me))}
const tdPu=(e,cfg)=>{const x=(cfg.puExtra||[]).find(p=>p.id==e.pu&&p.base==e.r);return x?x.n:((cfg.puNom||{})[e.r]||puName({r:e.r}))};
/* Resumen rápido: quién trabaja hoy y mañana, sin cambiar de semana */
function tdQuick(){return `<div class="card">${[0,1].map(off=>{const I=tdInfo(off),L=wkOk(I.w)?tdSrc(I.w):[];
  const a=L.flatMap(x=>tdEmps(x).map(e=>({e,x,c:(x.sch[e.id]||[])[I.d]}))).filter(r=>r.c).sort((p,q)=>p.c.s-q.c.s);
  const dia=I.t.toLocaleDateString('es-MX',{weekday:'long',day:'numeric'});
  return `<h3 style="margin:${off?'14px':'0'} 0 4px">${off?'Mañana':'Hoy'} <small>${esc(dia)}${L.some(x=>x.draft)?' · 🧪 PRUEBA':''}</small></h3>`+(a.length?a.map(({e,c,x})=>`<div style="display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-bottom:1px solid var(--bd)"><span><b>${esc(e.n)}</b>${L.length>1?' <small>'+secN(x.m)+'</small>':''}</span><span style="white-space:nowrap">${m2t(c.s)} – ${m2t(c.f)}</span></div>`).join(''):'<small>Sin horario cargado.</small>')}).join('')}</div>`}
/* Botones para saltar a cualquier día: hoy y los 6 que siguen */
function tdDias(){return `<div class="np" style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-bottom:8px">${[0,1,2,3,4,5,6].map(i=>{const t=tdInfo(i).t;return `<button class="b${TDO==i?' pri':''}" style="margin:0;padding:6px 0" onclick="TDO=${i};render()">${i==0?'Hoy':t.toLocaleDateString('es-MX',{weekday:'short'})}<br><small>${t.getDate()}</small></button>`}).join('')}</div>`}
/* ----- Buscar un día: muestra quién estuvo en cualquier fecha y permite abrir su semana ----- */
let BUS='';/* fecha buscada, para marcar su columna en el horario */
function tdIr(v){if(!/^(19|20)\d\d-\d\d-\d\d$/.test(v))return alert('No se entendió la fecha. Elige día, mes y año.');
 TDO=Math.round((new Date(v+'T12:00')-new Date(iso(new Date())+'T12:00'))/864e5);BUS=v;render()}
function tdSemana(){const I=tdInfo(TDO);BUS=I.s;S.tab='h';wkSet(I.s);const L=tdSrc(I.w);if(L.length==1&&L[0].m!=MODE&&!isGuest())return modeSet(L[0].m);const c=$('#hw th.col-bus');if(c)c.scrollIntoView({block:'center',inline:'center'})}
function tdBuscar(){const I=tdInfo(TDO);return `<div class="card np"><label for="tdf"><b>🔎 Buscar un día</b></label><div class="row"><input type="date" id="tdf" value="${I.s}" onkeydown="if(event.key=='Enter')tdIr(this.value)"><button class="b pri" onclick="tdIr($('#tdf').value)">Ver quién estuvo</button>${wkOk(I.w)?'<button class="b" onclick="tdSemana()">Ver semana completa</button>':''}</div></div>`}
function viewT(){
 const I=tdInfo(TDO),Pv=tdInfo(TDO-1),live=TDO==0,now=new Date(),nowM=now.getHours()*60+now.getMinutes();
 const nav=`<div class="row np" style="justify-content:space-between"><button class="b out" onclick="tdGo(-1)">◀ ${TDO==1?'Hoy':'Antes'}</button>${live?'':'<button class="b" onclick="tdGo(0)">Hoy</button>'}<button class="b out" onclick="tdGo(1)">${TDO==-1?'Hoy':'Después'} ▶</button></div>`;
 let ttl=I.t.toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long',...(I.t.getFullYear()!=now.getFullYear()&&{year:'numeric'})});ttl=ttl.charAt(0).toUpperCase()+ttl.slice(1);
 if(!wkOk(I.w))return `<div class="hoy">${tdBuscar()}${nav}<div class="card"><h3>${esc(ttl)}</h3><p>Tu acceso no incluye semanas anteriores.</p></div></div>`;
 const L=tdSrc(I.w),PL=wkOk(Pv.w)?tdSrc(Pv.w):[],g=gEmp(),fer=ferOf(I.s),mix=L.length>1||L.some(x=>x.m!=MODE);
  const work=[],rest=[],aus=[],busy=new Set();
  const person=(e,x)=>({id:e.id,n:e.n,r:e.r,c:e.c,pn:tdPu(e,x.cfg),sec:mix?x.m:''});
  const shift=(x,k)=>x.pre.find(p=>p.k==k)||{};
  /* noches que vienen del día anterior (pueden ser de la otra sección) */
  PL.forEach(x=>tdEmps(x).forEach(e=>{const pc=(x.sch[e.id]||[])[Pv.d];if(!pc||pc.f<=1440)return;const f=pc.f-1440;
   work.push({e:person(e,x),p:shift(x,pc.k),s:0,f,carry:1,st:live?(nowM<f?'now':'done'):'day',left:f-nowM});if(L.some(y=>y.m==x.m))busy.add(x.m+nmK(e.n))}));
  L.forEach(x=>tdEmps(x).forEach(e=>{
   const c=(x.sch[e.id]||[])[I.d],a=(x.aus[e.id]||[])[I.d],k=nmK(e.n);
   if(c){busy.add(k);const st=!live?'day':nowM<c.s?'soon':(c.f>1440||nowM<c.f)?'now':'done';work.push({e:person(e,x),p:shift(x,c.k),s:c.s,f:c.f,st,left:c.f-nowM,in:c.s-nowM})}
   if(a){busy.add(k);const p=x.pre.find(q=>q.aus&&q.k==a);aus.push({e:person(e,x),a:p?{n:p.n,i:p.i||'•',c:p.c}:ausT(a)})}
  }));
  /* descansa solo quien no trabaja ni está ausente en ninguna de las dos (sin repetir nombres) */
  L.forEach(x=>tdEmps(x).forEach(e=>{const k=nmK(e.n);if(!busy.has(k)&&!busy.has(x.m+k)){busy.add(k);rest.push(person(e,x))}}));
  const av=e=>{const c=e.c||'#888888',w=String(e.n||'?').trim().split(/\s+/);return `<span class="av" style="background:${esc(c)};color:${ink(c)}">${esc((w[0][0]||'?')+(w[1]?w[1][0]:'')).toUpperCase()}</span>`};
  const who=e=>`<div class="tn"><b>${esc(e.n)}</b><small>${esc(e.pn)}${e.sec?` <em class="sc s${e.sec}">${secN(e.sec)}</em>`:''}</small></div>`;
  const row=x=>{const p=x.p,col=p.c||'#888',tm=x.carry?'hasta '+m2t(x.f):m2t(x.s)+' – '+m2t(x.f)+(x.f>1440?' <small>(+1)</small>':'');
   const ex=x.st=='now'?'Sale en '+tdDur(x.left):x.st=='soon'?'Entra en '+tdDur(x.in):x.st=='done'?'Ya salió':x.carry?'Viene de anoche':'';
   const pg=x.st=='now'?Math.min(100,Math.max(0,(nowM-x.s)/(x.f-x.s||1)*100)):null;
   return `<div class="tr ${x.st}${x.st=='done'?' dn':''}">${av(x.e)}<div class="tm">${who(x.e)}<div class="tu"><span class="tg"><i style="background:${esc(col)}"></i>${esc(p.n||'Turno')}</span>${tdDur(x.f-x.s)}</div></div><div class="tt"><b>${tm}</b>${ex?`<span class="es">${ex}</span>`:''}</div>${pg==null?'':`<span class="pg"><i style="width:${pg}%"></i></span>`}</div>`};
  const by=(st,f)=>work.filter(x=>x.st==st).sort(f);
 const sec=(t,a,r)=>a.length?`<h3>${t} <small>(${a.length})</small></h3>${a.map(r).join('')}`:'';
 const all=work.slice().sort((a,b)=>a.s-b.s),nw=by('now',(a,b)=>a.f-b.f),enc=nw.filter(x=>x.e.r=='Encargado').map(x=>x.e.n);
 const hrs=all.filter(x=>!x.carry).reduce((t,x)=>t+x.f-x.s,0);
 const kpi=(v,l)=>`<div><b>${v}</b><small>${l}</small></div>`;
 const prox=live?all.flatMap(x=>[x.st=='soon'?{m:x.s,t:'entra '+x.e.n}:null,x.st!='done'?{m:x.f,t:'sale '+x.e.n}:null]).filter(x=>x&&x.m>nowM).sort((a,b)=>a.m-b.m)[0]:null;
 let body='';
 const sub=fer?'🎉 '+esc(fer):impOf(I.s)?'⭐ '+esc(impOf(I.s)):live?'Resumen en vivo':TDO<0?'Turnos que estaban programados':'Plan del día';
  const fm=o=>I.t.toLocaleDateString('es-MX',o),cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
  const head=`<div class="hh"><div class="hd"><div class="fe"><span class="nu">${I.t.getDate()}</span><div><h2>${cap(fm({weekday:'long'}))}</h2><div class="sub">${cap(fm({month:'long'}))} ${I.t.getFullYear()}</div></div></div>${live?`<div class="clk">${m2t(nowM)}</div>`:''}</div><div class="st"><span>${sub}</span>${L.map(x=>`<em>${secN(x.m)}</em>`).join('')}</div><div class="kp">${live?kpi(nw.length,'En tienda'):''}${kpi(all.filter(x=>!x.carry).length,'Turnos')}${kpi(tdDur(hrs),'Horas')}${kpi(rest.length,'Descansan')}${kpi(aus.length,'Ausentes')}</div></div>`;
 if(prox)body+=`<div class="al" style="border-color:var(--ac)">Próximo cambio: ${m2t(prox.m)}, ${esc(prox.t)} (en ${tdDur(prox.m-nowM)})</div>`;
 if(live&&nw.length)body+=enc.length?`<div class="al" style="border-color:#16a34a">Encargado en turno: ${esc(enc.join(', '))}</div>`:(g?'':'<div class="al">Sin encargado en este momento</div>');
 if(!g&&L.length&&all.length){let end=all[0].f;all.forEach(x=>{if(x.s>end)body+=`<div class="al">Sin cobertura de ${m2t(end)} a ${m2t(x.s)}</div>`;end=Math.max(end,x.f)})}
 if(all.length){
  const lo=Math.floor(all[0].s/60)*60,hi=Math.ceil(Math.max(...all.map(x=>x.f))/60)*60,pc=m=>(m-lo)/(hi-lo||1)*100;
  body+=`<h3>Cobertura del día</h3><div class="gt">${all.map(x=>`<div class="gr"><span>${esc(x.e.n)}</span><div class="gl" title="${m2t(x.s)} – ${m2t(x.f)}"><i style="left:${pc(x.s)}%;width:${pc(x.f)-pc(x.s)}%;background:${esc(x.p.c||'#888')}"></i>${live&&nowM>=lo&&nowM<=hi?`<u style="left:${pc(nowM)}%"></u>`:''}</div></div>`).join('')}<div class="gx">${[0,1,2,3,4].map(i=>`<span>${m2t(Math.round(lo+(hi-lo)*i/4))}</span>`).join('')}</div></div>`;
 }
 if(live)body+=sec('En turno ahora',nw,row)+sec('Todavía entran hoy',by('soon',(a,b)=>a.s-b.s),row)+sec('Ya salieron',by('done',(a,b)=>b.f-a.f),row);
 else body+=sec(TDO<0?'Quién estuvo':'Trabajan este día',all,row);
 body+=sec('Descansan',rest,e=>`<div class="tr off">${av(e)}${who(e)}</div>`)
  +sec('Ausentes',aus,x=>`<div class="tr off">${av(x.e)}${who(x.e)}<span class="es" style="border-left:4px solid ${esc(x.a.c)}">${x.a.i} ${esc(x.a.n)}</span></div>`);
 if(!work.length&&!aus.length&&!rest.length)body=`<div class="card"><p>Todavía no hay horario cargado para esta semana.</p></div>`;
 const ev=[...new Map([tdWeek(I.w),...L].flatMap(x=>(x&&x.ev[I.d])||[]).map(x=>[JSON.stringify(x),x])).values()],vs=can('vs')&&Array.isArray(S.vis)?S.vis.filter(v=>v.d&&v.d[I.d]):[];
 if(ev.length||vs.length)body+=`<h3>📌 Eventos y visitas</h3><div class="card">${ev.map(x=>`<div>📌 ${esc(evT(x))}</div>`).join('')}${vs.map(v=>`<div>${esc(v.e||'📦')} ${esc(v.n)}${v.t?' · '+esc(v.t):''}${v.w=='noche'?' 🌙':''}</div>`).join('')}</div>`;
 const cums=[...new Set([...cumDe(I.s),...L.filter(x=>x.m!=MODE).flatMap(x=>tdEmps(x).filter(e=>e.cum&&cumEn(e.cum,+I.s.slice(0,4))==I.s).map(e=>e.n))])];
  return `<div class="hoy">${L.some(x=>x.draft)?'<div class="note" style="border-left-color:#d97706;background:#fef3c7;color:#78350f"><span><b>🧪 HORARIO DE PRUEBA</b> · Todavía no es el oficial.</span></div>':''}${head}${tarHoy(I,L)}${tdDias()}${nav}${cums.length?`<div class="cum">🎂 Cumpleaños: <b>${esc(cums.join(', '))}</b></div>`:''}${body}${tdBuscar()}${live?`<details class="mas"><summary class="b out">Ver hoy y mañana en lista</summary>${tdQuick()}</details>`:''}</div>`}
/* reloj en vivo: revisa cada segundo y redibuja al cambiar el minuto o al volver a la app */
let TMIN='';
function tdTick(force){if(S.tab!='t'||document.hidden||(document.activeElement&&document.activeElement.id=='tdf'))return;const k=iso(new Date())+' '+new Date().getHours()+':'+new Date().getMinutes();if(!force&&k==TMIN)return;const m=$('#m');if(!m)return;TMIN=k;const o=!!m.querySelector('.hoy details.mas[open]');m.innerHTML=viewT();if(o){const d=m.querySelector('.hoy details.mas');if(d)d.open=true}}
