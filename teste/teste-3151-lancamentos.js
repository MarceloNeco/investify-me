/* =====================================================================
   teste/teste-3151-lancamentos.js — 3.151: Lançamentos no computador (ficha lancamentos RN-9 a RN-12)
   ---------------------------------------------------------------------
   Confere (dados fictícios): 1366 px — filtros no cabeçalho (Data de/até e ↑↓, Categoria com grupo e categoria, Valor ↑↓), a coluna
   Conta, a linha compacta (busca geral, Quem pagou, Como pagou, Marcados), sem "mais filtros"; a busca acha valor ("150" e "150,5")
   e como pagou; o menu continua aberto depois de marcar; 390 px — como era ("mais filtros", sem filtros no cabeçalho).
   Uso: node teste/teste-3151-lancamentos.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
const G = [
  { id: 'l1', data: '2026-11-03', valor: 150, desc: 'PIX ENVIADO FULANO EXEMPLO', grupo: 'ALIMENTACAO', sub: 'Mercado', fluxo: 'saida', forma: 'Debito', conta: 'Banco Exemplo ···1111', quem: 'Fulano' },
  { id: 'l2', data: '2026-11-05', valor: 150.5, desc: 'TED ESCOLA EXEMPLO', grupo: 'DEPENDENTES', sub: 'Escola', fluxo: 'saida', forma: 'Debito', conta: 'Banco Exemplo ···2222', quem: 'Ciclana' },
  { id: 'l3', data: '2026-11-08', valor: 9.9, desc: 'TARIFA PACOTE', grupo: 'BANCARIOS', sub: 'Tarifas', fluxo: 'saida', forma: 'Debito', conta: 'Banco Exemplo ···1111', quem: 'Fulano' },
  { id: 'l4', data: '2026-11-01', valor: 980, desc: 'LOJA EXEMPLO', grupo: 'CASA', sub: 'Móveis', fluxo: 'saida', forma: 'Credito', cartaoId: 'c1', conta: 'Cartão Exemplo', quem: 'Fulano' }
];
const LOCAL = { v: 1, config: { fitaLigada: false, pessoasV: 2, pessoasFora3142: 1 }, posicoes: [], recorrentes: [], cartoes: [], gastos: G };
(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  const pagina = async (w) => {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, serviceWorkers: 'block' });
    await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
    await ctx.addInitScript((t) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); sessionStorage.setItem('s', '1'); } }, JSON.stringify(LOCAL));
    const p = await ctx.newPage(); p.erros = []; p.on('pageerror', (e) => p.erros.push(String(e)));
    await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado);
    await p.evaluate(() => { I18n.atual = 'pt'; Assist.marcarTutorial(); ST.config.assistOne = false; AssistOne.aplicar(); abrirApp('budget'); irPara('b-lanc'); bFiltro.periodo = 'tudo'; render(); });
    return p;
  };
  const ids = (p) => p.evaluate(() => [...document.querySelectorAll('#view-b-lanc tr[data-bid]')].map((x) => x.dataset.bid).join());
  try {
    const p = await pagina(1366);
    console.log('1) o cabeçalho e a linha compacta');
    const c = await p.evaluate(() => ({ th: [...document.querySelectorAll('#view-b-lanc thead th')].map((x) => x.getAttribute('aria-label') || x.textContent.trim()),   /* 3.151.1: o nome da coluna está no aria-label (o botão já diz o nome) */
      menus: [...document.querySelectorAll('#view-b-lanc [data-bmenu]')].map((x) => x.dataset.bmenu).join(), mais: !!document.querySelector('#view-b-lanc .bf-mais'),
      busca: !!document.querySelector('#view-b-lanc .bf-compacto #bBusca'), conta: [...document.querySelectorAll('#view-b-lanc td.lanc-conta')].map((x) => x.textContent).join('|') }));
    ok(c.th.join() === 'Data,Categoria,Descrição,Conta,Valor', 'colunas Data · Categoria · Descrição · Conta · Valor: ' + c.th.join());
    ok(c.menus === 'quem,formas,marca,datas,cat' && c.busca && !c.mais, 'busca geral e Quem pagou · Como pagou · Marcados na linha compacta; De / Até e Categoria (em árvore, 3.151.1) no cabeçalho; sem "mais filtros": ' + c.menus);
    ok(/Banco Exemplo ···1111/.test(c.conta) && /Cartão Exemplo/.test(c.conta), 'a coluna Conta mostra o banco/cartão');
    console.log('2) ordenar');
    ok(await ids(p) === 'l3,l2,l1,l4', 'padrão: mais novo primeiro');
    await p.click('th[aria-label="Valor"] .bf-ordem'); ok(await ids(p) === 'l4,l2,l1,l3', 'Valor ↓: maior primeiro (3.151.1: um botão só por coluna)');
    await p.click('th[aria-label="Data"] .bf-ordem'); await p.click('th[aria-label="Data"] .bf-ordem'); ok(await ids(p) === 'l4,l1,l2,l3', 'Data: um clique volta ao mais novo, outro inverte (mais antigo primeiro)');
    console.log('3) a busca geral');
    const busca = async (t) => { await p.fill('#bBusca', t); await p.waitForTimeout(150); return ids(p); };
    ok((await busca('150')).split(',').sort().join() === 'l1,l2', '"150" acha R$ 150,00 e R$ 150,50');
    ok(await busca('150,5') === 'l2', '"150,5" acha só R$ 150,50');
    ok(await busca('tarifa do banco') === 'l3', 'acha pelo "Como pagou" (Tarifa do banco)');
    ok(await busca('···2222') === 'l2', 'acha pela conta');
    await busca('');
    console.log('4) os menus');
    await p.click('[data-bmenu="formas"] summary'); await p.click('[data-bmenu="formas"] [data-bfck="formas"][value="pix"]');
    ok(await ids(p) === 'l1' && await p.evaluate(() => document.querySelector('[data-bmenu="formas"]').open), 'Como pagou → Pix: um lançamento, e o menu continua aberto para marcar mais');
    await p.click('[data-bmenu="formas"] [data-bfck="formas"][value="pix"]');
    await p.click('[data-bmenu="cat"] summary'); await p.click('[data-bmenu="cat"] [data-bfcatg="DEPENDENTES"]'); await p.click('[data-bmenu="cat"] [data-bfarv="DEPENDENTES"]');
    ok(await p.evaluate(() => [...document.querySelectorAll('[data-bmenu="cat"] [data-bfcats="DEPENDENTES"]')].some((x) => x.value === 'Escola' && x.checked)) && await ids(p) === 'l2', 'Categoria em árvore: o grupo marcado traz as categorias dele, marcadas');
    ok(p.erros.length === 0, 'sem erro de página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
    console.log('5) celular como era');
    const m = await pagina(390);
    const cel = await m.evaluate(() => ({ mais: !!document.querySelector('#view-b-lanc .bf-mais'), th: !!document.querySelector('#view-b-lanc .th-filtro'), comp: !!document.querySelector('#view-b-lanc .bf-compacto'), sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    ok(cel.mais && !cel.th && !cel.comp && cel.sw <= cel.cw + 1, '390: "mais filtros" como era, sem filtros no cabeçalho, sem rolagem para o lado');
  } finally { await b.close(); srv.close(); }
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();
