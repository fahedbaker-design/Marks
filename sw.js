// Marks service worker — caches the app shell, Studio Core and the Firebase SDK files.
// Firestore and sign-in traffic is never touched (Firestore keeps its own offline copy).
const V='marks-2.0.11';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&/^marks-/.test(x)).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===location.origin){
    if(u.pathname.startsWith('/__/'))return; // Firebase sign-in helper pages
    if(u.searchParams.has('v'))return;      // the update check reads the live page
    // network first and past the browser's HTTP cache, so a new version shows on the next launch; the cache is the offline fallback
    e.respondWith(fetch(new Request(r,{cache:'no-cache'})).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))));
  }else if(u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/')||u.hostname==='fahedbaker-design.github.io'&&u.pathname.startsWith('/Studio-core/')){
    // versioned files (Firebase SDK, Studio Core ?v=…): the copy on the device first, so the app opens offline
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res})));
  }
});
