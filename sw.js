const cacheName='egypt-masri-2',root=self.registration.scope
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(['index.html','app.webmanifest','icon.png'].map(x=>new Request(root+x,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||!url.href.startsWith(root))return
 const path=url.pathname.slice(new URL(root).pathname.length)||'index.html'
 if(!['index.html','icon.png','app.webmanifest'].includes(path))return
 const key=root+path
 const remote=caches.open(cacheName).then(async cache=>{
 const r=await fetch(e.request,{cache:'no-cache'})
 if(r.ok&&r.status===200)await cache.put(key,r.clone())
 return r
 })
 e.waitUntil(remote.catch(()=>{}))
 e.respondWith((async()=>{
 const local=await (await caches.open(cacheName)).match(key)
 if(!local)return remote
 return Promise.race([remote.then(r=>r.ok?r:local).catch(()=>local),new Promise(resolve=>setTimeout(()=>resolve(local),1200))])
 })())
})
