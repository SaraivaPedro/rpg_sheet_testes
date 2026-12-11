// Mude o número da versão abaixo toda vez que atualizar o index.html.
// O site real e o site de testes ficam no mesmo domínio do GitHub Pages e compartilham o armazenamento
// do navegador. Por isso cada ambiente usa um prefixo próprio de cache e só mexe nos seus.
const TESTE = /testes/i.test(self.location.pathname) || self.location.hostname === "localhost" || self.location.hostname === "127.0.0.1";
const PREFIXO = TESTE ? "ficha-teste-v" : "ficha-rpg-v";
const VERSAO = PREFIXO + "20";
const ARQUIVOS = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./rituais-simbolos.js"];

self.addEventListener("install", e => {
  // Um arquivo ausente não impede a instalação do restante.
  e.waitUntil(caches.open(VERSAO).then(c => Promise.all(ARQUIVOS.map(a => c.add(a).catch(() => {})))));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIXO) && k !== VERSAO).map(k => caches.delete(k))))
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
    caches.open(VERSAO).then(c => c.match(e.request, e.request.mode === "navigate" ? { ignoreSearch: true } : undefined).then(cache => {
      const rede = fetch(e.request).then(r => {
        if (r && r.ok) { const copia = r.clone(); c.put(e.request, copia); }
        return r;
      }).catch(() => cache);
      return cache || rede;
    }))
  );
});
