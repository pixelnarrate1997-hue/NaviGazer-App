// NaviGazer offline service worker. Bump VERSION with every release so phones pick up the new app.
// The folder name is part of the cache name: two copies at the same address never delete each other's files.
const VERSION='navigazer-5.8.1',HOME=new URL('./',self.location).pathname,CACHE=VERSION+'@'+HOME,MINE=k=>k.endsWith('@'+HOME)||(/^navigazer-\d/.test(k)&&!k.includes('@')&&HOME==='/NaviGazer/');
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./maskable-512.png','./apple-touch-icon.png','./favicon-32.png','./flags.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&MINE(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='skipWaiting')self.skipWaiting()});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 // Fonts: cache first, so the app looks right at sea.
 if(u.hostname.endsWith('fonts.googleapis.com')||u.hostname.endsWith('fonts.gstatic.com')){e.respondWith(caches.open('navigazer-fonts').then(async c=>{const m=await c.match(r);if(m)return m;try{const n=await fetch(r);c.put(r,n.clone());return n}catch(_){return m||Response.error()}}));return}
 if(u.origin!==location.origin)return; // Supabase sync and everything else: straight to the network.
 // The app page: network first when online (gets updates), cached copy at sea.
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(n=>{const c=n.clone();caches.open(CACHE).then(x=>x.put('./index.html',c));return n}).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html'))));return}
 e.respondWith(caches.open(CACHE).then(c=>c.match(r)).then(m=>m||fetch(r).then(n=>{const c=n.clone();caches.open(CACHE).then(x=>x.put(r,c));return n})))});
