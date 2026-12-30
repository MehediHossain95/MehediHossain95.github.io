// Cache only this site's public pages and assets. Never cache query strings or form data.
const prefix='mh-portfolio-';
const version=prefix+'20261230.1';
const pages=["/","/training.html","/projects/monitoring/","/projects/dhakacart/","/projects/mail/","/projects/linux/","/projects/docker/","/projects/zain-hms/","/projects/ai-copilot/"];
const core=["/styles.css","/script.js","/assets/fonts/geist.woff2","/assets/fonts/mono.woff2","/assets/fonts/pixel.woff2","/assets/mark.svg","/assets/robot-560.webp","/assets/mehedi-640.webp","/assets/monitoring.svg","/assets/dhakacart.svg","/assets/mail.svg","/assets/zain-hms.svg","/assets/ai-copilot.svg"];
const icons=["/assets/security.svg","/assets/network.svg","/assets/cloud.svg","/assets/code.svg"];
const allowed=new Set([...pages,...core,...icons]);

self.addEventListener('install', event=>{
  event.waitUntil(caches.open(version).then(cache=>cache.addAll([...allowed])));
});

self.addEventListener('activate', event=>{
  event.waitUntil((async()=>{
    for (const name of await caches.keys()) {
      if(name.startsWith(prefix)&&name!==version)await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event=>{
  const request=event.request;
  const {origin,pathname,search}=new URL(request.url);
  if(request.method!=='GET'||origin!==self.location.origin||search||request.headers.has('range'))return;
  const path=pathname.replace(/\/index\.html$/,'/');
  if(!allowed.has(path)&&!/^\/assets\/[a-z0-9._/-]+\.(webp|png|svg|woff2|js|css)$/.test(path))return;
  event.respondWith((async()=>{
    const cache=await caches.open(version);
    try {
      const response=await fetch(request);
      if(response.ok&&!response.redirected&&response.type==='basic'){
        const copy=response.clone();
        event.waitUntil(cache.put(path,copy).catch(()=>{}));
      }
      return response;
    }catch {
      const smaller=path.replace('robot-1120','robot-560').replace('mehedi-1200','mehedi-640');
      return await cache.match(path)||await cache.match(smaller)||Response.error();
    }
  })());
});
