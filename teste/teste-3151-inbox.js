/* =====================================================================
   teste/teste-3151-inbox.js — 3.151: o 📥 com busca, ordem, janela larga e o mesmo documento uma vez só (ficha inbox RN-8 a RN-11)
   ---------------------------------------------------------------------
   Dados fictícios. Confere: a busca por texto e por valor ("150" acha R$ 150,00) com "N de M"; grupos sem resultado somem; a busca
   não muda o número do sino; "Mais antigos primeiro" inverte e fica guardado no aparelho; 1366 px = janela larga com cada item numa
   linha; o mesmo boleto (mesma linha digitável) chegando duas vezes = um item só, "chegou 2 vezes".
   Uso: node teste/teste-3151-inbox.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
const LOCAL = { v: 1, config: { fitaLigada: false, pessoasV: 2, pessoasFora3142: 1 }, posicoes: [], recorrentes: [], cartoes: [], gastos: [] };
const LINHA = '34191790010104351004791020150008291070026000';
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
    await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && window.Comprovantes);
    await p.evaluate((L) => { I18n.atual = 'pt'; Assist.marcarTutorial(); ST.config.assistOne = false; AssistOne.aplicar();
      const d = (n) => { const x = new Date(Date.parse(hojeISO() + 'T12:00:00Z') + n * 86400000); return x.toISOString().slice(0, 10); };
      const C = (id, desc, valor, venc, ex) => Comprovantes.receber(Object.assign({ id, tipo: 'comprovante', subtipo: 'boleto', descricao: desc, loja: desc, valor, vencimento: venc, data: venc }, ex || {}));
      C('evid-b1', 'Escola Exemplo', 150, d(0), { linha: L });
      C('evid-b2', 'Condominio Exemplo', 980.4, d(1));
      C('evid-b3', 'Clube Exemplo', 77.7, d(2));
      C('evid-b1b', 'Escola Exemplo', 150, d(0), { linha: L });   /* o mesmo boleto, de novo */
      abrirApp('budget'); irPara('b-painel'); render(); renderInboxN(); }, LINHA);
    const sino = () => p.evaluate(() => document.getElementById('inboxN').textContent);
    const s0 = await sino();
    console.log('1) o mesmo documento uma vez só');
    const dup = await p.evaluate(() => ({ dup: Comprovantes.lista().find((x) => x.id === 'evid-b1b'), orig: Comprovantes.lista().find((x) => x.id === 'evid-b1'), pend: Comprovantes.pendencias().map((x) => x.id) }));
    ok(dup.dup.duplicadoDe === 'evid-b1' && dup.orig.vezes === 2 && dup.pend.indexOf('evid-b1b') < 0, 'o boleto repetido (mesma linha digitável) fica guardado como repetido e não vira outro item');
    await p.click('#btnInbox');
    const t0 = await p.evaluate(() => document.getElementById('genBody').textContent);
    ok(/chegou 2 vezes/.test(t0) && (t0.match(/Escola Exemplo/g) || []).length >= 1, 'no 📥: "chegou 2 vezes"');
    console.log('2) a busca');
    const itens = () => p.evaluate(() => [...document.querySelectorAll('#genBody li.inb-item')].map((x) => x.textContent.replace(/\s+/g, ' ')));
    const todos = (await itens()).length;
    await p.fill('#inbBusca', 'condominio'); await p.waitForTimeout(200);
    let it = await itens(), cont = await p.evaluate(() => (document.querySelector('.inb-contagem') || {}).textContent || '');
    ok(it.length === 1 && /Condominio Exemplo/.test(it[0]) && /^1 de \d+$/.test(cont), 'por texto: só o condomínio, com "' + cont + '"');
    await p.fill('#inbBusca', '150'); await p.waitForTimeout(200);
    it = await itens();
    ok(it.length === 1 && /Escola Exemplo/.test(it[0]), 'por valor: "150" acha o boleto de R$ 150,00');
    ok(await p.evaluate(() => document.activeElement && document.activeElement.id === 'inbBusca'), 'o cursor continua no campo enquanto digita');
    ok(await sino() === s0, 'a busca não muda o número do sino');
    await p.fill('#inbBusca', ''); await p.waitForTimeout(200);
    ok((await itens()).length === todos, 'limpar a busca volta tudo');
    console.log('3) a ordem');
    const ordem = async () => (await itens()).filter((x) => /Exemplo/.test(x)).map((x) => /Escola|Condominio|Clube/.exec(x)[0]).join(',');
    const o1 = await ordem();
    const lin = await p.evaluate(() => { const b = document.getElementById('inbBusca').getBoundingClientRect(), o = document.getElementById('inbOrdem').getBoundingClientRect(); return { mesma: Math.abs(b.top - o.top) < 12 && o.left > b.left, larg: b.width > o.width * 2, txt: document.getElementById('inbOrdem').textContent.trim(), tag: document.getElementById('inbOrdem').tagName }; });
    ok(lin.mesma && lin.larg && lin.tag === 'BUTTON' && /↓ Mais novos/.test(lin.txt), '3.151.1: a ordem é um botão pequeno à direita da busca, na mesma linha: ' + JSON.stringify(lin));
    ok(await p.evaluate(() => !document.querySelector('#genBody [data-acao="cd-abrir"]')), '3.151.1: sem "Carregar arquivos e fotos" dentro do 📥');
    await p.click('#inbOrdem'); await p.waitForTimeout(200);
    ok(/↑ Mais antigos/.test(await p.evaluate(() => document.getElementById('inbOrdem').textContent)), 'tocar alterna para "↑ Mais antigos"');
    const o2 = await ordem();
    ok(o2 === o1.split(',').reverse().join(','), '"Mais antigos primeiro" inverte a ordem: ' + o1 + ' → ' + o2);
    ok(await p.evaluate(() => localStorage.getItem('moneytrio.inboxOrdem') === 'antigos'), 'a escolha fica guardada no aparelho');
    console.log('3b) Valores a receber num lugar só (3.151.1, ficha inbox RN-18)');
    const ar = await p.evaluate(() => { ST.a_receber = [{ id: 'ar1', quem: 'Loja Exemplo', tipo: 'estorno', total: 17.9, estado: 'aguardando', pedidoEm: hojeISO(), prometido: '2099-12-31', recebidos: [] }]; Store.salvar(); abrirInbox();
      const g = document.querySelector('#genBody [data-inbgrupo="receber"]'), chip = [...document.querySelectorAll('#genBody [data-inbir="receber"]')][0];
      return { topo: !!document.querySelector('#genBody .inb-ar, #genBody .ar-inbox-total'), tit: g ? g.querySelector('summary').textContent.replace(/\s+/g, ' ') : '', chip: chip ? chip.textContent : '', ciente: !!(g && g.querySelector('[data-acao="ar-inbox-ciente"]')), sub: g ? g.textContent : '' }; });
    ok(!ar.topo && /Valores a receber · R\$\s?17,90 em 1 pedido/.test(ar.tit) && !/\(s\)/.test(ar.tit) && /\(1\)/.test(ar.chip), 'um grupo só, sem nada no topo; título "Valores a receber · R$ 17,90 em 1 pedido"; o chip conta 1: ' + ar.tit);
    ok(/Pedidos em aberto/.test(ar.sub) && /no prazo/.test(ar.sub) && ar.ciente, '"Pedidos em aberto", com "no prazo" e "Ciente"');
    await p.evaluate(() => { document.querySelector('#genBody [data-inbgrupo="receber"]').open = true; }); await p.click('#genBody [data-acao="ar-inbox-ciente"]'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => !document.querySelector('#genBody [data-inbgrupo="receber"]')), '"Ciente" tira o pedido no prazo');
    ok(await p.evaluate(() => { ST.a_receber.push({ id: 'ar2', quem: 'Plano Exemplo', tipo: 'reembolso', total: 40, estado: 'aguardando', pedidoEm: hojeISO(), prometido: '2099-12-31', recebidos: [] }); abrirInbox(); const g = document.querySelector('#genBody [data-inbgrupo="receber"]'); return !!g && /em 2 pedidos/.test(g.querySelector('summary').textContent) && /Plano Exemplo/.test(g.textContent) && !/Loja Exemplo/.test(g.textContent); }), 'um pedido novo aparece; o título conta os 2 pedidos; o já "Ciente" continua fora');
    await p.evaluate(() => { document.querySelector('#genBody [data-inbgrupo="receber"]').open = true; }); await p.click('#genBody .ar-nome'); await p.waitForTimeout(300);
    const nv = await p.evaluate(() => ({ h: document.getElementById('genModal').classList.contains('hidden'), v: viewAtual, f: !!document.querySelector('[data-arid="ar2"].ar-foco'), n: document.querySelectorAll('[data-arid]').length }));
    ok(nv.h && nv.v === 'b-receber' && nv.f, 'tocar no nome fecha o 📥 e abre a tela A receber nele: ' + JSON.stringify(nv));
    await p.click('#btnInbox');
    console.log('4) computador');
    const w = await p.evaluate(() => ({ larga: document.getElementById('genModal').classList.contains('larga'), grid: getComputedStyle(document.querySelector('#genBody li.inb-item')).display }));
    ok(w.larga && w.grid === 'grid', '1366: janela larga e cada item numa linha');
    ok(p.erros.length === 0, 'sem erro de página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
  } finally { await b.close(); srv.close(); }
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();
