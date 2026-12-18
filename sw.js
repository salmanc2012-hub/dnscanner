const CACHE='dn-scanner-v1';
const HOSTS=['cdn.jsdelivr.net','cdnjs.cloudflare.com','tessdata.projectnaptha.com'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','index.html','manifest.webmanifest'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin!==location.origin&&!HOSTS.includes(u.hostname))return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const hit=await c.match(r,{ignoreSearch:true});
    if(hit)return hit;
    try{
      const res=await fetch(r);
      if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());
      return res;
    }catch(err){
      if(r.mode==='navigate'){const i=await c.match('index.html');if(i)return i}
      throw err;
    }
  })());
});
