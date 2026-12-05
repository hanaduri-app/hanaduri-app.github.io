const C='hanaduri-v1';const F=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
// v10.3: 앱 본체(index.html)는 브라우저 HTTP 캐시를 거치지 않고 늘 서버에 새 버전을 물어본다(cache:'no-cache').
// 이 파일은 캐시 저장소(Cache Storage)만 다루고 localStorage(hanaduri7, 아이 기록)는 절대 건드리지 않는다.
const isDoc=r=>r.mode==='navigate'||/\/(index\.html)?$/.test(new URL(r.url).pathname);
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'no-cache'})))));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const doc=isDoc(e.request);
e.respondWith(fetch(doc?e.request.url:e.request,doc?{cache:'no-cache',credentials:'same-origin'}:undefined).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r;}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));});
