/* =====================================================================
   teste/teste-31511-filtros.js — os filtros de coluna de Lançamentos (dono, 29/Nov/2026; ficha lancamentos RN-9 a RN-12 e RN-13 a RN-19)
   ---------------------------------------------------------------------
   Dados FICTÍCIOS (a Família Exemplo das personas, com lançamentos de várias categorias). Nos 3 temas, no computador (1366) e no celular (390):
     1) o filtro "De / Até" fechado não tem rolagem (scrollHeight = clientHeight) e mostra os dois campos
     2) o calendário do "De" abre numa camada própria: inteiro na tela, por cima, com o fundo do tema (escuro no Escuro)
     3) Categoria é UM filtro em árvore: marcar um grupo marca as categorias; marcar só uma deixa o grupo parcial (−); o botão resume
     4) só um filtro aberto por vez; abrir outro fecha o anterior; Esc fecha; clicar fora fecha
     5) nenhuma rolagem horizontal dentro dos filtros nem na página; "Marcar todos"/"Limpar" sempre no topo
     6) a ordem é UM botão por coluna (Data: mais novo em cima por padrão); um clique inverte, dois voltam; aria-sort certo
     7) sem rótulo repetido no cabeçalho ("Categoria" aparece uma vez)
   Uso: node teste/teste-31511-filtros.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const F = require('./personas/familias.js');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
const agora = new Date(), HOJE = new Date(agora.getTime() - agora.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const FOTOS = process.env.FOTOS || '';

(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  const fam = F.exemplo(HOJE), G = [['SAUDE', 'Farmácia'], ['SAUDE', 'Consultas'], ['ALIMENTACAO', 'Mercado'], ['ALIMENTACAO', 'Padaria'], ['VEICULOS', 'Combustível'], ['HABITACAO', 'Luz'], ['LAZER', 'Viagens'], ['EDUCACAO', 'Livros'], ['DEPENDENTES', 'Escola']];
  G.forEach((x, i) => fam.local.gastos.push({ id: 'f' + i, data: F.mais(HOJE, -i - 1), valor: 10 + i, grupo: x[0], sub: x[1], desc: 'LOJA FICTICIA ' + i, fluxo: 'saida' }));
  try {
    for (const [w, h] of [[1366, 900], [390, 844]]) for (const tema of ['dark', 'perola', 'light']) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block' });
      await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
      await ctx.addInitScript((t) => { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); }, JSON.stringify(Object.assign({}, fam.local, { tema, config: { temaEscolhido: true } })));
      const p = await ctx.newPage(); p.erros = []; p.on('pageerror', (e) => p.erros.push(String(e)));
      await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && typeof bCabecalhoColunas === 'function');
      await p.evaluate(() => { I18n.atual = 'pt'; ST.config.assistOne = false; AssistOne.aplicar(); abrirApp('budget'); irPara('b-lanc'); render(); });
      await p.waitForTimeout(300);
      const rot = w + ' · ' + tema;
      if (w >= 1024) {
        console.log('\n' + rot);
        const cab = await p.evaluate(() => { const th = [...document.querySelectorAll('#view-b-lanc th.th-filtro')]; const vis = (x) => [...x.childNodes].map((n) => n.nodeType === 3 ? n.textContent : n.matches('details') ? n.querySelector('summary').textContent : n.textContent).join(' ').replace(/\s+/g, ' ').trim(); return { txt: th.map(vis), sort: th[0] && th[0].getAttribute('aria-sort') }; });
        ok(cab.sort === 'descending' && /^Data ↓/.test(cab.txt[0]) && (cab.txt[1].match(/Categoria/g) || []).length === 1 && !/grupo/i.test(cab.txt[1]), 'cabeçalho: "Data ↓" (mais novo em cima, aria-sort), "Categoria" uma vez só: ' + JSON.stringify(cab.txt));
        await p.click('#view-b-lanc details[data-bmenu="datas"] > summary'); await p.waitForTimeout(150);
        const dt = await p.evaluate(() => { const c = document.querySelector('details[data-bmenu="datas"] .bf-menu-corpo'), r = c.getBoundingClientRect(), vis = (id) => { const e = document.getElementById(id + 'Txt'); if (!e) return false; const q = e.getBoundingClientRect(); return q.width > 40 && q.right <= r.right + 1 && q.bottom <= r.bottom + 1; };
          return { sh: c.scrollHeight, ch: c.clientHeight, sw: c.scrollWidth, cw: c.clientWidth, de: vis('bDe'), ate: vis('bAte') }; });
        ok(dt.sh === dt.ch && dt.sw === dt.cw && dt.de && dt.ate, 'De / Até fechado: sem rolagem (' + dt.sh + '=' + dt.ch + ', ' + dt.sw + '=' + dt.cw + '), De e Até à vista');
        await p.click('details[data-bmenu="datas"] [data-cdtabre="bDe"]'); await p.waitForTimeout(150);
        const cal = await p.evaluate(() => { const pop = document.getElementById('bDePop'), r = pop.getBoundingClientRect(), bg = getComputedStyle(pop).backgroundColor, m = bg.match(/\d+/g).map(Number);
          const corpo = document.querySelector('details[data-bmenu="datas"] .bf-menu-corpo');
          const topo = document.elementFromPoint(r.left + r.width / 2, r.top + 20);
          return { dentro: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, lum: (m[0] + m[1] + m[2]) / 3, porCima: pop.contains(topo), corpoSemRolar: corpo.scrollHeight === corpo.clientHeight, ate: !!document.getElementById('bAteTxt').getBoundingClientRect().width }; });
        ok(cal.dentro && cal.porCima && cal.corpoSemRolar && (tema === 'dark' ? cal.lum < 90 : cal.lum > 180), 'o calendário abre inteiro, por cima, numa camada própria; o filtro continua sem rolagem; fundo do tema (' + Math.round(cal.lum) + ')');
        if (FOTOS) await p.screenshot({ path: FOTOS + '/filtro-data-' + tema + '-' + w + '.png' });
        await p.keyboard.press('Escape'); await p.waitForTimeout(80);
        await p.click('#view-b-lanc details[data-bmenu="cat"] > summary'); await p.waitForTimeout(150);
        const um = await p.evaluate(() => document.querySelectorAll('details.bf-menu[open]').length);
        ok(um === 1, 'abrir Categoria fecha o De / Até: um filtro aberto só');
        await p.click('details[data-bmenu="cat"] [data-bfcatg="SAUDE"]'); await p.waitForTimeout(150);
        const gx = await p.evaluate(() => { const a = Gasto.arvore(); return Object.keys(a).find((g) => ORDEM_GRUPOS.indexOf(g) >= 0 && g !== 'SAUDE' && a[g].length >= 2); });
        const sx = await p.evaluate((g) => Gasto.arvore()[g][0], gx);
        await p.click('details[data-bmenu="cat"] [data-bfarv="' + gx + '"]'); await p.waitForTimeout(150);
        await p.click('details[data-bmenu="cat"] [data-bfcats="' + gx + '"][value="' + sx + '"]'); await p.waitForTimeout(200);
        const arv = await p.evaluate(([gx, sx]) => { const g = (k) => document.querySelector('[data-bfcatg="' + k + '"]'), c = document.querySelector('details[data-bmenu="cat"] .bf-menu-corpo'), l = c.querySelector('.bf-lista'), r = c.getBoundingClientRect();
          return { saude: g('SAUDE').checked, alim: g(gx).indeterminate, esperado: Gasto.filtrar(Object.assign({}, bFiltro, { grupos: [], subs: [] })).filter((x) => x.grupo === 'SAUDE' || (x.grupo === gx && x.sub === sx)).length, nomeG: GRUPOS[gx].nome,
            larg: [c.scrollWidth, c.clientWidth, l.scrollWidth, l.clientWidth, Math.round(r.right), innerWidth, Math.round(r.bottom), innerHeight], resumo: document.querySelector('details[data-bmenu="cat"] > summary').textContent, n: document.querySelectorAll('#view-b-lanc tbody tr').length,
            semHoriz: c.scrollWidth <= c.clientWidth && l.scrollWidth <= l.clientWidth, dentro: r.right <= innerWidth && r.bottom <= innerHeight + 1, todos: /Marcar todos/.test(c.querySelector('.bf-todos').textContent) && /Limpar/.test(c.querySelector('.bf-todos').textContent),
            filtro: JSON.stringify({ g: bFiltro.grupos, s: bFiltro.subs }) }; }, [gx, sx]);
        ok(arv.saude && arv.alim && arv.resumo.indexOf('Saúde') > 0 && arv.resumo.indexOf(arv.nomeG) > 0, 'árvore: Saúde inteira ☑, ' + arv.nomeG + ' parcial (−), o botão resume: ' + arv.resumo + ' ' + arv.filtro);
        ok(arv.n === arv.esperado && arv.n > 0, 'a tabela mostra só Saúde inteira e a categoria marcada: ' + arv.n + ' de ' + arv.esperado);
        ok(arv.semHoriz && arv.dentro && arv.todos, 'sem rolagem horizontal, dentro da tela, "Marcar todos" e "Limpar" no topo: ' + JSON.stringify(arv.larg));
        if (FOTOS) await p.screenshot({ path: FOTOS + '/filtro-categoria-' + tema + '-' + w + '.png' });
        await p.evaluate(() => { const t = document.querySelector('#view-b-lanc h1, #view-b-lanc h2'); t.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); await p.waitForTimeout(100);
        ok(await p.evaluate(() => document.querySelectorAll('details.bf-menu[open]').length === 0), 'clicar fora fecha o filtro');
        const o1 = await p.evaluate(() => { document.querySelector('th.th-filtro .bf-ordem').click(); return [bFiltro.ordem, document.querySelector('th.th-filtro').getAttribute('aria-sort')]; });
        const o2 = await p.evaluate(() => { document.querySelector('th.th-filtro .bf-ordem').click(); return [bFiltro.ordem, document.querySelector('th.th-filtro').getAttribute('aria-sort')]; });
        ok(o1.join() === 'data-asc,ascending' && o2.join() === 'data-desc,descending', 'um clique inverte a Data, dois voltam ao padrão: ' + o1 + ' / ' + o2);
        const hz = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
        ok(hz, 'a página não rola na horizontal');
      } else {
        const hz = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
        ok(hz, rot + ': Lançamentos no celular sem nada saindo da tela');
        if (FOTOS) await p.screenshot({ path: FOTOS + '/lancamentos-' + tema + '-' + w + '.png' });
      }
      ok(p.erros.length === 0, rot + ': sem erro de página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
      await ctx.close();
    }
  } finally { await b.close(); srv.close(); }
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();
