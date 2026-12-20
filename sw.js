/* Board game Craft — service worker: makes the app work fully offline.
   Strategy: precache the app shell on install; serve cache first, refresh in the background. */
const CACHE = 'bgcraft-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'];

self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', e=>{
  e.waitUntil(
    caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())
  );
});
self.addEventListener('fetch', e=>{
  const req = e.request;
  if(req.method!=='GET') return;
  const url = new URL(req.url);
  if(url.origin!==self.location.origin) return;           // GitHub API, CDNs, etc.: leave to the network
  e.respondWith(
    caches.match(req, {ignoreSearch:true}).then(hit=>{
      const refresh = fetch(req).then(res=>{
        if(res && res.ok){ const copy = res.clone(); caches.open(CACHE).then(c=>c.put(req, copy)); }
        return res;
      }).catch(()=>null);
      if(hit){ e.waitUntil(refresh); return hit; }
      return refresh.then(res=> res || (req.mode==='navigate' ? caches.match('./index.html') : Response.error()));
    })
  );
});
