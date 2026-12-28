const CACHE='latihub-v1';
const FILE=['./','index.html','style.css','app.js','kalender.js','manifest.json','icon-192.png','icon-512.png'];

self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILE)));
});
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys()
    .then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim())
));

// Ada internet: ambil versi terbaru. Tidak ada: pakai simpanan.
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const sendiri=new URL(req.url).origin===location.origin;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{
      const res=await fetch(req,sendiri?{cache:'no-cache'}:undefined);
      if(res.ok||res.type==='opaque')cache.put(req,res.clone()).catch(()=>{});
      return res;
    }catch(err){
      const simpan=await cache.match(req,{ignoreSearch:true});
      if(simpan)return simpan;
      throw err;
    }
  })());
});
