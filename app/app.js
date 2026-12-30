// Keeps the offline copy, and brings an app that was left open up to date.
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol)){const sw=navigator.serviceWorker,had=!!sw.controller;let reg,fresh=false,touched=true;
  addEventListener('load',()=>sw.register('/sw.js',{updateViaCache:'none'}).then(r=>{reg=r;if(had)return r.update()}).catch(e=>console.warn('offline copy',e.message)));
  // A Home Screen app can stay open for days. When the player comes back and a newer version is out, load it, but only from the
  // home page, before they touch anything: never during a game or with a window open.
  const quiet=()=>document.getElementById('tabs')&&!document.documentElement.classList.contains('play')&&!document.querySelector('dialog[open]');
  const swap=()=>{if(fresh&&!touched&&document.visibilityState=='visible'&&quiet()){fresh=false;location.reload()}};
  for(const t of['pointerdown','keydown'])addEventListener(t,()=>{touched=true},true);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState!='visible')return;touched=false;swap();reg?.update().catch(()=>{})});
  sw.addEventListener('controllerchange',()=>{if(had||fresh)fresh=true;swap()})}
