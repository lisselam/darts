/* Darts-laskuri: sivu haetaan aina verkosta, ja välimuistia käytetään vain ilman yhteyttä. */
const C='darts-2';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.add(new Request('./',{cache:'reload'}))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('darts-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  if(r.mode==='navigate'&&u.origin===location.origin){
    e.respondWith(fetch(r.url,{cache:'no-cache'}).then(x=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put('./',y)))}return x}).catch(()=>caches.open(C).then(c=>c.match('./')).then(x=>x||Response.error())));
  }else if((u.origin===location.origin&&/\/caller-(fi|en)\.js$/.test(u.pathname))||(u.host==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'))||u.host==='fonts.gstatic.com'||u.host==='fonts.googleapis.com'){
    e.respondWith(caches.open(C).then(c=>c.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x}))));
  }
});
