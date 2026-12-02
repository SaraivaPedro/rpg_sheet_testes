// Mude o número da versão abaixo toda vez que atualizar o index.html.
const VERSAO = "ficha-rpg-v1";
const ARQUIVOS = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Abre rápido do cache e atualiza em segundo plano quando há internet.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  // Supabase e outros sites externos, e o painel admin, passam direto pela rede (sem cache do service worker).
  if (u.origin !== location.origin || u.pathname.endsWith("/admin.html")) return;
  e.respondWith(
    caches.match(e.request).then(cache => {
      const rede = fetch(e.request).then(r => {
        if (r && r.ok) { const copia = r.clone(); caches.open(VERSAO).then(c => c.put(e.request, copia)); }
        return r;
      }).catch(() => cache);
      return cache || rede;
    })
  );
});
