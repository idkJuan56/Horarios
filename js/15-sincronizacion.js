/* ----- Exportar ----- */
function cStatus(t){let b=document.getElementById('cst');if(!b){b=document.createElement('div');b.id='cst';b.style.cssText='position:fixed;left:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:50;font:12px system-ui,sans-serif;padding:5px 11px;border-radius:999px;background:#1d2029;color:#fff;opacity:.9;cursor:pointer';b.onclick=syncDlg;document.body.appendChild(b)}
 b.textContent=t=='ok'?'☁ Guardado':t=='wr'?'☁ Guardando…':t=='cn'?'☁ Conectando…':t=='off'?'☁ Sin sincronizar · configurar':'⚠ Sin guardar en la nube · revisar';b.style.background=t=='err'?'#b91c1c':t=='off'?'#667085':'#1d2029'}
function cloudParts(){const o=JSON.parse(ser());const wk=o.weeks||{};delete o.weeks;LOCAL.forEach(k=>delete o[k]);return{m:JSON.stringify(o),wk}}
function cloudQueue(){if(!CLOUD||!canWrite())return;cStatus('wr');clearTimeout(cSaveT);cSaveT=setTimeout(()=>{cSaveT=null;cloudFlush()},700)}

/* ----- Ediciones simultáneas de dos administradores: antes de escribir se compara con la nube y se combinan los cambios (por celda en las semanas; por sección en lo general). Si ambos tocaron exactamente lo mismo, gana el último en guardar. ----- */
const J=JSON.stringify,nz=v=>!v||(Array.isArray(v)&&!v.length)?'n':J(v);
function pick3(b,m,t,cf){const bj=nz(b),mj=nz(m),tj=nz(t);if(mj===bj)return t;if(tj===bj||tj===mj)return m;cf.n++;return m}
function mergeWeek(b,m,t,cf){b=b||{};m=m||{};t=t||{};const o={};
 new Set([...Object.keys(b),...Object.keys(m),...Object.keys(t)]).forEach(k=>{
  if(k=='sch'||k=='rest'||k=='aus'){const r={},B=b[k]||{},M=m[k]||{},T=t[k]||{};
   new Set([...Object.keys(B),...Object.keys(M),...Object.keys(T)]).forEach(e=>{const a=[];
    for(let i=0;i<7;i++){const v=pick3((B[e]||[])[i],(M[e]||[])[i],(T[e]||[])[i],cf);a.push(v===undefined||v===''?(k=='sch'?null:k=='rest'?false:''):v)}
    if(a.some(Boolean)||(k=='sch'&&(M[e]||T[e])))r[e]=a});
   o[k]=r}
  else if(k=='ev'){const a=[];for(let i=0;i<7;i++){const v=pick3((b.ev||[])[i],(m.ev||[])[i],(t.ev||[])[i],cf);a.push(v||[])}o.ev=a}
  else{const v=pick3(b[k],m[k],t[k],cf);if(v!==undefined)o[k]=v}});
 return o}
function mergeMain(b,m,t,cf){const o={};new Set([...Object.keys(b),...Object.keys(m),...Object.keys(t)]).forEach(k=>{const v=pick3(b[k],m[k],t[k],cf);if(v!==undefined)o[k]=v});return o}
function mergeNote(t){let b=$('#tst');if(!b){b=document.createElement('div');b.id='tst';document.body.appendChild(b)}b.innerHTML='<span>'+esc(t)+'</span>';clearTimeout(window._tt);window._tt=setTimeout(()=>{const x=document.getElementById('tst');if(x)x.remove()},7000)}
async function cloudMerge(){const cf={n:0};let did=false,cur=false;
 try{const p0=cloudParts();
  if(lastMain&&p0.m!==lastMain){const r=await CLOUD.doc('app/main').get();
   if(r.exists&&r.data().json!==lastMain){const rj=r.data().json,o=mergeMain(JSON.parse(lastMain),JSON.parse(p0.m),JSON.parse(rj),cf),keep={};
    LOCAL.forEach(k=>keep[k]=S[k]);commit();const wk=S.weeks,w=S.week;S=Object.assign(DEF(),o,keep);S.cfg=Object.assign(DEF().cfg,S.cfg);S.prev={};S.prevSch={};S.weeks=wk;lastMain=rj;S.week='';loadWeek(w);did=true}}
  const p=cloudParts();
  for(const k of Object.keys(p.wk)){const mj=J(p.wk[k]);if(lastWk[k]===mj)continue;
   const r=await CLOUD.doc('weeks/'+k).get();
   if(r.exists){const rj=r.data().json;if(rj!==lastWk[k]&&rj!==mj){S.weeks[k]=mergeWeek(lastWk[k]?JSON.parse(lastWk[k]):null,p.wk[k],JSON.parse(rj),cf);lastWk[k]=rj;did=true;if(k==S.week)cur=true}}}
  }finally{/* si falla, se conserva lo ya combinado y el error detiene el guardado */
  if(cur){const w=S.week;S.week='';loadWeek(w)}
  if(did){render();mergeNote(cf.n?'⚠ Otro administrador editó a la vez. Se combinaron los cambios; en '+cf.n+' punto(s) tocaron lo mismo y se conservó lo tuyo.':'🔀 Se combinaron tus cambios con los de otro administrador.')}
 }}
async function cloudFlush(){if(!CLOUD||!canWrite())return;if(cBusy){cAgain=true;return}cBusy=true;let ok=true;
 try{await cloudMerge();const p=cloudParts();
  if(p.m!==lastMain){const prev=lastMain;lastMain=p.m;try{await CLOUD.doc('app/main').set({json:p.m});logMain(prev,p.m)}catch(e){lastMain=prev;throw e}}
  for(const k of Object.keys(p.wk)){const j=JSON.stringify(p.wk[k]);if(lastWk[k]!==j){const prev=lastWk[k];lastWk[k]=j;try{await CLOUD.doc('weeks/'+k).set({json:j});logWeek(k,prev,j)}catch(e){lastWk[k]=prev;throw e}}}
  for(const k of Object.keys(lastWk)){if(!(k in p.wk)){await CLOUD.doc('weeks/'+k).delete();logWeek(k,lastWk[k],null);delete lastWk[k]}}
 }catch(e){ok=false}
 if(ok)baseSave();
 logSend();lastWrite=Date.now();cBusy=false;cStatus(ok?'ok':'err');
 if(!ok&&!cSaveT){cSaveT=setTimeout(()=>{cSaveT=null;cloudFlush()},8000)}
 if(cAgain){cAgain=false;cloudFlush()}}
function remoteSched(){clearTimeout(rT);rT=setTimeout(reconcile,700)}
function reconcile(){if(!CLOUD)return;if(LV>PT){rMS=rQS=null;return}if(!rMS&&!rQS)return;const md=$('#md');
 if(cSaveT||cBusy||Date.now()-lastWrite<2500||(md&&md.innerHTML.trim())){remoteSched();return}
 let ch=false;const _ms=rMS,_qs=rQS;rMS=rQS=null;
 if(_ms&&_ms.exists&&_ms.data().json!==lastMain){const j=_ms.data().json,keep={};LOCAL.forEach(k=>keep[k]=S[k]);commit();const wk=S.weeks;
  S=Object.assign(DEF(),JSON.parse(j),keep);S.cfg=Object.assign(DEF().cfg,S.cfg);S.prev={};S.prevSch={};S.weeks=wk;lastMain=j;ch=true}
 if(_qs)_qs.forEach(d=>{const j=d.data().json;if(lastWk[d.id]!==j){S.weeks[d.id]=JSON.parse(j);lastWk[d.id]=j;ch=true}});
 if(ch){const w=S.week;S.week='';loadWeek(w);baseSave();render();if(isGuest())updOverlay()}}
