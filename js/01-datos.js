const MK='oxxo_mode',MODE=(()=>{try{return localStorage.getItem(MK)=='43'?'43':'52'}catch(e){return'52'}})(),K='oxxo_simple_v3'+(MODE=='43'?'_43':''),NK=MODE=='43'?['N']:['N','NS'],DAYS=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'],$=s=>document.querySelector(s),uid=()=>Math.random().toString(36).slice(2,8);
let UNDO=[],REDO=[],CP=null,CKT=null,CKK='',DR=null,noClk=0;/* CP = celda copiada (doble clic) que se arrastra a otras */
const cpc=(e,d)=>CP&&CP.e==e&&CP.d==d?' cp':'';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t2m=t=>{const[a,b]=t.split(':');return+a*60+ +b},m2t=m=>{m=((m%1440)+1440)%1440;return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const DEF=()=>{const mk=(n,r,c)=>({id:uid(),n,r,c});if(MODE=='43')return DEF43(mk);return{store:'OXXO',week:'',dk:false,tab:'h',
 cfg:{days:5,min:40,max:45,rest:8,restN:12,auxDays:2,flex:true,var:{M:{f:[-1,1]},T:{s:[-1,1]},R:{s:[-1,1],f:[0,2]}}},prev:{},prevSch:{},
 pre:[{k:'M',n:'Mañana',s:420,f:900,c:'#f59e0b'},{k:'T',n:'Tarde',s:900,f:1320,c:'#3b82f6'},{k:'N',n:'Noche',s:1320,f:1860,c:'#6d28d9'},{k:'NS',n:'Noche sábado (sale 10am)',s:1320,f:2040,c:'#4c1d95'},{k:'D',n:'Domingo mañana y tarde (12 h)',s:600,f:1320,c:'#e11d48'},{k:'R',n:'Intermedio',s:600,f:1080,c:'#0d9488'},{k:'DV',n:'Devoluciones + caja tarde (martes)',s:720,f:1320,c:'#ec4899'}],
 emp:[mk('Encargado 1','Encargado','#e30613'),mk('Encargado 2','Encargado','#7c3aed'),mk('Ayudante 1','Ayudante','#2563eb'),mk('Ayudante 2','Ayudante','#059669'),mk('Ayudante 3','Ayudante','#d97706'),mk('Auxiliar adicional','Auxiliar','#0d9488')],
 sch:{},msg:'',ev:[[],[],[],[],[],[],[]],weeks:{},auto:true}};
/* Sección 4x3: datos, turnos y generador propios (se guarda aparte de la sección 5x2) */
function DEF43(mk){let dk=false;try{dk=!!JSON.parse(localStorage.getItem('oxxo_simple_v3')||'{}').dk}catch(e){}
 return{store:'OXXO',week:'',dk,tab:'h',v4:1,v5:1,
 cfg:{days:4,min:40,max:45,rest:8,restN:12,auxDays:2,flex:false,var:{M:{f:[-1,1]},T:{s:[-1,1]},R:{s:[-1,1],f:[0,2]}}},prev:{},prevSch:{},
 pre:[{k:'M',n:'Mañana',s:480,f:1080,c:'#f59e0b'},{k:'T',n:'Tarde',s:720,f:1320,c:'#3b82f6'},{k:'N',n:'Noche',s:1320,f:1920,c:'#6d28d9'}],
 emp:[mk('Encargado 1','Encargado','#e30613'),mk('Encargado 2','Encargado','#7c3aed'),mk('Ayudante 1','Ayudante','#2563eb'),mk('Ayudante 2','Ayudante','#059669'),mk('Ayudante 3','Ayudante','#d97706'),mk('Auxiliar','Auxiliar','#0d9488')],
 sch:{},msg:'',ev:[[],[],[],[],[],[],[]],weeks:{},auto:true}}
let S;
/* ===== Sincronización en la nube (base de datos de la página publicada). Lo local (semana abierta, pestaña, modo oscuro) NO se sincroniza. ===== */
const LOCAL=['week','auto','tab','dk'];
let CLOUD=null,cSaveT=null,cBusy=false,cAgain=false,lastMain='',lastWk={},lastWrite=0,rMS=null,rQS=null,rT=null;
let lsT=null,LV=0,PT=0,SEENOK=false;/* LV = hora del último cambio local; PT = hora en que se pidió la copia de la nube */
const lsNow=()=>{clearTimeout(lsT);lsT=null;try{localStorage.setItem(K,ser())}catch(e){}};
const save=()=>{if(SEENOK)seenOwn();LV=Date.now();clearTimeout(lsT);lsT=setTimeout(lsNow,250);cloudQueue()};
