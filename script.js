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
const LOG = BASES.map(b => b.c.map(v => Math.log(lin(v)+.005)));
const RECETAS = [];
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

let color=[120,160,90], actual;
function calcular(){
  const luz=+$('luz').value/100;
  const meta=color.map(v=>Math.round(luz>0 ? v+(255-v)*luz : v*(1+luz)));
  const L=lab(meta);
  let mejor=Infinity;
  for(const r of RECETAS){
    const d=dist(L,r.lab), nota=d+r.t*.05; // ante empate, menos gotas
    if(nota<mejor){mejor=nota; actual={...r,d,meta};}
  }
  for(const [id,c] of [['meta',meta],['mezcla',actual.rgb]]){
    $(id).style.background=css(c);
    $(id).style.color=lab(ver(c))[0]>55?'#000':'#fff';
  }
  $('hex').textContent=hex(meta);
  $('nombre').textContent=nombre(meta);
  const d=actual.d;
  $('parecido').textContent=d<3?'Muy parecido':d<8?'Parecido':d<15?'Aproximado':'Difícil de lograr con estas bases';
  $('gotas').innerHTML=BASES.map((b,i)=>actual.p[i]?`<li style="animation-delay:${i*40}ms"><i style="background:${css(b.c)}"></i>${b.n}<b>${actual.p[i]} ${actual.p[i]>1?'gotas':'gota'}</b></li>`:'').join('');
}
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
    b.style.background=css(c); b.style.animationDelay=i*35+'ms'; b.title=b.ariaLabel=nombre(c)+' '+hex(c); b.onclick=()=>elegir(c);
    return b;
  }));
  return out;
}
function cargar(w,h,dibujar){
  original.width=cv.width=w; original.height=cv.height=h;
  dibujar(original.getContext('2d'));
  pintar(); return paleta();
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
$('vista').onchange=()=>{ pintar(); paleta(); calcular(); };
cv.onclick=e=>{
  const r=cv.getBoundingClientRect();
  const d=original.getContext('2d').getImageData((e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height,1,1).data;
  elegir([d[0],d[1],d[2]]);
};
$('luz').oninput=calcular;
function copiar(btn,texto){
  const antes=btn.textContent;
  navigator.clipboard.writeText(texto).then(()=>btn.textContent='Copiado',()=>btn.textContent='No se pudo copiar')
    .finally(()=>setTimeout(()=>btn.textContent=antes,1500));
}
$('copiar').onclick=e=>copiar(e.target,hex(actual.meta)+': '+BASES.map((b,i)=>actual.p[i]?actual.p[i]+' '+b.n:'').filter(Boolean).join(' + '));
$('link').onclick=e=>copiar(e.target,location.href.split('#')[0]+'#'+hex(actual.meta).slice(1));

const root=document.documentElement;
let tema; try{tema=localStorage.getItem('tema')}catch{}
root.dataset.tema=tema||(matchMedia('(prefers-color-scheme:dark)').matches?'oscuro':'claro');
$('tema').onclick=()=>{
  root.dataset.tema=root.dataset.tema==='oscuro'?'claro':'oscuro';
  try{localStorage.setItem('tema',root.dataset.tema)}catch{}
};
ejemplo();
const h=location.hash.slice(1);
elegir(/^[0-9a-f]{6}$/i.test(h)?h.match(/../g).map(x=>parseInt(x,16)):[79,125,74]);
