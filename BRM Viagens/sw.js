/* Service worker do BRM Viagens — cache do protótipo estático (PWA). */
const VERSAO_CACHE = "brm-viagens-v7";

const ARQUIVOS_CACHE = [
  "./",
  "index.html",
  "explorar.html",
  "destino.html",
  "reserva.html",
  "entrar.html",
  "perfil.html",
  "criar-perfil.html",
  "admin.html",
  "criar-admin.html",
  "painel-admin.html",
  "css/estilo.css",
  "js/banco.js",
  "js/script.js",
  "js/dados-demo.js",
  "manifest.webmanifest",
  "imagens/favicon.png",
  "imagens/icon-192.png",
  "imagens/icon-512.png",
  "imagens/apple-touch-icon.png",
  "imagens/BRMviagens.jpeg",
  "imagens/turismo.jpeg",
  "imagens/mantigueira.jpeg",
  "imagens/lencol.jpeg",
  "imagens/Noronha.jpeg",
  "imagens/pantanal.jpeg",
  "imagens/salvador.jpeg",
  "imagens/Gramado.jpeg",
  "imagens/ouropreto.jpeg",
  "imagens/ilhasdemel.jpeg",
  "imagens/portogalinhas.webp",
  "imagens/santacatarina.jpg",
  "imagens/chapadaguimaroes.jpg",
  "imagens/pataxos.jpeg",
  "imagens/caldasnovas.jpeg",
  "imagens/rioquente.webp",
  "imagens/chapadadiamantina.jpeg",
  "imagens/jericoacoara.webp",
  "imagens/bonito.jpeg",
  "imagens/monteverde.png"
];

self.addEventListener("install", function (evento) {
  evento.waitUntil(
    caches.open(VERSAO_CACHE).then(function (cache) {
      return cache.addAll(ARQUIVOS_CACHE);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (evento) {
  evento.waitUntil(
    caches.keys().then(function (chaves) {
      return Promise.all(
        chaves.map(function (chave) {
          if (chave !== VERSAO_CACHE) return caches.delete(chave);
          return null;
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (evento) {
  const requisicao = evento.request;

  if (requisicao.method !== "GET") return;

  const url = new URL(requisicao.url);
  if (url.origin !== self.location.origin) return;

  evento.respondWith(
    fetch(requisicao).then(function (resposta) {
      if (resposta && resposta.status === 200 && resposta.type === "basic") {
        const copia = resposta.clone();
        caches.open(VERSAO_CACHE).then(function (cache) {
          cache.put(requisicao, copia);
        });
      }
      return resposta;
    }).catch(function () {
      return caches.match(requisicao).then(function (respostaCache) {
        if (respostaCache) return respostaCache;
        if (requisicao.mode === "navigate") return caches.match("index.html");
        return new Response("", { status: 504, statusText: "Sem conexão" });
      });
    })
  );
});
