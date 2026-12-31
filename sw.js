// عامل الخدمة: يحفظ ملفات التطبيق على الجهاز ليعمل بدون إنترنت
const CACHE='dq-v1';
const LOCAL=['./','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png'];
const LIBS=[
 "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js",
 "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js",
 "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js",
 "https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js",
 "https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;800&display=swap"
];
const HOSTS=['www.gstatic.com','fonts.gstatic.com','fonts.googleapis.com','cdn.sheetjs.com'];
const keep=async(req,res)=>{if(res.ok||res.type==='opaque')await(await caches.open(CACHE)).put(req,res.clone());return res};
self.addEventListener('install',e=>e.waitUntil((async()=>{await(await caches.open(CACHE)).addAll(LOCAL);
 await Promise.allSettled(LIBS.map(async u=>keep(u,await fetch(u,{mode:'no-cors'}))));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('dq-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 if(HOSTS.includes(u.hostname))return e.respondWith(caches.match(r,{ignoreVary:true}).then(c=>c||fetch(r).then(x=>keep(r,x))));
 if(u.origin!==location.origin||u.pathname.startsWith('/__/'))return;
 // ملفات التطبيق: من الإنترنت أولًا ليصل التحديث، ومن الجهاز عند انقطاعه أو بطئه
 const net=fetch(r).then(x=>keep(r,x));e.waitUntil(net.catch(()=>{}));
 e.respondWith((async()=>{const c=await caches.match(r,{ignoreSearch:r.mode==='navigate'})||(r.mode==='navigate'?await caches.match('./'):undefined);
  if(!c)return net;
  return Promise.race([net.then(x=>x.ok?x:c,()=>c),new Promise(ok=>setTimeout(()=>ok(c),3000))])})())});
