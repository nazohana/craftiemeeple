/* Board game Craft — service worker: makes the app work fully offline and update itself.
   The page (index.html) is network-first, so a new version shows up as soon as there is internet;
   everything else is cache-first with a background refresh. Bump CACHE on each release. */
const CACHE = 'bgcraft-v6';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './libs/three-bgc.min.js'];

self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u, {cache:'reload'})))).then(()=>self.skipWaiting()));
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
  const isPage = req.mode==='navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
  if(isPage){
    e.respondWith(
      fetch(req, {cache:'no-store'}).then(res=>{
        if(res && res.ok){ const copy = res.clone(); caches.open(CACHE).then(c=>c.put('./index.html', copy)); }
        return res;
      }).catch(()=>caches.match('./index.html'))
    );
    return;
  }
  e.respondWith(
    caches.match(req, {ignoreSearch:true}).then(hit=>{
      const refresh = fetch(req).then(res=>{
        if(res && res.ok){ const copy = res.clone(); caches.open(CACHE).then(c=>c.put(req, copy)); }
        return res;
      }).catch(()=>null);
      if(hit){ e.waitUntil(refresh); return hit; }
      return refresh.then(res=> res || Response.error());
    })
  );
});
