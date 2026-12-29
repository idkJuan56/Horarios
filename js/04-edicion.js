/* ----- Deshacer / rehacer (solo la semana abierta: turnos, descansos fijos, ausencias y eventos) ----- */
const snapData=()=>JSON.stringify({sch:S.sch,rest:S.rest||{},ev:S.ev,aus:S.aus||{},prev:S.prevAuto?null:S.prevSch});
function snap(){UNDO.push(snapData());if(UNDO.length>40)UNDO.shift();REDO=[]}
function snapLoad(j){const o=JSON.parse(j);S.sch=o.sch;S.rest=o.rest;S.ev=o.ev;S.aus=o.aus;if(o.prev&&!S.prevAuto){S.prevSch=o.prev;S.prev=calcPrev(S.prevSch)}S.msg=''}
function undo(){if(!can('ed'))return;if(!UNDO.length)return;REDO.push(snapData());snapLoad(UNDO.pop());save();render()}
function redo(){if(!can('ed'))return;if(!REDO.length)return;UNDO.push(snapData());snapLoad(REDO.pop());save();render()}
const setCell=(e,d,v)=>{(S[TG][e]=S[TG][e]||Array(7).fill(null))[d]=v;if(TG=='prevSch')S.prev=calcPrev(S.prevSch);else S.msg='';save()};
function calcPrev(sch){const pv={};S.emp.forEach(e=>{let b=null;(sch[e.id]||[]).forEach((c,d)=>{if(!c)return;const end=d*1440+c.f;if(!b||end>b.end)b={end,k:c.k}});if(b)pv[e.id]={e:b.end-10080,n:NK.includes(b.k),sun:((sch[e.id]||[])[6]||{}).k||''}});return pv}
const hrs=c=>c?(c.f-c.s)/60:0;
const DEFV={M:{f:[-1,1]},T:{s:[-1,1]},R:{s:[-1,1],f:[0,2]}};
const vv=(k,e)=>{const a=(((S.cfg.var||{})[k]||{})[e])||DEFV[k][e];return[Math.min(a[0],a[1]),Math.max(a[0],a[1])]};
/* opciones de horario que el generador puede probar para un turno (la primera es siempre la hora configurada).
   M: cambia la salida · T: cambia la entrada (sale fija) · R: entrada y salida · N, NS, D y turnos propios no se mueven */
function varOpts(k){const p=P(k),base=[[p.s,p.f]];if(!p||MODE=='43'||S.cfg.flex===false||!['M','T','R'].includes(k))return base;
 const rg=(a,b)=>{const o=[];for(let x=a;x<=b;x++)if(x!=0)o.push(x);return o.sort((x,y)=>Math.abs(x)-Math.abs(y))};
 const S0=k=='R'?[0,...rg(...vv('R','s'))]:k=='T'?[0,...rg(...vv('T','s'))]:[0],F0=k=='R'?[0,...rg(...vv('R','f'))]:k=='M'?[0,...rg(...vv('M','f'))]:[0];
 const o=[];S0.forEach(a=>F0.forEach(b=>{const s=p.s+a*60,f=p.f+b*60;if(!(a==0&&b==0)&&f>s)o.push([s,f])}));return base.concat(o)}
const isN=k=>NK.includes(k);/* turno de noche: noche tras noche no exige el descanso especial de después de noche */
/* esquema por colaborador: 5x2 (default) o 6x1; en 6x1 el máximo semanal sube al tope configurado (S.cfg.max6) */
const INT=()=>MODE!='43';/* ¿se usa intermedio? (en 4x3 no) */
const esq=e=>MODE!='43'&&e.dias==6?' · 6x1':'';
const lim=e=>MODE=='43'?{d:4,min:S.cfg.min,max:S.cfg.max}:e.dias==6?{d:6,min:S.cfg.min,max:S.cfg.max6??46}:{d:5,min:S.cfg.min,max:S.cfg.max};
const hasPrevH=()=>can('pv')&&hasSch(S.prevSch);
const statP=e=>{const a=S.prevSch[e.id]||[];return{d:a.filter(Boolean).length,h:a.reduce((t,c)=>t+hrs(c),0)}};
/* comparativa con la semana anterior: horas de la semana pasada y diferencia contra la actual (solo si hay semana anterior cargada) */
const cmpCols=e=>{if(!hasPrevH())return'';const p=statP(e).h,n=stat(e).h,df=n-p,big=Math.abs(df)>=4;
 return `<td title="Semana anterior: ${p.toFixed(1)} h · ${statP(e).d} días">${p.toFixed(1)}</td><td class="${big?'wn':'rest'}" title="Esta semana menos la anterior">${df>0?'+':''}${df.toFixed(1)}</td>`};
const stat=e=>{const a=S.sch[e.id]||[];return{d:a.filter(Boolean).length,h:a.reduce((t,c)=>t+hrs(c),0)}};
let FS=false;function hwFsTog(){FS=!FS;render()}
async function modeSet(m){if(isGuest())return;if(m==MODE){if(S.tab=='t'||S.tab=='v')tab('h');return}if(S.tab=='t'||S.tab=='v')S.tab='h';if(lsT)lsNow();clearTimeout(cSaveT);cSaveT=null;
 if(CLOUD){try{await cloudFlush();while(cBusy)await new Promise(r=>setTimeout(r,80))}catch(e){}}
 try{const c=cfgGet();if(c&&!c.inv&&DDB){const r=await DDB.collection('').get(),ps=[];r.forEach(x=>{const d=x.data();if(d&&d.inv)ps.push(DDB.doc(x.id+'/sec').set(m).catch(()=>{}))});await Promise.all(ps)}}catch(e){}
 try{localStorage.setItem(MK,m);localStorage.setItem('oxxo_week_sw',S.auto?'':S.week);localStorage.setItem('oxxo_tab_sw',S.tab)}catch(e){}location.reload()}
function tab(t){if((t=='c'&&!can('cf'))||(t=='v'&&!can('vs')))t='h';if(t=='t')TDO=0;S.tab=t;save();render()}
