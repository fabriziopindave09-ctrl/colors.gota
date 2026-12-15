/*! © 2026 Fabrizio Pindave (@rebelkidfbrii). Todos los derechos reservados. */
// Pestañas
function abrirPestana(id){
  for(const s of document.querySelectorAll('main>section')) s.hidden=s.dataset.tab!==id;
  for(const b of document.querySelectorAll('nav button')) b.setAttribute('aria-pressed',b.dataset.tab===id);
}
for(const b of document.querySelectorAll('nav button')) b.onclick=()=>{ abrirPestana(b.dataset.tab); scrollTo(0,0); };
abrirPestana('color');

// Copia de seguridad
const esTexto = v => typeof v==='string';
const esHex = v => esTexto(v) && /^#[0-9a-f]{6}$/i.test(v);
const esBases = v => v && typeof v==='object' && Object.values(v).every(n=>Number.isFinite(n)&&n>0);
const VALIDOS={
  catalogo:t=>t && esTexto(t.n) && esTexto(t.marca) && esTexto(t.cod) && esHex(t.hex),
  fichas:f=>f && esTexto(f.nombre) && Array.isArray(f.colores) && f.colores.every(c=>esHex(c.hex)&&esBases(c.bases)&&Number.isFinite(c.ml)) && f.insumos && typeof f.insumos==='object' && (!f.foto || /^data:image\//.test(f.foto)),
  historial:r=>r && esHex(r.hex) && esBases(r.bases)
};
const CLAVE={catalogo:t=>t.n.toLowerCase(),fichas:f=>f.nombre,historial:r=>r.hex};
// Lo importado reemplaza a lo que tenga el mismo nombre; lo demás se conserva
function unir(actuales,nuevos,clave){
  const m=new Map(actuales.map(x=>[clave(x),x]));
  for(const x of nuevos) m.set(clave(x),x);
  return [...m.values()];
}
$('exportar').onclick=async()=>{
  const zip=new JSZip();
  zip.file('copia.json',JSON.stringify({app:'gota',version:1,catalogo,fichas,historial}));
  const blob=await zip.generateAsync({type:'blob',compression:'DEFLATE'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob); a.download='gota-copia-'+new Date().toLocaleDateString('sv')+'.zip';
  document.body.append(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  $('copiaaviso').textContent='Copia creada. Guardala en Archivos o en la nube.';
};
$('importar').onchange=async e=>{
  const f=e.target.files[0]; e.target.value=''; if(!f) return;
  const antes={};
  try{
    const json=(await JSZip.loadAsync(f)).file('copia.json');
    const d=JSON.parse(await json.async('string'));
    if(d.app!=='gota' || !Object.keys(VALIDOS).every(k=>Array.isArray(d[k]) && d[k].every(VALIDOS[k]))) throw 0;
    const actuales={catalogo,fichas,historial};
    for(const k in VALIDOS) antes[k]=localStorage.getItem(k);
    for(const k in VALIDOS) localStorage.setItem(k,JSON.stringify(unir(actuales[k],d[k],CLAVE[k])));
    location.reload();
  }catch{
    for(const [k,v] of Object.entries(antes)) try{ v===null?localStorage.removeItem(k):localStorage.setItem(k,v); }catch{}
    $('copiaaviso').textContent='No se pudo importar: elegí un zip exportado desde Gota y revisá que haya espacio.';
  }
};
