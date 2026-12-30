// Dezoito without internet. The internet always comes first, so nobody stays on an old version: the copy is only for when it can't be reached.
const VERSION='__VERSION__',FILES=__FILES__,CACHE='dezoito-'+VERSION;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'no-cache'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('dezoito-')&&k!=CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
  // Not ours to keep: payments and the leaderboard, sign-in, music (it loads in pieces), and anything we have no copy of.
  if(r.method!='GET'||u.origin!=location.origin||u.pathname.startsWith('/api/')||u.pathname.startsWith('/__/')||!FILES.includes(u.pathname))return;
  e.respondWith((async()=>{const net=fetch(r),copy=async()=>(await caches.open(CACHE)).match(u.pathname);
    // A page that is stuck on a very bad connection falls back too. Its next opening tries the internet again.
    if(r.mode=='navigate'){net.catch(()=>{});const slow=new Promise(f=>setTimeout(f,6000)).then(copy);
      return Promise.race([net.then(x=>x.status>=500?copy().then(c=>c||x):x,()=>copy().then(c=>c||Response.error())),slow.then(c=>c||net)])}
    try{return await net}catch(err){const c=await copy();if(c)return c;throw err}})())});
