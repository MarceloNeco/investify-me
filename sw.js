/* MoneyTRIO — service worker
   Faz o site abrir sem internet e permite instalar como app.
   AO PUBLICAR UMA VERSÃO NOVA, troque o número abaixo (v1 -> v2).
   É o que avisa os celulares de que existe conteúdo novo. */
var VERSAO = 'v155';
var CACHE = 'moneytrio-' + VERSAO;
/* O que fica guardado para abrir sem internet. Cada <script src> do index.html entra aqui com o MESMO ?v=
   (teste/teste-modulos.js confere). Módulo novo = uma linha aqui + uma no index.html. */
var ARQUIVOS = ['./', './index.html', './manifest.json', './assistone-mapa.json', './recursos.js', './ajuda-botao.png', './icone-192.png', './icone-512.png', './icone-512-maskable.png', './icone.svg', './icone-32.png',
  './estilo.css?v=3.155', './textos/frases-en.js?v=3.155', './textos/frases-es.js?v=3.155', './textos/pj-textos.js?v=3.85', './textos/mudancas.js?v=3.155',
  './textos/glossario.js?v=3.51', './textos/coach.js?v=3.51',
  './modulos/base.js?v=1.1.1',
  './modulos/arquivos.js?v=1.1.0',
  './modulos/agendamentos.js?v=1.0.0',
  './modulos/nf-ir.js?v=1.1.0',
  './modulos/profissionais.js?v=1.2.3',
  './modulos/saude.js?v=1.1.0',
  './modulos/ponte-omnilife.js?v=1.0.0',
  './modulos/carregar-doc.js?v=1.1.1', './modulos/bens.js?v=1.1.0', './modulos/fipe.js?v=1.0.0', './modulos/cotacoes-eua.js?v=1.0.0', './modulos/patrimonio-iliquido.js?v=1.3.0',
  './modulos/fgts.js?v=1.1.0',
  './modulos/importar-posicoes.js?v=1.4.0',
  './modulos/assinaturas.js?v=1.1.1',
  './modulos/compromisso-de.js?v=1.7.2',
  './modulos/previsto.js?v=1.0.2',
  './modulos/conciliacao.js?v=1.0.0', './modulos/calendario-menu.js?v=1.2.2',
  './modulos/pessoas.js?v=1.10.0', './modulos/indicadores.js?v=1.0.0', './modulos/saldo-banco.js?v=2.6.5', './modulos/espelho.js?v=1.1.2',
  /* 3.110: o visual novo do AssistONE (cópia do master assist-one balao/visual/); o de 40 quadros (só computador) é guardado no 1º uso */
  './assistone/assistone-visual.css?v=1.2.3', './assistone/assistone-visual.js?v=1.2.3', './assistone/img/sprite-celular-8-quadros.webp', './assistone/img/brilho-celular-8-quadros.webp',
  './assistone/fontes/manrope.woff2', './assistone/fontes/newsreader-500.woff2',
  './modulos/tour.js?v=1.1.0', './modulos/cartoes.js?v=1.4.2', './modulos/cartao-foto.js?v=1.0.0',
  /* 3.65: o motor do Leitor OCR para o cartão por foto (cópia do leitor-ocr; leitor/tesseract/ é guardado no 1º uso) */
  './leitor/leitura.js', './leitor/leitura/catalogo.js', './leitor/leitura/texto.js', './leitor/leitura/foto.js', './leitor/leitores/cartao-plastico.js',
  /* 3.92: o motor 1.12.0 do Leitor OCR para "Conferir canhotos" (Leitura.lerVarios), copiado sem alterar */
  './leitor/leitura/varios.js', './leitor/leitura/relacoes.js', './leitor/leitura/estabelecimentos.js', './leitor/leitura/modelos.js', './leitor/leitores/cartao.js', './leitor/leitores/nfce.js', './leitor/leitores/conta.js', './leitor/leitores/transferencia.js', './leitor/leitores/boleto.js', './leitor/leitores/arrecadacao.js', './leitor/leitores/extrato.js', './leitor/leitores/os-oficina.js', './modulos/contraparte.js?v=1.0.1', './modulos/declaracao-escolhas.js?v=1.5.2', './modulos/origem.js?v=1.1.3', './modulos/apelido.js?v=1.1.1', './modulos/lancamento-form.js?v=1.0.0', './modulos/categorias.js?v=1.1.0', './modulos/visao-casa.js?v=1.6.3', './modulos/previsao.js?v=1.4.0', './modulos/orcamento.js?v=1.2.0', './modulos/fluxo-categorias.js?v=1.0.0', './modulos/invest-banco.js?v=1.3.1', './modulos/patrimonio-mes.js?v=1.2.0', './modulos/dividas.js?v=1.3.1', './modulos/vinculos.js?v=1.0.0', './modulos/sincronizar.js?v=1.0.0', './modulos/limpar-recarregar.js?v=1.0.1', './modulos/custos.js?v=1.0.0', './modulos/carteira-partes.js?v=1.0.0', './modulos/seguros.js?v=1.0.3', './modulos/mes-a-mes.js?v=1.0.2', './modulos/parcelados.js?v=1.0.1', './modulos/contas-fixas.js?v=1.0.0', './modulos/documentos.js?v=1.1.1', './modulos/contas-mes.js?v=1.5.0', './modulos/contas-auto.js?v=1.1.1', './modulos/planejados.js?v=1.1.0', './modulos/saldo-previsto.js?v=1.6.0', './modulos/juntar-fixas.js?v=1.0.0', './modulos/valor-exibido.js?v=1.1.0', './modulos/debito-auto.js?v=1.0.2', './modulos/cofre-empresa.js?v=1.3.0', './modulos/a-receber.js?v=1.2.1', './modulos/pre-autorizacao.js?v=1.0.2', './modulos/dividir.js?v=1.0.0', './modulos/print-colar.js?v=1.6.1', './modulos/partilha.js?v=1.2.0', './modulos/loja-nova.js?v=1.0.1', './modulos/transf-agendada.js?v=1.0.1', './modulos/salto-preco.js?v=1.0.0', './modulos/recibo-exterior.js?v=1.1.1', './modulos/recebi-dinheiro.js?v=1.0.0', './modulos/canhotos.js?v=1.4.2', './modulos/rachai.js?v=1.1.1', './modulos/comprovantes.js?v=1.11.0', './modulos/irpf-dec.js?v=1.3.0', './modulos/repetidos.js?v=1.0.0', './modulos/importacoes.js?v=1.0.1', './modulos/terceiros.js?v=1.1.0', './senhas-arquivos.js?v=1.0.0', './modulos/pistas-pdf.js?v=1.2.0', './modulos/assistone-indice.js?v=1.2.0', './modulos/assist-hermes.js?v=1.1.1', './modulos/abrir-no-chrome.js?v=1.2.0', './modulos/toast-fechavel.js?v=1.0.0', './modulos/folha-editar.js?v=1.0.1', './modulos/viagem.js?v=1.1.0', './modulos/compra-parcelada.js?v=1.1.0', './modulos/veiculos.js?v=1.0.5', './modulos/google-drive.js?v=1.0.0', './modulos/carro-drive.js?v=1.0.2', './modulos/debito-nao-caiu.js?v=1.2.0', './modulos/material-escolar.js?v=1.0.2', './modulos/pj.js?v=1.3.0', './modulos/bs2-extrato.js?v=1.0.1', './modulos/pj-gestao.js?v=1.0.1', './modulos/pj-oportunidades.js?v=1.0.1',
  './modulos/consumo.js?v=1.0.0',
  './modulos/consorcio.js?v=1.0.1',
  './modulos/fatura-conferencia.js?v=1.0.0',
  './modulos/invest-exterior.js?v=1.0.0',
  './modulos/aluguel.js?v=1.0.0',
  './modulos/pj-notas.js?v=1.0.1',
  './modulos/email-entrada.js?v=1.0.0',
  './modulos/fundo-animado.js?v=1.0.0',
  './modulos/posicoes-texto.js?v=1.3.0',
  './modulos/compra-itens.js?v=1.0.0',
  './modulos/conta-servicos.js?v=1.0.0',
  './nuvem.js?v=1.21.0'];
/* O motor de leitura de fotos (leitor/tesseract: Tesseract e português, uns 9 MB, a MESMA pasta do motor do
   Leitor OCR; assets/ocr: ZXing e jsQR) tem cache próprio, que NÃO muda a cada versão do app:
   baixa na primeira leitura e fica. Para trocar o motor, troque o número.
   3.65: ocr-2 — o Tesseract saiu de assets/ocr (era uma 2ª cópia); a ativação apaga o ocr-1. */
var CACHE_OCR = 'moneytrio-ocr-2';

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(ARQUIVOS).catch(function () {});
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (nomes) {
    /* Só apaga caches ANTIGOS DO MONEYTRIO. Todos os apps de
       marceloneco.github.io moram no mesmo endereço e dividem a lista
       de caches: apagar "tudo que não é meu" tirava o modo sem internet
       dos outros apps (RiseONE, Cifras, Histórias…). */
    return Promise.all(nomes.map(function (n) {
      return (n.indexOf('moneytrio-') === 0 && n !== CACHE && n !== CACHE_OCR) ? caches.delete(n) : null;
    }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  /* 3.87: o "Compartilhar" do Android (Web Share Target do manifest.json): guarda a imagem num cache de passagem
     ('partilha-moneytrio'; o app lê e apaga na hora, modulos/print-colar.js) e abre o app em ./?print=1
     3.137: também PDF, CSV, texto, XML e OFX (campo "arquivos"), com o nome do arquivo (modulos/partilha.js) */
  if (req.method === 'POST' && new URL(req.url).searchParams.has('compartilhar')) {
    e.respondWith(req.formData().then(function (f) {
      return caches.open('partilha-moneytrio').then(function (c) {
        return Promise.all(f.getAll('imagens').concat(f.getAll('arquivos')).filter(function (x) { return x && (x.type || x.name); }).map(function (x, i) {
          return c.put('./partilha/' + Date.now() + '-' + i, new Response(x, { headers: { 'content-type': x.type || 'application/octet-stream', 'x-nome': encodeURIComponent(x.name || '') } }));
        }));
      });
    }).catch(function () {}).then(function () { return Response.redirect('./?print=1', 303); }));
    return;
  }
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   /* não encosta em cotação nem notícia */
  /* os interruptores do RootifyONE vão sempre à rede; a reserva sem internet é do próprio recursos.js */
  if (url.pathname.indexOf('/solverone-dados/') >= 0) return;

  /* o motor de leitura: cache primeiro e para sempre; só busca na rede o que ainda não tem */
  if (url.pathname.indexOf('/assets/ocr/') >= 0 || url.pathname.indexOf('/leitor/tesseract/') >= 0) {
    e.respondWith(
      caches.open(CACHE_OCR).then(function (c) {
        return c.match(req).then(function (r) {
          return r || fetch(req).then(function (resp) {
            if (resp && resp.status === 200) c.put(req, resp.clone());
            return resp;
          });
        });
      })
    );
    return;
  }

  /* a página: rede primeiro, para o conteúdo estar sempre atual;
     o cache é a reserva de quando não há internet */
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (r) {
        var copia = r.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copia); });
        return r;
      }).catch(function () {
        return caches.match(req).then(function (r) { return r || caches.match('./index.html'); });
      })
    );
    return;
  }

  /* o resto: cache primeiro, atualizando por baixo */
  e.respondWith(
    caches.match(req).then(function (cacheado) {
      var rede = fetch(req).then(function (r) {
        if (r && r.status === 200) {
          var copia = r.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copia); });
        }
        return r;
      }).catch(function () { return cacheado; });
      return cacheado || rede;
    })
  );
});

/* Avisos vindos de um servidor de push. Hoje o MoneyTRIO não tem
   servidor, então esta parte fica parada — mas já sabe receber,
   mostrar e tratar o clique quando houver. */
self.addEventListener('push', function (e) {
  var dados = {};
  try { dados = e.data ? e.data.json() : {}; }
  catch (err) { dados = { titulo: 'MoneyTRIO', texto: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(dados.titulo || 'MoneyTRIO', {
    body: dados.texto || '',
    icon: 'icone-192.png',
    badge: 'icone-192.png',
    tag: dados.tag || dados.tipo || 'moneytrio',
    data: { url: dados.url || './', tipo: dados.tipo || null }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var destino = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (lista) {
      for (var i = 0; i < lista.length; i++) {
        var c = lista[i];
        if (c.url.indexOf(self.location.origin) === 0 && 'focus' in c) {
          c.postMessage({ mt: 'notificacao-clicada', url: destino });
          return c.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(destino);
    })
  );
});
