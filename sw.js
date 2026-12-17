const C='ttq-a8690051';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-512.png'];
/* logos and photos you may add later; missing ones are skipped */
const EXTRA=["pa-app-logo.png", "oth-logo.png", "tampines-map.jpg", "photo-tree.jpg", "photo-village.jpg", "photo-panther.jpg", "photo-horse.jpg", "photo-gasing.jpg", "photo-playground.jpg", "photo-cc.jpg", "photo-chingay.jpg", "photo-firecracker.jpg", "photo-kakis.jpg", "photo-tokens.jpg", "photo-kakisage.jpg", "photo-divisions.jpg", "photo-population.jpg", "photo-volunteer.jpg", "photo-pails.jpg", "photo-drums.jpg", "photo-neighbours.jpg", "photo-oth.jpg"];
const fresh=f=>new Request(f,{cache:'reload'});
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(async c=>{
  await c.addAll(CORE.map(fresh));
  await Promise.all(EXTRA.map(f=>fetch(fresh(f)).then(r=>r.ok&&c.put(f,r)).catch(()=>{})));
}).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('ttq-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const save=(req,res)=>{if(res.ok&&req.url.startsWith(self.location.origin)){const copy=res.clone();caches.open(C).then(c=>c.put(req,copy))}return res};
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const cached=()=>caches.match(req,{ignoreSearch:true});
  const path=new URL(req.url).pathname;
  if(req.mode==='navigate'||path.endsWith('/')||path.endsWith('/index.html')){
    /* the game page: newest copy when online, saved copy when offline or very slow */
    const net=fetch(req.url,{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return save(req,r)});
    const saved=()=>cached().then(r=>r||caches.match('./index.html'));
    const slow=new Promise(r=>setTimeout(r,3000)).then(saved).then(r=>r||net);
    /* Cloudflare forwards index.html to /, and browsers refuse a forwarded copy, so hand over a plain one */
    const plain=r=>r&&r.redirected?new Response(r.body,{status:r.status,headers:r.headers}):r;
    e.respondWith(Promise.race([net.catch(saved),slow]).then(plain));
    return;
  }
  e.respondWith(cached().then(r=>r||fetch(req).then(res=>save(req,res))));
});
