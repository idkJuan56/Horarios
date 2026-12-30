/* ===== En vivo: Firebase avisa por una conexión abierta (SSE) en cuanto algo cambia; el sondeo cada 10 s queda de respaldo ===== */
let LSEEN={},ES=null,ES2=null,ES3=null,liveT=null,LIVE0=Date.now();
function liveKick(){clearTimeout(liveT);liveT=setTimeout(()=>{if(cBusy||cSaveT){liveKick();return}cloudPoll(true)},400)}
/* eco: el aviso en vivo de algo que este mismo dispositivo acaba de guardar (o el estado inicial idéntico) no necesita volver a descargar todo */
function isEcho(ev){try{const m=JSON.parse(ev.data),p=String(m.path||''),d=m.data,wk=p.match(/^\/weeks\/([^\/]+)(\/json)?$/);
 if(p=='/'){if(!d)return false;if(d.app&&d.app.main&&d.app.main.json!==lastMain)return false;if(!d.app&&lastMain)return false;const w=d.weeks||{};const a=Object.keys(w),b=Object.keys(lastWk);if(a.length!=b.length)return false;return a.every(k=>w[k]&&w[k].json===lastWk[k])}
 if(p.startsWith('/app/tareas')){tarPull();return true}
 if(p=='/app/main')return !!d&&d.json===lastMain;if(p=='/app/main/json')return d===lastMain;
 if(wk)return wk[2]?d===lastWk[wk[1]]:(d==null?!(wk[1] in lastWk):d.json===lastWk[wk[1]]);
 }catch(e){}return false}
function liveStart(base,cfg){if(typeof EventSource=='undefined')return;
 try{if(ES)ES.close();if(ES2)ES2.close();
  ES=new EventSource(base+'.json');sseCount(ES);['put','patch'].forEach(t=>ES.addEventListener(t,ev=>{if(!isEcho(ev))liveKick()}));
  ES2=new EventSource(devBase(cfg)+(cfg.inv?'/'+cfg.inv:'')+'.json');sseCount(ES2);['put','patch'].forEach(t=>ES2.addEventListener(t,()=>{devPing();if(S.tab=='a'&&!document.hidden)accRefresh()}));
  if(ES3){ES3.close();ES3=null}
  if(!cfg.inv){ES3=new EventSource(logBase(cfg)+'.json');sseCount(ES3);ES3.addEventListener('put',ev=>{try{const m=JSON.parse(ev.data);if(!m||!m.data||String(m.path).split('/').length!=2)return;const e=m.data,key=String(m.path).slice(1);if(!e||typeof e!='object'||!e.d||e.d==cfg.id||e.t<LIVE0)return;const f=(ACC.list||[]).find(x=>x[0]==e.d),xs=e.x||[],seen=LSEEN[key]||0;LSEEN[key]=xs.length;xs.slice(seen,seen+4).forEach(l=>logToast((f?f[1].n:e.n||'Dispositivo')+' · '+WKL(e.w)+': '+l));if(S.tab=='a')logRefresh()}catch(_){}})}
 }catch(e){}}
/* Descargas: en la página publicada se usa la capacidad «downloads»; fuera de ella, la descarga normal. */
async function saveFile(name,data,type){try{if(typeof claude!=='undefined'){const d=await claude.use('downloads');if(d){await d.save({filename:name,data});return}}}catch(e){if(e&&e.code=='declined')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
/* Captura del horario como imagen PNG (solo tabla: empleados, días y totales; sin eventos ni cobertura). Se dibuja en un canvas, sin librerías, y funciona sin internet. En el celular abre «Compartir/Guardar»; en la PC descarga el archivo. */
const CAPK='oxxo_foto',CAPOP=[['fest','🎉 Días festivos',1],['imp','⭐ Fechas importantes',1],['cum','🎂 Cumpleaños',1],['ev','📌 Eventos',1],['vis','📍 Visitas',0],['fijo','Marca 📌 en turnos y descansos fijos',1],['hrs','Horas de cada turno',1],['tot','Columnas de días y horas',1]];
const capOps=()=>{let g={};try{g=JSON.parse(localStorage.getItem(CAPK)||'{}')}catch(e){}return Object.fromEntries(CAPOP.map(([k,,d])=>[k,k in g?g[k]:d]))};
const capList=()=>CAPOP.filter(([k])=>k!='vis'||can('vs'));
function capHorario(){if(!can('sh'))return;const o=capOps();
 $('#md').innerHTML=`<div class="mb" onclick="if(event.target===this)cl()"><div class="mc"><h3>📷 ¿Qué quieres mostrar?</h3>${capList().map(([k,t])=>`<label class="row"><input type="checkbox" id="cap_${k}" ${o[k]?'checked':''}> ${t}</label>`).join('')}<div class="row"><button class="b pri" onclick="capGo()">Crear foto</button><button class="b" onclick="cl()">Cancelar</button></div></div></div>`}
function capGo(){const o=capOps();capList().forEach(([k])=>o[k]=$('#cap_'+k).checked?1:0);try{localStorage.setItem(CAPK,JSON.stringify(o))}catch(e){}if(!can('vs'))o.vis=0;cl();capDibuja(o)}
function capDibuja(o){
 const E=S.emp,W=2,pad=16,nw=180,dw=128,sw=o.tot?54:0,hw=o.tot?64:0,rh=68,top=56,F='system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
 const tags=DAYS.map((_,i)=>{const s=addDays(S.week,i),t=[];if(o.fest&&feriado(i))t.push(['🎉 '+feriado(i),'#e30613']);if(o.imp&&impOf(s))t.push(['⭐ '+impOf(s),'#0f766e']);if(o.cum)cumDe(s).forEach(n=>t.push(['🎂 '+n,'#db2777']));return t});
 const hh=54+Math.max(0,...tags.map(t=>t.length))*20;
 const vis=DAYS.map((_,d)=>o.vis?visDay(d).map(v=>[v.e+' '+v.n+(v.t?' '+v.t:''),v.c+'33']):[]),ev=DAYS.map((_,d)=>o.ev?evs(d).map(v=>[evT(v),'#fde68a']):[]);
 const alto=L=>{const m=Math.max(0,...L.map(a=>a.length));return m?m*22+10:0},vH=alto(vis),eH=alto(ev),y0=top+hh+vH+eH,hT=y0+rh*E.length+66,wT=pad*2+nw+dw*7+sw+hw;
 const cv=document.createElement('canvas');cv.width=wT*W;cv.height=hT*W;const x=cv.getContext('2d');x.scale(W,W);x.textBaseline='middle';
 const fit=(t,m)=>{if(x.measureText(t).width<=m)return t;while(t.length>1&&x.measureText(t+'…').width>m)t=t.slice(0,-1);return t+'…'};
 const tx=(t,a,b,font,col,al='center',m=0)=>{x.font=font;x.fillStyle=col;x.textAlign=al;x.fillText(m?fit(t,m):t,a,b)};
 const box=(a,b,w,h,col,r=6)=>{x.fillStyle=col;x.beginPath();x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h);x.fill()};
 const suave=(c,p)=>{const n=parseInt((c.length==4?c.replace(/[0-9a-f]/gi,'$&$&'):c).slice(1),16);return `rgb(${[n>>16,n>>8&255,n&255].map(v=>Math.round(255-(255-v)*p))})`};
 const dft=isDraft(),BC=dft?'#d97706':MODE=='43'?'#5b21b6':'#c8102e',stamp=new Date().toLocaleString('es-MX',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
 x.fillStyle='#fff';x.fillRect(0,0,wT,hT);x.fillStyle=BC;x.fillRect(0,0,wT,4);
 tx((S.store||'Horarios')+' · '+(MODE=='43'?'4x3':'5x2'),pad,23,'800 20px '+F,'#1a1d27','left');tx(weekLabel(),pad,43,'14px '+F,'#667085','left');
 const cx=[pad];[nw,...Array(7).fill(dw),sw,hw].forEach(w=>cx.push(cx[cx.length-1]+w));
 x.fillStyle='#f6f7f9';x.fillRect(pad,top,wT-pad*2,hh);tx('Empleado',pad+nw/2,top+27,'700 14px '+F,'#1a1d27');
 DAYS.forEach((d,i)=>{const m=cx[i+1]+dw/2;tx(d,m,top+17,'700 15px '+F,'#1a1d27');tx(dateStr(i),m,top+37,'12px '+F,'#667085');tags[i].forEach(([t,c],k)=>{box(cx[i+1]+5,top+50+k*20,dw-10,17,c,8);tx(t,m,top+59+k*20,'700 10px '+F,'#fff','center',dw-18)})});
 if(o.tot){tx('Días',cx[8]+sw/2,top+27,'700 13px '+F,'#1a1d27');tx('Horas',cx[9]+hw/2,top+27,'700 13px '+F,'#1a1d27')}
 const fila=(L,y,t)=>{tx(t,pad+12,y+18,'700 13px '+F,'#1a1d27','left');L.forEach((a,d)=>a.forEach(([s,c],k)=>{box(cx[d+1]+4,y+6+k*22,dw-8,19,c);tx(s,cx[d+1]+10,y+16+k*22,'700 11px '+F,'#1a1d27','left',dw-20)}))};
 if(vH)fila(vis,top+hh,'📍 Visitas');if(eH)fila(ev,top+hh+vH,'📌 Eventos');
 E.forEach((e,r)=>{const y=y0+r*rh,s=stat(e);
  box(pad+8,y+18,32,32,e.c,16);tx(String(e.n).split(/\s+/).filter(Boolean).slice(0,2).map(a=>a[0]).join('').toUpperCase(),pad+24,y+35,'700 12px '+F,ink(e.c));
  tx(e.n,pad+48,y+25,'700 14px '+F,'#1a1d27','left',nw-54);tx(puName(e)+(e.r!='Auxiliar'?esq(e):''),pad+48,y+44,'11px '+F,'#667085','left',nw-54);
  DAYS.forEach((_,d)=>{const c=cell(e.id,d),px=cx[d+1],m=px+dw/2,au=ausOf(e.id,d);
   if(c){const p=P(c.k),col=p?p.c:'#888888';box(px+4,y+4,dw-8,rh-8,suave(col,.18));box(px+7,y+9,4,rh-18,col,2);
    tx((o.fijo&&c.fx?'📌 ':'')+(p?p.n:c.n||'Turno'),px+17,y+(o.hrs?18:23),'600 11px '+F,'#667085','left',dw-24);tx(m2t(c.s)+'–'+m2t(c.f),px+17,y+(o.hrs?35:44),'700 15px '+F,'#1a1d27','left',dw-22);
    if(o.hrs)tx(hrs(c).toFixed(1)+' h',px+17,y+52,'11px '+F,'#1a1d27','left')}
   else if(au){const a=ausT(au);box(px+4,y+4,dw-8,rh-8,suave(a.c,.3));tx(a.i+' '+a.n,m,y+rh/2,'700 12px '+F,'#1a1d27','center',dw-14)}
   else tx((o.fijo&&isFr(e.id,d)?'📌 ':'')+'Descanso',m,y+rh/2,'12px '+F,'#98a2b3')});
  if(o.tot){tx(String(s.d),cx[8]+sw/2,y+rh/2,'700 15px '+F,'#1a1d27');tx(s.h.toFixed(1),cx[9]+hw/2,y+rh/2,'700 15px '+F,'#1a1d27')}});
 x.fillStyle='#e4e7ec';[top,top+hh,...(vH?[top+hh+vH]:[]),...E.map((_,r)=>y0+r*rh),y0+E.length*rh].forEach(y=>x.fillRect(pad,y,wT-pad*2,1));
 [...new Set(cx)].forEach(c=>x.fillRect(c,top,1,y0+E.length*rh-top));
 tx('Capturado el '+stamp+(dft?' · PRUEBA, NO OFICIAL':''),pad,hT-20,'11px '+F,dft?'#b45309':'#667085','left');
 if(dft){x.save();x.translate(wT/2,hT/2);x.rotate(-.35);tx('PRUEBA · NO OFICIAL',0,0,'800 80px '+F,'rgba(217,119,6,.2)');x.restore()}
 const nm='horarios-'+S.week+'-'+(MODE=='43'?'4x3':'5x2')+(dft?'-PRUEBA':'')+'.png';
 cv.toBlob(async b=>{const f=new File([b],nm,{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:nm});return}catch(er){if(er&&er.name=='AbortError')return}}
  saveFile(nm,b,'image/png')},'image/png')}
function dl(n,t,ty='text/csv'){saveFile(n,new Blob([ty=='text/csv'?'\ufeff'+t:t],{type:ty}),ty)}
function csv(){const r=[['Empleado','Puesto',...DAYS,'Días','Horas']];S.emp.forEach(e=>{const s=stat(e);r.push([e.n,e.r,...DAYS.map((_,d)=>{const c=cell(e.id,d);return c?m2t(c.s)+'-'+m2t(c.f):ausOf(e.id,d)?ausT(ausOf(e.id,d)).n:'Descanso'}),s.d,s.h.toFixed(1)])});r.push(['Eventos','',...DAYS.map((_,d)=>evs(d).map(x=>[x.t,x.h,x.n].filter(Boolean).join(' - ')).join(' | ')),'','']);
 dl('horario-oxxo-'+S.week+'.csv',r.map(x=>x.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n'))}
function imp(i){const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{S=Object.assign(DEF(),JSON.parse(r.result));S.cfg=Object.assign(DEF().cfg,S.cfg);S.prev=S.prev||{};S.prevSch=S.prevSch||{};S.weeks=S.weeks||{};init();save();render()}catch(e){alert('Archivo inválido')}};r.readAsText(f)}
