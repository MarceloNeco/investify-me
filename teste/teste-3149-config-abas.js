/* =====================================================================
   teste/teste-3149-config-abas.js — 3.149 (dono): no computador (a partir de 1024 px) as 4 abas de Configurações
   (Compartilhadas · InvestifyONE · BudgetONE · FiscalONE) ficam numa linha só, colunas iguais; no celular podem quebrar.
   Uso (na pasta raiz): node teste/teste-3149-config-abas.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
(async () => {
  const srv = http.createServer((q, s) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html'); if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': p.endsWith('.html') ? 'text/html; charset=utf-8' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'application/octet-stream' }); fs.createReadStream(p).pipe(s); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch();
  try {
    for (const w of [390, 768, 1024, 1366, 1920]) {
      const ctx = await b.newContext({ viewport: { width: w, height: 900 }, serviceWorkers: 'block' });
      await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
      await ctx.addInitScript(() => { localStorage.setItem('investifyme.dados.v1', JSON.stringify({ v: 1, posicoes: [], gastos: [], config: {} })); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); });
      const p = await ctx.newPage(); const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
      await p.goto(BASE + '/'); await p.waitForFunction(() => typeof irPara === 'function' && typeof Store !== 'undefined' && Store.estado);
      await p.evaluate(() => { abrirApp('budget'); irPara('config'); render(); });
      await p.waitForSelector('#view-config .cfg-aba');
      const r = await p.evaluate(() => { const t = [...document.querySelectorAll('#view-config .cfg-aba')].map((e) => e.getBoundingClientRect()); return { n: t.length, linhas: new Set(t.map((x) => Math.round(x.top))).size, larg: t.map((x) => Math.round(x.width)), dentro: t.every((x) => x.right <= innerWidth) }; });
      if (w >= 1024) ok(r.n === 4 && r.linhas === 1 && Math.max(...r.larg) - Math.min(...r.larg) <= 1 && r.dentro, w + ' px: as 4 abas numa linha, mesma largura (' + JSON.stringify(r) + ')');
      else ok(r.n === 4 && r.dentro, w + ' px: as 4 abas cabem na tela (' + r.linhas + ' linha(s))');
      ok(!erros.length, w + ' px: sem erro de página');
      await ctx.close();
    }
  } finally { await b.close(); srv.close(); }
  console.log(oks + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();
