const C='hanaduri-v1';const AUC='hanaduri-audio-v1';const F=['./','index.html','manifest.webmanifest','icon-192.png','fonts/jua-sub.woff2','fonts/baloo2-700-latin.woff2','fonts/fredoka-latin.woff2','apple-touch-icon.png','favicon.ico','favicon-32.png'];
// v10.9r 큰 아이콘(512·maskable)은 설치를 막지 않게 뒤에서 캐시
const FI=['icon-512.png','icon-maskable-192.png','icon-maskable-512.png'];
// v10.9q: 글꼴은 앱 안(fonts/)에 두고 설치 때 미리 캐시, 이후 캐시 먼저(오프라인에서도 같은 글꼴)
// v10.3: 앱 본체(index.html)는 브라우저 HTTP 캐시를 거치지 않고 늘 서버에 새 버전을 물어본다(cache:'no-cache').
// v10.9: 음성(audio/)은 따로 'hanaduri-audio-v1' 캐시에 둔다. 앱이 업데이트돼도 이 캐시는 지우지 않는다(음성 다시 안 받음).
// 이 파일은 캐시 저장소(Cache Storage)만 다루고 localStorage(hanaduri7, 아이 기록)는 절대 건드리지 않는다.
const isDoc=r=>r.mode==='navigate'||/\/(index\.html)?$/.test(new URL(r.url).pathname);
const isAudio=r=>new URL(r.url).pathname.indexOf('/audio/')>=0;
const isFont=r=>new URL(r.url).pathname.indexOf('/fonts/')>=0;
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'no-cache'}))).then(()=>{c.addAll(FI.map(u=>new Request(u,{cache:'no-cache'}))).catch(()=>{});})));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==AUC).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
// v10.9b: 음성 묶음(.bin)은 캐시 먼저, 목록(.json)은 서버 먼저(옛 목록이 남지 않게)
if(isAudio(e.request)){const js=/\.json$/.test(new URL(e.request.url).pathname);
e.respondWith(js?fetch(e.request).catch(()=>caches.match(e.request,{cacheName:AUC})):caches.match(e.request,{cacheName:AUC}).then(r=>r||fetch(e.request)));return;}
if(isFont(e.request)){e.respondWith(caches.match(e.request,{cacheName:C}).then(r=>r||fetch(e.request).then(x=>{const cp=x.clone();caches.open(C).then(c=>c.put(e.request,cp));return x;})));return;}
const doc=isDoc(e.request);
e.respondWith(fetch(doc?e.request.url:e.request,doc?{cache:'no-cache',credentials:'same-origin'}:undefined).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r;}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));});
