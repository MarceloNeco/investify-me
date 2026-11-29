/* =====================================================================
   teste/teste-3151-como-pagou.js — 3.151: a lista nova de "Como pagou" (ficha lancamentos RN-13/RN-14, resposta #13 do dono)
   ---------------------------------------------------------------------
   Confere (dados fictícios):
     1) a lista: Cartão de crédito · Cartão de débito (na maquininha) · Pix · Transferência (TED/DOC) · Boleto · Boleto agendado ·
        Débito automático · Tarifa do banco · Resgate/aplicação · Dinheiro · Vale · Outro; sem "Conta corrente" nem "Débito em conta"
     2) a migração, uma vez, ao abrir: o "Debito" do robô vira o meio certo pela descrição (Pix, TED, boleto, débito automático,
        tarifa, resgate, saque, compra no débito; senão Outro); "Credito" → crédito; "Dinheiro"/"Espécie" → Dinheiro; o texto antigo fica
     3) o filtro "Como pagou" em Lançamentos usa o código e mostra o nome; a linha mostra o meio e a conta à parte; EN/ES
   Uso: node teste/teste-3151-como-pagou.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
let nv = 0; const G = (id, forma, desc, extra) => Object.assign({ id, data: '2026-11-' + String(10 + (nv % 15)).padStart(2, '0'), valor: 10 + 7 * (++nv), desc, grupo: 'OUTROS', sub: 'Sem categoria', fluxo: 'saida', forma, origem: 'robo', conta: 'Banco Exemplo ···1111' }, extra || {});
const GASTOS = [
  G('a1', 'Debito', 'PIX ENVIADO FULANO EXEMPLO'), G('a2', 'Debito', 'TED 123 EMPRESA EXEMPLO'), G('a3', 'Debito', 'PAG TIT BANCO EXEMPLO'),
  G('a4', 'Debito', 'DEB AUTOMATICO ENERGIA EXEMPLO'), G('a5', 'Debito', 'TARIFA PACOTE SERVICOS'), G('a6', 'Debito', 'RESGATE CDB EXEMPLO'),
  G('a7', 'Debito', 'SAQUE 24H'), G('a8', 'Debito', 'COMPRA CARTAO DEB MERCADO EXEMPLO'), G('a9', 'Debito', 'MOVIMENTO SEM PISTA'),
  G('b1', 'Credito', 'LOJA EXEMPLO', { cartaoId: 'c1' }), G('b2', 'Dinheiro', 'FEIRA'), G('b3', 'Débito em conta', 'PIX RECEBIDO NAO', { fluxo: 'saida' }),
  G('b4', 'manual (canhoto)', 'BOLETO CONDOMINIO EXEMPLO AGENDADO'), G('b5', 'Pix', 'QUALQUER'), G('b6', 'Vale Alimentacao', 'MERCADO')
];
const LOCAL = { v: 1, config: { fitaLigada: false, pessoasV: 2, pessoasFora3142: 1, formasMigradas: true }, posicoes: [], recorrentes: [], cartoes: [], gastos: GASTOS };

(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  try {
    const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: 'block' });
    await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
    await ctx.addInitScript((t) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); sessionStorage.setItem('s', '1'); } }, JSON.stringify(LOCAL));
    const p = await ctx.newPage(); p.erros = []; p.on('pageerror', (e) => p.erros.push(String(e)));
    await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && typeof Banco !== 'undefined');
    await p.evaluate(() => { I18n.atual = 'pt'; Assist.marcarTutorial(); ST.config.assistOne = false; AssistOne.aplicar(); });

    console.log('1) a lista');
    const lista = await p.evaluate(() => FORMAS_PGTO.map((f) => f.nome.pt).join(' · '));
    ok(lista === 'Cartão de crédito · Cartão de débito (na maquininha) · Pix · Transferência (TED/DOC) · Boleto · Boleto agendado · Débito automático · Tarifa do banco · Resgate/aplicação · Dinheiro · Vale · Outro', 'a lista nova, na ordem do dono: ' + lista);
    ok(!/Conta corrente|Débito em conta/.test(lista), 'sem "Conta corrente" nem "Débito em conta"');

    console.log('2) a migração');
    const m = await p.evaluate(() => ({ ids: Object.fromEntries(ST.gastos.map((g) => [g.id, g.formaId])), formas: Object.fromEntries(ST.gastos.map((g) => [g.id, g.forma])), flag: ST.config.meios3151 }));
    const esp = { a1: 'pix', a2: 'transf', a3: 'boleto', a4: 'debaut', a5: 'tarifa', a6: 'resgate', a7: 'especie', a8: 'debito', a9: 'outra', b1: 'credito', b2: 'especie', b3: 'pix', b4: 'boletoag', b5: 'pix', b6: 'vale' };
    const erradas = Object.keys(esp).filter((k) => m.ids[k] !== esp[k]);
    ok(!erradas.length && m.flag, 'cada lançamento com o meio certo (o "Debito" do robô pela descrição; "Débito em conta" e "manual (canhoto)" também): ' + JSON.stringify(erradas.map((k) => k + '=' + m.ids[k])));
    ok(m.formas.a1 === 'Debito' && m.formas.b3 === 'Débito em conta', 'o texto antigo continua em "forma" (o robô e o espelho usam)');

    console.log('3) o filtro e a linha');
    await p.evaluate(() => { abrirApp('budget'); irPara('b-lanc'); bFiltro.periodo = ''; bFiltro.de = '2026-01-01'; bFiltroAberto = true; render(); });
    /* 3.151.1: no computador, "Como pagou" é uma lista vertical com caixinhas (data-bfck="formas"); no celular, os chips de sempre */
    const chips = await p.evaluate(() => { const l = [...document.querySelectorAll('[data-bforma]')].map((c) => c.dataset.bforma + '=' + c.textContent.trim());
      return l.length ? l : [...document.querySelectorAll('[data-bfck="formas"]')].map((c) => c.value + '=' + c.closest('label').textContent.trim()); });
    ok(chips.length === 12 && chips.some((c) => c === 'pix=⚡ Pix') && chips.some((c) => /^tarifa=🏦 Tarifa do banco$/.test(c)) && !chips.some((c) => /Debito|manual/.test(c)), 'o filtro mostra os nomes da lista nova (nada de "Debito" ou "manual (canhoto)"): ' + chips.join(', '));
    await p.evaluate(() => { bFiltro.formas = ['pix']; render(); });
    const vis = await p.evaluate(() => Gasto.filtrar(bFiltro).map((g) => g.id).sort().join());
    ok(vis === 'a1,b3,b5', 'filtrar por Pix acha os três Pix (incluindo o que veio como "Débito em conta"): ' + vis);
    const linha = await p.evaluate(() => { const tr = [...document.querySelectorAll('#view-b-lanc tr')].find((x) => /PIX ENVIADO FULANO/.test(x.textContent)); const c = tr && tr.querySelector('td.lanc-conta'); return tr ? { meio: /Pix/.test(tr.textContent), conta: c ? c.textContent.trim() : '' } : {}; });
    ok(linha.meio && linha.conta === 'Banco Exemplo ···1111', 'a linha mostra o meio e, à parte (coluna Conta no computador), a conta: ' + JSON.stringify(linha));
    const es = await p.evaluate(() => { I18n.atual = 'es'; const a = nomeForma('debito'); I18n.atual = 'en'; const b = nomeForma('tarifa'); I18n.atual = 'pt'; return a + ' | ' + b; });
    ok(es === 'Tarjeta de débito (en el datáfono) | Bank fee', 'ES e EN: ' + es);
    ok(p.erros.length === 0, 'sem erro de página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
  } finally { await b.close(); srv.close(); }
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();
