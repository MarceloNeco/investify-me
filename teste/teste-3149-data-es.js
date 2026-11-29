/* =====================================================================
   teste/teste-3149-data-es.js — 3.149 (diretriz "Idioma e datas"): o campo de data em espanhol é dia/mês, como em
   português (dd/mm/aaaa); só o inglês dos EUA é mês/dia (mm/dd/yyyy).
   Uso (na pasta raiz): node teste/teste-3149-data-es.js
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
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  try {
    const ctx = await b.newContext({ viewport: { width: 390, height: 800 }, serviceWorkers: 'block' });
    await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
    await ctx.addInitScript(() => { localStorage.setItem('investifyme.dados.v1', JSON.stringify({ v: 1, posicoes: [], gastos: [], config: {} })); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); });
    const p = await ctx.newPage(); const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
    await p.goto(BASE + '/?lang=es'); await p.waitForFunction(() => typeof DataEsperta !== 'undefined' && typeof Store !== 'undefined' && Store.estado);
    const r = await p.evaluate(() => {
      const H = '2026-11-03', o = {};
      for (const l of ['pt', 'es', 'en']) {
        I18n.atual = l;
        o[l] = { formato: DataEsperta.formato(), mostrar: DataEsperta.mostrar('2027-12-30'), ler: DataEsperta.ler(l === 'en' ? '12/30/2027' : '30/12/2027', l, H), curto: DataEsperta.ler('0503', l, H), hoje: DataEsperta.ler(l === 'es' ? 'hoy' : l === 'en' ? 'today' : 'hoje', l, H) };
      }
      I18n.atual = 'es';
      const d = document.createElement('div'); d.innerHTML = '<input type="date" id="tDataEs" value="2027-12-30">'; document.body.appendChild(d);
      DataEsperta.montar(document.getElementById('tDataEs'));
      o.campo = { ph: document.getElementById('tDataEsTxt').placeholder, v: document.getElementById('tDataEsTxt').value };
      return o;
    });
    ok(/dd\/mm\/aaaa/.test(r.es.formato) && r.es.mostrar === '30/Dic/2027' && r.es.ler === '2027-12-30', 'ES: digita dd/mm/aaaa; mostra 30/Dic/2027 (3.151.1); lê 30/12/2027 como 30 de dezembro (' + JSON.stringify(r.es) + ')');
    ok(r.es.curto === '2026-03-05' && r.es.hoje === '2026-11-03', 'ES: "0503" = 5 de março; "hoy" = hoje');
    ok(/dd\/mm\/aaaa/.test(r.campo.ph) && r.campo.v === '30/Dic/2027', 'o campo de data em ES: placeholder com dd/mm/aaaa e o valor 30/Dic/2027 (' + JSON.stringify(r.campo) + ')');
    ok(/dd\/mm\/aaaa/.test(r.pt.formato) && r.pt.mostrar === '30/Dez/2027' && r.pt.ler === '2027-12-30' && r.pt.curto === '2026-03-05', 'PT: digita dd/mm; mostra 30/Dez/2027');
    ok(/mm\/dd\/yyyy/.test(r.en.formato) && r.en.mostrar === 'Dec 30, 2027' && r.en.ler === '2027-12-30' && r.en.curto === '2026-05-03', 'EN (EUA): digita mês/dia; mostra Dec 30, 2027');
    ok(!erros.length, 'sem erro de página' + (erros.length ? ': ' + erros.join(' | ') : ''));
  } finally { await b.close(); srv.close(); }
  console.log(oks + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();
