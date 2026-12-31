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
/* Ilmoitus haasteesta. Näkyvissä oleva sovellus näyttää haasteen itse, mutta Applen laitteilla ilmoitus on pakko näyttää aina. */
const OMA=()=>self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>L.filter(c=>c.url.startsWith(self.registration.scope)));
self.addEventListener('push',e=>{
  let d;try{d=e.data.json()}catch(x){d={otsikko:'Kaveri haastoi sinut',teksti:'Avaa Etäpeli ja vastaa.'}}
  e.waitUntil(OMA().then(L=>!/iPhone|iPad|Macintosh/.test(navigator.userAgent)&&L.some(c=>c.visibilityState==='visible')?0:self.registration.showNotification(d.otsikko,{body:d.teksti,icon:'icon-192.png',badge:'icon-badge.png',lang:'fi',tag:d.peli||'haaste',renotify:true})));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();e.waitUntil(OMA().then(L=>{if(!L[0])return self.clients.openWindow(self.registration.scope+'#eta');L[0].postMessage({eta:1});return L[0].focus()}));
});
