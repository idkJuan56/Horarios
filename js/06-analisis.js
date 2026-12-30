/* ----- Vistas ----- */
/* ----- Análisis: todo lo medible del horario programado, juntando 5x2 y 4x3 ----- */
let ANW=4,ANCSV=[],ANT=false;/* ANT = tablas detalladas abiertas */
const ANTIPOS=['Mañana','Tarde','Noche'];
const anPct=(v,t)=>t?Math.round(v/t*100):0;
const anCard=(t,body,nota)=>`<section class="card an-c"><h3>${t}</h3>${body}${nota?`<small>${nota}</small>`:''}</section>`;
const anLeg=()=>`<div class="an-leg">${ANTIPOS.map((t,i)=>`<span><i class="an-s${i}"></i>${t}</span>`).join('')}</div>`;
/* barras horizontales: [nombre, valor, texto, segmentos opcionales por tipo] */
const anHBars=rows=>{const m=Math.max(0,...rows.map(r=>r[1]));return rows.length?rows.map(([n,v,txt,seg])=>`<div class="an-h"><span class="an-n">${n}</span><span class="an-t"><span style="width:${m?v/m*100:0}%">${seg?seg.map((x,i)=>x?`<i class="an-s${i}" style="flex:${x}" title="${ANTIPOS[i]}: ${+x.toFixed(1)} h (${anPct(x,v)}%)"></i>`:'').join(''):'<i class="an-s1" style="flex:1"></i>'}</span></span><span class="an-v">${txt}</span></div>`).join(''):'<small>Sin datos en este periodo.</small>'};
/* columnas verticales: [etiqueta, valor, texto] */
const anCols=rows=>{const m=Math.max(0,...rows.map(r=>r[1]));return `<div class="an-cols">${rows.map(([n,v,txt])=>`<div title="${n}: ${txt}"><b>${txt}</b><span><i style="height:${m?v/m*100:0}%"></i></span><small>${n}</small></div>`).join('')}</div>`};
/* dona: valores por tipo de turno */
const anDona=(vals,total)=>{let a=0;const C=2*Math.PI*44,varios=vals.filter(Boolean).length>1;
 const arcs=vals.map((v,i)=>{if(!v)return'';const l=v/total*C,o=a;a+=l;return `<circle class="an-a${i}" r="44" cx="60" cy="60" stroke-dasharray="${Math.max(0,l-(varios?2:0))} ${C}" stroke-dashoffset="${-o}"><title>${ANTIPOS[i]}: ${v} turnos (${anPct(v,total)}%)</title></circle>`}).join('');
 return `<div class="an-dona"><svg viewBox="0 0 120 120" role="img" aria-label="Turnos por tipo"><g transform="rotate(-90 60 60)">${arcs}</g><text x="60" y="60">${total}</text><text x="60" y="76" class="an-sm">turnos</text></svg><ul>${ANTIPOS.map((t,i)=>`<li><i class="an-s${i}"></i>${t}<b>${anPct(vals[i],total)}%</b><small>${vals[i]}</small></li>`).join('')}</ul></div>`};
/* medidor de porcentaje */
const anMeter=(t,p,det)=>`<div class="an-m"><div><span>${t}</span><b>${p}%</b></div><span class="an-t"><span style="width:${p}%"><i class="an-s1" style="flex:1"></i></span></span><small>${det}</small></div>`;
function anCharts(X,n,f,H,Tn){
 const hay=X.E.filter(r=>r.t),hs=hay.map(r=>r.h),mx=Math.max(0,...hs),mn=hs.length?Math.min(...hs):0;
 const cel=X.C.flat().map(v=>v/n),c1=cel.filter(v=>v>=1).length,c2=cel.filter(v=>v>=2).length,aus=X.E.reduce((t,r)=>t+r.a,0),noc=X.T['Noche']||0,finde=X.E.reduce((t,r)=>t+r.sa+r.do,0);
 const med=(gEmp()?'':anMeter('Horas del día con al menos 1 persona',anPct(c1,168),`${c1} de 168 h de la semana`)+anMeter('Horas con 2 o más personas',anPct(c2,168),`${c2} de 168 h`)+anMeter('Equidad de horas',anPct(mn,mx),`Quien menos tiene: ${f(mn/n)} h/sem · quien más: ${f(mx/n)} h/sem`))
  +anMeter('Turnos de noche',anPct(noc,Tn),`${noc} de ${Tn} turnos`)+anMeter('Turnos en sábado o domingo',anPct(finde,Tn),`${finde} de ${Tn} turnos`)+anMeter('Ausencias',anPct(aus,Tn+aus),`${aus} días de ${Tn+aus} (turnos + ausencias)`);
 const sec=Object.entries(X.S2);
 return `<div class="an-g">
 ${anCard('Indicadores en porcentaje',med)}
 ${anCard('Tipo de turno',anDona(ANTIPOS.map(t=>X.T[t]||0),Tn))}
 ${anCard('Horas por persona',anLeg()+anHBars(hay.map(r=>[esc(r.n),r.h,`${f(r.h)} h · ${anPct(r.h,H)}%`,ANTIPOS.map(t=>r.tk[t]||0)])),'El % es la parte de todas las horas del periodo.')}
 ${anCard('Horas por día (promedio semanal)',anCols(X.D.map((d,i)=>[DAYS[i],d.h/n,f(d.h/n)])))}
 ${anCard('Tendencia de horas por semana',anCols(X.W.map((w,i)=>{const a=i&&X.W[i-1].h,c=a?Math.round((w.h-a)/a*100):null;return [rangeLabel(w.w)+(c===null?'':`<em>${c>0?'▲ +':c<0?'▼ ':''}${c}%</em>`),w.h,f(w.h)]})),X.W.length>1?'▲▼ comparado con la semana anterior.':'Elige 4 o 12 semanas para comparar.')}
 ${anCard('Ausencias por motivo',anHBars(Object.entries(X.A).map(([k,v])=>[esc(k),v,`${v} d · ${anPct(v,aus)}%`])))}
 ${sec.length>1?anCard('Horas 5x2 contra 4x3',anHBars(sec.map(([k,v])=>[k,v.h,`${f(v.h)} h · ${anPct(v.h,H)}%`]))):''}
 </div>`}
function anData(){const P={},W=[],D=DAYS.map(()=>({p:0,h:0})),T={},A={},S2={},R={},C=DAYS.map(()=>Array(24).fill(0)),now=monday(iso(new Date()));let ev=0;ANCSV=[['semana','dia','seccion','empleado','tipo','entrada','salida','horas']];
 for(let k=ANW-1;k>=0;k--){const w=addDays(now,-7*k);if(!wkOk(w))continue;const L=tdSrc(w);if(!L.length)continue;const wk={w,h:0,t:0,a:0,p:{}};W.push(wk);
  L.forEach(x=>{ev+=x.ev.reduce((n,a)=>n+((a&&a.length)||0),0);tdEmps(x).forEach(e=>{const id=nmK(e.n),sc=S2[secN(x.m)]=S2[secN(x.m)]||{t:0,h:0,a:0},pu=tdPu(e,x.cfg)||'Sin puesto',ro=R[pu]=R[pu]||{p:new Set(),t:0,h:0};const r=P[id]=P[id]||{n:e.n,h:0,t:0,sa:0,do:0,no:0,a:0,l:[],tk:{}};
   for(let d=0;d<7;d++){const c=(x.sch[e.id]||[])[d],a=(x.aus[e.id]||[])[d],q=c&&x.pre.find(y=>y.k==c.k),au=a||(q&&q.aus&&c.k);
    if(au){const n=(x.pre.find(y=>y.k==au)||{}).n||au;A[n]=(A[n]||0)+1;r.a++;wk.a++;sc.a++;ANCSV.push([w,DAYS[d],secN(x.m),e.n,n,'','',0])}
    if(!c||(q&&q.aus))continue;const h=hrs(c),tipo=c.s>=1140||c.f>1440?'Noche':c.s>=660?'Tarde':'Mañana';
    r.h+=h;r.tk[tipo]=(r.tk[tipo]||0)+h;r.t++;sc.t++;sc.h+=h;ro.p.add(id);ro.t++;ro.h+=h;const fe=ferOf(addDays(w,d));r.fe=(r.fe||0)+(fe?1:0);(r.days=r.days||new Set()).add(-k*7+d);(r.tp=r.tp||[]).push([-k*10080+d*1440+c.s,tipo]);for(let q=0;q<48;q++){const m=q*60+30;if(m>=c.s&&m<c.f)C[(d+(q/24|0))%7][q%24]++}r.sa+=d==5;r.do+=d==6;r.no+=tipo=='Noche';r.l.push([k*-10080+d*1440+c.s,k*-10080+d*1440+c.f]);
    wk.h+=h;wk.t++;wk.p[id]=(wk.p[id]||0)+h;D[d].p++;D[d].h+=h;T[tipo]=(T[tipo]||0)+1;
    ANCSV.push([w,DAYS[d],secN(x.m),e.n,tipo,m2t(c.s),m2t(c.f),h])}})})}
 const E2=Object.entries(P).filter(([,r])=>r.t||r.a).map(([id,r])=>{r.l.sort((a,b)=>a[0]-b[0]);const g=r.l.slice(1).map((x,i)=>(x[0]-r.l[i][1])/60);r.min=g.length?Math.min(...g):null;r.cortos=g.filter(x=>x<12).length;r.ex=W.filter(w=>w.p[id]>48).length;const dd=[...(r.days||[])].sort((a,b)=>a-b);let run=0;r.seg=0;dd.forEach((d,i)=>{run=i&&d==dd[i-1]+1?run+1:1;r.seg=Math.max(r.seg,run)});const tp=(r.tp||[]).sort((a,b)=>a[0]-b[0]);r.rot=tp.filter((x,i)=>i&&x[1]!=tp[i-1][1]).length;r.fin=dd.filter(d=>((d%7)+7)%7==5&&r.days.has(d+1)).length;return r}).sort((a,b)=>b.h-a.h);
 return{W,D,T,A,S2,R,C,E:E2,ev}}
function anCsv(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+ANCSV.map(r=>r.map(v=>'"'+String(v).replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"').join(',')).join('\r\n')],{type:'text/csv'}));a.download='analisis_horarios.csv';a.click()}
function anExtra(X,n,f,tb){const mx=Math.max(1,...X.C.flat())/n;
 const cob=gEmp()?'':`<h3>Cobertura por hora (personas en promedio)</h3><div class="card" style="overflow-x:auto"><table style="width:100%;font-size:11px;text-align:center"><tr><th></th>${[...Array(24).keys()].map(h=>`<th>${h}</th>`).join('')}</tr>${X.C.map((r,i)=>`<tr><th>${DAYS[i]}</th>${r.map(v=>{v/=n;return `<td style="background:${v<1?'#dc262666':v<2?'#d9770655':`rgba(13,148,136,${.2+.6*v/mx})`}">${+v.toFixed(1)}</td>`}).join('')}</tr>`).join('')}</table><small>Rojo: menos de 1 persona (${X.C.flat().filter(v=>v/n<1).length} h por semana). Naranja: entre 1 y 2 (${X.C.flat().filter(v=>v/n>=1&&v/n<2).length} h).</small></div>`;
 if(!isGuest()&&!LOGL&&Date.now()-LOGT>5000)logRefresh().then(()=>{if(S.tab=='n')render()});
 const ch={};(LOGL||[]).forEach(e=>{const k=e.n||'Dispositivo',c=ch[k]=ch[k]||[0,0];c[0]++;c[1]+=e.c||0});
 return cob
 +tb('Rachas, festivos, rotación y equidad',['Nombre','Máx. días seguidos','Festivos','Cambios de tipo de turno','Fines de semana completos','Domingos','Noches'],X.E.map(r=>[esc(r.n),r.seg,r.fe||0,r.rot,r.fin,r.do,r.no]))
 +tb('5x2 contra 4x3',['Sección','Turnos','Horas','Ausencias'],Object.entries(X.S2).map(([k,v])=>[k,v.t,f(v.h),v.a]))
 +tb('Por puesto',['Puesto','Personas','Turnos','Horas'],Object.entries(X.R).map(([k,v])=>[esc(k),v.p.size,v.t,f(v.h)]))
 +(isGuest()?'':tb('Historial de cambios (registros cargados, no depende del periodo)',['Dispositivo','Sesiones','Cambios'],LOGL?Object.entries(ch).map(([k,v])=>[esc(k),...v]):[['Cargando…','','']])+tb('Solicitudes de acceso',['Concepto','Cantidad'],[['Pendientes ahora',REQ.length]]))}
function viewN(){const X=anData(),f=n=>+n.toFixed(1),sum=k=>X.E.reduce((t,r)=>t+r[k],0),H=sum('h'),Tn=sum('t'),n=X.W.length||1,hs=X.E.filter(r=>r.t).map(r=>r.h);
 const kp=l=>`<div class="kp">${l.map(([v,t])=>`<div><b>${v}</b><small>${t}</small></div>`).join('')}</div>`;
 const tb=(t,h,rows)=>`<h3>${t}</h3><div class="card" style="overflow-x:auto"><table style="width:100%;white-space:nowrap"><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(x=>`<td style="text-align:center">${x}</td>`).join('')}</tr>`).join('')}</table></div>`;
 const V=S.vis||[]; return `<div class="hoy"><div class="row np" style="gap:6px">${[1,4,12].map(v=>`<button class="b${ANW==v?' pri':''}" onclick="ANW=${v};render()">${v==1?'Esta semana':v+' semanas'}</button>`).join('')}<button class="b" onclick="anCsv()">⬇ Descargar CSV</button></div>
 <div class="hh"><h2>Análisis</h2><div class="sub">Horario programado · ${X.W.length} semana(s) con datos</div>${kp([[f(H)+' h','Horas'],[Tn,'Turnos'],[X.E.length,'Personas'],[f(Tn?H/Tn:0)+' h','Por turno'],[f(H/n),'Horas/semana'],[sum('a'),'Ausencias'],[sum('cortos'),'Descansos &lt;12 h'],[hs.length?f(Math.max(...hs)-Math.min(...hs))+' h':'0 h','Brecha de horas']])}</div>
 ${anCharts(X,n,f,H,Tn)}
 <details class="an-det"${ANT?' open':''} ontoggle="ANT=this.open"><summary>Ver tablas detalladas</summary>
 ${tb('Por persona',['Nombre','Horas','% del total','Turnos','h/semana','Sáb','Dom','Noches','Ausencias','Descanso mín.','Descansos &lt;12 h','Semanas &gt;48 h'],X.E.map(r=>[esc(r.n),f(r.h),f(H?r.h/H*100:0)+'%',r.t,f(r.h/n),r.sa,r.do,r.no,r.a,r.min==null?'–':f(r.min)+' h',r.cortos,r.ex]))}
 ${tb('Por día (promedio semanal)',['Día','Turnos','Horas'],X.D.map((d,i)=>[DAYS[i],f(d.p/n),f(d.h/n)]))}
 ${tb('Tendencia semanal',['Semana','Turnos','Horas','Ausencias'],X.W.map(w=>[rangeLabel(w.w),w.t,f(w.h),w.a]))}
 ${tb('Tipo de turno',['Tipo','Turnos','%'],Object.entries(X.T).map(([k,v])=>[k,v,f(v/Tn*100)+'%']))}
 ${tb('Ausencias por motivo',['Motivo','Días'],Object.entries(X.A).map(([k,v])=>[esc(k),v]))}
 ${tb('Eventos y visitas',['Concepto','Cantidad'],[['Eventos en el periodo',X.ev],...(can('vs')?[['Proveedores o visitas registrados',V.length],['Visitas por semana',V.reduce((t,v)=>t+v.d.filter(Boolean).length,0)]]:[])])}</details>
 ${anExtra(X,n,f,tb)}</div>`}
function render(){if((S.tab=='c'&&!can('cf'))||(S.tab=='v'&&!can('vs')))S.tab='h';document.body.classList.toggle('ro',isGuest()&&!canCell());const t2=$('#t2'),t3=$('#t3');{const sw=$('#sw52');if(sw&&sw.parentNode)sw.parentNode.style.display=isGuest()||S.tab=='t'||S.tab=='v'||S.tab=='n'?'none':''}if(t2)t2.style.display=can('cf')?'':'none';if(t3)t3.style.display=can('vs')?'':'none';ensureAus();visEnsure();document.body.classList.toggle('dk',S.dk);$('#ttl').textContent=S.store+(S.tab=='n'?' | Análisis':S.tab=='t'?' | Hoy':S.tab=='v'?' | Visitas':' | Horarios'+(MODE=='43'?' · 4x3':''));document.body.classList.toggle('th',S.tab=='t'||S.tab=='v'||S.tab=='n');$('#t6').className=S.tab=='n'?'on':'';document.body.classList.toggle('m43',MODE=='43');$('#sw52').className=MODE=='52'?'on':'';$('#sw43').className=MODE=='43'?'on':'';$('#t1').className=S.tab=='h'?'on':'';$('#t2').className=S.tab=='c'?'on':'';$('#t3').className=S.tab=='v'?'on':'';$('#t4').className=S.tab=='a'?'on':'';$('#t5').className=S.tab=='t'?'on':'';
 const sc=$('#hw .hs'),pos=sc&&[sc.scrollLeft,sc.scrollTop];document.body.style.overflow=FS&&S.tab=='h'?'hidden':'';
 $('#m').innerHTML=S.tab=='n'?viewN():S.tab=='t'?viewT():S.tab=='h'?viewH():S.tab=='v'?viewV():S.tab=='a'?viewA():viewC();if(S.tab=='h'){ferMark();hoyMark()}if(S.tab=='a'&&ATB=='h'&&!LOGL&&Date.now()-LOGT>5000)logRefresh();if(isGuest()&&S.tab=='h')chgMark();const sn=$('#hw .hs');if(pos&&sn){sn.scrollLeft=pos[0];sn.scrollTop=pos[1]}tarBurbuja();seenTrack();if(document.getElementById('viz'))vizRefresh()}

