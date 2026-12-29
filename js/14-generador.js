/* ----- Generador (con retroceso) ----- */
/* turnos fijos (c.fx): entran al solver como casillas ya asignadas a una persona; el resto se reparte alrededor de ellos */
const fxOnly=()=>{const o={};S.emp.forEach(e=>{const a=(S.sch[e.id]||[]).map(c=>c&&c.fx?c:null);if(a.some(Boolean))o[e.id]=a});return o};
let NODELIM=40000,TLIM=Infinity,TIMEUP=false,TOUT=false,NOENCM=false,AVTM=true;const GEN_MS=10000,FAIRN=8;const AVT=()=>S.cfg.avTM!==false,RPAT=()=>S.cfg.restPat||'j21';
function solve(flat,main,D,rest,seed,pv,restN,fD,lo,nb){/* nb = {hi,lo}: máximo y mínimo de noches por persona (reparto parejo); null = sin reparto *//* D y lo son arreglos: días máximo y mínimo de cada persona */let a=seed>>>0||1;const rnd=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const n=main.length,cnt=Array(n).fill(0),ng=Array(n).fill(0),wk=Array(n).fill(0),last=main.map((_,i)=>pv[i]?pv[i].e:-1e9),ln=main.map((_,i)=>!!(pv[i]&&pv[i].n)),ns=Array(n).fill(false),used=Array.from({length:7},()=>Array(n).fill(false)),dE=Array(7).fill(0),res=[],nE=main.filter(e=>e.r=='Encargado').length;let nodes=0;const tm=main.map((_,i)=>pv[i]&&pv[i].sun=='T'?-1:-9);/* tm: día en que salió de tarde por última vez */
 const fxAt=Array.from({length:8},()=>({}));(flat.fr||[]).forEach(([d,i])=>used[d][i]=true);/* descansos fijos: ese día no se asigna nada */
 flat.forEach(s=>{if(s.fixed!==undefined){used[s.d][s.fixed]=true;fxAt[s.d][s.fixed]=s}});
 /* un turno generado no puede dejar a alguien sin descanso antes de su turno fijo del día siguiente */
 const nxt=(i,d,s)=>{const f=fxAt[d+1][i];return !f||(d+1)*1440+f.s-(d*1440+s.f)>=(isN(s.k)?(isN(f.k)?0:restN):rest)*60};
 const go=k=>{if(k==flat.length)return rlEnd(main,flat,res)&&cnt.every((c,i)=>c>=lo[i]&&c<=D[i])&&(!nb||(ng.every((g,i)=>g>=nb.lo[i])&&(!nb.wh||wk.every((g,i)=>g>=nb.wl[i]))));if(nodes%256==0&&(TIMEUP||Date.now()>TLIM)){TIMEUP=TOUT=true;return false}if(++nodes>NODELIM)return false;const s=flat[k],d=s.d,fx=s.fixed!==undefined;
  if((k==0||flat[k-1].d!=d)&&cnt.some((c,i)=>c+(7-d)<lo[i]))return false;
  let c=fx?[s.fixed]:[...Array(n).keys()].filter(i=>cnt[i]<D[i]&&!used[d][i]&&(!s.enc||main[i].r=='Encargado')&&(!s.noenc||main[i].r!='Encargado')&&(!s.ay||main[i].r=='Ayudante')&&d*1440+s.s-last[i]>=(ln[i]?(isN(s.k)?0:restN):rest)*60&&nxt(i,d,s)&&!(AVTM&&s.k=='M'&&tm[i]==d-1)&&!(s.k=='D'&&((pv[i]&&pv[i].sun=='D')||(fD>=0&&i!=fD)))&&!(s.k=='N'&&d==6&&ns[i])&&!(MODE=='43'&&!RL().encN&&isN(s.k)&&main[i].r=='Encargado'&&ng[i]>=1)&&!rlBlock(main[i],d,s.k,flat,res,k,i,main)&&!(nb&&isN(s.k)&&ng[i]>=nb.hi[i])&&!(nb&&nb.wh&&d>=5&&wk[i]>=nb.wh[i])).map(i=>[i,cnt[i]+rnd()*1.5+(isN(s.k)&&main[i].r=='Encargado'?10:0)+(nb&&isN(s.k)?ng[i]*1.2:0)+(nb&&nb.wh&&d>=5?wk[i]*1.2:0)]).sort((x,y)=>x[1]-y[1]).map(x=>x[0]);
  for(const i of c){const pl=last[i],pn=ln[i],pns=ns[i],en=main[i].r=='Encargado',ptm=tm[i];cnt[i]++;if(isN(s.k))ng[i]++;if(d>=5)wk[i]++;if(!fx)used[d][i]=true;last[i]=d*1440+s.f;if(s.k=='T')tm[i]=d;ln[i]=s.k=='N'||s.k=='NS';if(s.k=='NS')ns[i]=true;if(en)dE[d]++;res[k]=i;
   const end=k+1==flat.length||flat[k+1].d!=d;if((!end||!RL().encD||nE<2||d==6||dE[d]>0)&&go(k+1))return true;
   cnt[i]--;if(isN(s.k))ng[i]--;if(d>=5)wk[i]--;if(!fx)used[d][i]=false;last[i]=pl;tm[i]=ptm;ln[i]=pn;ns[i]=pns;if(en)dE[d]--}return false};
 return go(0)?res.slice():null}
function gen(){snap();S.cfg.days=5;TIMEUP=TOUT=false;TLIM=Date.now()+GEN_MS;const TEND=TLIM;const main=S.emp.filter(e=>e.r!='Auxiliar'),aux=S.emp.filter(e=>e.r=='Auxiliar'),nR=e=>((S.rest||{})[e.id]||[]).filter(Boolean).length;
 const need=(MODE=='43'?['M','T','N']:['M','T','N','NS','D','R']).filter(k=>!P(k));if(need.length){S.msg='<span class="bad">Faltan turnos obligatorios (${need.join(', ')}) en Configuración.</span>';return render()}
 const grp=k=>k=='T'||k=='DV'?'T':k=='N'||k=='NS'||k=='FN'?'N':k;
 /* casillas que hay que cubrir. El intermedio (R) lo puede hacer cualquiera, encargados incluidos. Las noches son de no-encargados; encN=true también las abre a encargados (último recurso).
    useFx=false ignora turnos y descansos fijos (solo para diagnosticar por qué no hay solución) */
 const AUXPICK=[0,1,2,3,4].sort(()=>Math.random()-.5);
 const build=(useFx,encN)=>{const sl=[...Array(7)].map(()=>[]);
  if(MODE=='43'){for(let d=0;d<5;d++)sl[d].push({k:'M',enc:NOENCM||!RL().encM?0:1},{k:'T'},{k:'N',noenc:encN||RL().encN?0:1});for(let d=5;d<7;d++)sl[d].push({k:'M'},{k:'T'},{k:'N',noenc:encN||RL().encN?0:1})/* sáb y dom: mañana y tarde las puede hacer cualquier ayudante */}
  else{for(let d=0;d<6;d++){sl[d].push({k:'M',enc:NOENCM||!RL().encM?0:1},{k:'T'},{k:d==5?'NS':'N',noenc:encN||RL().encN?0:1})}for(let d=0;d<6;d++)sl[d].push({k:'R'});sl[6].push({k:'D'},{k:'R'},{k:'N',noenc:encN||RL().encN?0:1})}
  const fxs=[];if(useFx)S.emp.forEach(e=>(S.sch[e.id]||[]).forEach((c,d)=>{if(c&&c.fx&&d<7)fxs.push({e,d,c})}));
  fxs.forEach(f=>{const i=sl[f.d].findIndex(s=>grp(s.k)==grp(f.c.k));if(i>=0)sl[f.d].splice(i,1)});
  const fxMain=fxs.filter(f=>f.e.r!='Auxiliar').map(f=>({...f,i:main.indexOf(f.e)})),Dv=main.map(e=>{const a=nAus(e),r=useFx?nR(e):0;return Math.max(0,Math.min(lim(e).d,7-r-a-(a&&!r?1:0),7-[0,1,2,3,4,5,6].filter(d=>rlOff(e,d)||ausOf(e.id,d)||(useFx&&((S.rest||{})[e.id]||[])[d])).length))});
  /* 4x3: si el equipo principal no alcanza, el auxiliar cubre solo las tardes entre semana que falten, sin noches ni fin de semana; el resto lo reparte el generador */
  const auxA=[];if(MODE=='43'&&useFx&&aux.length){const a0=aux[0],free=d=>!(((S.sch[a0.id]||[])[d]||{}).fx)&&!ausOf(a0.id,d)&&!(((S.rest||{})[a0.id]||[])[d]);
   let ex=Math.max(0,sl.reduce((t,a)=>t+a.length,0)+fxMain.length-Dv.reduce((a,b)=>a+b,0));
   for(const d of AUXPICK){if(ex<=0)break;const i=sl[d].findIndex(x=>x.k=='T');if(i>=0&&free(d)){sl[d].splice(i,1);auxA.push(d);ex--}}}
  return{sl,fxs,fxMain,Dv,useFx,auxA,encN:encN||RL().encN,req:sl.reduce((t,a)=>t+a.length,0)+fxMain.length,cap:Dv.reduce((a,b)=>a+b,0)}};
 /* ---- 4x3: descansos juntos ----
    restBlocks: cuántos «bloques» de descanso tiene alguien en la semana (t = días de descanso con que terminó la semana pasada; si empieza la semana descansando, eso continúa el bloque anterior y no cuenta como bloque nuevo) */
 const restBlocks=(R,t)=>{const runs=[];R.forEach(d=>{const l=runs[runs.length-1];if(l&&l[l.length-1]==d-1)l.push(d);else runs.push([d])});const lead=runs.length>0&&runs[0][0]==0,u=t==null;let good;
  if(runs.length<=1)good=!(lead&&t>0);else if(runs.length==2)good=lead&&runs[1][runs[1].length-1]==6&&(u||(t>0&&t+runs[0].length==3));else good=false;/* u: sin semana anterior guardada, se supone que el bloque continúa */
  return{runs,lead,blocks:runs.length==0?0:good?1:Math.max(2,runs.length)}};
 const prevTrail=e=>{const a=(S.prevSch||{})[e.id];if(!a||!a.some(Boolean))return null;let t=0;for(let d=6;d>=0&&!a[d];d--)t++;return t};
 /* todas las formas de repartir los descansos de la semana para que cada quien los tenga juntos, cuidando que cada día quede cubierto; ordenadas de mejor a peor */
 const winCombos=(B,nb)=>{const{sl,fxMain,Dv}=B,nM=main.length,slots=Array(7).fill(0);sl.forEach((a,d)=>slots[d]=a.length);fxMain.forEach(f=>slots[f.d]++);
  const capD=slots.map(x=>nM-x);if(capD.some(x=>x<0))return[];const exact=B.cap==B.req,J21=MODE=='43'&&RPAT()=='j21';
  const encI=main.map((e,i)=>i).filter(i=>main[i].r=='Encargado'),ayI=main.map((e,i)=>i).filter(i=>main[i].r=='Ayudante'),nE=encI.length,nA=ayI.length;
  const encLim=slots.map((_,d)=>(sl[d].some(x=>x.enc)||(RL().encD&&nE>=2&&d<6))?nE-1:nE),ayLim=slots.map((_,d)=>(!B.encN&&sl[d].some(x=>isN(x.k)&&x.noenc))?nA-1:nA);
  const tr=main.map(prevTrail),recW=main.map(e=>{let c=0;for(let w=1;w<=FAIRN;w++){const x=S.weeks[addDays(S.week,-7*w)]||otherPrev(addDays(S.week,-7*(w-1)));/* si esa semana se hizo en la otra sección, también cuenta */if(x)((x.sch||{})[e.id]||[]).forEach((q,d)=>{if(q&&d>=5)c++})}return c});
  const opts=[];
  for(let i=0;i<nM;i++){const e=main[i],L=7-Dv[i];if(L<=0){opts.push([{R:[],c:0,sc:0,w:0}]);continue}if(L>5)return[];
   let Wm=0,Fm=0;fxMain.forEach(f=>{if(f.i==i)Wm|=1<<f.d});for(let d=0;d<7;d++)if(((B.useFx&&((S.rest||{})[e.id]||[])[d]))||ausOf(e.id,d)||rlOff(e,d))Fm|=1<<d;
   if(Wm&Fm)return[];const all=[];
   for(let m=0;m<128;m++){let pc=0;for(let d=0;d<7;d++)if(m>>d&1)pc++;if(pc!=L||(m&Wm)||(m&Fm)!=Fm)continue;
    const R=[];for(let d=0;d<7;d++)if(m>>d&1)R.push(d);const b=restBlocks(R,tr[i]);let c=Math.max(0,b.blocks-1)*10,t='3';
    /* regla «2 juntos + 1 aparte» (3 juntos solo si tiene 3 noches): '21' = un par y uno suelto (ideal), '3' = los tres juntos (se usa con 3 noches), 'x' = fuera de la regla */
    if(J21&&L==3){const mer=b.runs[0]&&b.runs[0][0]==0&&tr[i]>0?b.runs[0].length+tr[i]:0;
     if(b.blocks==1){t='3';c=2}else if(b.runs.length==2&&mer<=3){t='21';c=0}else{t='x';c=10}}
    /* cambio 5x2 ↔ 4x3: evita juntar más de 5 días seguidos de trabajo entre la semana anterior y esta */
    let wt=0;const pa=(S.prevSch||{})[e.id]||[];while(wt<7&&pa[6-wt])wt++;
    const sc=S.prevFrom&&wt&&R.length?Math.max(0,wt+R[0]-5)*8:0;
    all.push({R,c,t,sc,w:R.filter(d=>d>=5).length})}
   if(!all.length)return[];const mc=Math.min(...all.map(o=>o.c));let keep=J21&&L==3?all.filter(o=>o.c<=Math.max(2,mc)):all.filter(o=>o.c==mc);
   if(J21)keep=keep.map(o=>[Math.random(),o]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);opts.push(keep)}
  /* ¿se pueden repartir las 7 noches entre los que trabajan cada día, dentro del mínimo y máximo de noches de cada quien? (solo se revisa si no hay noches fijas) */
  const nDays=[0,1,2,3,4,5,6].filter(d=>sl[d].some(x=>isN(x.k))),noFxN=!fxMain.some(f=>isN(f.c.k));
  /* si tras una noche no da tiempo de entrar a mañana/tarde del día siguiente (descanso tras noche), la noche solo puede ir seguida de descanso u otra noche */
  const strictN=!!(P('N')&&['M','T'].every(k=>P(k)&&(1440+P(k).s-P('N').f)/60<S.cfg.restN)),prevN=main.map(e=>{const a=(S.prevSch||{})[e.id],c=a&&a[6];return !!(c&&isN(c.k))});
  const nightsOk=pk=>{const hiE=pk.map((o,i)=>J21&&o.t=='21'?Math.min(nb.hi[i],2):nb.hi[i]),c=Array(nM).fill(0),av=nDays.map(d=>ayI.filter(i=>!pk[i].R.includes(d))),who=[];if(av.some(a=>!a.length))return false;
   const g=k=>{if(k==nDays.length)return ayI.every(i=>c[i]>=nb.lo[i]&&c[i]<=hiE[i]);const d=nDays[k];let cand=av[k];
    if(strictN){if(d==0){const must=ayI.filter(i=>prevN[i]&&!pk[i].R.includes(0));if(must.length>1)return false;if(must.length)cand=cand.filter(i=>i==must[0])}
     const p=who[d-1];if(d>0&&p!==undefined&&!pk[p].R.includes(d))cand=cand.filter(i=>i==p)}
    for(const i of cand){if(c[i]>=hiE[i])continue;c[i]++;who[d]=i;const r=g(k+1);c[i]--;who[d]=undefined;if(r)return true}return false};return g(0)};
  let wn=0;const nNT=sl.reduce((q,a)=>q+a.filter(x=>isN(x.k)).length,0)+fxMain.filter(f=>isN(f.c.k)).length;const out=[],rc=Array(7).fill(0),er=Array(7).fill(0),ar=Array(7).fill(0),pick=[];
  const go=(i,sc)=>{if(out.length>(J21?6000:20000)||TIMEUP||((++wn&1023)==0&&Date.now()>TLIM&&(TIMEUP=TOUT=true)))return;if(i==nM){if(exact&&rc.some((x,d)=>x!=capD[d]))return;if(nb&&nb.wh&&!pick.every((o,k)=>{const w=2-o.w;return w>=nb.wl[k]&&(!exact||w<=nb.wh[k])}))return;if(nb&&nb.nOn&&noFxN&&!nightsOk(pick))return;if(J21&&!B.encN&&ayI.length&&ayI.reduce((q,i)=>q+(pick[i].t=='21'?2:7),0)<nNT)return;if(!rlCombo(main,pick.map(o=>o.R)))return;out.push({R:pick.map(o=>o.R),t:pick.map(o=>o.t),sc:sc+Math.random()*.8});return}
   const isE=main[i].r=='Encargado',isA=main[i].r=='Ayudante';
   for(const o of opts[i]){let ok=true;for(const d of o.R){rc[d]++;if(isE)er[d]++;if(isA)ar[d]++}
    for(const d of o.R)if(rc[d]>capD[d]||er[d]>encLim[d]||ar[d]>ayLim[d]){ok=false;break}
    if(ok){pick[i]=o;go(i+1,sc+o.c+o.sc-o.w*recW[i]*.5)}
    for(const d of o.R){rc[d]--;if(isE)er[d]--;if(isA)ar[d]--}}};
  go(0,0);return out.sort((a,b)=>a.sc-b.sc).slice(0,600)};
 const search=(B,pvOn,rN,tries,useWin)=>{const{sl,fxMain,Dv,req,cap,useFx}=B,slack=cap-req,lo=Dv.map(d=>Math.max(0,d-Math.ceil(slack/main.length)));
  const mkFlat=()=>{const fl=[];sl.forEach((a,d)=>{fxMain.filter(f=>f.d==d).forEach(f=>fl.push({k:f.c.k,d,s:f.c.s,f:f.c.f,fixed:f.i,cell:f.c}));a.sort((x,y)=>(y.enc?1:0)-(x.enc?1:0)).forEach(s=>fl.push({...s,d,s:P(s.k).s,f:P(s.k).f}))});
   fl.fr=[];main.forEach((e,i)=>{for(let d=0;d<7;d++)if((useFx&&((S.rest||{})[e.id]||[])[d])||ausOf(e.id,d))fl.fr.push([d,i])});return fl};
  /* rotación del turno D (domingo 12 h): le toca primero a quien lleva más semanas sin hacerlo; nunca a quien lo hizo la semana pasada. Si el D del domingo es fijo, es de esa persona */
  const pvs=main.map(e=>pvOn?S.prev[e.id]:undefined),dw=main.map(e=>{let b=50;Object.keys(S.weeks).forEach(k=>{if(k>=S.week)return;const c=((S.weeks[k].sch||{})[e.id]||[])[6];if(c&&c.k=='D'){const n=Math.round((new Date(S.week+'T12:00')-new Date(k+'T12:00'))/6048e5);if(n>0&&n<b)b=n}});return b});
  const fD0=B.fxs.find(f=>f.d==6&&f.c.k=='D');
  const ord=MODE=='43'?[-1]:fD0?[main.indexOf(fD0.e)]:main.map((_,i)=>i).filter(i=>!(pvs[i]&&pvs[i].sun=='D')).map(i=>[i,dw[i]+Math.random()*0.5]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  const auxIv=B.fxs.filter(f=>f.e.r=='Auxiliar'&&CAJA.includes(f.c.k)).map(f=>[f.d*1440+f.c.s,f.d*1440+f.c.f,grpK(f.c.k)]).concat((B.auxA||[]).map(d=>[d*1440+P('T').s,d*1440+P('T').f,'T']));
  /* afina las horas de una propuesta ya repartida: prueba las variantes de cada turno (y mañana+tarde del mismo día juntas) y se queda con lo que
     deja a todos en su rango de horas sin romper cobertura 24 h ni descansos; solo mueve lo necesario */
  const tune=(flat,r,pvs,rN)=>{const n=flat.length,nm=main.length,base=flat.map(s=>[s.s,s.f]),opts=flat.map(s=>s.fixed!==undefined?[[s.s,s.f]]:varOpts(s.k)),pick=Array(n).fill(0),days=Array(nm).fill(0);flat.forEach((s,j)=>days[r[j]]++);
   const L=main.map(e=>lim(e)),full=main.map((_,i)=>days[i]>=Dv[i]),st0=(P('M')||{s:420}).s;
   const cost=()=>{let c=0;const h=Array(nm).fill(0),cell=main.map(()=>Array(7).fill(null)),iv=auxIv.slice();
    flat.forEach((s,j)=>{const o=opts[j][pick[j]],i=r[j];h[i]+=(o[1]-o[0])/60;cell[i][s.d]=[o[0],o[1],s.k];if(CAJA.includes(s.k))iv.push([s.d*1440+o[0],s.d*1440+o[1],grpK(s.k)]);c+=(Math.abs(o[0]-base[j][0])+Math.abs(o[1]-base[j][1]))/60});
    for(let i=0;i<nm;i++){if(full[i])c+=100*(Math.max(0,L[i].min-h[i])+Math.max(0,h[i]-L[i].max));
     for(let d=0;d<7;d++){const x=cell[i][d];if(!x)continue;let g=null,nn=false;const y=d>0&&cell[i][d-1];
      if(y){g=d*1440+x[0]-((d-1)*1440+y[1]);nn=isN(y[2])}else if(d==0&&pvs[i]){g=x[0]-pvs[i].e;nn=!!pvs[i].n}
      if(g!==null){const need=(nn?(isN(x[2])?0:rN):S.cfg.rest)*60;if(g<need)c+=1e4*(need-g)/60}}}
    iv.sort((a,b)=>a[0]-b[0]);for(let d=0;d<7;d++){const w0=d*1440+st0,w1=w0+1440;let cur=w0;for(const[a,b]of iv){if(b<=cur)continue;if(a>=w1)break;if(a>cur)c+=1e4*(a-cur)/60;cur=Math.max(cur,b);if(cur>=w1)break}if(cur<w1)c+=1e4*(w1-cur)/60}
    for(let i=0;i<iv.length;i++)for(let j=i+1;j<iv.length&&iv[j][0]<iv[i][1];j++)if(iv[i][2]!=iv[j][2])c+=5*(Math.min(iv[i][1],iv[j][1])-iv[j][0])/60;/* encimar turnos distintos cuesta poco: solo se hace si ayuda a cuadrar horas */
    return{c,h}};
   let cur=cost();const dM=[],dT=[];flat.forEach((s,j)=>{if(s.fixed===undefined&&s.k=='M')dM[s.d]=j;if(s.fixed===undefined&&s.k=='T')dT[s.d]=j});
   let imp=true,g=0;while(imp&&g++<25){imp=false;
    for(let j=0;j<n;j++)for(let o=0;o<opts[j].length;o++){if(o==pick[j])continue;const old=pick[j];pick[j]=o;const nc=cost();if(nc.c<cur.c-1e-9){cur=nc;imp=true}else pick[j]=old}
    for(let d=0;d<7;d++){if(dM[d]===undefined||dT[d]===undefined)continue;const a=dM[d],b=dT[d];for(let x=0;x<opts[a].length;x++)for(let y=0;y<opts[b].length;y++){if(x==pick[a]&&y==pick[b])continue;const oa=pick[a],ob=pick[b];pick[a]=x;pick[b]=y;const nc=cost();if(nc.c<cur.c-1e-9){cur=nc;imp=true}else{pick[a]=oa;pick[b]=ob}}}}
   return{cells:pick.map((p,j)=>opts[j][p]),c:cur.c,h:cur.h,adj:pick.filter(p=>p>0).length}};
  /* reparto parejo de noches: entre quienes pueden hacer noche, la diferencia es de 1 como máximo; la noche «extra» le toca a quien menos noches hizo en las últimas 4 semanas */
  const mkNb=withWk=>{const nM=main.length,E=main.map((e,i)=>i).filter(i=>main[i].r!='Encargado'),
    recOf=f=>main.map(e=>{let c=0;for(let w=1;w<=FAIRN;w++){const x=S.weeks[addDays(S.week,-7*w)]||otherPrev(addDays(S.week,-7*(w-1)));/* si esa semana se hizo en la otra sección, también cuenta */if(x)((x.sch||{})[e.id]||[]).forEach((q,d)=>{if(q&&f(q,d))c++})}return c}),
    split=(idx,N,rec)=>{const base=Math.floor(N/idx.length),ex=N-base*idx.length,hi=main.map(()=>99),lo=main.map(()=>0);
     idx.forEach(i=>{hi[i]=base;lo[i]=base});idx.map(i=>[i,rec[i]+Math.random()*.5]).sort((x,y)=>x[1]-y[1]).slice(0,ex).forEach(([i])=>{hi[i]=base+1;lo[i]=base+1});return{hi,lo}};
   const o={hi:main.map(()=>99),lo:main.map(()=>0),nOn:false};
   /* noches: entre quienes pueden hacerlas, diferencia de 1 como máximo; la «extra» es de quien menos noches hizo en las últimas 4 semanas */
   if(!B.encN&&E.length>1){let NN=sl.reduce((t,a)=>t+a.filter(x=>isN(x.k)).length,0);fxMain.forEach(f=>{if(isN(f.c.k)&&E.includes(f.i))NN++});
    const r=split(E,NN,recOf(q=>isN(q.k)));o.hi=r.hi;o.lo=r.lo;o.nOn=true}
   /* fines de semana (4x3): días de sáb+dom trabajados parejos entre todos; a quien más trabajó fines de semana últimamente le toca menos */
   if(withWk&&MODE=='43'){const all=main.map((_,i)=>i);let W=sl[5].length+sl[6].length+fxMain.filter(f=>f.d>=5).length;
    const r=split(all,W,recOf((q,d)=>d>=5));o.wh=r.hi;o.wl=r.lo}
   return o.nOn||o.wh?o:null};
  const run=nb=>{const tr=nb?Math.min(tries,12):tries;let best=null;for(const fD of ord){const flat=mkFlat();for(let k=0,n=0;k<tr&&n<8;k++){const r=solve(flat,main,Dv,S.cfg.rest,(Date.now()%9999)*31+k+1+fD*7,pvs,rN,fD,lo,nb);if(!r)continue;n++;
   const t=tune(flat,r,pvs,rN),mu=t.h.reduce((a,b)=>a+b)/t.h.length,v=t.h.reduce((a,b)=>a+(b-mu)**2,0);if(!best||t.c<best.t.c-1e-6||(Math.abs(t.c-best.t.c)<1e-6&&v<best.v))best={v,r,flat,t,nbN:!!(nb&&nb.nOn),nbW:!!(nb&&nb.wh)}}
   if(best)break}
  return best};
  /* 4x3: primero se intenta con los descansos juntos (en combinación con los repartos parejos); si no se puede, como antes */
  const runWin=nb=>{const WC=useWin&&MODE=='43'?winCombos(B,nb):[];if(!WC.length)return null;const found=[];NODELIM=20000;
   try{let tried=0;for(const cm of WC){if(++tried>80||TIMEUP)break;const flat=mkFlat();
     cm.R.forEach((R,i)=>R.forEach(d=>{if(!flat.fr.some(x=>x[0]==d&&x[1]==i))flat.fr.push([d,i])}));
     const nbc=MODE=='43'&&RPAT()=='j21'&&cm.t?{...(nb||{lo:main.map(()=>0)}),hi:(nb?nb.hi:main.map(()=>99)).map((h,i)=>cm.t[i]=='21'?Math.min(h,2):h)}:nb;const r=solve(flat,main,Dv,S.cfg.rest,(Date.now()%9999)*31+tried*17+3,pvs,rN,-1,lo,nbc);if(!r)continue;
     const t=tune(flat,r,pvs,rN);if(t.c>=1e4)continue;const mu=t.h.reduce((a,b)=>a+b)/t.h.length,v=t.h.reduce((a,b)=>a+(b-mu)**2,0);
     found.push({v,r,flat,t,nbN:!!(nb&&nb.nOn),nbW:!!(nb&&nb.wh),win:true});if(found.length>=3)break}}finally{NODELIM=40000}
   return found.sort((a,b)=>a.t.c-b.t.c||a.v-b.v)[0]||null};
  const nbF=MODE=='43'?mkNb(true):null,nbN=mkNb(false),lv=[nbF,nbN,null].filter((x,i)=>i==2||x);
  /* con descansos juntos el reparto de fines de semana no puede ser parejo dentro de la misma semana (a unos les toca el fin de semana completo libre y a otros no): se reparte entre semanas, dándole el descanso a quien más fines de semana trabajó últimamente */
  for(const nb of [nbN,null].filter((x,i)=>i==1||x)){const r=runWin(nb);if(r)return r}
  for(const nb of lv){if(nb===null&&TIMEUP){TIMEUP=false;TLIM=Date.now()+2500}const r=run(nb);if(r)return r}
  return null};
 let B0=build(true,false);
 if(MODE=='43'&&B0.auxA&&B0.auxA.length&&!winCombos(B0).length){for(let q=0;q<40&&Date.now()<TEND;q++){AUXPICK.sort(()=>Math.random()-.5);const Bq=build(true,false);if(winCombos(Bq).length){B0=Bq;break}}}
 const{fxs,Dv,req,cap}=B0;
 const over=main.filter((e,i)=>B0.fxMain.filter(f=>f.e===e).length>Dv[i]);
 if(over.length){S.msg=`<span class="bad">${esc(over.map(e=>e.n).join(', '))} tiene más turnos fijos 📌 que días disponibles (por su esquema y sus descansos fijos):</span> quita algún turno o descanso fijo (o cámbialo a 6x1 en Configuración).`;S.sch=fxOnly();save();return render()}
 if(req>cap){S.msg=`<span class="bad">No es posible con el equipo actual:</span> ${MODE=='43'?'cada día hace falta mañana, tarde y noche':'cada día necesita mañana, tarde, noche e intermedio, y el domingo turno de 12 h, intermedio y noche'}: ${req} días-persona por semana. Tu equipo (sin contar al auxiliar, que no se programa) suma ${cap} (${main.length} personas${MODE=='43'?'':', '+Dv.filter(x=>x==6).length+' en 6x1'}). Falta${req-cap>1?'n':''} ${req-cap} día${req-cap>1?'s':''}: ${MODE=='43'?'':`pon a ${req-cap} colaborador${req-cap>1?'es':''} más en 6x1 en Configuración, o `}agrega ${Math.ceil((req-cap)/(MODE=='43'?4:5))} empleado(s) principal(es) (o cambia el puesto del auxiliar a Ayudante).`;S.sch=fxOnly();save();return render()}
 let best=null,encN=false,BU=B0;const avCfg=AVT();
 /* tarde→mañana se evita siempre que se pueda (regla de la jefa); solo se permite si no hay otra forma de armar la semana */
 const attempt=()=>{best=search(B0,true,S.cfg.restN,25,true);encN=false;BU=B0;
  /* 4x3 con auxiliar: según qué tardes cubra el auxiliar cambian los descansos posibles; se prueban otras para lograr descansos juntos y noches parejas a la vez */
  if(MODE=='43'&&B0.auxA&&B0.auxA.length&&!(best&&best.win&&best.nbN)){for(let q=0;q<30&&Date.now()<TEND;q++){AUXPICK.sort(()=>Math.random()-.5);const Bq=build(true,false),r=search(Bq,true,S.cfg.restN,25,true);
   if(r&&(!best||(r.win&&r.nbN&&!(best.win&&best.nbN))||(r.win&&!best.win))){best=r;BU=Bq}if(best&&best.win&&best.nbN)break}}};
 RLSOFT=true;AVTM=avCfg;attempt();
 if(!best&&avCfg){AVTM=false;TIMEUP=false;TLIM=Date.now()+4000;attempt()}
 if(!best&&RL().list.some(r=>r.on&&!r.hard)){RLSOFT=false;B0=build(true,false);AVTM=avCfg;TIMEUP=false;TLIM=Date.now()+4000;attempt();if(best)setTimeout(()=>toast('No se pudieron cumplir las reglas preferidas; el horario respeta las obligatorias.'),0)}
 /* último recurso: si con las reglas normales no hay solución, se permite poner encargados de noche (lo menos posible) */
 if(!best){for(const av of avCfg?[true,false]:[false]){AVTM=av;TIMEUP=false;TLIM=Date.now()+4000;const B2=build(true,true);best=search(B2,true,S.cfg.restN,25,true);if(best){encN=true;BU=B2;break}}}
 if(!best){/* diagnóstico: qué regla estorba (se prueba quitando una a la vez, ya permitiendo encargados de noche) */
  const wasT=TOUT,t=6,BN=build(true,true),why=[],aus0=S.aus,rest0=S.cfg.rest;
  /* se prueba quitar una regla a la vez (máx. ~1 s por prueba) y se enlistan todas las que, sueltas, destraban la solución */
  const tryT=fn=>{TIMEUP=false;TLIM=Date.now()+900;try{return !!fn()}catch(er){return false}};
  try{
   if(fxs.length||hasRest(S.rest)){if(tryT(()=>search(build(false,true),true,S.cfg.restN,t)))why.push('tus turnos y descansos fijos 📌 (alguno choca con las reglas, por ejemplo un día sin encargado en la mañana o nadie disponible para la noche)')}
   if(Object.keys(S.prev).length&&tryT(()=>search(BN,false,S.cfg.restN,t)))why.push('lo que terminó la semana anterior (descansos entre semanas o rotación del domingo; revisa «Semana anterior»)');
   if(S.cfg.restN>S.cfg.rest&&tryT(()=>search(BN,true,S.cfg.rest,t)))why.push(`el descanso tras noche de ${S.cfg.restN} h (con ${S.cfg.rest} h sí se puede; se cambia en Configuración)`);
   if(rest0>0&&tryT(()=>{S.cfg.rest=Math.max(0,rest0-2);return search(BN,true,S.cfg.restN,t)}))why.push(`el descanso mínimo entre turnos de ${rest0} h (con ${Math.max(0,rest0-2)} h sí se puede; se cambia en Configuración)`);
   S.cfg.rest=rest0;
   if(Object.values(S.aus||{}).some(a=>a&&a.some(Boolean))&&tryT(()=>{S.aus={};return search(build(true,true),true,S.cfg.restN,t)}))why.push('las ausencias (vacaciones, incapacidades, permisos o faltas) de esta semana');
   S.aus=aus0;
   if(RL().list.length&&tryT(()=>{RLOFF=true;try{return search(build(true,true),true,S.cfg.restN,t)}finally{RLOFF=false}}))why.push('alguna de tus reglas personalizadas (quítala o cámbiala en Configuración)');
   if(tryT(()=>{NOENCM=true;return search(build(true,true),true,S.cfg.restN,t)}))why.push('exigir encargado en la mañana todos los días');
  }finally{S.cfg.rest=rest0;S.aus=aus0;NOENCM=false}
  let diag=why.length?'Lo que más estorba: '+why.join('; ')+'.':'Ninguna regla suelta lo explica: son varias juntas o falta personal.';
  if(wasT)diag='⏱ Se agotó el tiempo de búsqueda (≈'+Math.round(GEN_MS/1000)+' s), así que puede que sí exista solución. '+diag;
  S.msg='<span class="bad">No se encontró una distribución que cumpla todas las reglas</span> (ni siquiera permitiendo encargados de noche). '+diag+' También puedes pulsar «Generar horario», a veces cambia el resultado.';S.sch=fxOnly();save();return render()}
 S.sch={};S.emp.forEach(e=>S.sch[e.id]=Array(7).fill(null));
 best.flat.forEach((s,j)=>S.sch[main[best.r[j]].id][s.d]=s.cell?{...s.cell}:{k:s.k,s:best.t.cells[j][0],f:best.t.cells[j][1],n:''});
 const adj=best.t.adj;
 (BU.auxA||[]).forEach(d=>{S.sch[aux[0].id][d]={k:'T',s:P('T').s,f:P('T').f,n:''}});
 fxs.filter(f=>f.e.r=='Auxiliar').forEach(f=>S.sch[f.e.id][f.d]={...f.c});/* el auxiliar solo conserva lo que tú le fijaste */
 const bad=main.some(e=>{const h=stat(e).h,l=lim(e);return (!nAus(e)&&h<l.min)||h>l.max}),short=main.filter(e=>!nAus(e)&&stat(e).d<lim(e).d).length;
const eN=encN?main.filter(e=>e.r=='Encargado').map(e=>({n:e.n,d:S.sch[e.id].map((c,d)=>c&&isN(c.k)?DAYS[d]:'').filter(Boolean)})).filter(x=>x.d.length):[];
 const ovH=covOver().reduce((t,a)=>t+hrsOf(a),0);
 const nTxt=main.filter(e=>e.r!='Encargado').map(e=>esc(e.n)+' '+nN(e)).join(' · ');
 const wTxt=main.map(e=>esc(e.n)+' '+wN(e)).join(' · ');
 const rTxt=MODE=='43'?(()=>{const bad=[],okl=[],j=RPAT()=='j21';main.forEach(e=>{const R=[0,1,2,3,4,5,6].filter(d=>!(S.sch[e.id]||[])[d]);if(R.length<2||nAus(e))return;const t0=prevTrail(e),b=restBlocks(R,t0),txt=b.runs.map(r=>r.length>1?DAYS[r[0]]+'–'+DAYS[r[r.length-1]]:DAYS[r[0]]).join(' + ');
   let ib;if(!j||R.length!=3)ib=b.blocks>1;else{const nn=(S.sch[e.id]||[]).filter(c=>c&&isN(c.k)).length,mer=b.runs[0][0]==0&&t0>0?b.runs[0].length+t0:0;ib=nn>=3?b.blocks>1:(b.runs.length>2||mer>3||(b.runs.length==1&&b.blocks>1))}
   (ib?bad:okl).push(esc(e.n)+' '+txt)});
  const rl=j?'2 juntos + 1 aparte; 3 juntos si tiene 3 noches':'juntos';
  return bad.length?` <span class=\"wn\">🛏 Descansos fuera de la regla (${rl}): ${bad.join(' · ')}.${okl.length?' El resto sí cumple.':''}</span>`:` <span class=\"ok\">🛏 Descansos según la regla (${rl}): ${okl.join(' · ')}.</span>`})():'';
 S.msg=`Propuesta generada.`+(TOUT?' <span class="wn">⏱ Se agotó el tiempo de búsqueda: esta propuesta puede no ser la más pareja. Pulsa «Generar horario» para intentar otra.</span>':'')+(best.nbN?` <span class="ok">🌙 Noches repartidas parejo: ${nTxt}.</span>`:(!encN&&MODE?` <span class="wn">🌙 No se pudieron repartir las noches parejo con las reglas, ausencias y fijos de esta semana (${nTxt}).</span>`:''))+(MODE=='43'?(best.win?` <span class="ok">🗓 Fines de semana trabajados esta semana: ${wTxt}. Con los descansos juntos se rotan de una semana a otra (descansa el fin de semana quien más trabajó últimamente).</span>`:best.nbW?` <span class="ok">🗓 Fines de semana rotados parejo (días de sáb/dom trabajados): ${wTxt}.</span>`:` <span class="wn">🗓 No se pudieron repartir los fines de semana parejo con las reglas, ausencias y fijos de esta semana (${wTxt}).</span>`):'')+rTxt+((BU.auxA||[]).length?` <span class="ok">🧑‍🔧 El auxiliar cubre ${BU.auxA.length} tarde${BU.auxA.length>1?'s':''} (${BU.auxA.slice().sort().map(d=>DAYS[d]).join(', ')}) porque el equipo principal no alcanza.</span>`:'')+(ovH?` <span class="wn">🟧 Hay ${fh(ovH)} h sobrecubiertas en caja (mañana y tarde encimadas) para cuadrar horas; míralas en la fila de cobertura.</span>`:'')+(adj?` <span class="ok">⏱ Para cuadrar horas y cobertura se movieron las horas de ${adj} turno${adj>1?'s':''} (dentro de lo permitido en Configuración).</span>`:'')+(eN.length?` <span class="wn">🌙 Con las reglas normales no había solución, así que se puso a un encargado de noche: ${esc(eN.map(x=>x.n+' ('+x.d.join(', ')+')').join('; '))}.</span>`:'')+(fxs.length||hasRest(S.rest)?` <span class="ok">📌 Fijos respetados${fxs.length?': '+fxs.length+' turno'+(fxs.length>1?'s':''):''}${hasRest(S.rest)?(fxs.length?' y ':': ')+Object.values(S.rest).reduce((t,a)=>t+a.filter(Boolean).length,0)+' descanso(s)':''}.</span>`:'')+(short?` <span class="wn">${short} persona${short>1?'s':''} quedan con menos días que su esquema: la operación pide ${req} días-persona y tu equipo tiene ${cap}. Como no se repiten turnos, esos días de descanso extra quedan repartidos.</span>`:'')+(bad&&!short?' <span class="wn">Ojo: con los horarios de turno actuales algunos empleados quedan fuera de su rango de horas (ver columna Horas). Ajusta las horas de los turnos en Configuración o edita celdas.</span>':(short?'':' <span class="ok">Todos cumplen días y horas.</span>'));
 /* Los avisos del generador (naranja/rojo) pasan a la lista «Qué revisar» del Resumen; lo informativo se omite. Se guardan en S.msg con marca \u0001 para que se borren solos al editar */
 {const tmp=document.createElement('div');tmp.innerHTML=S.msg;
  const gw=[...tmp.querySelectorAll('span.wn,span.bad')].map(x=>({c:x.className=='bad'?'bad':'wn',t:x.textContent.replace(/\s+/g,' ').trim()})).filter(x=>x.t);
  S.msg=gw.length?'\u0001'+JSON.stringify(gw):''}
 save();render()}
