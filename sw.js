/* Prism Lab offline shell: only public application assets, never photos. */
'use strict';
const BASE=new URL('./',self.registration.scope);
const PREFIX='prism-lab-shell:'+BASE.pathname+':';
const CACHE=PREFIX+'1.1.2';
const FILES=['./','index.html','manifest.webmanifest','icons/apple-touch-icon.png','icons/icon-192.png','icons/icon-512.png'];
const URLS=new Set(FILES.map(path=>new URL(path,BASE).href));
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(FILES.map(p=>new Request(new URL(p,BASE),{cache:'reload'})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==BASE.origin||!u.pathname.startsWith(BASE.pathname))return;
 const page=u.pathname===BASE.pathname||u.pathname===new URL('index.html',BASE).pathname;
 const isAppPage=page&&req.mode==='navigate';
 const key=isAppPage?new URL('index.html',BASE).href:u.href;
 if(!isAppPage&&!URLS.has(key))return;
 e.respondWith((async()=>{
   const c=await caches.open(CACHE);
   try {const r=await fetch(req);if(r.ok&&r.type!=='opaque')await c.put(key,r.clone());else if(isAppPage){const saved=await c.match(key);if(saved)return saved}return r;}
   catch(err){const saved=await c.match(key);if(saved)return saved;throw err;}
 })());
});
