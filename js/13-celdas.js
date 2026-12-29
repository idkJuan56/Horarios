/* ----- Copiar con doble clic y arrastrar ----- */
const copyable=(e,d)=>!!cell(e,d)||!!ausOf(e,d);
function cellClk(e,d){if(!canCell())return;if(Date.now()<noClk)return;if(!can('ed')||!copyable(e,d)){edit(e,d);return}const k=e+'|'+d;
 if(CKT&&CKK==k){clearTimeout(CKT);CKT=null;CP={e,d};render();return}
 clearTimeout(CKT);CKK=k;CKT=setTimeout(()=>{CKT=null;edit(e,d)},320)}
const tdAt=ev=>{const el=document.elementFromPoint(ev.clientX,ev.clientY);return el&&el.closest?el.closest('td.c[data-e]'):null};
function paste(e,d){if(!can('ed'))return;if(!CP||(e==CP.e&&d==CP.d))return;const sc=cell(CP.e,CP.d),sa=ausOf(CP.e,CP.d);if(!sc&&!sa)return;TG='sch';snap();setRest(e,d,0);
 if(sc){setAus(e,d,'');setCell(e,d,{...sc})}else{setCell(e,d,null);setAus(e,d,sa)}S.msg='';save();render();toast('Copiado a '+E(e).n+' · '+DAYS[d]+'.')}
const drEnd=(ev,ok)=>{if(!DR)return;const d=DR;DR=null;const g=$('#dg');if(g)g.remove();if(d.t)d.t.classList.remove('dp');if(!d.on)return;noClk=Date.now()+400;const t=ok&&tdAt(ev);if(t)paste(t.dataset.e,+t.dataset.d)};
/* ----- Editar celda ----- */
function edDur(){const a=$('#a'),b=$('#b'),o=$('#edh');if(!a||!b||!o||!a.value||!b.value)return;let s=t2m(a.value),f=t2m(b.value);const nx=f<=s;if(nx)f+=1440;o.textContent=((f-s)/60).toFixed(1)+' h'+(nx?' · termina al día siguiente':'')}
function edit(e,d,t){if(!canCell())return;TG=t||'sch';const real=cell(e,d,TG),c=real||{k:S.pre[0].k,s:S.pre[0].s,f:S.pre[0].f,n:''},prev=TG=='prevSch',au=prev?'':ausOf(e,d),fr=!prev&&isFr(e,d),em=E(e);
 const hrs=x=>x?(x.f-x.s)/60:0,wk=DAYS.map((_,k)=>cell(e,k,TG)),tot=wk.reduce((t,x)=>t+hrs(x),0),days=wk.filter(Boolean).length;
 const p=real&&S.pre.find(q=>q.k==real.k),now=au?ausT(au).n:real?`${p?p.n:'Horario propio'} · ${m2t(real.s)}–${m2t(real.f)} (${hrs(real).toFixed(1)} h)`:fr?'Descanso fijo':'Descanso';
 const btn=(on,col,fg,click,ic,name,sub)=>`<button class="ed-op${on?' on':''}" style="--c:${col};--f:${fg}" aria-pressed="${!!on}" onclick="${click}"><span>${ic?ic+' ':''}${esc(name)}</span>${sub?`<small>${sub}</small>`:''}</button>`;
 const tabs=[];
 if(can('ed')||(!prev&&can('fx')))tabs.push(['Turno',`<div class="ed-g">${!can('ed')?'':S.pre.filter(q=>!q.aus).map(q=>btn(!au&&real&&real.k==q.k&&real.s==q.s&&real.f==q.f,q.c,ink(q.c),`pick('${e}',${d},'${q.k}')`,'',q.n,m2t(q.s)+'–'+m2t(q.f))).join('')+btn(!au&&!real&&!fr,'#9ca3af','#1a1d27',`descanso('${e}',${d},0)`,'','Descanso')}${prev||!can('fx')?'':btn(fr,'#6b7280','#fff',`descanso('${e}',${d},1)`,'📌','Descanso fijo')}</div>
 ${prev||!can('fx')?'':`<label class="ed-chk"><input type="checkbox" id="fx" ${c.fx?'checked':''} onchange="fxTog('${e}',${d},this.checked)"> Turno fijo <small>(el generador no lo cambia)</small></label>`}`]);
 if(!prev&&can('au'))tabs.push(['Ausencia',`<div class="ed-g">${AUSL().map(x=>btn(au==x.k,x.c,ink(x.c),`ausSet('${e}',${d},'${x.k}')`,x.i||'•',x.n)).join('')}</div><label class="ed-f">Aplicar<select id="ah">${DAYS.map((x,k)=>k<d?'':`<option value="${k}">${k==d?'Solo este día':'Desde hoy hasta el '+x}</option>`).join('')}</select></label>${au?`<button class="b g" onclick="ausSet('${e}',${d},'')">Quitar ausencia</button>`:''}`]);
 if(can('ed'))tabs.push(['Otro horario',`<div class="ed-t"><label class="ed-f">Entrada<input type="time" id="a" value="${m2t(c.s)}" oninput="edDur()"></label><label class="ed-f">Salida<input type="time" id="b" value="${m2t(c.f)}" oninput="edDur()"></label></div><small id="edh"></small><label class="ed-f">Nota<input id="n" value="${esc(c.n||'')}" placeholder="Opcional"></label><button class="b" onclick="own('${e}',${d},'${c.k}')">Guardar horario</button>`]);
 const ini=Math.max(0,tabs.findIndex(x=>x[0]==(au?'Ausencia':real&&!p?'Otro horario':'Turno')));
 $('#md').innerHTML=`<div class="mb" onclick="if(event.target===this)cl()"><div class="mc ed"><h3>${esc(em.n)} · ${DAYS[d]} <small>${prev?'semana anterior':dateStr(d)}</small></h3>
 <div class="ed-sub">${esc(now)}<br>Semana: ${tot.toFixed(1)} h en ${days} día${days==1?'':'s'}</div>
 <div class="ed-tabs">${tabs.map((x,k)=>`<button class="${k==ini?'on':''}" onclick="edTab(${k})">${x[0]}</button>`).join('')}</div>
 ${tabs.map((x,k)=>`<div class="ed-p" ${k==ini?'':'hidden'}>${x[1]}</div>`).join('')}</div></div>`;edDur()}
function edTab(n){document.querySelectorAll('.ed-tabs button').forEach((b,k)=>b.classList.toggle('on',k==n));document.querySelectorAll('.ed-p').forEach((p,k)=>p.hidden=k!=n)}
const cl=()=>{TG='sch';$('#md').innerHTML=''};
const isFx=()=>{const x=$('#fx');return !!(x&&x.checked)};
/* ----- Ausencias y duplicar turnos ----- */
function ausSet(e,d,k){if(!can('au'))return;if(TG!='sch')return;snap();const h=+(($('#ah')||{}).value||d);
 for(let x=d;x<=h;x++){if(k){setCell(e,x,null);setRest(e,x,0)}setAus(e,x,k)}cl();render();toast(k?ausT(k).n+' aplicada a '+(h-d+1)+' día'+(h-d?'s':'')+'.':'Ausencia quitada.')}
function toast(t){let b=$('#tst');if(!b){b=document.createElement('div');b.id='tst';document.body.appendChild(b)}
 b.innerHTML='<span>'+esc(t)+'</span><button onclick="undo();document.getElementById(\'tst\').remove()">↩ Deshacer</button>';clearTimeout(window._tt);window._tt=setTimeout(()=>{const x=document.getElementById('tst');if(x)x.remove()},6000)}
function fxTog(e,d,v){if(!can('fx'))return;const c=cell(e,d,'sch');if(!c)return;snap();if(v)c.fx=1;else delete c.fx;S.msg='';save();render()}
function descanso(e,d,fx){if(!can(fx?'fx':'ed'))return;snap();if(TG=='sch'){setAus(e,d,'')}setCell(e,d,null);if(TG=='sch')setRest(e,d,fx);cl();render()}
function pick(e,d,k){if(!can('ed'))return;const p=P(k);snap();if(TG=='sch'){setRest(e,d,0);setAus(e,d,'')}setCell(e,d,{k,s:p.s,f:p.f,n:'',...(isFx()?{fx:1}:{})});cl();render()}
function own(e,d,k){if(!can('ed'))return;snap();if(TG=='sch'){setRest(e,d,0);setAus(e,d,'')}let s=t2m($('#a').value),f=t2m($('#b').value);if(f<=s)f+=1440;setCell(e,d,{k,s,f,n:$('#n').value,...(isFx()?{fx:1}:{})});cl();render()}
