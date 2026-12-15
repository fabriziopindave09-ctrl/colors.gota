/*! © 2026 Fabrizio Pindave (@rebelkidfbrii). Todos los derechos reservados. */
const CACHE='gota-v10';
const ARCHIVOS=["./", "styles.css?v=10", "jszip.min.js", "data.js?v=10", "script.js?v=10", "trabajo.js?v=10", "copia.js?v=10", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "favicon.png"];
self.addEventListener('install',e=>{ self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARCHIVOS))); });
self.addEventListener('activate',e=>e.waitUntil(caches.keys()
  .then(k=>Promise.all(k.filter(n=>n.startsWith('gota-')&&n!==CACHE).map(n=>caches.delete(n))))
  .then(()=>self.clients.claim())));
// Primero internet (para recibir cambios); sin conexión, la copia guardada
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET' || !e.request.url.startsWith('http')) return;
  e.respondWith(fetch(e.request).then(r=>{
    if(r.ok || r.type==='opaque'){ const copia=r.clone(); e.waitUntil(caches.open(CACHE).then(c=>c.put(e.request,copia))); }
    return r;
  }).catch(()=>caches.match(e.request,{ignoreSearch:e.request.mode==='navigate'}).then(r=>r||Response.error())));
});
