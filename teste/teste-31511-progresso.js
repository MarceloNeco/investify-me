/* =====================================================================
   teste/teste-31511-progresso.js — 3.151.1 (dono): abrir os dados com barra e porcentagem, sem "3000 / 3307"
   ---------------------------------------------------------------------
   Confere: Portao.progresso escreve "Abrindo os seus dados… 91%" e a barra (role=progressbar, 91%), sem número cru;
   EN/ES; o abrirTudo do depoisDoCadeado chama o progresso (não o "i / n"); a preparação da visão da família (migrar) não
   escreve "n / total" e passa a fração para o Fundo. Dados fictícios.
   Uso: node teste/teste-31511-progresso.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };

(async () => {
  const fonte = fs.readFileSync(path.join(RAIZ, 'nuvem.js'), 'utf8'), vc = fs.readFileSync(path.join(RAIZ, 'modulos/visao-casa.js'), 'utf8');
  console.log('1) nada de número cru nas telas que a pessoa vê');
  ok(!/andar\([^)]*' \/ '/.test(fonte), 'nenhum andar(... " / " ...) no nuvem.js');
  ok(/abrirTudo\(function \(i, n\) \{ Portao\.progresso\(/.test(fonte), 'abrir os dados usa Portao.progresso');
  ok(/n\.migrar\(function \(msg, f\) \{ Fundo\.passo\('vc-preparar', msg, f\)/.test(vc), 'a visão da família passa a fração para a pílula do Fundo');

  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  try {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
    await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
    await ctx.addInitScript(() => { localStorage.setItem('investifyme.dados.v1', JSON.stringify({ v: 1, config: {}, gastos: [] })); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); });
    const p = await ctx.newPage(); p.erros = []; p.on('pageerror', (e) => p.erros.push(String(e)));
    await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && window.MoneyNuvem);
    console.log('2) a barra');
    const r = await p.evaluate(() => { const P = MoneyNuvem._teste.Portao; const out = {};
      for (const l of ['pt', 'en', 'es']) { I18n.atual = l; P.carregando('x'); P.progresso(I18n.tr('Abrindo os seus dados…', 'Opening your data…', 'Abriendo tus datos…'), 3000 / 3307);
        const card = document.getElementById('nvAnda').closest('div, section') || document.body, bar = document.querySelector('.nv-prog');
        out[l] = { txt: document.getElementById('nvCarTxt').textContent, val: bar && bar.getAttribute('aria-valuenow'), w: bar && bar.firstChild.style.width, cru: /3000|3307/.test(card.textContent) }; }
      I18n.atual = 'pt'; return out; });
    ok(r.pt.txt === 'Abrindo os seus dados… 91%' && r.pt.val === '91' && r.pt.w === '91%' && !r.pt.cru, 'PT: "Abrindo os seus dados… 91%", barra em 91%, sem 3000/3307: ' + JSON.stringify(r.pt));
    ok(r.en.txt === 'Opening your data… 91%' && r.es.txt === 'Abriendo tus datos… 91%', 'EN e ES: ' + r.en.txt + ' | ' + r.es.txt);
    ok(p.erros.length === 0, 'sem erro de página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
  } finally { await b.close(); srv.close(); }
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();
