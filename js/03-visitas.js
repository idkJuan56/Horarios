/* ===== Visitas y entregas (valores, CEDIS, proveedores…): se repiten cada semana y se comparten entre 5x2 y 4x3 en este navegador ===== */
function visKey(){return 'oxxo_visitas_v1'}
function visDef(){return [{id:'v1',n:'Valores',e:'💰',c:'#16a34a',d:[1,0,0,0,1,0,0],t:'',w:'noche'},{id:'v2',n:'CEDIS',e:'🚚',c:'#0ea5e9',d:[0,0,1,0,0,1,0],t:'',w:''}]}
const VIS_BASE=[['Coca-Cola','🥤','#e11d48'],['Pepsi','🥤','#2563eb'],['Jarritos','🍊','#f97316'],['Bimbo','🍞','#b45309'],['Sabritas','🍟','#eab308'],['Barcel','🌶️','#dc2626'],['Gamesa','🍪','#7c3aed'],['Marinela','🧁','#db2777'],['Ricolino','🍫','#92400e'],['Lala / lácteos','🥛','#38bdf8'],['Cerveza','🍺','#ca8a04'],['Agua / Bonafont','💧','#0284c7'],['Electrolit / bebidas','🧃','#14b8a6'],['Hielo','🧊','#67e8f9'],['Valores','💰','#16a34a'],['CEDIS','🚚','#0ea5e9'],['Mantenimiento','🛠️','#64748b'],['Supervisor','🧑‍💼','#a855f7']];
const VIS_EMO=['📦','🥤','🍞','🥛','🍺','🍟','🍫','🍪','🧃','💧','🧊','🥚','🍗','🚚','💰','🛠️','🧴','🧹','🧑‍💼','📋'];
const VIS_COL=['#e11d48','#2563eb','#f97316','#16a34a','#a855f7','#0ea5e9','#eab308','#14b8a6','#db2777','#64748b'];
function visPre(){return VIS_BASE.concat((Array.isArray(S.visCat)?S.visCat:[]).map(x=>[x.n,x.e,x.c]))}
function visEnsure(){visInit()}/* siempre se concilia con lo guardado en este navegador: una sincronización con la nube no puede borrar ni revertir las visitas */
function visInit(){let sh=null;try{sh=JSON.parse(localStorage.getItem(visKey())||'null')}catch(e){}
 const okS=sh&&Array.isArray(sh.list);
 if(!Array.isArray(S.vis)){S.vis=okS?sh.list:visDef();S.visAt=okS?(sh.at||0):0}
 else if(okS&&(sh.at||0)>(S.visAt||0)){S.vis=sh.list;S.visAt=sh.at;if(Array.isArray(sh.cat))S.visCat=sh.cat}
 else if(!okS||(S.visAt||0)>(sh.at||0)){try{localStorage.setItem(visKey(),JSON.stringify({at:S.visAt||0,list:S.vis,cat:S.visCat||[]}))}catch(e){}}
 if(!Array.isArray(S.visCat))S.visCat=(sh&&Array.isArray(sh.cat))?sh.cat:[]}
function visSave(){S.visAt=Date.now();try{localStorage.setItem(visKey(),JSON.stringify({at:S.visAt,list:S.vis,cat:S.visCat||[]}))}catch(e){}save()}
const visDay=d=>(S.vis||[]).filter(v=>v.d&&v.d[d]),visNight=d=>visDay(d).filter(v=>v.w=='noche');
const visT=(v,d)=>v.n+(v.t?' · '+v.t:'')+(v.w=='noche'?' · pasa en la noche (amanece '+DAYS[(d+1)%7]+')':'');
function visSet(id,k,val){visEnsure();const v=S.vis.find(x=>x.id==id);if(v){v[k]=val;visSave()}}
function visTog(id,d){visEnsure();const v=S.vis.find(x=>x.id==id);if(v){v.d[d]=v.d[d]?0:1;visSave();render()}}
function visDays(id,m){visEnsure();const v=S.vis.find(x=>x.id==id);if(v){v.d=m=='lv'?[1,1,1,1,1,0,0]:m=='all'?[1,1,1,1,1,1,1]:[0,0,0,0,0,0,0];visSave();render()}}
function visDel(id){visEnsure();S.vis=S.vis.filter(x=>x.id!=id);visSave();render()}
/* añade una visita, avisa que se agregó y lleva a la fila nueva con el nombre listo para editar */
function visPush(n,e,c,d,t,w){visEnsure();const id=uid();S.vis.push({id,n,e,c,d:d||[0,0,0,0,0,0,0],t:t||'',w:w||''});visSave();S.visNew=id;render();
 setTimeout(()=>{const r=document.getElementById('vr_'+id);if(r){r.scrollIntoView({block:'center',behavior:'smooth'});const i=r.querySelector('input[data-n]');if(i){i.focus();i.select()}}},40)}
function visAdd(i){const p=visPre()[i]||['Nueva visita','📦',VIS_COL[S.vis?S.vis.length%VIS_COL.length:0]];visPush(p[0],p[1],p[2])}
function visNew(){visEnsure();const el=document.getElementById('visn'),n=(el.value||'').trim();if(!n){el.focus();return}
 const e=document.getElementById('vise').value||'📦',c=VIS_COL[S.vis.length%VIS_COL.length];
 if(!visPre().some(p=>p[0].toLowerCase()==n.toLowerCase()))S.visCat.push({n,e,c});/* se guarda para ofrecerlo la próxima vez */
 visPush(n,e,c)}
function visDup(id){visEnsure();const v=S.vis.find(x=>x.id==id);if(v)visPush(v.n,v.e,v.c,v.d.slice(),v.t,v.w)}
function visCatDel(i){visEnsure();S.visCat.splice(i,1);visSave();render()}
const P=k=>S.pre.find(p=>p.k==k),E=id=>S.emp.find(e=>e.id==id);
const nN=e=>(S.sch[e.id]||[]).filter(c=>c&&isN(c.k)).length,wN=e=>(S.sch[e.id]||[]).filter((c,d)=>c&&d>=5).length;
let TG='sch';const cell=(e,d,t='sch')=>(S[t][e]||[])[d]||null;
const isFr=(e,d)=>!!((S.rest&&S.rest[e]||[])[d]);
const setRest=(e,d,v)=>{S.rest=S.rest||{};const a=S.rest[e]=S.rest[e]||Array(7).fill(false);a[d]=!!v;S.msg='';if(!a.some(Boolean))delete S.rest[e]};
const ink=h=>{h=String(h||'#888').replace('#','');if(h.length==3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16)||0;return (0.299*(n>>16&255)+0.587*(n>>8&255)+0.114*(n&255))>150?'#1a1d27':'#fff'};/* texto oscuro sobre colores claros, blanco sobre oscuros */
const AUS_DEF=[{k:'V',n:'Vacaciones',i:'🏖️',c:'#0ea5e9'},{k:'I',n:'Incapacidad',i:'🩺',c:'#ef4444'},{k:'P',n:'Permiso',i:'📝',c:'#a855f7'},{k:'F',n:'Falta',i:'✖️',c:'#64748b'}];
/* las ausencias son turnos más de la lista (S.pre con aus:true): se editan en Configuración → Turnos y se eligen junto a los demás turnos */
function ensureAus(){AUS_DEF.forEach(a=>{const p=S.pre.find(x=>x.k==a.k);if(!p)S.pre.push({k:a.k,n:a.n,i:a.i,c:a.c,s:0,f:0,aus:true});else if(!p.aus){p.aus=true;p.i=p.i||a.i}})}
const AUSL=()=>S.pre.filter(p=>p.aus);
const ausT=k=>{const p=S.pre.find(x=>x.aus&&x.k==k);return p?{k,n:p.n,i:p.i||'•',c:p.c}:{k,n:String(k),i:'•',c:'#64748b'}},ausOf=(id,d)=>((S.aus||{})[id]||[])[d]||'',nAus=e=>((S.aus||{})[e.id]||[]).filter(Boolean).length;
const setAus=(e,d,k)=>{S.aus=S.aus||{};const a=S.aus[e]=S.aus[e]||Array(7).fill('');a[d]=k||'';S.msg='';if(!a.some(Boolean))delete S.aus[e]};
const ausCell=(id,d)=>{const a=ausT(ausOf(id,d));return `<td class="c${cpc(id,d)}" data-e="${id}" data-d="${d}" onclick="cellClk('${id}',${d})" style="background:${a.c};color:${ink(a.c)}">${a.i}<br>${a.n}</td>`};
