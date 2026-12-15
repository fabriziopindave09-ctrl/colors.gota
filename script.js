/*! © 2026 Fabrizio Pindave (@rebelkidfbrii). Todos los derechos reservados. */
const $ = id => document.getElementById(id);
const cv = $('lienzo'), ctx = cv.getContext('2d', {willReadFrequently:true});
const hex = c => '#' + c.map(v => v.toString(16).padStart(2,'0')).join('').toUpperCase();
const lin = v => { v/=255; return v<=.04045 ? v/12.92 : ((v+.055)/1.055)**2.4; };
const srgb = v => Math.round(255*(v<=.0031308 ? v*12.92 : 1.055*v**(1/2.4)-.055));
function lab([r,g,b]){
  [r,g,b]=[r,g,b].map(lin);
  const f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;
  const x=f((.4124*r+.3576*g+.1805*b)/.95047), y=f(.2126*r+.7152*g+.0722*b), z=f((.0193*r+.1192*g+.9505*b)/1.08883);
  return [116*y-16,500*(x-y),200*(y-z)];
}
const dist = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);

// Mezcla sustractiva aproximada: media geométrica ponderada de la luz reflejada
let LOG=[];
const RECETAS = [];
const MAX_ACTIVAS = 12;
function armarRecetas(){
BASES=catalogo.filter(t=>t.usar && t.marca===marca).map(t=>({n:t.n,c:t.hex.slice(1).match(/../g).map(x=>parseInt(x,16))}));
LOG = BASES.map(b => b.c.map(v => Math.log(lin(v)+.005)));
RECETAS.length=0;
(function armar(i, resto, p, usadas, t){
  if(i===BASES.length){
    if(!t) return;
    const rgb=[0,1,2].map(ch => srgb(Math.min(1,Math.max(0,Math.exp(p.reduce((s,n,j)=>n?s+n*LOG[j][ch]:s,0)/t)-.005))));
    RECETAS.push({p:p.slice(),t,rgb,lab:lab(rgb)});
    return;
  }
  const max = usadas<MAX_BASES ? resto : 0;
  for(let k=0;k<=max;k++){ p[i]=k; armar(i+1,resto-k,p,usadas+(k>0),t+k); }
  p[i]=0;
})(0,MAX_GOTAS,BASES.map(()=>0),0,0);
}

// Simulación de daltonismo (matrices aproximadas sobre RGB lineal)
const MATRICES={
  protan:[.152,1.053,-.205,.115,.786,.099,-.004,-.048,1.052],
  deutan:[.367,.861,-.228,.280,.673,.047,-.012,.043,.969],
  tritan:[1.256,-.077,-.179,-.078,.931,.148,.005,.691,.304],
  acro:[.2126,.7152,.0722,.2126,.7152,.0722,.2126,.7152,.0722]
};
const LIN=Array.from({length:256},(_,v)=>lin(v));
function ver(c){
  const m=MATRICES[$('vista').value];
  return m ? [0,3,6].map(i=>srgb(Math.min(1,Math.max(0,m[i]*LIN[c[0]]+m[i+1]*LIN[c[1]]+m[i+2]*LIN[c[2]])))) : c;
}
const css = c => hex(ver(c));
const nombre = c => Object.entries(NOMBRES).map(([n,h])=>[n,dist(lab(c),lab(h.slice(1).match(/../g).map(x=>parseInt(x,16))))]).sort((a,b)=>a[1]-b[1])[0][0];
const original=document.createElement('canvas');
function pintar(){
  ctx.drawImage(original,0,0);
  if(!$('vista').value) return;
  const im=ctx.getImageData(0,0,cv.width,cv.height), d=im.data;
  for(let i=0;i<d.length;i+=4){ const c=ver([d[i],d[i+1],d[i+2]]); d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2]; }
  ctx.putImageData(im,0,0);
}

function leer(k,def){ try{ const v=JSON.parse(localStorage.getItem(k)); return Array.isArray(v)?v:def; }catch{ return def; } }
function grabar(k,v){ try{localStorage.setItem(k,JSON.stringify(v))}catch{} }
let catalogo=leer('catalogo',structuredClone(CATALOGO_INICIAL));
// Quien ya tenía un catálogo guardado recupera las genéricas
if(!catalogo.some(t=>t.marca==='Genéricas')) catalogo=[...CATALOGO_INICIAL.filter(t=>t.marca==='Genéricas').map(t=>({...t})),...catalogo];
let marca='Genéricas';
try{ marca=localStorage.getItem('marca')||marca; }catch{}
const activas = m => catalogo.filter(t=>t.usar && t.marca===m).length;
let historial=leer('historial',[]);
let color=[120,160,90], actual;
// Mejor receta para un color (sin tocar la pantalla); null si no hay tintas marcadas
function mejorReceta(meta){
  const L=lab(meta);
  let mejor=Infinity, r0=null;
  for(const r of RECETAS){
    const d=dist(L,r.lab), nota=d+r.t*.05; // ante empate, menos gotas
    if(nota<mejor){mejor=nota; r0={...r,d,meta};}
  }
  return r0;
}
// Lavados: [partes de mezcla, partes de diluyente]. Del más oscuro al más claro
const DILUYENTE='Diluyente';
const LAVADOS=[[1,0],[3,1],[1,1],[1,3],[1,9]];
// Color de un lavado visto sobre fondo claro: mezcla en luz lineal con el blanco
const lavado=(rgb,c)=>rgb.map(v=>srgb(c*lin(v)+(1-c)));
function mostrarLavados(){
  const total=parseFloat($('ml').value);
  $('lavados').replaceChildren(...(actual.t?LAVADOS:[]).map(([a,b])=>{
    const c=a/(a+b), li=document.createElement('li'), m=document.createElement('i'), t=document.createElement('span'), p=document.createElement('b');
    m.style.background=css(lavado(actual.rgb,c));
    const ml=n=>(total*n).toLocaleString('es-AR',{maximumFractionDigits:2})+' ml';
    t.textContent=b?a+' mezcla : '+b+' '+DILUYENTE.toLowerCase()+(total>0?' · '+ml(c)+' + '+ml(1-c):''):'Mezcla pura'+(total>0?' · '+ml(1):'');
    p.textContent=Math.round(c*100)+'%';
    li.append(m,t,p); return li;
  }));
  $('agregarescala').disabled=!actual.t;
}
function calcular(){
  const luz=+$('luz').value/100;
  const meta=color.map(v=>Math.round(luz>0 ? v+(255-v)*luz : v*(1+luz)));
  actual=mejorReceta(meta);
  $('guardar').disabled=$('copiar').disabled=!actual;
  if(!actual) actual={p:BASES.map(()=>0),t:0,d:null,meta,rgb:[128,128,128]};
  for(const [id,c] of [['meta',meta],['mezcla',actual.rgb]]){
    $(id).style.background=css(c);
    $(id).style.color=lab(ver(c))[0]>55?'#000':'#fff';
  }
  $('hex').textContent=hex(meta);
  $('nombre').textContent=nombre(meta);
  const d=actual.d;
  if(window.mostrarPiel) mostrarPiel();
  $('parecido').textContent=d===null?'Marcá al menos una tinta en Mi catálogo':d<3?'Muy parecido':d<8?'Parecido':d<15?'Aproximado':'Difícil de lograr con estas bases';
  // Se arma con nodos y textContent: el nombre de la tinta nunca se interpreta como HTML
  $('gotas').replaceChildren(...BASES.flatMap((b,i)=>{
    if(!actual.p[i]) return [];
    const li=document.createElement('li'), m=document.createElement('i'), q=document.createElement('b');
    li.style.animationDelay=i*40+'ms'; m.style.background=css(b.c);
    q.textContent=cantidad(actual.p[i],actual.t);
    li.append(m,b.n,q); return [li];
  }));
  mostrarLavados();
}
function cantidad(n,t){
  const gotas=n+(n>1?' gotas':' gota'), total=parseFloat($('ml').value);
  return total>0 ? (total*n/t).toLocaleString('es-AR',{maximumFractionDigits:2})+' ml · '+gotas : gotas;
}
const texto = (meta,p,t) => hex(meta)+': '+BASES.map((b,i)=>p[i]?cantidad(p[i],t)+' de '+b.n:'').filter(Boolean).join(' + ');
function elegir(c){ color=c; $('luz').value=0; calcular(); }

function paleta(){
  const d=original.getContext('2d').getImageData(0,0,cv.width,cv.height).data, grupos={};
  for(let i=0;i<d.length;i+=16){
    if(d[i+3]<200) continue;
    const k=(d[i]>>5)+','+(d[i+1]>>5)+','+(d[i+2]>>5);
    const g=grupos[k]||=[0,0,0,0];
    g[0]+=d[i];g[1]+=d[i+1];g[2]+=d[i+2];g[3]++;
  }
  const out=[];
  for(const g of Object.values(grupos).sort((a,b)=>b[3]-a[3])){
    const c=g.slice(0,3).map(v=>Math.round(v/g[3]));
    if(out.every(o=>dist(lab(o),lab(c))>14)) out.push(c);
    if(out.length===14) break;
  }
  $('paleta').replaceChildren(...out.map((c,i)=>{
    const b=document.createElement('button');
    b.style.background=css(c); b.style.animationDelay=i*35+'ms'; b.title=b.ariaLabel=nombre(c)+' '+hex(c); b.dataset.hex=hex(c);
    b.onclick=()=>{ if(multi){ const h=hex(c); sel.has(h)?sel.delete(h):sel.set(h,c); marcarSeleccion(); } elegir(c); };
    return b;
  }));
  marcarSeleccion();
  return out;
}
// Elegir varios colores de la paleta para sumarlos juntos al trabajo
let multi=false;
const sel=new Map(); // hex -> color
function marcarSeleccion(){
  for(const b of $('paleta').children) multi?b.setAttribute('aria-pressed',sel.has(b.dataset.hex)):b.removeAttribute('aria-pressed');
  $('varios').setAttribute('aria-pressed',multi);
  $('varios').textContent=multi?'Listo':'Elegir varios';
  $('agregarvarios').hidden=!multi;
  $('agregarvarios').disabled=!sel.size;
  $('agregarvarios').textContent=sel.size?'Agregar '+sel.size+' al trabajo':'Tocá los colores que quieras';
}
$('varios').onclick=()=>{ multi=!multi; if(!multi) sel.clear(); $('variosaviso').textContent=''; marcarSeleccion(); };
$('agregarvarios').onclick=()=>{
  const r=agregarColores([...sel.values()]);
  $('variosaviso').textContent=r.n+(r.n===1?' color agregado':' colores agregados')+' al trabajo'
    +(r.dup?' · '+r.dup+' ya estaba'+(r.dup>1?'n':''):'')+(r.sin?' · '+r.sin+' sin tintas para calcular':'')+'.';
  sel.clear(); marcarSeleccion();
};
function cargar(w,h,dibujar){
  original.width=cv.width=w; original.height=cv.height=h;
  dibujar(original.getContext('2d'));
  sel.clear(); $('variosaviso').textContent='';
  pintar(); mover(w/2,h/2,false); return paleta();
}
function ejemplo(){
  cargar(600,400,x=>['#8ec5d6','#e9a23b','#8b3a4a','#4f7d4a','#70309a','#f291b5'].forEach((c,i)=>{
    x.fillStyle=c; i ? (x.beginPath(),x.arc(110*i-30,i%2?140:260,95,0,7),x.fill()) : x.fillRect(0,0,600,400);
  }));
}
$('file').onchange=$('foto').onchange=e=>{
  const f=e.target.files[0]; if(!f) return;
  const img=new Image();
  img.onload=()=>{
    const s=Math.min(1,800/Math.max(img.width,img.height)), w=Math.round(img.width*s), h=Math.round(img.height*s);
    const p=cargar(w,h,x=>x.drawImage(img,0,0,w,h));
    URL.revokeObjectURL(img.src);
    if(p[0]) elegir(p[0]);
  };
  img.onerror=()=>alert('No se pudo abrir la imagen. Probá con un JPG o PNG.');
  img.src=URL.createObjectURL(f); e.target.value='';
};
$('vista').onchange=()=>{ pintar(); mover(px,py,false); paleta(); calcular(); mostrarHistorial(); armarBases(); };
const pu=$('puntero'), lupa=$('lupa');
let px=0, py=0;
// Área de muestra: radio en píxeles (0 = un solo punto). Se promedia en luz lineal
try{ const a=localStorage.getItem('area'); if(a!==null && [...$('area').options].some(o=>o.value===a)) $('area').value=a; }catch{}
function muestra(x,y){
  const r=+$('area').value, x0=Math.max(0,x-r), y0=Math.max(0,y-r), x1=Math.min(cv.width-1,x+r), y1=Math.min(cv.height-1,y+r);
  const d=original.getContext('2d').getImageData(x0,y0,x1-x0+1,y1-y0+1).data, s=[0,0,0];
  let n=0;
  for(let i=0;i<d.length;i+=4){ if(d[i+3]<8) continue; s[0]+=LIN[d[i]]; s[1]+=LIN[d[i+1]]; s[2]+=LIN[d[i+2]]; n++; }
  if(!n){ const c=original.getContext('2d').getImageData(x,y,1,1).data; return [c[0],c[1],c[2]]; }
  return s.map(v=>srgb(v/n));
}
function mover(x,y,tomar=true){
  px=Math.min(cv.width-1,Math.max(0,Math.round(x))); py=Math.min(cv.height-1,Math.max(0,Math.round(y)));
  const izq=(px+.5)/cv.width*100+'%', arr=(py+.5)/cv.height*100+'%';
  pu.style.left=lupa.style.left=izq; pu.style.top=lupa.style.top=arr;
  const c=muestra(px,py), r=+$('area').value;
  pu.style.background=css(c);
  // La lupa muestra el área promediada con un recuadro
  const l=lupa.getContext('2d'), N=Math.max(11,2*r+5), k=110/N, lado=(2*r+1)*k, ini=(110-lado)/2;
  l.imageSmoothingEnabled=false; l.clearRect(0,0,110,110); l.drawImage(cv,px-(N-1)/2,py-(N-1)/2,N,N,0,0,110,110);
  l.strokeStyle='#000'; l.lineWidth=3; l.strokeRect(ini,ini,lado,lado);
  l.strokeStyle='#fff'; l.lineWidth=1; l.strokeRect(ini,ini,lado,lado);
  if(tomar) elegir(c);
}
$('area').onchange=()=>{ try{localStorage.setItem('area',$('area').value)}catch{} mover(px,py); };
const desde = e => { const r=cv.getBoundingClientRect(); mover((e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height); };
cv.onclick=desde;
pu.onpointerdown=e=>{ pu.setPointerCapture(e.pointerId); lupa.hidden=false; desde(e); };
pu.onpointermove=e=>{ if(pu.hasPointerCapture(e.pointerId)) desde(e); };
pu.onpointerup=pu.onpointercancel=pu.onlostpointercapture=()=>lupa.hidden=true;
pu.onkeydown=e=>{
  const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(!m) return;
  e.preventDefault(); const paso=e.shiftKey?10:1; mover(px+m[0]*paso,py+m[1]*paso);
};
$('luz').oninput=calcular;
function copiar(btn,texto){
  const antes=btn.textContent;
  navigator.clipboard.writeText(texto).then(()=>btn.textContent='Copiado',()=>btn.textContent='No se pudo copiar')
    .finally(()=>setTimeout(()=>btn.textContent=antes,1500));
}
$('copiar').onclick=e=>copiar(e.target,texto(actual.meta,actual.p,actual.t));
$('link').onclick=e=>copiar(e.target,location.href.split('#')[0]+'#'+hex(actual.meta).slice(1));

const root=document.documentElement;
const TEMAS=[
  ['claro','Claro','#eef1f4','#ffffff','#2b50d9','#8a4fff'],
  ['oscuro','Oscuro','#141a22','#1e2733','#8ea6ff','#c58aff'],
  ['tinta','Tinta','#0e0e0e','#1a1a1a','#ff4d3d','#ffb347'],
  ['neon','Neón','#0b0720','#161033','#00f0ff','#ff2bd6'],
  ['oceano','Océano','#062a3a','#0c3d52','#4fd8e6','#7fa8ff'],
  ['bosque','Bosque','#14231b','#1d3327','#a8d672','#f0d36a'],
  ['atardecer','Atardecer','#2a1426','#3d1d36','#ffa65c','#ff5e87']
];
function aplicarTema(id,xy){
  const poner=()=>{
    root.dataset.tema=id;
    try{localStorage.setItem('tema',id)}catch{}
    const m=document.querySelector('meta[name=theme-color]'); if(m) m.content=getComputedStyle(root).getPropertyValue('--bg').trim()||m.content;
    for(const b of document.querySelectorAll('.tm')) b.setAttribute('aria-pressed',b.dataset.id===id);
  };
  if(!xy || !document.startViewTransition || matchMedia('(prefers-reduced-motion:reduce)').matches) return poner();
  const r=Math.hypot(Math.max(xy[0],innerWidth-xy[0]),Math.max(xy[1],innerHeight-xy[1]));
  document.startViewTransition(poner).ready.then(()=>root.animate(
    {clipPath:[`circle(0 at ${xy[0]}px ${xy[1]}px)`,`circle(${r}px at ${xy[0]}px ${xy[1]}px)`]},
    {duration:650,easing:'cubic-bezier(.3,.7,.2,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{});
}
$('opciones').replaceChildren(...TEMAS.map(([id,nom,b,c,a,a2])=>{
  const t=document.createElement('button'); t.className='tm'; t.dataset.id=id;
  t.style.cssText=`--b:${b};--c:${c};--a:${a};--a2:${a2}`;
  t.innerHTML='<i></i><span></span>'; t.lastChild.textContent=nom;
  t.onclick=e=>aplicarTema(id,[e.clientX||innerWidth/2,e.clientY||innerHeight/2]);
  return t;
}));
aplicarTema(TEMAS.some(t=>t[0]===root.dataset.tema)?root.dataset.tema:'oscuro');
$('tema').onclick=()=>$('temas').showModal();
// Efecto de onda al tocar botones
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest&&e.target.closest('button'); if(!b||b.disabled||b.id==='puntero'||matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const r=b.getBoundingClientRect(), d=Math.max(r.width,r.height)/2, s=document.createElement('span');
  s.className='rip'; s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;
  b.appendChild(s); setTimeout(()=>s.remove(),650);
});
$('ml').oninput=()=>{ calcular(); mostrarHistorial(); };
let editando=null;
function actualizarCatalogo(){ grabar('catalogo',catalogo); armarRecetas(); armarBases(); calcular(); }
function armarBases(){
  const marcas=[...new Set(catalogo.map(t=>t.marca))];
  if(!marcas.includes(marca)){ marca=marcas[0]||'Genéricas'; armarRecetas(); calcular(); }
  $('marca').replaceChildren(...marcas.map(m=>{ const o=document.createElement('option'); o.value=o.textContent=m; return o; }));
  $('marca').value=marca;
  $('bases').replaceChildren(...catalogo.map((t,i)=>[t,i]).filter(([t])=>t.marca===marca).map(([t,i])=>{
    const fila=document.createElement('div'), l=document.createElement('label'), x=document.createElement('input'),
      m=document.createElement('i'), ed=document.createElement('button'), del=document.createElement('button');
    x.type='checkbox'; x.checked=t.usar;
    x.onchange=()=>{
      if(x.checked && activas(t.marca)>=MAX_ACTIVAS){ x.checked=false; $('cataviso').textContent='Podés usar hasta '+MAX_ACTIVAS+' tintas a la vez. Desmarcá una.'; return; }
      t.usar=x.checked; $('cataviso').textContent=''; actualizarCatalogo();
    };
    m.style.background=css(t.hex.slice(1).match(/../g).map(v=>parseInt(v,16)));
    l.append(x,m,' '+t.n+(t.cod?' · '+t.cod:'')+' · '+t.marca);
    ed.textContent='Editar'; ed.onclick=()=>{ editando=t; $('tn').value=t.n; $('tc').value=t.cod; $('tm').value=t.marca; $('th').value=t.hex; $('tn').focus(); };
    del.textContent='✕'; del.ariaLabel='Borrar '+t.n;
    del.onclick=()=>{
      if(del.textContent==='✕'){ del.textContent='¿Borrar?'; return; }
      catalogo.splice(i,1); if(editando===t) editando=null; actualizarCatalogo();
    };
    fila.append(l,ed,del); return fila;
  }));
}
function elegirMarca(m){ marca=m; try{localStorage.setItem('marca',m)}catch{} }
$('marca').onchange=e=>{ elegirMarca(e.target.value); $('tm').value=marca; actualizarCatalogo(); };
$('tpuntero').onclick=()=>$('th').value=hex(color).toLowerCase();
$('tguardar').onclick=()=>{
  const n=$('tn').value.trim();
  if(!n){ $('cataviso').textContent='Poné el nombre de la tinta.'; return; }
  if(catalogo.some(k=>k!==editando && k.n.toLowerCase()===n.toLowerCase())){ $('cataviso').textContent='Ya hay una tinta con ese nombre.'; return; }
  const datos={n,cod:$('tc').value.trim(),marca:$('tm').value.trim()||'Sin marca',hex:$('th').value};
  if(editando) Object.assign(editando,datos);
  else catalogo.push({...datos,usar:activas(datos.marca)<MAX_ACTIVAS});
  editando=null; $('tn').value=$('tc').value=''; elegirMarca(datos.marca); $('cataviso').textContent='Tinta guardada.'; actualizarCatalogo();
};
function mostrarHistorial(){
  // Se guarda por nombre de base para que sirva aunque cambie data.js
  $('historial').replaceChildren(...historial.map((r,i)=>{
    const li=document.createElement('li'), ver1=document.createElement('button'), del=document.createElement('button');
    const c=r.hex.slice(1).match(/../g).map(x=>parseInt(x,16));
    const t=Object.values(r.bases).reduce((a,n)=>a+n,0);
    ver1.textContent=hex(c)+': '+Object.entries(r.bases).map(([b,n])=>cantidad(n,t)+' de '+b).join(' + '); ver1.style.borderLeft='18px solid '+css(c);
    ver1.onclick=()=>{ elegir(c); $('receta').scrollIntoView({behavior:'smooth'}); };
    del.textContent='✕'; del.ariaLabel='Borrar '+r.hex;
    del.onclick=()=>{ historial.splice(i,1); grabar('historial',historial); mostrarHistorial(); };
    li.append(ver1,del); return li;
  }));
  if(!historial.length) $('historial').textContent='Todavía no guardaste recetas.';
}
$('guardar').onclick=()=>{
  const r={hex:hex(actual.meta),bases:Object.fromEntries(BASES.map((b,i)=>[b.n,actual.p[i]]).filter(x=>x[1]))};
  historial=[r,...historial.filter(x=>x.hex!==r.hex)].slice(0,30);
  grabar('historial',historial); mostrarHistorial();
};
armarRecetas();
ejemplo();
armarBases(); mostrarHistorial();
const h=location.hash.slice(1);
elegir(/^[0-9a-f]{6}$/i.test(h)?h.match(/../g).map(x=>parseInt(x,16)):[79,125,74]);
