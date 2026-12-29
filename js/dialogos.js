let dxCola=Promise.resolve();
function dialogo(msg,si,no,fijo){
 const abrir=()=>new Promise(res=>{
  let t=String(msg),tit='Aviso',ico='i',col='#2563eb';
  if(no){tit='Confirmar';ico='?';col='#d97706'}
  else if(/^(Listo|Enlace( de ADMINISTRADOR)? copiado)/.test(t)){tit='Listo';ico='✓';col='#16a34a';t=t.replace(/^Listo:\s*/,'');t=t.charAt(0).toUpperCase()+t.slice(1)}
  else if(/^(No |Archivo inválido)/.test(t)){tit='Atención';ico='!';col='#dc2626'}
  const d=document.createElement('dialog');d.className='dx';d.style.setProperty('--c',col);
  d.innerHTML='<i aria-hidden="true"></i><h3></h3><p></p><div></div>';
  d.querySelector('i').textContent=ico;d.querySelector('h3').textContent=tit;d.querySelector('p').textContent=t;
  const fin=v=>{d.close();d.remove();res(v)};
  [[si||'Aceptar','si',true],[no,'',false]].forEach(([txt,cls,v])=>{if(!txt)return;const b=document.createElement('button');b.type='button';b.textContent=txt;b.className=cls;b.onclick=()=>fin(v);d.querySelector('div').appendChild(b)});
  d.addEventListener('cancel',e=>{e.preventDefault();if(!fijo)fin(false)});
  d.addEventListener('keydown',e=>{e.stopPropagation();if(fijo&&e.key=='Escape')e.preventDefault()});
  document.body.appendChild(d);d.showModal();
 });
 return dxCola=dxCola.then(abrir);
}
window.alert=m=>dialogo(m);
