// Tukar nombor versi setiap kali fail aplikasi dikemas kini.
const VERSI='lughati-3',ASAS=['./','style.css','data.js','app.js','cerita.js','adegan.js','config.js','manifest.webmanifest','ikon/lencana.png','ikon/ikon-192.png','font/noto-naskh-arabic-arabic-500-normal.woff2','font/noto-naskh-arabic-arabic-700-normal.woff2','font/plus-jakarta-sans-latin-400-normal.woff2','font/plus-jakarta-sans-latin-500-normal.woff2','font/plus-jakarta-sans-latin-700-normal.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSI).then(c=>c.addAll(ASAS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('lughati-')&&x!==VERSI&&x!=='lughati-suara-1').map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Rangkaian dahulu supaya kemas kini sampai segera; simpanan digunakan ketika tiada internet.
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
 if(r.url.includes('/suara/')){e.respondWith(caches.open('lughati-suara-1').then(c=>c.match(r).then(x=>x||fetch(r).then(y=>{if(y.ok)c.put(r,y.clone());return y}))));return}
 e.respondWith(fetch(r).then(x=>{if(x.ok&&x.status===200){const y=x.clone();e.waitUntil(caches.open(VERSI).then(c=>c.put(r,y)))}return x}).catch(()=>caches.open(VERSI).then(c=>c.match(r,{ignoreSearch:true}).then(x=>x||(r.mode==='navigate'?c.match('./'):Response.error())))))});
