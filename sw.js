/*! © 2026 Fabrizio Pindave (@rebelkidfbrii). Todos los derechos reservados. */
const CACHE='gota-v13';
const ARCHIVOS=["./", "styles.css?v=12", "jszip.min.js", "data.js?v=12", "script.js?v=12", "trabajo.js?v=12", "copia.js?v=12", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "favicon.png", "favicon.svg", "icon-maskable-512.png", "instalar.mp4"];
self.addEventListener('install',e=>{ self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARCHIVOS))); });
self.addEventListener('activate',e=>e.waitUntil(caches.keys()
  .then(k=>Promise.all(k.filter(n=>n.startsWith('gota-')&&n!==CACHE).map(n=>caches.delete(n))))
  .then(()=>self.clients.claim())));
// Primero internet (para recibir cambios); sin conexión, la copia guardada
// Safari pide el video por rangos (206): se sirve desde la copia cortando el archivo
async function rango(req){
  const full=await caches.match(req.url); if(!full) return Response.error();
  const buf=await full.arrayBuffer(), m=/bytes=(\d*)-(\d*)/.exec(req.headers.get('range')||'');
  const ini=m&&m[1]?+m[1]:0, fin=m&&m[2]?Math.min(+m[2],buf.byteLength-1):buf.byteLength-1;
  return new Response(buf.slice(ini,fin+1),{status:206,headers:{'Content-Type':'video/mp4','Content-Length':fin-ini+1,'Content-Range':'bytes '+ini+'-'+fin+'/'+buf.byteLength}});
}
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET' || !e.request.url.startsWith('http')) return;
  const esRango=e.request.headers.has('range');
  e.respondWith(fetch(e.request).then(r=>{
    if(r.status===200 || r.type==='opaque'){ const copia=r.clone(); e.waitUntil(caches.open(CACHE).then(c=>c.put(e.request,copia))); }
    return r;
  }).catch(()=>esRango?rango(e.request):caches.match(e.request,{ignoreSearch:e.request.mode==='navigate'}).then(r=>r||Response.error())));
});
