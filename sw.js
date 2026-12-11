// Grade service worker — caches the app shell, Studio Core and the Firebase SDK files, so the app opens without a connection.
// Firestore and sign-in traffic is never touched (Firestore keeps its own offline copy).
const V='marks-2.10.0';
// versioned files (Firebase SDK 13.4.0, Studio Core ?v=…) live in their own cache, kept across Grade versions
const LIB='marks-lib';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
const LIBS=['https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js','https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js','https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js',
  'https://fahedbaker-design.github.io/Studio-core/1/studio.css?v=1.19.0','https://fahedbaker-design.github.io/Studio-core/1/icons.js?v=1.19.0','https://fahedbaker-design.github.io/Studio-core/1/studio.js?v=1.19.0'];
self.addEventListener('install',e=>{e.waitUntil(Promise.all([
  caches.open(V).then(c=>c.addAll(CORE)),
  // non-fatal: a library that can't be fetched now is cached the first time the page loads it
  caches.open(LIB).then(c=>Promise.all(LIBS.map(u=>caches.match(u).then(m=>m||fetch(u,{mode:u.indexOf('gstatic')>0?'cors':'no-cors'}).then(r=>c.put(u,r))).catch(()=>{}))))
]).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!==LIB&&/^marks-/.test(x)).map(x=>caches.delete(x))))
  // old Studio Core versions are dropped from the library cache; the Firebase SDK stays
  .then(()=>caches.open(LIB)).then(c=>c.keys().then(ks=>Promise.all(ks.filter(r=>r.url.indexOf('/Studio-core/')>0&&!LIBS.includes(r.url)).map(r=>c.delete(r)))))
  .then(()=>self.clients.claim()))});
// network first for the app's own files, but never wait long: with a weak or dead connection the copy on the device answers after 3 s
function netFirst(r){return new Promise(res=>{let done=false;const fall=()=>caches.match(r).then(m=>m||caches.match('./index.html'));
  const tm=setTimeout(()=>{fall().then(m=>{if(m&&!done){done=true;res(m)}})},3000);
  fetch(new Request(r,{cache:'no-cache'})).then(x=>{if(x.ok){const cp=x.clone();caches.open(V).then(c=>c.put(r,cp))}if(!done){done=true;clearTimeout(tm);res(x)}})
    .catch(()=>{if(!done){done=true;clearTimeout(tm);fall().then(m=>res(m||Response.error()))}})})}
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===location.origin){
    if(u.pathname.startsWith('/__/'))return; // Firebase sign-in helper pages
    if(u.searchParams.has('v'))return;      // the update check reads the live page
    e.respondWith(netFirst(r));
  }else if(u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/')||u.hostname==='fahedbaker-design.github.io'&&u.pathname.startsWith('/Studio-core/')){
    // versioned files: the copy on the device first
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(LIB).then(c=>c.put(r,cp));return res})));
  }
});
