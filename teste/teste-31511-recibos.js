/* =====================================================================
   teste/teste-31511-recibos.js — versão consolidada (dono, ficha docs/specs/inbox.md RN-19 a RN-23): "🧾 Recibos esperando o cartão"
   ---------------------------------------------------------------------
   Dados FICTÍCIOS. Confere: o recibo do robô sem loja tem nome (o arquivo) e "do e-mail"; o recibo em R$ pago por Pix casa sozinho
   (antes só valia gasto de cartão); o grupo tem o nome e a frase novos e não mistura com "Documentos para subir"; "Não esperar mais"
   explica que nenhum lançamento muda; com mais de 45 dias, a pergunta e "Escolher o lançamento" (±1%, ±15 dias) liga ao escolhido.
   Uso: node teste/teste-31511-recibos.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };

(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  try {
    const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: 'block' });
    await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
    await ctx.addInitScript(() => { localStorage.setItem('investifyme.dados.v1', JSON.stringify({ v: 1, posicoes: [], gastos: [], config: {} })); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); });
    const p = await ctx.newPage(); p.erros = []; p.on('pageerror', (e) => p.erros.push(String(e)));
    await p.goto(BASE + '/'); await p.waitForFunction(() => window.Comprovantes && window.ReciboExterior && typeof Store !== 'undefined' && Store.estado);
    const r = await p.evaluate(() => {
      I18n.atual = 'pt'; ST.config.assistOne = false; AssistOne.aplicar();
      const d = (n) => { const x = new Date(hojeISO() + 'T12:00:00'); x.setDate(x.getDate() - n); return x.toISOString().slice(0, 10); };
      Gasto.add({ id: 'pix1', data: d(10), valor: 27.31, grupo: 'OUTROS', sub: 'Serviços', desc: 'PIX ENVIADO SERVICO EXEMPLO', fluxo: 'saida', origem: 'robo' });
      Gasto.add({ id: 'deb2', data: d(40), valor: 88.4, grupo: 'OUTROS', sub: 'Serviços', desc: 'DEBITO SERVICO FICTICIO', fluxo: 'saida', origem: 'robo' });
      Comprovantes.receber({ id: 'evid-r1', tipo: 'comprovante', subtipo: 'recibo_exterior', loja: '', remetente: 'alguem.exemplo@gmail.com', arquivo: 'recibo-servico-exemplo.pdf', links: ['https://exemplo.invalid/arquivo1'], valor: 27.31, moeda: 'BRL', data: d(10) });
      Comprovantes.receber({ id: 'evid-r2', tipo: 'comprovante', subtipo: 'recibo_exterior', loja: '', remetente: 'alguem.exemplo@gmail.com', arquivo: 'outro-recibo-ficticio.pdf', valor: 88.4, moeda: 'BRL', data: d(52) });
      abrirApp('budget'); abrirInbox(); document.querySelectorAll('#genBody details.inb-grupo').forEach((x) => { x.open = true; });
      const g = document.querySelector('#genBody [data-inbgrupo="recibos"]'), docs = document.querySelector('#genBody [data-inbgrupo="docs"]');
      const l = ReciboExterior.lista();
      return { casou: (l.find((x) => x.valorMoeda === 27.31) || {}).gastoId, nomes: l.map((x) => x.servico), tit: g ? g.querySelector('summary').textContent : '', explica: g ? (g.querySelector('.inb-explica') || {}).textContent : '', txt: g ? g.textContent : '', docs: docs ? docs.textContent : '', link: !!(g && g.querySelector('a[href^="https://exemplo.invalid"]')) };
    });
    ok(r.casou === 'pix1', 'o recibo em R$ pago por Pix casa sozinho (antes só valia cartão): ' + r.casou);
    ok(r.nomes.every((n) => n && n.length) && r.nomes.indexOf('recibo-servico-exemplo') >= 0, 'nenhum recibo sem nome (sem loja, vale o arquivo): ' + JSON.stringify(r.nomes));
    ok(/Recibos esperando o cartão/.test(r.tit) && /O app espera o gasto aparecer no cartão para ligar os dois/.test(r.explica) && !/Recibo/.test(r.docs), 'o grupo próprio, com o nome e a frase novos; "Documentos para subir" não tem recibo');
    ok(/outro-recibo-ficticio/.test(r.txt) && /do e-mail/.test(r.txt) && /Não esperar mais/.test(r.txt) && /nenhum lançamento muda/.test(r.txt), 'a linha com o nome, "do e-mail" e "Não esperar mais" explicado');
    ok(/Não achei no cartão\. Foi pago em outro cartão ou conta\?/.test(r.txt), 'com mais de 45 dias, a pergunta');
    await p.click('#genBody [data-acao="re-escolher"]'); await p.waitForTimeout(200);
    const esc = await p.evaluate(() => [...document.querySelectorAll('#genBody [data-acao="re-este"]')].map((x) => x.dataset.gid));
    ok(esc.join() === 'deb2', '"Escolher o lançamento": a saída com o mesmo valor perto da data (±15 dias): ' + esc.join());
    await p.click('#genBody [data-acao="re-este"]'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => (ReciboExterior.lista().find((x) => x.valorMoeda === 88.4) || {}).gastoId === 'deb2'), '"É este" liga o recibo ao lançamento');
    ok(p.erros.length === 0, 'sem erro de página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
  } finally { await b.close(); srv.close(); }
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();
