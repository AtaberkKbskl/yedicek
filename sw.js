// Yedi Çek servis çalışanı: oyunu bir kez açtıktan sonra internetsiz de çalıştırır.
// Sürüm değiştikçe CACHE adını artır; eski önbellek etkinleşmede silinir.
const CACHE='yedicek-v10';
const CORE=['index.html','Yedi%20Cek.html','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png',
  'fonts/fonts.css','fonts/BricolageGrotesque-latin-2.woff2','fonts/BricolageGrotesque-latin-ext-1.woff2','fonts/Bungee-latin-4.woff2','fonts/Bungee-latin-ext-3.woff2','fonts/JetBrainsMono-latin-6.woff2','fonts/JetBrainsMono-latin-ext-5.woff2','fonts/Manrope-latin-8.woff2','fonts/Manrope-latin-ext-7.woff2','fonts/Outfit-latin-10.woff2','fonts/Outfit-latin-ext-9.woff2','fonts/Unbounded-latin-12.woff2','fonts/Unbounded-latin-ext-11.woff2',
  'vendor/peerjs.min.js'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
const keep=(req,res)=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(CACHE).then(c=>c.put(req,cp))}return res};
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  // Sayfanın kendisi: önce ağ (güncel sürüm), ağ yoksa önbellek
  if(req.mode==='navigate'){
    e.respondWith(fetch(req).then(res=>keep(req,res))
      .catch(()=>caches.match(req,{ignoreSearch:true}).then(m=>m||caches.match('Yedi%20Cek.html'))));
    return;
  }
  // Diğer dosyalar (simgeler, yazı tipleri, PeerJS; hepsi yerel): önbellekten ver, arkada yenile
  e.respondWith(caches.match(req).then(m=>{
    const net=fetch(req).then(res=>keep(req,res)).catch(()=>m);
    return m||net;
  }));
});
