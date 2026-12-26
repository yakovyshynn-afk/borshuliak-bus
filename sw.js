/* блокнот відкривається без інтернету; з кожним випуском піднімати номер. Записи тут не зберігаються. */
const C="pas-ua-it-v5";
const FILES=["./","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("pas-ua-it-")&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin)return;
  if(e.request.mode==="navigate"){
    const net=fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put("./",k)));}return r;});
    const slow=new Promise(r=>setTimeout(r,4000)).then(()=>caches.match("./")).then(r=>r||net);
    e.respondWith(Promise.race([net,slow]).catch(()=>caches.match("./").then(r=>r||Response.error())));
  }else{
    e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())));
  }
});
