// Il Pellicano – gestione dell'app senza rete
const VERSIONE = "pellicano-1.0.0";
const FILE = ["./", "index.html", "config.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "favicon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== VERSIONE).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;                                   // i dati vanno sempre al foglio Google
  if (u.origin === location.origin){                                // l'app: prima la rete (aggiornamenti), poi la copia salvata
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(VERSIONE).then(x => x.put(r, c)); return res; })
      .catch(() => caches.match(r).then(m => m || caches.match("index.html"))));
  } else if (u.host.indexOf("fonts.g") === 0){                      // i caratteri: dalla copia salvata
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const c = res.clone(); caches.open(VERSIONE).then(x => x.put(r, c)); return res; })));
  }
});
