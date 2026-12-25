const C='cofre-juegos-v1';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{ const r=e.request; if(r.method!=='GET') return; const u=new URL(r.url); const mio=u.origin===location.origin&&u.pathname.indexOf('/plataformas/')===0; const fuente=/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com/.test(u.host); if(!mio&&!fuente) return;
  e.respondWith(caches.open(C).then(c=>c.match(r).then(m=>{ if(m&&u.pathname.indexOf('/motor/')>0) return m; const red=fetch(r).then(x=>{ if(x&&(x.ok||x.type==='opaque')) c.put(r,x.clone()); return x; }).catch(()=>m); return m||red; }))); });