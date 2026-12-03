const CACHE='camilife-v35-test-1:'+self.registration.scope;
const ASSETS=["./", "./index.html", "./integration.mjs", "./import.mjs", "./vault.mjs", "./vault.css", "./app-template.txt", "./manifest.webmanifest", "./icons/apple-touch-icon.png", "./icons/icon-192.png", "./icons/icon-512.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k==='camilife-v34-test-1:'+self.registration.scope)await caches.delete(k);await self.clients.claim();})()));
const allowed=new Set(ASSETS.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!allowed.has(e.request.url))return;e.respondWith(caches.open(CACHE).then(async c=>{const r=await c.match(e.request.url);return r||fetch(e.request);}));});
