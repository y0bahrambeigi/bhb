const scope = new URL(self.registration.scope).pathname
const prefix='pajouhyar:'+scope+':'
const cacheName=prefix+'v1'
const files=['./','./index.html','./style.css','./app.js','./icons.js','./local.js','./data.js','./tower.svg','./bridge.svg','./paper.svg','./font.woff2','./SGDLS_FULL_30RUN_35070_P4.csv','./manifest.webmanifest','./icon-192.png','./icon-512.png']
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files))))
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
const allowed=new Set(files.map(x=>new URL(x,self.registration.scope).href))
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!allowed.has(event.request.url))return
  event.respondWith(fetch(event.request).then(async response=>{
    if(response.ok)await (await caches.open(cacheName)).put(event.request,response.clone())
    return response
  }).catch(async()=>await (await caches.open(cacheName)).match(event.request)||Response.error()))
})
