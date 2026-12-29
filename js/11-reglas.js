/* ----- Reglas editables (por modo, en S.cfg.rl). k=[] cualquier turno, d=[] cualquier día ----- */
let RLOFF=false,RLSOFT=true,RLE=null;
function RL(){const R=S.cfg.rl||(S.cfg.rl={encM:true,encD:true,encN:false,list:[]});
 R.list=R.list.map(r=>r.on!==undefined?r:{t:'max',w:r.w,k:r.t=='off'?[]:[r.k],d:r.d>=0?[r.d]:[],n:r.t=='max'?r.n:0,on:true,hard:true});return R}
const RLSH=()=>[['M','Mañana'],['T','Tarde'],['N','Noche']].concat(MODE=='43'?[]:[['R','Intermedio'],['D','Domingo 12 h']]);
const rlG=k=>k=='DV'?'T':k=='NS'||k=='FN'?'N':k;
const rlAct=()=>RLOFF?[]:RL().list.filter(r=>r.on&&(r.hard||RLSOFT));
const rlFor=(r,e)=>r.w=='*'||r.w==e.id||r.w=='r:'+e.r;
const rlD=(r,d)=>!r.d.length||r.d.includes(d),rlK=(a,k)=>!a.length||a.includes(rlG(k));
const rlOff=(e,d)=>rlAct().some(r=>(r.t=='max'||r.t=='eq')&&r.n==0&&!r.k.length&&rlD(r,d)&&rlFor(r,e));
function rlBlock(e,d,k,flat,res,n,i,main){return rlAct().some(r=>{
 const has=(p,x,ks)=>flat.some((s,j)=>s.d==x&&rlK(ks,s.k)&&(s.fixed===p||(j<n&&res[j]===p)));
 if(r.t=='sep'){const o=e.id==r.w?r.b:e.id==r.b?r.w:null;return o!=null&&rlD(r,d)&&has(main.findIndex(x=>x.id==o),d,[])}
 if(!rlFor(r,e))return false;
 if(r.t=='max'||r.t=='eq'){if(!rlD(r,d)||!rlK(r.k,k))return false;let c=0;for(let j=0;j<n;j++)if(res[j]===i&&rlD(r,flat[j].d)&&rlK(r.k,flat[j].k))c++;return c>=r.n}
 if(r.t=='cons'){if(!rlK(r.k,k))return false;let c=0;for(let x=d-1;x>=0&&has(i,x,r.k);x--)c++;return c>=r.n}
 if(r.t=='seq')return(rlK(r.k2,k)&&d>0&&has(i,d-1,r.k))||(rlK(r.k,k)&&d<6&&has(i,d+1,r.k2));
 return false})}
function rlEnd(main,flat,res){return rlAct().every(r=>{
 if(r.t=='min'||r.t=='eq')return main.every((e,i)=>!rlFor(r,e)||flat.filter((s,j)=>res[j]===i&&rlD(r,s.d)&&rlK(r.k,s.k)).length>=r.n);
 if(r.t=='nor'){const p=[r.w,r.b].map(id=>main.findIndex(x=>x.id==id));if(p.some(x=>x<0))return true;return[0,1,2,3,4,5,6].every(d=>!rlD(r,d)||flat.some((s,j)=>s.d==d&&p.includes(res[j])))}
 return true})}
/* descarta repartos de descansos que de entrada ya rompen una regla */
function rlCombo(main,R){return rlAct().every(r=>{const off=id=>{const i=main.findIndex(x=>x.id==id);return i<0?null:R[i]};
 if(r.t=='nor'||r.t=='sep'){const a=off(r.w),b=off(r.b);if(!a||!b)return true;return[0,1,2,3,4,5,6].every(d=>!rlD(r,d)||(r.t=='nor'?!(a.includes(d)&&b.includes(d)):a.includes(d)||b.includes(d)))}
 if(r.t=='min'||r.t=='max'||r.t=='eq')return main.every((e,i)=>{if(!rlFor(r,e))return true;const w=[0,1,2,3,4,5,6].filter(d=>rlD(r,d)&&!R[i].includes(d)).length;
  return(r.t=='max'||w>=r.n)&&(r.k.length||r.t=='min'||w<=r.n)});
 return true})}
/* ----- Interfaz de reglas ----- */
const RLT=[['max','como máximo'],['min','como mínimo'],['eq','exactamente'],['cons','no más de N días seguidos'],['seq','no pasar de un turno a otro al día siguiente'],['sep','no trabajan el mismo día que otra persona'],['nor','no descansan el mismo día que otra persona']];
const rlName=w=>w=='*'?'Todos':w.startsWith('r:')?'Todo '+w.slice(2):(S.emp.find(x=>x.id==w)||{n:'(eliminado)'}).n;
function rlText(r){const sh=a=>a&&a.length?a.map(k=>(RLSH().find(x=>x[0]==k)||[,k])[1]).join(' o '):'cualquier turno',ds=r.d.length?' ('+r.d.map(d=>DAYS[d]).join(', ')+')':'',w=rlName(r.w);
 if(r.t=='sep')return`${w} y ${rlName(r.b)} no trabajan el mismo día${ds}`;
 if(r.t=='nor')return`${w} y ${rlName(r.b)} no descansan el mismo día${ds}`;
 if(r.t=='seq')return`${w}: después de ${sh(r.k)}, al día siguiente no ${sh(r.k2)}`;
 if(r.t=='cons')return`${w}: no más de ${r.n} días seguidos de ${sh(r.k)}`;
 if(r.t=='max'&&r.n==0&&!r.k.length&&r.d.length)return`${w} descansa${ds}`;
 if(r.n==0&&r.t!='min')return`${w} nunca hace ${sh(r.k)}${ds}`;
 return`${w}: ${{max:'máximo',min:'mínimo',eq:'exactamente'}[r.t]} ${r.n} de ${sh(r.k)} por semana${ds}`}
function rlSet(k,v){if(!can('cf'))return;RL()[k]=v;save();render()}
function rlDel(x){if(!can('cf'))return;ask('¿Quitar la regla «'+rlText(RL().list[x])+'»?',()=>{RL().list.splice(x,1);save();render()},'Quitar',true)}
function rlTog(x,k){if(!can('cf'))return;const r=RL().list[x];r[k]=!r[k];save();render()}
function rlEdit(x){if(!can('cf'))return;const p=S.emp.filter(e=>e.r!='Auxiliar');
 RLE={x,r:x<0?{t:'max',w:p[0]?p[0].id:'*',b:(p[1]||{}).id,k:[],k2:['M'],d:[],n:2,on:true,hard:true}:JSON.parse(JSON.stringify(RL().list[x]))};rlForm()}
function rlVal(k,v){const r=RLE.r;r[k]=v;if(k=='t'&&(v=='sep'||v=='nor')&&!S.emp.some(e=>e.id==r.w))r.w=(S.emp.find(e=>e.r!='Auxiliar')||{}).id;rlForm()}
function rlChip(k,v){const a=RLE.r[k]||(RLE.r[k]=[]),i=a.indexOf(v);i<0?a.push(v):a.splice(i,1);rlForm()}
function rlForm(){const r=RLE.r,pair=r.t=='sep'||r.t=='nor',ppl=S.emp.filter(e=>e.r!='Auxiliar').map(e=>[e.id,e.n]);
 const sel=(k,opts)=>`<select onchange="rlVal('${k}',this.value)">${opts.map(([v,n])=>`<option value="${esc(v)}"${r[k]==v?' selected':''}>${esc(n)}</option>`).join('')}</select>`;
 const chips=(k,opts)=>`<div class="rl-chips">${opts.map(([v,n])=>{const on=(r[k]||[]).includes(v);return`<button class="${on?'on':''}" aria-pressed="${on}" onclick="rlChip('${k}',${typeof v=='number'?v:`'${v}'`})">${n}</button>`}).join('')}</div>`;
 const fl=(t,b)=>`<div class="rl-fl"><small>${t}</small>${b}</div>`;
 $('#md').innerHTML=`<div class="mb"><div class="mc rl-m"><h3>${RLE.x<0?'Nueva regla':'Editar regla'}</h3>
 ${fl('Quién',sel('w',pair?ppl:[['*','Todos'],['r:Encargado','Todo Encargado'],['r:Ayudante','Todo Ayudante'],...ppl]))}
 ${fl('Condición',sel('t',RLT))}
 ${pair?fl('La otra persona',sel('b',ppl)):''}
 ${['max','min','eq','cons'].includes(r.t)?fl('Cuántos (N)',`<input type="number" min="0" max="7" value="${r.n}" onchange="rlVal('n',Math.max(0,Math.min(7,Math.round(+this.value||0))))">`):''}
 ${pair?'':fl(r.t=='seq'?'Después de este turno':'Turnos (ninguno marcado = cualquiera)',chips('k',RLSH()))}
 ${r.t=='seq'?fl('No puede seguir',chips('k2',RLSH())):''}
 ${['cons','seq'].includes(r.t)?'':fl('Días (ninguno marcado = todos)',chips('d',DAYS.map((x,i)=>[i,x])))}
 ${fl('Importancia',sel('hard',[[true,'Obligatoria: siempre se cumple'],[false,'Preferida: se ignora si no hay solución']]))}
 <div class="rl-pre">${esc(rlText(r))}</div>
 <div class="row"><button class="b" onclick="rlSave()">Guardar regla</button><button class="b g" onclick="cl()">Cancelar</button></div></div></div>`}
function rlSave(){const r=RLE.r;r.hard=String(r.hard)=='true';
 if((r.t=='sep'||r.t=='nor')&&(!r.b||r.b==r.w))return alert('Elige dos personas distintas.');
 if(r.t=='seq'&&(!r.k.length||!(r.k2||[]).length))return alert('Marca el turno de antes y el que no puede seguir.');
 if(r.t=='cons'&&r.n<1)return alert('N debe ser 1 o más.');
 const L=RL().list;RLE.x<0?L.push(r):L[RLE.x]=r;cl();save();render()}
/* ----- Biblioteca de reglas con buscador ----- */
let BIB={q:'',c:'Todas',n:30,l:[]};
const BIBC=['Todas','Noches','Turnos','Días libres','Seguidos','Parejas'];
const bibN=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function bibLista(){const L=[],sh=RLSH(),ks=sh.map(x=>x[0]),p=S.emp.filter(e=>e.r!='Auxiliar'),dn=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
 const add=(c,o,extra)=>{const r=Object.assign({w:'*',b:'',k:[],k2:[],d:[],n:0,on:true,hard:false},o),t=rlText(r);L.push({c,r,t,q:bibN([t,c,r.d.map(d=>dn[d]).join(' '),extra||''].join(' '))})};
 const quien=['*','r:Encargado','r:Ayudante',...p.map(e=>e.id)];
 quien.forEach(w=>{
  [1,2,3,4].forEach(n=>add('Noches',{t:'max',w,k:['N'],n}));
  add('Noches',{t:'max',w,k:['N']},'sin noches');
  [1,2,3].forEach(n=>add('Noches',{t:'cons',w,k:['N'],n}));
  ['M','T'].forEach(k=>{[1,2,3,4].forEach(n=>add('Turnos',{t:'max',w,k:[k],n}));[1,2,3].forEach(n=>add('Turnos',{t:'min',w,k:[k],n}));add('Turnos',{t:'max',w,k:[k]})});
  [3,4,5].forEach(n=>add('Seguidos',{t:'cons',w,n},'dias de trabajo'));
  [2,3].forEach(n=>['M','T'].forEach(k=>add('Seguidos',{t:'cons',w,k:[k],n})));
  [['T',['M']],['N',['M']],['N',['T']],['N',['M','T']],['M',['N']],['T',['N']]].forEach(([k,k2])=>add('Seguidos',{t:'seq',w,k:[k],k2},'despues al dia siguiente'));
  if(w!='r:Encargado'&&w!='r:Ayudante'){dn.forEach((x,d)=>add('Días libres',{t:'max',w,d:[d]},'descansa libre no trabaja'));add('Días libres',{t:'max',w,d:[5,6]},'fin de semana descansa libre')}
  dn.forEach((x,d)=>add('Días libres',{t:'max',w,k:['N'],d:[d]},'sin noche'));
 });
 p.forEach((a,i)=>p.slice(i+1).forEach(b=>{['sep','nor'].forEach(t=>{add('Parejas',{t,w:a.id,b:b.id},'juntos pareja');add('Parejas',{t,w:a.id,b:b.id,d:[5,6]},'fin de semana juntos')})}));
 return L.filter(x=>[...x.r.k,...x.r.k2].every(k=>ks.includes(k)))}
function bibAbrir(){if(!can('cf'))return;BIB={q:'',c:'Todas',n:30,l:bibLista()};
 $('#md').innerHTML=`<div class="mb"><div class="mc bib"><button class="mx" aria-label="Cerrar" onclick="cl()">×</button><h3>📚 Biblioteca de reglas</h3><input type="search" id="bibq" placeholder="Busca: noche, domingo, un nombre…" aria-label="Buscar regla" oninput="BIB.q=this.value;BIB.n=30;bibVer()"><div class="rl-chips" id="bibc"></div><small id="bibt" aria-live="polite"></small><div id="bibr"></div></div></div>`;bibVer()}
function bibVer(){const w=bibN(BIB.q).split(/\s+/).filter(Boolean),ya=new Set(RL().list.map(rlText)),
 f=BIB.l.map((x,i)=>[x,i]).filter(([x])=>(BIB.c=='Todas'||x.c==BIB.c)&&w.every(y=>x.q.includes(y)));
 $('#bibc').innerHTML=BIBC.map((c,i)=>`<button class="${BIB.c==c?'on':''}" aria-pressed="${BIB.c==c}" onclick="BIB.c=BIBC[${i}];BIB.n=30;bibVer()">${c}</button>`).join('');
 $('#bibt').textContent=f.length?f.length+' reglas · se añaden como preferidas':'No hay reglas con esa búsqueda. Prueba con menos palabras.';
 $('#bibr').innerHTML=f.slice(0,BIB.n).map(([x,i])=>{const ok=ya.has(x.t);return`<div class="bib-i"><div><span>${esc(x.t)}</span><small>${x.c}</small></div><button class="b${ok?' g':''}" ${ok?'disabled':''} onclick="bibUsar(${i})">${ok?'✓ Añadida':'Añadir'}</button></div>`}).join('')+(f.length>BIB.n?'<button class="b g" style="width:100%" onclick="BIB.n+=30;bibVer()">Ver más</button>':'')}
function bibUsar(i){if(!can('cf'))return;RL().list.push(JSON.parse(JSON.stringify(BIB.l[i].r)));save();render();bibVer()}
function rlCard(){const R=RL(),chk=(k,t)=>`<label class="row" style="cursor:pointer"><input type="checkbox" ${R[k]?'checked':''} onchange="rlSet('${k}',this.checked)"> ${t}</label>`;
 return `<div class="card"><h3>⚙️ Reglas del generador (${MODE=='43'?'4x3':'5x2'}) <button class="b" style="float:right" onclick="rlEdit(-1)">+ Nueva regla</button></h3>
 <small>Solo aplican a este modo. Los turnos fijos 📌 tienen prioridad.</small>
 <h4 class="rl-h">Encargados</h4>${chk('encM','Exigir encargado en la mañana')}${chk('encD','Exigir al menos un encargado cada día, de lunes a sábado')}${chk('encN','Permitir encargados en las noches (se sigue prefiriendo a ayudantes)')}
 <button class="b" style="width:100%;margin-top:14px;padding:12px" onclick="bibAbrir()">🔎 Buscar en la biblioteca de reglas</button>
 <h4 class="rl-h">Mis reglas (${R.list.length})</h4>${R.list.map((r,x)=>`<div class="rl-row${r.on?'':' off'}"><input type="checkbox" aria-label="Activar regla" ${r.on?'checked':''} onchange="rlTog(${x},'on')"><div><span>${esc(rlText(r))}</span><small>${r.hard?'Obligatoria':'Preferida'}${r.on?'':' · apagada'}</small></div><button class="b g" onclick="rlEdit(${x})">Editar</button><button class="b g" onclick="rlDel(${x})">Quitar</button></div>`).join('')||'<small>Toca «+ Nueva regla» o busca una en la biblioteca.</small>'}</div>`}
