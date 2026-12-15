/*! © 2026 Fabrizio Pindave (@rebelkidfbrii). Todos los derechos reservados. */
const PIELES=['#F6D7C3','#E5B89A','#C68E6B','#8F5B3E','#553527'];
// Simulación simple: la piel tiñe la tinta y al curar la tinta cubre menos
function enPiel(tinta,piel,a){
  return [0,1,2].map(i=>{ const s=lin(piel[i]); return srgb(a*lin(tinta[i])*(.35+.65*s)+(1-a)*s); });
}
const rgbDe = h => h.slice(1).match(/../g).map(x=>parseInt(x,16));
function mostrarPiel(){
  for(const [id,a] of [['fresco',.92],['curado',.7]])
    $(id).replaceChildren(...PIELES.map(p=>{
      const d=document.createElement('span'), punto=document.createElement('i');
      d.style.background=css(rgbDe(p)); punto.style.background=css(enPiel(actual.meta,rgbDe(p),a));
      d.append(punto); return d;
    }));
}

const nueva = () => ({nombre:'',notas:'',foto:'',colores:[],insumos:{}});
let trabajo=nueva(), fichas=leer('fichas',[]);
function nodo(tag,props){ return Object.assign(document.createElement(tag),props); }
function totales(){
  const t={};
  for(const c of trabajo.colores){
    const partes=Object.values(c.bases).reduce((a,n)=>a+n,0);
    for(const [b,n] of Object.entries(c.bases)) t[b]=(t[b]||0)+c.ml*n/partes;
  }
  return t;
}
const num = v => v.toLocaleString('es-AR',{maximumFractionDigits:2});
function mostrarTotales(){
  $('totales').replaceChildren(...Object.entries(totales()).map(([b,ml])=>{
    const li=nodo('li'), ins=trabajo.insumos[b]||={marca:'',lote:''};
    li.append(nodo('b',{textContent:b+': '+num(ml)+' ml'}));
    for(const k of ['marca','lote'])
      li.append(nodo('input',{value:ins[k],placeholder:k==='marca'?'Marca':'Lote',ariaLabel:k+' de '+b,oninput:e=>ins[k]=e.target.value}));
    return li;
  }));
}
function mostrarTrabajo(){
  $('tnombre').value=trabajo.nombre; $('tnotas').value=trabajo.notas;
  $('tfoto').hidden=!trabajo.foto; if(trabajo.foto) $('tfoto').src=trabajo.foto;
  $('colores').replaceChildren(...trabajo.colores.map((c,i)=>{
    const li=nodo('li'), m=nodo('i'), partes=Object.values(c.bases).reduce((a,n)=>a+n,0);
    m.style.background=css(rgbDe(c.hex));
    const receta=nodo('span',{textContent:c.hex+' · '+Object.entries(c.bases).map(([b,n])=>n+'/'+partes+' '+b).join(' + ')});
    const ml=nodo('input',{type:'number',min:0,step:'any',value:c.ml,className:'ml',ariaLabel:'ml de '+c.hex,
      oninput:e=>{ c.ml=Math.max(0,+e.target.value||0); mostrarTotales(); }});
    const x=nodo('button',{textContent:'✕',ariaLabel:'Quitar '+c.hex,onclick:()=>{ trabajo.colores.splice(i,1); mostrarTrabajo(); }});
    li.append(m,receta,ml,'ml',x); return li;
  }));
  mostrarTotales();
}
function mostrarFichas(){
  $('fichas').replaceChildren(...fichas.map((f,i)=>{
    const li=nodo('li');
    li.append(
      nodo('button',{textContent:f.nombre+' · '+f.fecha,onclick:()=>{ trabajo=structuredClone(f); mostrarTrabajo(); $('aviso').textContent='Ficha abierta.'; }}),
      nodo('button',{textContent:'✕',ariaLabel:'Borrar '+f.nombre,onclick:e=>{
        if(e.target.textContent==='✕'){ e.target.textContent='¿Borrar?'; return; }
        fichas.splice(i,1); grabar('fichas',fichas); mostrarFichas();
      }}));
    return li;
  }));
}
$('agregar').onclick=()=>{
  if(!actual.t) return;
  trabajo.colores.push({hex:hex(actual.meta),ml:parseFloat($('ml').value)||5,
    bases:Object.fromEntries(BASES.map((b,i)=>[b.n,actual.p[i]]).filter(x=>x[1]))});
  mostrarTrabajo(); $('agregar').textContent='Agregado ✓'; setTimeout(()=>$('agregar').textContent='Agregar al trabajo',1500);
};
// Varios colores de la paleta: cada uno con su mejor receta. Los que ya están (mismo hex) se saltean
function agregarColores(lista){
  const ml=parseFloat($('ml').value)||5, r={n:0,dup:0,sin:0};
  for(const c of lista){
    const h=hex(c);
    if(trabajo.colores.some(x=>x.hex===h)){ r.dup++; continue; }
    const rec=mejorReceta(c);
    if(!rec){ r.sin++; continue; }
    trabajo.colores.push({hex:h,ml,bases:Object.fromEntries(BASES.map((b,i)=>[b.n,rec.p[i]]).filter(x=>x[1]))});
    r.n++;
  }
  mostrarTrabajo(); return r;
}
// Escala de lavados: cada paso es la mezcla actual más diluyente (el diluyente cuenta como un insumo)
$('agregarescala').onclick=()=>{
  if(!actual.t) return;
  const ml=parseFloat($('ml').value)||5;
  for(const [a,b] of LAVADOS){
    const bases=Object.fromEntries(BASES.map((x,i)=>[x.n,actual.p[i]*a]).filter(x=>x[1]));
    if(b) bases[DILUYENTE]=actual.t*b;
    trabajo.colores.push({hex:hex(lavado(actual.rgb,a/(a+b))),ml,bases});
  }
  mostrarTrabajo(); $('agregarescala').textContent='Agregada ✓'; setTimeout(()=>$('agregarescala').textContent='Agregar escala al trabajo',1500);
};
$('usarfoto').onclick=()=>{
  const s=Math.min(1,500/Math.max(original.width,original.height));
  const c=nodo('canvas',{width:original.width*s,height:original.height*s});
  c.getContext('2d').drawImage(original,0,0,c.width,c.height);
  trabajo.foto=c.toDataURL('image/jpeg',.75); mostrarTrabajo();
};
$('tnombre').oninput=e=>trabajo.nombre=e.target.value;
$('tnotas').oninput=e=>trabajo.notas=e.target.value;
$('gficha').onclick=()=>{
  if(!trabajo.nombre.trim()){ $('aviso').textContent='Poné un nombre al trabajo.'; $('tnombre').focus(); return; }
  const f={...structuredClone(trabajo),fecha:new Date().toLocaleDateString('es-AR')};
  const lista=[f,...fichas.filter(x=>x.nombre!==f.nombre)];
  try{ localStorage.setItem('fichas',JSON.stringify(lista)); fichas=lista; mostrarFichas(); $('aviso').textContent='Ficha guardada.'; }
  catch{ $('aviso').textContent='No se pudo guardar: borrá fichas viejas para hacer lugar.'; }
};
$('nuevo').onclick=()=>{ trabajo=nueva(); mostrarTrabajo(); $('aviso').textContent=''; };
$('imprimir').onclick=()=>print();
$('vista').addEventListener('change',mostrarTrabajo);
mostrarPiel(); mostrarTrabajo(); mostrarFichas();
