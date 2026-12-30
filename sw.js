const art='riandetta-portraits-19';
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('riandetta-portraits-')&&key!==art)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.mode==='navigate'&&req.method==='GET'){
  const url=new URL(req.url),scope=new URL(self.registration.scope);
  if(url.origin===scope.origin&&(url.pathname===scope.pathname||url.pathname===scope.pathname+'index.html')){
   // The launch page selects the script versions. Never satisfy it from the browser's HTTP cache.
   event.respondWith(fetch(req,{cache:'no-store'}));
  }
  return;
 }
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope+'img/')||req.destination!=='image')return;
 event.respondWith((async()=>{
  const cached=await caches.match(req,{cacheName:art});
  if(cached)return cached;
  const response=await fetch(req);
  if(response.ok&&response.type==='basic'&&response.headers.get('content-type')?.startsWith('image/')){
   const copy=response.clone();
   try{await (await caches.open(art)).put(req,copy);}catch{}
  }
  return response;
 })());
});